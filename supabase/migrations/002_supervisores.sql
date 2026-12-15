-- Níveis de acesso (decisão do Paulo em 15/12/2026):
--   gerente     monta e vê só a escala da própria loja
--   supervisor  vê as escalas de todas as lojas, não grava
--   comercial   vê as escalas de todas as lojas, não grava
--   admin       vê tudo e cuida dos acessos, não grava escala
-- Gravar continua só por salvar_escala, que exige papel de gerente (001_base.sql).
alter table public.acessos drop constraint acessos_papel_check;
alter table public.acessos add constraint acessos_papel_check check (papel in ('gerente', 'admin', 'supervisor', 'comercial'));

-- lojas cujas escalas o usuário logado pode ler
create function privado.lojas_visiveis() returns setof uuid
language sql stable security definer set search_path = '' as $$
  with eu as (
    select a.papel, a.loja_id from public.acessos a
    where a.user_id = (select auth.uid()) and a.ativo and not a.trocar_senha
  )
  select eu.loja_id from eu where eu.papel = 'gerente'
  union select l.id from eu cross join public.lojas l where eu.papel in ('supervisor', 'comercial', 'admin')
$$;
revoke all on function privado.lojas_visiveis() from public, anon;
grant execute on function privado.lojas_visiveis() to authenticated;

alter policy lojas_ler on public.lojas using (id in (select privado.lojas_visiveis()));
alter policy escalas_ler on public.escalas using (loja_id in (select privado.lojas_visiveis()));
