-- =========================================================
-- seed.sql — Datos de ejemplo (papelería)
-- Precios en centavos MXN: 4500 = $45.00
-- =========================================================

insert into public.categories (name, slug) values
  ('Cuadernos y libretas', 'cuadernos'),
  ('Escritura',            'escritura'),
  ('Arte y dibujo',        'arte-y-dibujo'),
  ('Organización',         'organizacion'),
  ('Escritorio',           'escritorio');

insert into public.products
  (category_id, name, slug, description, price_cents, stock, image_url, is_active)
select c.id, p.name, p.slug, p.description, p.price_cents, p.stock, p.image_url, p.is_active
from (values
  ('cuadernos', 'Cuaderno profesional de raya', 'cuaderno-profesional-raya',
   'Cuaderno de 100 hojas de raya, pasta flexible y espiral doble.', 4500, 120,
   'https://placehold.co/800x800/png?text=Cuaderno+de+raya', true),
  ('cuadernos', 'Libreta punteada A5', 'libreta-punteada-a5',
   'Libreta A5 de 160 páginas punteadas, papel de 100 g ideal para bullet journal.', 18900, 45,
   'https://placehold.co/800x800/png?text=Libreta+punteada', true),
  ('cuadernos', 'Bitácora de tapa dura', 'bitacora-tapa-dura',
   'Bitácora con tapa dura, cinta separadora y bolsillo interior.', 24900, 30,
   'https://placehold.co/800x800/png?text=Bitacora', true),
  ('escritura', 'Set de plumas de gel (6 colores)', 'set-plumas-gel-6',
   'Plumas de gel de 0.7 mm con tinta de secado rápido.', 12900, 80,
   'https://placehold.co/800x800/png?text=Plumas+de+gel', true),
  ('escritura', 'Lápices de grafito HB (12 piezas)', 'lapices-grafito-hb-12',
   'Caja con 12 lápices HB de madera de cedro.', 7900, 150,
   'https://placehold.co/800x800/png?text=Lapices+HB', true),
  ('escritura', 'Plumones fineliner 0.4 (10 piezas)', 'fineliner-04-10',
   'Plumones de punta fina 0.4 mm en 10 colores, tinta base agua.', 21900, 60,
   'https://placehold.co/800x800/png?text=Fineliners', true),
  ('arte-y-dibujo', 'Acuarelas en pastilla (24 colores)', 'acuarelas-24',
   'Estuche metálico con 24 acuarelas y pincel de depósito.', 34900, 25,
   'https://placehold.co/800x800/png?text=Acuarelas', true),
  ('arte-y-dibujo', 'Block de dibujo 120 g', 'block-dibujo-120g',
   'Block de 40 hojas tamaño carta para lápiz, carboncillo y marcador.', 15900, 40,
   'https://placehold.co/800x800/png?text=Block+de+dibujo', true),
  ('arte-y-dibujo', 'Colores de madera (36 piezas)', 'colores-madera-36',
   'Lápices de color con mina suave y alta pigmentación.', 27900, 35,
   'https://placehold.co/800x800/png?text=Colores', true),
  ('organizacion', 'Agenda semanal 2027', 'agenda-semanal-2027',
   'Agenda con vista semanal, calendario anual y páginas de notas.', 29900, 50,
   'https://placehold.co/800x800/png?text=Agenda+2027', true),
  ('organizacion', 'Notas adhesivas (pack de 5)', 'notas-adhesivas-5',
   'Cinco blocks de notas adhesivas de 76 x 76 mm en colores pastel.', 5900, 200,
   'https://placehold.co/800x800/png?text=Notas+adhesivas', true),
  ('escritorio', 'Organizador de escritorio de bambú', 'organizador-bambu',
   'Organizador con cinco compartimentos para plumas, notas y teléfono.', 39900, 15,
   'https://placehold.co/800x800/png?text=Organizador', true),
  ('escritorio', 'Engrapadora metálica', 'engrapadora-metalica',
   'Engrapadora de metal para hasta 25 hojas.', 14900, 0,
   'https://placehold.co/800x800/png?text=Engrapadora', true),
  ('escritura', 'Pluma fuente edición limitada', 'pluma-fuente-edicion-limitada',
   'Producto oculto para probar RLS: no debe verse en la tienda.', 89900, 5,
   'https://placehold.co/800x800/png?text=Pluma+fuente', false)
) as p(category_slug, name, slug, description, price_cents, stock, image_url, is_active)
join public.categories c on c.slug = p.category_slug;