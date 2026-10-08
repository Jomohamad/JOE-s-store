-- Small starter catalog. Records live in PostgreSQL and are editable from /admin.
insert into public.categories (name, slug, description, sort_order) values
  ('Game Currency', 'game-currency', 'Digital credits and in-game currency.', 10),
  ('Gift Cards', 'gift-cards', 'Digital gift cards and redeemable game credit.', 20),
  ('Battle Pass', 'battle-pass', 'Season passes and progression packs.', 30)
on conflict (slug) do update set name = excluded.name, description = excluded.description, sort_order = excluded.sort_order;

insert into public.games (name, slug, description, cover_url, platform, is_featured, category_id, sort_order)
select v.name, v.slug, v.description, v.cover_url, v.platform, v.is_featured, c.id, v.sort_order
from (values
  ('VALORANT', 'valorant', 'Valorant Points for your next match.', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1000&q=85', 'PC', true, 'game-currency', 10),
  ('Fortnite', 'fortnite', 'V-Bucks and seasonal content.', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=85', 'PC · Console', true, 'game-currency', 20),
  ('Roblox', 'roblox', 'Robux and Roblox digital cards.', 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1000&q=85', 'PC · Console · Mobile', true, 'gift-cards', 30)
) as v(name, slug, description, cover_url, platform, is_featured, category_slug, sort_order)
join public.categories c on c.slug = v.category_slug
on conflict (slug) do update set name = excluded.name, description = excluded.description, cover_url = excluded.cover_url, platform = excluded.platform, category_id = excluded.category_id, sort_order = excluded.sort_order;

insert into public.products (game_id, category_id, name, slug, description, currency_amount, price, compare_at_price, image_url, region, platform)
select g.id, c.id, v.name, v.slug, v.description, v.amount, v.price, v.compare_at_price, g.cover_url, 'Global', g.platform
from (values
  ('valorant', 'game-currency', 'Valorant Points', 'valorant-475-vp', 'Valorant Points digital top-up.', '475 VP', 4.99::numeric, null::numeric),
  ('valorant', 'game-currency', 'Valorant Points', 'valorant-1000-vp', 'Valorant Points digital top-up.', '1000 VP', 9.99::numeric, 12.99::numeric),
  ('fortnite', 'game-currency', 'Fortnite V-Bucks', 'fortnite-1000-v-bucks', 'V-Bucks digital top-up.', '1,000 V-Bucks', 8.99::numeric, null::numeric),
  ('fortnite', 'battle-pass', 'Fortnite Battle Pass', 'fortnite-battle-pass', 'Season pass for Fortnite.', 'Battle Pass', 9.99::numeric, null::numeric),
  ('roblox', 'gift-cards', 'Roblox Gift Card', 'roblox-800-robux', 'Roblox digital credit.', '800 Robux', 9.99::numeric, null::numeric)
) as v(game_slug, category_slug, name, slug, description, amount, price, compare_at_price)
join public.games g on g.slug = v.game_slug
join public.categories c on c.slug = v.category_slug
on conflict (slug) do update set name = excluded.name, description = excluded.description, currency_amount = excluded.currency_amount, price = excluded.price, compare_at_price = excluded.compare_at_price, category_id = excluded.category_id;
