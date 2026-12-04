-- Seed actualizado con el catálogo real extraído de elastimedias.com + Línea Comercial Bold
-- Elastimedias Ltda.

INSERT INTO public.banners (titulo, subtitulo, cta_texto, cta_href, imagen_url, activo, orden)
VALUES
  (
    'Compresión médica a tu medida con precisión clínica',
    'Más de 23 años en Medellín confeccionando medias vasculares, fajas postquirúrgicas y órtesis en Lycra Powernet (82% Poliamida / 18% Elastano) con gradiente real.',
    'Agendar Toma de Medidas',
    '#catalogo-medida',
    '/images/catalog/media-rodilla.webp',
    true,
    1
  ),
  (
    'Línea Comercial por Talla con Pago Online Bold',
    'Prendas preventivas y de descanso listas para despacho inmediato con PSE, Nequi o tarjetas.',
    'Comprar Línea Comercial',
    '#catalogo-comercial',
    null,
    true,
    2
  )
ON CONFLICT DO NOTHING;

INSERT INTO public.productos (
  sku, nombre, slug, linea, categoria, compresion, material,
  descripcion_corta, descripcion_clinica, precio_cop, tallas_disponibles,
  imagen_url, tiempo_entrega, destacado, activo
) VALUES
  ('ELM-MED-ROD', 'Medias hasta la rodilla', 'medias-hasta-la-rodilla', 'a_medida', 'medias_compresion', 'Media (20-30 mmHg) / Alta (30-40 mmHg)', 'Lycra Powernet (82% Poliamida · 18% Elastano) · Puntera abierta', 'Inician desde el nacimiento de las uñas hasta 2 cm debajo de la rodilla, cubriendo totalmente la pantorrilla.', 'Costura plana posterior y elástico suave en terminación que evita que se enrolle o baje.', 139000, ARRAY['A Medida'], '/images/catalog/media-rodilla.webp', '5 a 8 días hábiles', true, true),
  ('ELM-MED-MUS', 'Media al muslo (Liguero)', 'media-al-muslo-liguero', 'a_medida', 'medias_compresion', 'Media (20-30 mmHg) / Alta (30-40 mmHg)', 'Lycra Powernet con banda y sujeción tipo liguero', 'Cobertura hasta el muslo elaborada bajo indicación médica cuidando la comodidad y anatomía del paciente.', 'Indicada para insuficiencia venosa proximal, várices en muslo y manejo linfático.', 0, ARRAY['A Medida'], '/images/catalog/media-muslo-liguero.webp', '5 a 8 días hábiles', false, true),
  ('ELM-MED-PMU', 'Media pantalón (Mujer)', 'media-pantalon', 'a_medida', 'medias_compresion', 'Media (20-30 mmHg) / Alta (30-40 mmHg)', 'Lycra Powernet · Puntera abierta · Zona perineal abierta o cerrada', 'Desde el nacimiento de las uñas hasta la cintura; compresión graduada en toda la pierna.', 'Patrón femenino a medida con mayor presión en pantorrilla.', 281000, ARRAY['A Medida'], '/images/catalog/media-pantalon-mujer.webp', '5 a 8 días hábiles', true, true),
  ('ELM-MED-PHO', 'Media pantalón (Hombre)', 'media-pantalon-hombre', 'a_medida', 'medias_compresion', 'Media (20-30 mmHg) / Alta (30-40 mmHg)', 'Lycra Powernet · Puntera abierta · Abertura perineal anatómica', 'Desde el nacimiento de las uñas hasta la cintura con diseño anatómico masculino.', 'Compresión terapéutica bilateral calibrada desde el tobillo hasta la cintura.', 281000, ARRAY['A Medida'], '/images/catalog/media-pantalon-hombre.webp', '5 a 8 días hábiles', true, true),
  ('ELM-MED-1PI', 'Media pantalón una pierna', 'media-pantalon-una-pierna', 'a_medida', 'medias_compresion', 'Media (20-30 mmHg) / Alta (30-40 mmHg)', 'Lycra Powernet · Puntera abierta · Zona perineal abierta o cerrada', 'Trata una sola pierna desde las uñas hasta la cintura dejando libre la otra pierna.', 'Solución clínica precisa para insuficiencia venosa o linfedema unilateral.', 204000, ARRAY['A Medida'], '/images/catalog/media-pantalon-una-pierna.webp', '5 a 8 días hábiles', true, true),
  ('ELM-MED-CIN', 'Media pantalón con cinturón', 'media-pantalon-con-cinturon-izquierdo', 'a_medida', 'medias_compresion', 'Media (20-30 mmHg) / Alta (30-40 mmHg)', 'Lycra Powernet con cinturón en la misma tela y ajuste en velcro', 'Compresión focalizada en una sola pierna con sujeción en cintura mediante cinturón graduable.', 'Evita cobertura pélvica total manteniendo ajuste firme.', 0, ARRAY['A Medida'], '/images/catalog/media-pantalon-cinturon.webp', '5 a 8 días hábiles', false, true),
  ('ELM-FAJ-MPF', 'Media pantalón tipo faja (cargaderas)', 'media-pantalon-tipo-faja-cargaderas', 'a_medida', 'fajas', 'Doble función · Vascular + Postquirúrgica', 'Lycra Powernet con refuerzo abdominal · Sin broches ni cierres', 'Doble función postquirúrgica y vascular/linfática desde las uñas hasta la base del busto.', 'Sin abotonaduras ni cierres que marquen la piel; refuerzo abdominal anatómico.', 355000, ARRAY['A Medida'], '/images/catalog/media-pantalon-faja.webp', '5 a 8 días hábiles', true, true),
  ('ELM-FAJ-SHO', 'Faja short con cargaderas (Tiro alto)', 'faja-short-con-cargaderas-tiro-alto', 'a_medida', 'fajas', 'Postquirúrgica Tiro Alto', 'Lycra Powernet médica · Cargaderas ajustables', 'Especial para uso postquirúrgico desde el muslo hasta la base del busto con control abdominal.', 'Favorece la retracción uniforme tras lipoescultura o cirugía abdominal.', 235000, ARRAY['A Medida'], '/images/catalog/faja-short-cargaderas.webp', '5 a 8 días hábiles', true, true),
  ('ELM-ORT-MLD', 'Manopla larga (con dedo)', 'manopla-larga-con-dedo', 'a_medida', 'ortesis', 'Presoterapia Miembro Superior', 'Tejido elástico médico con elástico en hombro', 'Desde el nacimiento de los dedos cubriendo palma con pulgar integrado hasta el hombro.', 'Anclaje en dedo pulgar que evita que la manga se remangue.', 136000, ARRAY['A Medida'], '/images/catalog/manopla-larga-dedo.webp', '5 a 8 días hábiles', true, true),
  ('ELM-ORT-MLS', 'Manopla larga (sin dedo)', 'manopla-larga-sin-dedo', 'a_medida', 'ortesis', 'Presoterapia Miembro Superior', 'Tejido elástico médico transpirable', 'Soporte elástico medicado hasta el hombro para linfedema, cicatrices y recuperación.', 'Diseñada a la anatomía exacta del brazo atendiendo indicación médica.', 0, ARRAY['A Medida'], '/images/catalog/manopla-sin-dedo.webp', '5 a 8 días hábiles', false, true),
  ('ELM-ORT-GCO', 'Guante corto', 'guante-corto', 'a_medida', 'ortesis', 'Presoterapia Mano', 'Lycra Powernet terapéutica de contención fina', 'Soporte elástico anatómico para cicatrices, quemaduras y edema en mano.', 'Adecuación milimétrica para no afectar actividades cotidianas.', 0, ARRAY['A Medida'], '/images/catalog/guante-corto.webp', '5 a 8 días hábiles', false, true),
  ('ELM-ORT-GLA', 'Guante largo', 'guante-largo', 'a_medida', 'ortesis', 'Presoterapia Mano + Antebrazo', 'Lycra Powernet médica hipoalergénica', 'Cobertura continua de mano y antebrazo para cicatrices y recuperación postquirúrgica.', 'Presión constante sin puntos de estrangulamiento en muñeca.', 0, ARRAY['A Medida'], '/images/catalog/guante-largo.webp', '5 a 8 días hábiles', false, true),
  ('ELM-ORT-MAS', 'Máscara', 'mascara', 'a_medida', 'ortesis', 'Presoterapia Facial / Craneal', 'Tejido médico compresivo con velcro posterior graduable', 'Cubre la cabeza dejando libres orejas, ojos, nariz y labios; velcro posterior graduable.', 'Manejo de cicatrización facial y recuperación postquirúrgica.', 159000, ARRAY['S', 'M', 'L', 'XL', 'A Medida'], '/images/catalog/mascara-compresion.webp', '5 a 8 días hábiles', false, true),
  ('ELM-ORT-MUN', 'Funda muñón', 'munon', 'a_medida', 'ortesis', 'Presoterapia Moldeadora', 'Lycra Powernet de alta contención con banda en cintura', 'Soporte elástico anatómico para control de edema, cicatrización y moldeado.', 'Reduce volumen residual de forma uniforme y confortable.', 0, ARRAY['A Medida'], '/images/catalog/funda-munon.webp', '5 a 8 días hábiles', false, true),
  ('ELM-COM-CAL', 'Calcetín Preventivo de Compresión Ligera', 'calcetin-preventivo-compresion', 'generica', 'descanso_comercial', 'Baja (15-20 mmHg)', 'Poliamida y Elastano transpirable', 'Ideal para docentes, jornadas largas de pie, oficina y viajes en avión.', 'Compresión graduada preventiva por talla estándar para despacho inmediato.', 68000, ARRAY['S', 'M', 'L', 'XL'], '/images/catalog/media-rodilla.webp', 'Inmediata (1 a 2 días hábiles)', true, true),
  ('ELM-COM-DES', 'Media de Descanso Comercial hasta la Rodilla', 'media-descanso-comercial-rodilla', 'generica', 'descanso_comercial', 'Baja (15-20 mmHg)', 'Microfibra elástica suave de alta transpiración', 'Comodidad diaria para descanso venoso preventivo y control de pesadez en piernas.', 'Recomendada para docentes, personal asistencial y viajeros frecuentes.', 75000, ARRAY['S', 'M', 'L', 'XL'], '/images/catalog/media-rodilla.webp', 'Inmediata (1 a 2 días hábiles)', false, true),
  ('ELM-COM-BIC', 'Faja Bicicletero Estándar de Uso Diario', 'faja-bicicletero-estandar-diario', 'generica', 'descanso_comercial', 'Soporte Medio', 'Powernet suave con terminación anatómica', 'Soporte abdominal y de muslo medio cómodo para uso cotidiano y moldeo suave.', 'Prenda comercial estándar lista para despacho rápido con pago Bold.', 135000, ARRAY['S', 'M', 'L', 'XL'], '/images/catalog/faja-bicicletero.webp', 'Inmediata (1 a 2 días hábiles)', false, true)
ON CONFLICT (sku) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  descripcion_corta = EXCLUDED.descripcion_corta,
  descripcion_clinica = EXCLUDED.descripcion_clinica,
  precio_cop = EXCLUDED.precio_cop,
  imagen_url = EXCLUDED.imagen_url,
  material = EXCLUDED.material,
  compresion = EXCLUDED.compresion;
