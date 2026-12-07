-- =============================================================================
-- Emkasa Gourmet — Migration 0016: Refeições da Chef com cardápio aprovado (D-064)
-- Fluxo: a cliente pede (10, 15, 20… refeições, R$ 35 cada) → a equipe monta
-- o cardápio (grupos como proteína, carboidrato e legume, com quantas opções
-- de cada grupo a cada 10 refeições) e envia → a cliente monta as refeições
-- dentro dos limites e aprova, pela conta ou por um link direto (token).
-- Dado pessoal e de saúde: só owner e admin leem; restrição exige consentimento.
-- =============================================================================

create table public.meal_plans (
  id                      uuid primary key default gen_random_uuid(),
  code                    text not null unique,
  -- Link direto da cliente (/cardapio/<token>): quem tem o link vê e aprova.
  token                   uuid not null unique default gen_random_uuid(),
  status                  text not null default 'solicitado'
                            check (status in ('solicitado', 'enviado', 'aprovado', 'em_producao', 'entregue', 'cancelado')),
  quantity                integer not null check (quantity between 10 and 200 and quantity % 5 = 0),
  price_cents_per_meal    integer not null default 3500 check (price_cents_per_meal between 0 and 100000),
  -- [{key, label, per10, options: [text]}] montado pela equipe.
  menu                    jsonb check (menu is null or jsonb_typeof(menu) = 'array'),
  -- [{qty, picks: {<group key>: <option>}}] montado pela cliente.
  selection               jsonb check (selection is null or jsonb_typeof(selection) = 'array'),
  notes                   text check (notes is null or char_length(notes) <= 600),
  restrictions            text check (restrictions is null or char_length(restrictions) <= 600),
  restrictions_consent_at timestamptz,
  name                    text not null check (char_length(name) between 2 and 80),
  phone                   text not null check (phone ~ '^[0-9]{10,13}$'),
  email                   text check (email is null or char_length(email) <= 160),
  user_id                 uuid references auth.users (id) on delete set null,
  staff_notes             text check (staff_notes is null or char_length(staff_notes) <= 2000),
  sent_at                 timestamptz,
  approved_at             timestamptz,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  constraint meal_plans_health_consent
    check (restrictions is null or restrictions_consent_at is not null)
);

create index meal_plans_created_idx on public.meal_plans (created_at desc);
create index meal_plans_user_idx on public.meal_plans (user_id, status);

create trigger meal_plans_set_updated_at
  before update on public.meal_plans
  for each row execute function public.set_updated_at();

create trigger meal_plans_audit
  after update or delete on public.meal_plans
  for each row execute function public.audit_row('id');

alter table public.meal_plans enable row level security;

create policy meal_plans_select_manager on public.meal_plans
  for select to authenticated using (public.is_manager());
create policy meal_plans_select_own on public.meal_plans
  for select to authenticated using (user_id = (select auth.uid()));
create policy meal_plans_update_manager on public.meal_plans
  for update to authenticated using (public.is_manager()) with check (public.is_manager());
create policy meal_plans_delete_manager on public.meal_plans
  for delete to authenticated using (public.is_manager());

revoke all on public.meal_plans from public, anon, authenticated;
grant select, delete on public.meal_plans to authenticated;
-- A equipe monta o cardápio, muda o andamento e anota; a escolha é da cliente.
grant update (menu, status, staff_notes, price_cents_per_meal, sent_at) on public.meal_plans to authenticated;

-- ---------------------------------------------------------------------------
-- Pedido pelo site (com ou sem login).
-- ---------------------------------------------------------------------------
create or replace function public.request_meal_plan(
  p_quantity       integer,
  p_notes          text,
  p_restrictions   text,
  p_health_consent boolean,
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
  v_restr text := nullif(trim(coalesce(p_restrictions, '')), '');
  v_code  text;
  v_token uuid;
begin
  if p_quantity is null or p_quantity < 10 or p_quantity % 5 <> 0 or p_quantity > 200 then
    raise exception 'Escolha 10, 15, 20 refeições (de 5 em 5).' using errcode = 'check_violation';
  end if;
  if v_restr is not null and not coalesce(p_health_consent, false) then
    raise exception 'Para enviar restrições, marque a autorização.' using errcode = 'check_violation';
  end if;
  if v_email is not null and v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'E-mail inválido.' using errcode = 'check_violation';
  end if;
  if (select count(*) from public.meal_plans
       where phone = v_phone and status in ('solicitado', 'enviado')) >= 3 then
    raise exception 'Já recebemos seus pedidos. A equipe vai falar com você.' using errcode = 'check_violation';
  end if;

  v_code := 'REF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  insert into public.meal_plans (
    code, quantity, notes, restrictions, restrictions_consent_at,
    name, phone, email, user_id
  ) values (
    v_code, p_quantity, nullif(trim(coalesce(p_notes, '')), ''), v_restr,
    case when v_restr is not null then now() end,
    trim(p_name), v_phone, v_email, auth.uid()
  )
  returning token into v_token;

  return jsonb_build_object('code', v_code, 'token', v_token);
