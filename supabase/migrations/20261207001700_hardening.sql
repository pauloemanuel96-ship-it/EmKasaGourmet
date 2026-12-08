-- =============================================================================
-- Emkasa Gourmet — Migration 0017: endurecimento (auditoria de 07/12/2026)
-- Defesa em camadas além do RLS: visitante (anon) só lê, e escreve apenas pelas
-- funções próprias (pedido, contato, refeições, medição). TRUNCATE não passa
-- pelo RLS, então sai de todos os papéis do site.
-- =============================================================================

revoke insert, update, delete on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;

alter default privileges in schema public
  revoke insert, update, delete, truncate, references, trigger on tables from anon;
alter default privileges in schema public
  revoke truncate, references, trigger on tables from authenticated;

-- Função de gatilho: não é para ser chamada pela API.
revoke execute on function public.customers_fill_email() from public, anon, authenticated;

-- Índices das chaves estrangeiras usadas em "meus pedidos" e na medição.
create index if not exists chef_requests_user_idx on public.chef_requests (user_id);
create index if not exists order_requests_user_idx on public.order_requests (user_id);
create index if not exists site_events_user_idx on public.site_events (user_id);

-- A cliente não lê a linha inteira dos próprios pedidos (ela trazia a anotação
-- interna da equipe). O que ela precisa ver sai por uma função com colunas
-- escolhidas. Nenhuma tela usava a leitura direta de pedidos e Chef.
drop policy if exists order_requests_select_own on public.order_requests;
drop policy if exists chef_requests_select_own on public.chef_requests;
drop policy if exists meal_plans_select_own on public.meal_plans;

create or replace function public.my_meal_plans()
returns table (code text, token uuid, status text, quantity integer, created_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select code, token, status, quantity, created_at
  from public.meal_plans
  where user_id = auth.uid() and auth.uid() is not null
  order by created_at desc
  limit 10;
$$;
revoke all on function public.my_meal_plans() from public, anon;
grant execute on function public.my_meal_plans() to authenticated;
