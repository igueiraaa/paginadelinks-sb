-- Resumo diário da página de links (só leitura).
-- Rodar UMA vez no Supabase (projeto degsyyymrditerlqcloq), depois do ok da Nayara.
-- A função só devolve TOTAIS: nenhum sid, vid, cidade, IP ou outro dado de visitante sai daqui.

-- 1) Onde fica guardado o "carimbo" (hash SHA-256) da chave secreta.
--    A chave em si fica só na Vercel; aqui fica só o hash, que não serve para descobrir a chave.
create table if not exists public.sb_resumo_chave (
  id   int primary key default 1 check (id = 1),
  hash text not null
);
alter table public.sb_resumo_chave enable row level security;  -- sem nenhuma policy: ninguém de fora lê nem grava
revoke all on public.sb_resumo_chave from anon, authenticated;

-- 2) A função do resumo.
create or replace function public.sb_links_resumo(
  p_chave        text,
  p_dia          date   default null,   -- padrão: ontem (fuso de São Paulo)
  p_ignorar_vids text[] default '{}'    -- aparelhos da equipe a descontar (além do ?eu=1, que já nem grava)
) returns jsonb
language plpgsql
stable                     -- só lê; não pode gravar nada
security definer
set search_path = public, pg_temp
as $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_dia  date;
  v_ini  timestamptz;
  v_fim  timestamptz;
  r      jsonb;
begin
  if p_chave is null
     or encode(sha256(convert_to(p_chave, 'UTF8')), 'hex')
        is distinct from (select hash from public.sb_resumo_chave where id = 1) then
    raise exception 'acesso negado' using errcode = '42501';
  end if;

  v_dia := coalesce(p_dia, v_hoje - 1);
  if v_dia >= v_hoje then
    raise exception 'o dia precisa estar completo (até ontem)' using errcode = '22023';
  end if;

  -- janela: os 7 dias anteriores + o dia do resumo
  v_ini := (v_dia - 7)::timestamp at time zone 'America/Sao_Paulo';
  v_fim := (v_dia + 1)::timestamp at time zone 'America/Sao_Paulo';

  with base as (
    select e.id, e.criado_em, e.tipo, e.alvo, e.sid, e.vid, e.tela, e.navegador,
           (e.criado_em at time zone 'America/Sao_Paulo')::date as dia,
           -- mesma regra do painel: mesmo sid + tipo + botão em menos de 1 s = disparo duplo
           e.criado_em - lag(e.criado_em) over (partition by e.sid, e.tipo, coalesce(e.alvo, '') order by e.criado_em) as dif
    from public.sb_links_eventos e
    where e.criado_em >= v_ini - interval '1 minute' and e.criado_em < v_fim
      and coalesce(e.origem, '') not like 'teste-%'                          -- testes fora
      and strpos(coalesce(e.utm_content, '') || coalesce(e.utm_campaign, '') || coalesce(e.utm_source, ''), '{{') = 0  -- link de anúncio aberto fora do anúncio
      and not (e.tipo = 'clique' and coalesce(e.alvo, '') like 'pv-%')      -- página do curso fora
  ),
  cl as (
    select b.*,
      case
        when b.dif < interval '1 second'           then 'duplicado'
        when b.vid = any(p_ignorar_vids)           then 'equipe'
        when b.tela is null                        then 'robo'   -- navegador de verdade sempre manda o tamanho da tela
        when b.tipo = 'clique' and not exists (
               select 1 from public.sb_links_eventos v
               where v.tipo = 'visita' and v.sid = b.sid) then 'clique_sem_visita'
      end as motivo,
      (b.alvo in ('logo-chuva', 'seletor-girar') or b.alvo like 'seletor-resultado-%') as interacao
    from base b
    where b.criado_em >= v_ini
  ),
  ok as (select * from cl where motivo is null),
  dias as (
    select d::date as dia,
      (select count(*) from ok where ok.dia = d::date and tipo = 'visita') as visitas,
      (select count(distinct coalesce(vid, sid, id::text)) from ok where ok.dia = d::date and tipo = 'visita') as unicos,
      (select count(*) from ok where ok.dia = d::date and tipo = 'clique' and not interacao) as cliques
    from generate_series(v_dia - 7, v_dia, interval '1 day') d
  ),
  links as (
    select alvo,
      count(*) filter (where dia = v_dia)                    as cliques,
      count(*) filter (where dia = v_dia - 1)                as anteontem,
      round(count(*) filter (where dia < v_dia) / 7.0, 1)    as media_7d
    from ok where tipo = 'clique' and not interacao
    group by alvo
  )
  select jsonb_build_object(
    'dia', v_dia,
    'por_dia', (select jsonb_agg(jsonb_build_object('dia', dia, 'visitas', visitas, 'unicos', unicos, 'cliques', cliques) order by dia) from dias),
    'links', coalesce((select jsonb_agg(jsonb_build_object('alvo', alvo, 'cliques', cliques, 'anteontem', anteontem, 'media_7d', media_7d)
                                        order by cliques desc, media_7d desc, alvo) from links), '[]'::jsonb),
    'interacoes', jsonb_build_object(
      'pessoas_no_seletor', (select count(distinct sid) from ok where dia = v_dia and alvo = 'seletor-girar'),
      'giros_do_seletor',   (select count(*) from ok where dia = v_dia and alvo = 'seletor-girar'),
      'toques_no_logo',     (select count(*) from ok where dia = v_dia and alvo = 'logo-chuva')),
    'descontados', jsonb_build_object(
      'duplicados',        (select count(*) from cl where dia = v_dia and motivo = 'duplicado'),
      'equipe',            (select count(*) from cl where dia = v_dia and motivo = 'equipe'),
      'robos',             (select count(*) from cl where dia = v_dia and motivo = 'robo'),
      'cliques_sem_visita',(select count(*) from cl where dia = v_dia and motivo = 'clique_sem_visita')),
    'a_conferir', jsonb_build_object(
      'navegador_outro',   (select count(*) from ok where dia = v_dia and navegador = 'Outro'))
  ) into r;

  return r;
end;
$$;

revoke all on function public.sb_links_resumo(text, date, text[]) from public;
grant execute on function public.sb_links_resumo(text, date, text[]) to anon;  -- protegida pela chave

-- 3) Gravar o hash da chave (o valor real é gerado no computador e NÃO fica neste arquivo):
-- insert into public.sb_resumo_chave (id, hash) values (1, '<hash sha-256 da chave>')
--   on conflict (id) do update set hash = excluded.hash;
