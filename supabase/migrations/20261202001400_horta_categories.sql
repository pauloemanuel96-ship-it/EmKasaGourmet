-- Horta e Naturais com as categorias informadas pelo Paulo em 02/12/2026 (D-056).
-- Renomeia as duas subcategorias que já existiam (mantendo o slug, para não
-- quebrar links) e cria as duas que faltam. Só renomeia se o nome ainda for o
-- original: um nome trocado pelo painel é preservado.

update public.categories
   set name = 'Raízes, tubérculos e derivados', sort_order = 10
 where slug = 'legumes-e-raizes' and name = 'Legumes e raízes';

update public.categories
   set name = 'Verduras, legumes e temperos', sort_order = 20
 where slug = 'verduras-e-folhas' and name = 'Verduras e folhas';

update public.categories
   set sort_order = 30
 where slug = 'frutas' and sort_order = 10;

insert into public.categories (name, slug, business_unit, parent_id, sort_order)
select v.name, v.slug, p.business_unit, p.id, v.sort_order
from (values
  ('Frutas e produtos especiais',   'frutas-e-produtos-especiais',   40),
  ('Grãos, sementes e leguminosas', 'graos-sementes-e-leguminosas', 50)
) as v (name, slug, sort_order)
join public.categories p on p.slug = 'horta-e-naturais'
on conflict (slug) do nothing;
