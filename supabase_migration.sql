-- Run this once in your Supabase SQL Editor to store Brand, Pattern, and Sets
-- directly inside your main `items` table for rock-solid cross-device syncing.
--
-- The app automatically detects these columns on load:
--   • Before running this script: keeps working via `app_state` with zero errors.
--   • After running this script: reads & writes `brand`, `pattern`, and `set_id`
--     directly on each item row.

alter table public.items
  add column if not exists brand text,
  add column if not exists pattern text,
  add column if not exists set_id text;

create index if not exists items_set_id_idx on public.items (set_id);

-- Backfill existing Brand values from app_state
update public.items i
set brand = b.value
from public.app_state s,
     jsonb_each_text(s.value) as b(key, value)
where s.key = 'item_brands'
  and i.id::text = b.key
  and (i.brand is null or i.brand = '');

-- Backfill existing Pattern values from app_state
update public.items i
set pattern = p.value
from public.app_state s,
     jsonb_each_text(s.value) as p(key, value)
where s.key = 'item_patterns'
  and i.id::text = p.key
  and (i.pattern is null or i.pattern = '');

-- Backfill existing Set membership IDs from app_state
update public.items i
set set_id = g.key
from public.app_state s,
     jsonb_each(s.value) as g(key, val),
     jsonb_array_elements_text(coalesce(g.val -> 'itemIds', '[]'::jsonb)) as member_id
where s.key = 'item_sets'
  and i.id::text = member_id
  and (i.set_id is null or i.set_id = '');
