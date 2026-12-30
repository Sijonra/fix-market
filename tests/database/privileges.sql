-- Только в одноразовой локальной базе. Проверяем также новую таблицу от postgres.
BEGIN;
CREATE TABLE public.privilege_probe (id integer);
DO $$
DECLARE
  client text;
  relation regclass;
  privilege text;
BEGIN
  FOREACH client IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    FOREACH relation IN ARRAY ARRAY[
      'public.brands'::regclass, 'public.categories'::regclass,
      'public.locations'::regclass, 'public.product_locations'::regclass,
      'public.products'::regclass, 'public.profiles'::regclass,
      'public.privilege_probe'::regclass
    ] LOOP
      IF has_table_privilege(client, relation, 'TRUNCATE') THEN
        RAISE EXCEPTION '% still has TRUNCATE on %', client, relation;
      END IF;
      FOREACH privilege IN ARRAY ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE'] LOOP
        IF NOT has_table_privilege(client, relation, privilege) THEN
          RAISE EXCEPTION '% lost % on %', client, privilege, relation;
        END IF;
      END LOOP;
    END LOOP;
  END LOOP;
  RAISE NOTICE 'Table privileges OK for both clients on six existing tables and one new table';
END $$;
ROLLBACK;