end;
$$;

-- ---------------------------------------------------------------------------
-- Link direto: lê o cardápio pelo token (sem anotações internas).
-- ---------------------------------------------------------------------------
create or replace function public.get_meal_plan(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'code', code, 'status', status, 'quantity', quantity,
    'price_cents_per_meal', price_cents_per_meal, 'menu', menu,
    'selection', selection, 'name', split_part(name, ' ', 1),
    'approved_at', approved_at
  )
  from public.meal_plans
  where token = p_token;
$$;

-- ---------------------------------------------------------------------------
-- Aprovação pela cliente: confere total, opções e limites por grupo.
-- Limite de um grupo = per10 × quantidade / 10, arredondado para cima.
-- ---------------------------------------------------------------------------
create or replace function public.approve_meal_plan(p_token uuid, p_selection jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_plan  public.meal_plans%rowtype;
  v_total integer;
  v_group jsonb;
  v_used  integer;
  v_limit integer;
begin
  select * into v_plan from public.meal_plans where token = p_token for update;
  if not found then
    raise exception 'Cardápio não encontrado.' using errcode = 'check_violation';
  end if;
  if v_plan.status <> 'enviado' or v_plan.menu is null then
    raise exception 'Este cardápio não está aguardando aprovação.' using errcode = 'check_violation';
  end if;
  if p_selection is null or jsonb_typeof(p_selection) <> 'array'
     or jsonb_array_length(p_selection) not between 1 and 200 then
    raise exception 'Monte as refeições antes de aprovar.' using errcode = 'check_violation';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_selection) m
    where jsonb_typeof(m) <> 'object'
       or jsonb_typeof(m->'qty') <> 'number'
       or (m->>'qty')::numeric < 1
       or jsonb_typeof(m->'picks') <> 'object'
  ) then
    raise exception 'Refeições inválidas.' using errcode = 'check_violation';
  end if;

  select coalesce(sum((m->>'qty')::integer), 0) into v_total
  from jsonb_array_elements(p_selection) m;
  if v_total <> v_plan.quantity then
    raise exception 'Monte exatamente % refeições (você montou %).', v_plan.quantity, v_total
      using errcode = 'check_violation';
  end if;

  for v_group in select * from jsonb_array_elements(v_plan.menu) loop
    -- Cada refeição escolhe uma opção válida deste grupo.
    if exists (
      select 1 from jsonb_array_elements(p_selection) m
      where not ((v_group->'options') ? (m->'picks'->>(v_group->>'key')))
    ) then
      raise exception 'Escolha uma opção de % em cada refeição.', v_group->>'label'
        using errcode = 'check_violation';
    end if;
    select count(distinct m->'picks'->>(v_group->>'key')) into v_used
    from jsonb_array_elements(p_selection) m;
    v_limit := ceil((v_group->>'per10')::numeric * v_plan.quantity / 10);
    if v_used > v_limit then
      raise exception 'Escolha no máximo % opções de %.', v_limit, v_group->>'label'
        using errcode = 'check_violation';
    end if;
  end loop;

  update public.meal_plans
     set selection = p_selection, status = 'aprovado', approved_at = now()
   where id = v_plan.id;

  return jsonb_build_object('code', v_plan.code, 'total_cents', v_plan.quantity * v_plan.price_cents_per_meal);
end;
$$;

revoke all on function public.request_meal_plan(integer, text, text, boolean, text, text, text) from public;
revoke all on function public.get_meal_plan(uuid) from public;
revoke all on function public.approve_meal_plan(uuid, jsonb) from public;
grant execute on function public.request_meal_plan(integer, text, text, boolean, text, text, text) to anon, authenticated;
grant execute on function public.get_meal_plan(uuid) to anon, authenticated;
grant execute on function public.approve_meal_plan(uuid, jsonb) to anon, authenticated;
