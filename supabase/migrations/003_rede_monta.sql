-- Supervisor, gerente comercial e administrador também montam: gravam em qualquer loja que enxergam.
-- O gerente continua preso à própria loja, porque lojas_visiveis() só devolve a dele (002).
drop function public.salvar_escala(int, int, jsonb, boolean, int);
create function public.salvar_escala(p_ano int, p_mes int, p_dados jsonb, p_concluida boolean, p_versao int, p_loja uuid default null)
returns int language plpgsql security definer set search_path = '' as $$
declare v_loja uuid := coalesce(p_loja, privado.minha_loja()); v_nova int;
begin
  if v_loja is null or not exists (select 1 from privado.lojas_visiveis() x where x = v_loja) then
    raise exception 'sem_acesso' using errcode = '42501';
  end if;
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
  return v_nova; -- nulo = outra pessoa salvou antes
end $$;
revoke all on function public.salvar_escala(int, int, jsonb, boolean, int, uuid) from public, anon;
grant execute on function public.salvar_escala(int, int, jsonb, boolean, int, uuid) to authenticated;
