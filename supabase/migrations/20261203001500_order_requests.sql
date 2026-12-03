-- =============================================================================
-- Emkasa Gourmet — Migration 0015: pedidos enviados pelo carrinho (D-059)
-- A pessoa monta o carrinho e envia o pedido para a Emkasa, sem pagar ainda.
-- O pedido fica no banco (painel → Pedidos) e a pessoa pode mandar o mesmo
-- resumo pelo WhatsApp. Os valores são os do site no momento do envio e
-- servem de referência: a equipe confirma tudo antes de cobrar.
-- Dado pessoal: só owner e admin leem; a pessoa logada vê os seus.
-- =============================================================================

create table public.order_requests (
  id             uuid primary key default gen_random_uuid(),
  -- Código curto para a pessoa citar no WhatsApp (ex.: EMK-3F9A1C).
  code           text not null unique,
  status         text not null default 'novo'
                   check (status in ('novo', 'em_conversa', 'confirmado', 'pago', 'entregue', 'cancelado')),
  -- [{slug, name, unit, quantity, price_cents|null}] como estava no site.
  items          jsonb not null
                   check (jsonb_typeof(items) = 'array'
                          and jsonb_array_length(items) between 1 and 60),
  subtotal_cents integer not null default 0 check (subtotal_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  -- Algum item ainda sem preço: o total final é confirmado pela equipe.
  has_pending    boolean not null default false,
  fulfillment    text not null check (fulfillment in ('entrega', 'retirada')),
  neighborhood   text check (neighborhood is null or char_length(neighborhood) between 2 and 80),
  city           text not null default 'Aracaju' check (char_length(city) between 2 and 60),
  desired_date   date,
  notes          text check (notes is null or char_length(notes) <= 600),
  name           text not null check (char_length(name) between 2 and 80),
  phone          text not null check (phone ~ '^[0-9]{10,13}$'),
  email          text check (email is null or char_length(email) <= 160),
  user_id        uuid references auth.users (id) on delete set null,
  staff_notes    text check (staff_notes is null or char_length(staff_notes) <= 2000),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint order_requests_delivery_needs_neighborhood
    check (fulfillment = 'retirada' or neighborhood is not null)
);

create index order_requests_created_idx on public.order_requests (created_at desc);
create index order_requests_status_idx on public.order_requests (status, created_at desc);
create index order_requests_phone_idx on public.order_requests (phone, status);

create trigger order_requests_set_updated_at
  before update on public.order_requests
  for each row execute function public.set_updated_at();

create trigger order_requests_audit
  after update or delete on public.order_requests
  for each row execute function public.audit_row('id');

alter table public.order_requests enable row level security;

create policy order_requests_select_manager on public.order_requests
  for select to authenticated using (public.is_manager());
create policy order_requests_select_own on public.order_requests
  for select to authenticated using (user_id = (select auth.uid()));
create policy order_requests_update_manager on public.order_requests
  for update to authenticated using (public.is_manager()) with check (public.is_manager());
create policy order_requests_delete_manager on public.order_requests
  for delete to authenticated using (public.is_manager());

revoke all on public.order_requests from public, anon, authenticated;
grant select, delete on public.order_requests to authenticated;
-- A equipe só mexe no andamento e nas anotações internas.
grant update (status, staff_notes) on public.order_requests to authenticated;

-- Envio pelo site (com ou sem login). security definer: grava sem dar acesso
-- de leitura a quem pediu. Confere cada item e limita abuso: no máximo 5
-- pedidos novos por telefone.
create or replace function public.send_order(
  p_items          jsonb,
  p_subtotal_cents integer,
  p_discount_cents integer,
  p_has_pending    boolean,
  p_fulfillment    text,
  p_neighborhood   text,
  p_desired_date   date,
  p_notes          text,
  p_name           text,
  p_phone          text,
  p_email          text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_email text := nullif(lower(trim(coalesce(p_email, ''))), '');
  v_hood  text := nullif(trim(coalesce(p_neighborhood, '')), '');
  v_code  text;
  v_id    uuid;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) not between 1 and 60 then
    raise exception 'O carrinho está vazio.' using errcode = 'check_violation';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where jsonb_typeof(e) <> 'object'
       or coalesce(char_length(e->>'name'), 0) not between 1 and 120
       or coalesce(char_length(e->>'slug'), 0) not between 1 and 120
       or jsonb_typeof(e->'quantity') <> 'number'
       or (e->>'quantity')::numeric not between 1 and 99
       or (e ? 'price_cents' and jsonb_typeof(e->'price_cents') not in ('number', 'null'))
  ) then
    raise exception 'Itens inválidos no carrinho.' using errcode = 'check_violation';
  end if;
  if p_fulfillment = 'entrega' and v_hood is null then
    raise exception 'Informe o bairro para a entrega.' using errcode = 'check_violation';
  end if;
  if v_email is not null and v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'E-mail inválido.' using errcode = 'check_violation';
  end if;
  if p_desired_date is not null and p_desired_date < (now() at time zone 'America/Sao_Paulo')::date then
    raise exception 'A data precisa ser hoje ou depois.' using errcode = 'check_violation';
  end if;
  if (select count(*) from public.order_requests
       where phone = v_phone and status = 'novo') >= 5 then
    raise exception 'Já recebemos seus pedidos. A equipe vai falar com você.' using errcode = 'check_violation';
  end if;

  v_code := 'EMK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.order_requests (
    code, items, subtotal_cents, discount_cents, has_pending, fulfillment,
    neighborhood, desired_date, notes, name, phone, email, user_id
  ) values (
    v_code, p_items, greatest(coalesce(p_subtotal_cents, 0), 0),
    greatest(coalesce(p_discount_cents, 0), 0), coalesce(p_has_pending, false),
    p_fulfillment, case when p_fulfillment = 'entrega' then v_hood end,
    p_desired_date, nullif(trim(coalesce(p_notes, '')), ''),
    trim(p_name), v_phone, v_email, auth.uid()
  )
  returning id into v_id;

  return jsonb_build_object('id', v_id, 'code', v_code);
end;
$$;

revoke all on function public.send_order(jsonb, integer, integer, boolean, text, text, date, text, text, text, text) from public;
grant execute on function public.send_order(jsonb, integer, integer, boolean, text, text, date, text, text, text, text) to anon, authenticated;
