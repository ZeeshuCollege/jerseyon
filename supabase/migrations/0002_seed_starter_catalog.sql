-- Starter catalog seed matching JERSEYON UI collections (base_price left at 0 for manual quote workflow)

insert into public.products (name, slug, description, category, fabric_weight, base_price, active, model_glb_url, model_version)
values
  (
    'ProFlex Jersey',
    'proflex-jersey',
    'Engineered for performance. Designed for you. The ProFlex Jersey blends comfort with style for pitch and street.',
    'Football',
    '155 GSM Interlock Micro-Mesh',
    0,
    true,
    '/models/torso-3d-blueprint.glb',
    'v1'
  ),
  (
    'Velocity Jersey',
    'velocity-jersey',
    'Built for high-tempo matchdays with full-panel breathability and bold diagonal contrast graphics.',
    'Cricket',
    '160 GSM Aero Dry-Fit',
    0,
    true,
    '/models/torso-3d-blueprint.glb',
    'v1'
  ),
  (
    'Apex Jersey',
    'apex-jersey',
    'Crisp white canvas framed with gold architectural sash lines for understated club authority.',
    'Teamwear',
    '150 GSM Cool-Mesh',
    0,
    true,
    '/models/torso-3d-blueprint.glb',
    'v1'
  ),
  (
    'Rogue Jersey',
    'rogue-jersey',
    'Bold crimson and black graphic geometry designed to stand out under stadium lights.',
    'Basketball',
    '165 GSM Pin-Dot Poly',
    0,
    true,
    '/models/torso-3d-blueprint.glb',
    'v1'
  )
on conflict (slug) do nothing;

insert into public.patterns (option_key, name, supported_panels, active, sort_order)
values
  ('solid', 'Clean Match', array['front', 'back'], true, 1),
  ('diagonal-sash', 'Velocity Slash', array['front', 'back'], true, 2),
  ('vertical-stripes', 'Club Stripes', array['front', 'back'], true, 3),
  ('chevron-band', 'Apex Chevron', array['front', 'back'], true, 4),
  ('half-split', 'Pro Split', array['front', 'back'], true, 5),
  ('geometric-shards', 'Kinetic Shards', array['front', 'back'], true, 6),
  ('hoops', 'Classic Hoops', array['front', 'back'], true, 7),
  ('camo-grid', 'Stealth Mesh', array['front', 'back'], true, 8)
on conflict (option_key) do nothing;

insert into public.customization_options (category, option_key, label, config_json, active, sort_order)
values
  ('color', 'black', 'Obsidian Black', '{"hex":"#111111"}'::jsonb, true, 1),
  ('color', 'white', 'Match White', '{"hex":"#FFFFFF"}'::jsonb, true, 2),
  ('color', 'royal', 'Royal Blue', '{"hex":"#1D4ED8"}'::jsonb, true, 3),
  ('color', 'maroon', 'Club Maroon', '{"hex":"#7F1D1D"}'::jsonb, true, 4),
  ('color', 'red', 'Signal Red', '{"hex":"#DC2626"}'::jsonb, true, 5),
  ('color', 'emerald', 'Turf Emerald', '{"hex":"#059669"}'::jsonb, true, 6),
  ('color', 'gold', 'Solar Gold', '{"hex":"#EAB308"}'::jsonb, true, 7),
  ('color', 'violet', 'Electric Violet', '{"hex":"#7C3AED"}'::jsonb, true, 8),
  ('collar', 'crew', 'Crew Neck', '{}'::jsonb, true, 1),
  ('collar', 'v-neck', 'V-Neck', '{}'::jsonb, true, 2),
  ('collar', 'polo', 'Polo Collar', '{}'::jsonb, true, 3),
  ('sleeve', 'short-sleeve', 'Short Sleeve', '{}'::jsonb, true, 1),
  ('sleeve', 'long-sleeve', 'Long Sleeve', '{}'::jsonb, true, 2)
on conflict (category, option_key) do nothing;
