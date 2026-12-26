-- LECTURE SEULE : ne crée, ne modifie et ne supprime rien.
-- À exécuter dans Supabase > SQL Editor, puis copier le résultat.
select 'table' as type,
       n.nspname || '.' || c.relname as nom,
       'RLS ' || case when c.relrowsecurity then 'activée' else 'DÉSACTIVÉE' end
         || ', ~' || greatest(c.reltuples, 0)::bigint || ' lignes' as detail
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r', 'p')
union all
select 'politique', schemaname || '.' || tablename, policyname || ' (' || cmd || ')'
from pg_policies where schemaname in ('public', 'storage')
union all
select 'bucket', id, case when public then 'public' else 'privé' end from storage.buckets
union all
select 'fonction', n.nspname || '.' || p.proname, ''
from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
union all
select 'utilisateurs', 'auth.users', count(*)::text from auth.users
order by 1, 2;
