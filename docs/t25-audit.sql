-- Один SELECT по метаданным. Перед передачей CSV проверьте выражения
-- DEFAULT, CHECK и политик на наличие конфиденциальных констант.
WITH tables AS (
  SELECT oid, relname, relrowsecurity, relforcerowsecurity, relowner
  FROM pg_class
  WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'p')
), clients AS (
  SELECT oid, rolname, rolbypassrls, rolsuper
  FROM pg_roles WHERE rolname IN ('anon', 'authenticated')
), expected(name, body) AS (
  VALUES
    ('get_my_role', $role$
  select role from public.profiles where id = (select auth.uid());
$role$),
    ('handle_new_user', $trigger$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.email), 'seller');
  return new;
end;
$trigger$)
), audit(section, object_name, details) AS (
  SELECT 'table', relname::text, jsonb_build_object(
    'rls', relrowsecurity, 'forced', relforcerowsecurity,
    'owner', pg_get_userbyid(relowner))
  FROM tables
  UNION ALL
  SELECT 'column', t.relname || '.' || a.attname, jsonb_build_object(
    'type', format_type(a.atttypid, a.atttypmod), 'not_null', a.attnotnull,
    'default', pg_get_expr(d.adbin, d.adrelid))
  FROM tables t JOIN pg_attribute a ON a.attrelid = t.oid
  LEFT JOIN pg_attrdef d ON d.adrelid = t.oid AND d.adnum = a.attnum
  WHERE a.attnum > 0 AND NOT a.attisdropped
  UNION ALL
  SELECT 'enum', t.typname, jsonb_agg(e.enumlabel ORDER BY e.enumsortorder)
  FROM pg_type t JOIN pg_enum e ON e.enumtypid = t.oid
  WHERE t.typnamespace = 'public'::regnamespace GROUP BY t.typname
  UNION ALL
  SELECT 'constraint', t.relname || '.' || c.conname, jsonb_build_object(
    'definition', pg_get_constraintdef(c.oid), 'validated', c.convalidated)
  FROM tables t JOIN pg_constraint c ON c.conrelid = t.oid
  UNION ALL
  SELECT 'index', t.relname || '.' || i.indexrelid::regclass::text,
    jsonb_build_object('definition', pg_get_indexdef(i.indexrelid), 'valid', i.indisvalid)
  FROM tables t JOIN pg_index i ON i.indrelid = t.oid
  UNION ALL
  SELECT 'policy', tablename || '.' || policyname, to_jsonb(p)
  FROM pg_policies p WHERE schemaname = 'public'
  UNION ALL
  SELECT 'trigger', g.tgrelid::regclass::text || '.' || g.tgname,
    jsonb_build_object('definition', pg_get_triggerdef(g.oid), 'enabled', g.tgenabled)
  FROM pg_trigger g
  WHERE NOT g.tgisinternal AND (g.tgrelid IN (SELECT oid FROM tables)
    OR g.tgrelid = to_regclass('auth.users'))
  UNION ALL
  SELECT 'function', p.oid::regprocedure::text, jsonb_build_object(
    'definer', p.prosecdef, 'owner', pg_get_userbyid(p.proowner),
    'language', l.lanname, 'returns', pg_get_function_result(p.oid),
    'volatility', p.provolatile, 'search_path', (
      SELECT setting FROM unnest(p.proconfig) AS config(setting)
      WHERE setting LIKE 'search_path=%'),
    'same_body_trimmed', btrim(p.prosrc, E' \n\r\t') = btrim(e.body, E' \n\r\t'),
    'execute', (SELECT jsonb_object_agg(c.rolname,
      has_function_privilege(c.oid, p.oid, 'EXECUTE')) FROM clients c))
  FROM pg_proc p JOIN expected e ON e.name = p.proname
  JOIN pg_language l ON l.oid = p.prolang
  WHERE p.pronamespace = 'public'::regnamespace AND p.prokind = 'f'
  UNION ALL
  SELECT 'client', rolname, jsonb_build_object(
    'bypass', rolbypassrls, 'superuser', rolsuper,
    'usage', has_schema_privilege(oid, 'public', 'USAGE'))
  FROM clients
  UNION ALL
  SELECT 'privileges', t.relname || '.' || c.rolname,
    jsonb_object_agg(op, has_table_privilege(c.oid, t.oid, op))
  FROM tables t CROSS JOIN clients c
  CROSS JOIN unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE']) AS ops(op)
  GROUP BY t.relname, c.rolname
  UNION ALL
  SELECT 'history', 'supabase_migrations.schema_migrations',
    jsonb_build_object('exists', to_regclass('supabase_migrations.schema_migrations') IS NOT NULL)
)
SELECT * FROM audit ORDER BY section, object_name;
