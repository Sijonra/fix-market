-- Табличные права для CRUD задаём отдельно от проверяемых политик.
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;

CREATE FUNCTION pg_temp.test_id(n int) RETURNS uuid LANGUAGE sql IMMUTABLE AS $$
  SELECT lpad(n::text, 32, '0')::uuid
$$;
INSERT INTO auth.users (id, email)
SELECT pg_temp.test_id(n), 'user' || n || '@example.invalid' FROM generate_series(1, 3) n;
DO $$
BEGIN
  IF (SELECT count(*) FROM profiles WHERE role = 'seller') <> 3 THEN
    RAISE EXCEPTION 'Триггер должен создать три профиля seller';
  END IF;
END $$;
UPDATE profiles SET role = 'admin' WHERE id = pg_temp.test_id(2);
DELETE FROM profiles WHERE id = pg_temp.test_id(3);

-- Записи 1 связаны между собой. Записи 2 можно удалять без конфликтов FK.
INSERT INTO categories (id, name) VALUES (pg_temp.test_id(1), 'A'), (pg_temp.test_id(2), 'B');
INSERT INTO locations (id, name) VALUES (pg_temp.test_id(1), 'A'), (pg_temp.test_id(2), 'B');
INSERT INTO brands (id, name) VALUES (pg_temp.test_id(1), 'A'), (pg_temp.test_id(2), 'B');
INSERT INTO products (id, name, category_id, brand_id, unit, price)
SELECT pg_temp.test_id(n), 'Item', pg_temp.test_id(1), pg_temp.test_id(1), 'pcs', 10
FROM generate_series(1, 2) n;
INSERT INTO product_locations (id, product_id, location_id)
VALUES (pg_temp.test_id(2), pg_temp.test_id(1), pg_temp.test_id(1));

-- Возвращаемся к владельцу для независимой проверки состояния после операции.
-- Исключение ZX001 откатывает только текущий сценарий, включая успешную запись.
CREATE FUNCTION pg_temp.check_access(actor text, tbl text, op text, target uuid,
                                    statement_sql text, allowed boolean) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE
  snapshot text := format('SELECT to_jsonb(t) FROM public.%I t WHERE id = $1', tbl);
  initial_row jsonb;
  final_row jsonb;
  affected int := 0;
  denied boolean := false;
BEGIN
  EXECUTE snapshot INTO initial_row USING target;
  IF (op = 'INSERT') <> (initial_row IS NULL) THEN
    RAISE EXCEPTION 'Некорректные данные для % %', tbl, op;
  END IF;
  PERFORM set_config('request.jwt.claim.sub', CASE actor
    WHEN 'seller' THEN pg_temp.test_id(1)::text
    WHEN 'admin' THEN pg_temp.test_id(2)::text
    WHEN 'no_profile' THEN pg_temp.test_id(3)::text
    ELSE '' END, true);
  EXECUTE CASE WHEN actor = 'anon' THEN 'SET LOCAL ROLE anon'
               ELSE 'SET LOCAL ROLE authenticated' END;
  BEGIN
    EXECUTE statement_sql USING target;
    GET DIAGNOSTICS affected = ROW_COUNT;
  EXCEPTION WHEN insufficient_privilege THEN
    IF op <> 'INSERT' OR SQLERRM NOT LIKE '%row-level security%' THEN RAISE; END IF;
    denied := true;
  END;
  RESET ROLE;
  EXECUTE snapshot INTO final_row USING target;
  IF affected <> allowed::int OR denied <> (op = 'INSERT' AND NOT allowed)
     OR (CASE
       WHEN NOT allowed OR op = 'SELECT' THEN final_row IS DISTINCT FROM initial_row
       WHEN op = 'DELETE' THEN final_row IS NOT NULL
       ELSE final_row IS NULL OR final_row IS NOT DISTINCT FROM initial_row
     END)
  THEN
    RAISE EXCEPTION '% % % expected=%, rows=%, RLS error=%', actor, tbl, op, allowed, affected, denied;
  END IF;
  RAISE EXCEPTION SQLSTATE 'ZX001';
EXCEPTION WHEN SQLSTATE 'ZX001' THEN
  RAISE NOTICE 'OK % % % rows=% RLS_error=%', actor, tbl, op, affected, denied;
END $$;

DO $$
DECLARE
  actor text;
  employee boolean;
  manager boolean;
  item record;
  target uuid;
  passed int := 0;
BEGIN
  FOREACH actor IN ARRAY ARRAY['anon', 'no_profile', 'seller', 'admin'] LOOP
    employee := actor IN ('seller', 'admin');
    manager := actor = 'admin';
    FOR item IN SELECT * FROM (VALUES
      ('brands', 'name', '''C''', 'name = ''Changed'''),
      ('categories', 'name', '''C''', 'name = ''Changed'''),
      ('locations', 'name', '''C''', 'name = ''Changed'''),
      ('products', 'name, category_id, unit, price',
        '''C'', pg_temp.test_id(1), ''pcs'', 10', 'price = 20'),
      ('product_locations', 'product_id, location_id',
        'pg_temp.test_id(2), pg_temp.test_id(2)', 'is_primary = true'),
      ('profiles', 'full_name, role', '''New'', ''seller''', 'role = ''admin''')
    ) AS cases(tbl, fields, vals, changes) LOOP
      target := pg_temp.test_id(CASE WHEN item.tbl = 'profiles' THEN 1 ELSE 2 END);
      PERFORM pg_temp.check_access(actor, item.tbl, 'SELECT', target,
        format('SELECT * FROM public.%I WHERE id = $1', item.tbl), employee);
      PERFORM pg_temp.check_access(actor, item.tbl, 'INSERT', pg_temp.test_id(3),
        format('INSERT INTO public.%I (id, %s) VALUES ($1, %s) RETURNING id',
          item.tbl, item.fields, item.vals), employee AND item.tbl <> 'profiles');
      PERFORM pg_temp.check_access(actor, item.tbl, 'UPDATE', target,
        format('UPDATE public.%I SET %s WHERE id = $1 RETURNING id', item.tbl, item.changes),
        manager OR (employee AND item.tbl <> 'profiles'));
      PERFORM pg_temp.check_access(actor, item.tbl, 'DELETE', target,
        format('DELETE FROM public.%I WHERE id = $1 RETURNING id', item.tbl),
        (manager AND item.tbl <> 'profiles') OR (employee AND item.tbl = 'product_locations'));
      passed := passed + 4;
    END LOOP;
  END LOOP;
  PERFORM pg_temp.check_access('seller', 'profiles', 'SELECT', pg_temp.test_id(2),
    'SELECT * FROM profiles WHERE id = $1', false);
  PERFORM pg_temp.check_access('seller', 'profiles', 'UPDATE', pg_temp.test_id(2),
    'UPDATE profiles SET full_name = ''Changed'' WHERE id = $1 RETURNING id', false);
  RAISE NOTICE 'Passed % matrix cases and 2 additional profile checks', passed;
END $$;
