-- Simulador de Escala 5x2: lojas, acessos e escalas.
-- Regra principal: o gerente só lê e grava a escala da própria loja.
-- Quem não tem linha em "acessos" não enxerga nada, mesmo que consiga criar um usuário.

create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

create table public.lojas (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(trim(nome)) between 2 and 80),
  criada_em timestamptz not null default now()
);
create unique index lojas_nome_unico on public.lojas (lower(trim(nome)));

create table public.acessos (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  papel text not null default 'gerente' check (papel in ('gerente', 'admin')),
  loja_id uuid references public.lojas (id) on delete restrict,
  ativo boolean not null default true,
  trocar_senha boolean not null default true,
  criado_em timestamptz not null default now(),
  check ((papel = 'gerente') = (loja_id is not null))
);
create index acessos_loja on public.acessos (loja_id);

create table public.escalas (
  loja_id uuid not null references public.lojas (id) on delete cascade,
  ano int not null check (ano between 2026 and 2035),
  mes int not null check (mes between 1 and 12),
  dados jsonb not null check (jsonb_typeof(dados) = 'object' and pg_column_size(dados) < 300000),
  concluida boolean not null default false,
  versao int not null default 1,
  atualizada_em timestamptz not null default now(),
  atualizada_por uuid references auth.users (id) on delete set null,
  primary key (loja_id, ano, mes)
);
create index escalas_autor on public.escalas (atualizada_por);

-- loja do gerente logado; nulo se o acesso foi desligado ou a senha provisória ainda não foi trocada
create function privado.minha_loja() returns uuid
language sql stable security definer set search_path = '' as $$
  select a.loja_id from public.acessos a
  where a.user_id = (select auth.uid()) and a.papel = 'gerente' and a.ativo and not a.trocar_senha
$$;
create function privado.sou_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.acessos a
    where a.user_id = (select auth.uid()) and a.papel = 'admin' and a.ativo and not a.trocar_senha)
$$;
revoke all on function privado.minha_loja(), privado.sou_admin() from public, anon;
grant execute on function privado.minha_loja(), privado.sou_admin() to authenticated;

alter table public.lojas enable row level security;
alter table public.acessos enable row level security;
alter table public.escalas enable row level security;

revoke all on public.lojas, public.acessos, public.escalas from anon, authenticated;
grant select on public.lojas, public.acessos, public.escalas to authenticated;

create policy lojas_ler on public.lojas for select to authenticated
  using (id = (select privado.minha_loja()) or (select privado.sou_admin()));
create policy acessos_ler on public.acessos for select to authenticated
  using (user_id = (select auth.uid()) or (select privado.sou_admin()));
-- o administrador não lê o conteúdo das escalas (tem nome de funcionário); vê só a situação, na função abaixo
create policy escalas_ler on public.escalas for select to authenticated
  using (loja_id = (select privado.minha_loja()));

-- única forma de gravar. A loja vem do login, nunca da tela. "p_versao" evita apagar o que foi feito em outro aparelho.
create function public.salvar_escala(p_ano int, p_mes int, p_dados jsonb, p_concluida boolean, p_versao int)
returns int language plpgsql security definer set search_path = '' as $$
declare v_loja uuid := privado.minha_loja(); v_nova int;
begin
  if v_loja is null then raise exception 'sem_acesso' using errcode = '42501'; end if;
  if coalesce(p_versao, 0) = 0 then
    insert into public.escalas (loja_id, ano, mes, dados, concluida, atualizada_por)
    values (v_loja, p_ano, p_mes, p_dados, coalesce(p_concluida, false), auth.uid())
    on conflict do nothing returning versao into v_nova;
  else
    update public.escalas set dados = p_dados, concluida = coalesce(p_concluida, false), versao = versao + 1,
      atualizada_em = now(), atualizada_por = auth.uid()
    where loja_id = v_loja and ano = p_ano and mes = p_mes and versao = p_versao
    returning versao into v_nova;
  end if;
  return v_nova; -- nulo = outro aparelho salvou antes
end $$;
revoke all on function public.salvar_escala(int, int, jsonb, boolean, int) from public, anon;
grant execute on function public.salvar_escala(int, int, jsonb, boolean, int) to authenticated;

create function public.situacao_escalas()
returns table (loja_id uuid, ano int, mes int, concluida boolean, atualizada_em timestamptz)
language sql stable security definer set search_path = '' as $$
  select e.loja_id, e.ano, e.mes, e.concluida, e.atualizada_em from public.escalas e
  where privado.sou_admin()
$$;
revoke all on function public.situacao_escalas() from public, anon;
grant execute on function public.situacao_escalas() to authenticated;

grant all on public.lojas, public.acessos, public.escalas to service_role;
