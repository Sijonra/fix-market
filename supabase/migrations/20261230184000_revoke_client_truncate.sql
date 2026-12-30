BEGIN;

REVOKE TRUNCATE ON TABLE
  public.brands,
  public.categories,
  public.locations,
  public.product_locations,
  public.products,
  public.profiles
FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE TRUNCATE ON TABLES FROM anon, authenticated;

COMMIT;
