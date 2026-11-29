-- Starter catalog seed (base_price left at 0 for manual quote workflow)

insert into public.products (name, slug, description, category, fabric_weight, base_price, active, model_version)
values
  (
    'Apex Match Cut',
    'match-pro-v1',
    'Athletic tapered match jersey with side ventilation gussets and sharp V-neck trim.',
    'Football / Futsal',
    '155 GSM Interlock Micro-Mesh',
    0,
    true,
    'v1'
  ),
  (
    'Club Stripe 26',
    'heritage-stripe-v1',
    'Regular stadium cut built for crisp vertical stripes and contrast cuff binding.',
    'Football / Rugby',
    '165 GSM Breathable Pique',
    0,
    true,
    'v1'
  ),
  (
    'Circuit Pro Jersey',
    'esports-grid-v1',
    'Structured long-sleeve cut with extended sleeve graphic panels and sponsor framing.',
    'Esports / Motorsport',
    '150 GSM Cool-Dry Poly',
    0,
    true,
    'v1'
  ),
  (
    'Court Aero Kit',
    'court-aero-v1',
    'Relaxed pin-dot mesh jersey engineered for airflow and high-contrast squad numbers.',
    'Basketball / Training',
    '145 GSM Pin-Dot Mesh',
    0,
    true,
    'v1'
  )
on conflict (slug) do nothing;

insert into public.patterns (option_key, name, supported_panels, active, sort_order)
values
  ('solid', 'Clean Match Solid', array['front', 'back'], true, 1),
  ('vertical-stripes', 'Pro Vertical Stripes', array['front', 'back'], true, 2),
  ('diagonal-sash', 'Diagonal Sash', array['front', 'back'], true, 3),
  ('chevron-band', 'Chest Chevron', array['front', 'back'], true, 4)
on conflict (option_key) do nothing;

insert into public.customization_options (category, option_key, label, config_json, active, sort_order)
values
  ('color', 'obsidian', 'Pitch Black', '{"hex":"#10131A"}'::jsonb, true, 1),
  ('color', 'chalk', 'Match White', '{"hex":"#F4F4F0"}'::jsonb, true, 2),
  ('color', 'cobalt', 'Electric Cobalt', '{"hex":"#0047FF"}'::jsonb, true, 3),
  ('color', 'crimson', 'Signal Crimson', '{"hex":"#E1261C"}'::jsonb, true, 4),
  ('color', 'emerald', 'Turf Emerald', '{"hex":"#009E60"}'::jsonb, true, 5),
  ('color', 'amber', 'Solar Amber', '{"hex":"#F59E0B"}'::jsonb, true, 6),
  ('color', 'navy', 'Club Navy', '{"hex":"#132448"}'::jsonb, true, 7),
  ('color', 'slate', 'Steel Grey', '{"hex":"#4B5563"}'::jsonb, true, 8),
  ('collar', 'crew', 'Crew Neck', '{}'::jsonb, true, 1),
  ('collar', 'v-neck', 'Sharp V-Neck', '{}'::jsonb, true, 2),
  ('collar', 'polo', 'Structured Collar', '{}'::jsonb, true, 3),
  ('sleeve', 'short-sleeve', 'Short Sleeve', '{}'::jsonb, true, 1),
  ('sleeve', 'long-sleeve', 'Long Sleeve', '{}'::jsonb, true, 2)
on conflict (category, option_key) do nothing;
