-- Kliko : schéma de base de données (à coller dans Supabase > SQL Editor)

create extension if not exists pgcrypto;

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null default 'Divers',
  tagline text,
  description text,
  price integer not null check (price >= 0),          -- en FCFA
  compare_price integer,                               -- prix barré (optionnel)
  duration_label text,                                 -- ex. "1 mois", "12 mois"
  includes text[],                                     -- services inclus dans un pack
  delivery_mode text not null default 'manual' check (delivery_mode in ('auto','manual')),
  color text not null default '#1F3BFF',
  badge text,
  featured boolean not null default false,
  active boolean not null default true,
  sort integer not null default 100,
  created_at timestamptz not null default now()
);

-- Mise à jour d'une base créée avant l'ajout des packs
alter table products add column if not exists includes text[];

-- Stock de codes pour la livraison automatique
create table if not exists codes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  content text not null,
  order_id uuid,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists codes_free_idx on codes(product_id) where order_id is null;

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  access_token text not null default encode(gen_random_bytes(16), 'hex'),
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  payment_method text not null check (payment_method in ('fedapay','stripe','whatsapp','momo')),
  payment_ref text,
  status text not null default 'pending' check (status in ('pending','paid','delivered','cancelled')),
  total integer not null,
  note text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  delivered_at timestamptz
);

-- Ajout du paiement direct sur numéro marchand (bases créées avant)
alter table orders drop constraint if exists orders_payment_method_check;
alter table orders add constraint orders_payment_method_check check (payment_method in ('fedapay','stripe','whatsapp','momo'));

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  name text not null,
  unit_price integer not null,
  quantity integer not null check (quantity > 0),
  delivery_mode text not null,
  delivered boolean not null default false,
  delivery_content text
);

-- Réserve atomiquement des codes libres pour une commande
create or replace function claim_codes(p_product_id uuid, p_qty int, p_order_id uuid)
returns setof codes
language plpgsql
set search_path = public
as $$
begin
  return query
  update codes c set order_id = p_order_id, used_at = now()
  where c.id in (
    select id from codes
    where product_id = p_product_id and order_id is null
    order by created_at
    limit p_qty
    for update skip locked
  )
  returning c.*;
end;
$$;

revoke execute on function claim_codes(uuid, int, uuid) from public, anon, authenticated;

-- Le site n'utilise que la clé service_role côté serveur : on ferme l'accès public.
alter table products enable row level security;
alter table codes enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Produits d'exemple (modifie-les ou supprime-les depuis /admin)
insert into products (slug, name, category, tagline, description, price, compare_price, duration_label, delivery_mode, color, badge, featured, sort) values
('carte-google-play-10', 'Carte Google Play 10 $', 'Cartes cadeaux', 'Applis, jeux et abonnements Android', 'Code officiel Google Play à saisir dans le Play Store. Livré par e-mail dès le paiement.', 6900, null, 'Code unique', 'auto', '#19C37D', 'Livraison instantanée', true, 10),
('carte-psn-20', 'Carte PlayStation 20 $', 'Gaming', 'Jeux, PS Plus et contenus PSN', 'Carte prépayée PlayStation Store, région US. Vérifie la région de ton compte avant d''acheter.', 13500, null, 'Code unique', 'auto', '#1F3BFF', null, true, 20),
('recharge-steam-20', 'Recharge Steam 20 $', 'Gaming', 'Ajoute des fonds à ton portefeuille Steam', 'Code Steam officiel. Utilisable sur ton compte quelle que soit ta région.', 13900, null, 'Code unique', 'auto', '#0E0E10', null, false, 30),
('canva-pro-config', 'Canva Pro : activation accompagnée', 'Outils pro', 'On active ton Canva Pro sur ton propre compte', 'Tu gardes ton compte et tes designs. On t''accompagne pour souscrire à l''offre officielle au meilleur tarif et on configure ton kit de marque.', 7500, 9900, '1 mois', 'manual', '#7B3BFF', 'Populaire', true, 40),
('pack-templates-instagram', 'Pack 120 templates Instagram', 'Packs créatifs', 'Posts et stories prêts à personnaliser', '120 modèles Canva modifiables pour commerces, coachs et marques. Lien d''accès livré automatiquement.', 4900, 9900, 'Accès à vie', 'auto', '#FF5A4E', '-50 %', true, 50),
('formation-pub-facebook', 'Formation : pub Facebook rentable', 'Formations', 'De zéro à ta première campagne qui vend', '12 vidéos, fichiers de ciblage et checklists. Accès envoyé par e-mail.', 15000, 25000, 'Accès à vie', 'manual', '#FFC700', null, true, 60),
('site-vitrine-express', 'Site vitrine express', 'Services', 'Ton site pro en ligne en 72 h', 'Une page d''accueil, tes services, contact WhatsApp et Google Maps. Nom de domaine en option.', 45000, null, 'Livré en 72 h', 'manual', '#0B8F87', null, false, 70),
('carte-apple-25', 'Carte App Store & iTunes 25 $', 'Cartes cadeaux', 'Applis, iCloud+, Apple Music', 'Carte cadeau Apple officielle, région US.', 17000, null, 'Code unique', 'auto', '#E11D74', null, false, 80)
on conflict (slug) do nothing;

-- Packs multi-abonnements (activés sur les propres comptes des clients, livraison manuelle).
-- Prix d'exemple : ajuste-les selon ton coût réel + ta marge.
insert into products (slug, name, category, tagline, description, price, duration_label, delivery_mode, color, badge, featured, sort, includes) values
('pack-total-5-en-1', 'Pack Total 5 en 1', 'Packs abonnements', 'Streaming, musique et les deux meilleures IA', 'Les 5 abonnements officiels activés sur tes propres comptes et payés pour toi pendant 1 mois. Tu paies une seule fois en Mobile Money, on s''occupe du reste. Aucun mot de passe demandé.', 39900, '1 mois', 'manual', '#0E0E10', 'Le plus complet', true, 1, array['Netflix Standard','Prime Video','Spotify Premium','ChatGPT Plus','Claude Pro']),
('pack-streaming', 'Pack Streaming', 'Packs abonnements', 'Films, séries et musique sans carte bancaire', 'Netflix, Prime Video et Spotify Premium activés sur tes comptes pour 1 mois.', 14900, '1 mois', 'manual', '#E50914', null, true, 2, array['Netflix Standard','Prime Video','Spotify Premium']),
('pack-duo-ia', 'Pack Duo IA', 'Packs abonnements', 'ChatGPT Plus et Claude Pro pour bosser 2x plus vite', 'Les deux assistants IA en version payante, activés sur tes propres comptes pour 1 mois.', 27900, '1 mois', 'manual', '#1F3BFF', 'Étudiants et pros', true, 3, array['ChatGPT Plus','Claude Pro']),
('pack-createur', 'Pack Créateur', 'Packs abonnements', 'L''IA, le design et la musique pour créer', 'ChatGPT Plus, Canva Pro et Spotify Premium activés sur tes comptes pour 1 mois.', 21900, '1 mois', 'manual', '#7B3BFF', null, false, 4, array['ChatGPT Plus','Canva Pro','Spotify Premium'])
on conflict (slug) do nothing;

-- Catalogue « livré par code ou lien » (déc. 2026) : les packs qui exigent une carte bancaire
-- sur le compte du client sont masqués ; Claude Pro attend la réouverture des cadeaux Anthropic.
update products set active = false, featured = false
where slug in ('pack-total-5-en-1','pack-streaming','pack-duo-ia','pack-createur','canva-pro-config');

insert into products (slug, name, category, tagline, description, price, duration_label, delivery_mode, color, badge, featured, active, sort) values
('netflix-carte-25', 'Netflix : carte cadeau 25 $', 'Streaming', 'Environ 3 mois de Netflix Standard au Bénin', 'Code officiel en dollars à saisir sur netflix.com/redeem, sur ton propre compte. Ton compte doit être facturé en dollars US (c''est le cas au Bénin). Aucun mot de passe à donner. Le solde paie tes mois Netflix jusqu''à épuisement.', 18900, 'Env. 3 mois', 'auto', '#E50914', 'Par code', true, true, 1),
('netflix-carte-50', 'Netflix : carte cadeau 50 $', 'Streaming', 'Environ 6 mois de Netflix Standard au Bénin', 'Code officiel en dollars à saisir sur netflix.com/redeem, sur ton propre compte. Ton compte doit être facturé en dollars US (c''est le cas au Bénin). Aucun mot de passe à donner.', 36900, 'Env. 6 mois', 'auto', '#B20710', 'Meilleur prix', true, true, 2),
('claude-pro-cadeau-1-mois', 'Claude Pro : abonnement cadeau 1 mois', 'IA', 'Le lien cadeau officiel, activé sur ton compte', 'Lien cadeau officiel Anthropic à activer sur claude.ai/gift/redeem. Aucune carte bancaire ni mot de passe. Bientôt disponible.', 14900, '1 mois', 'auto', '#D97757', 'Bientôt', false, false, 3)
on conflict (slug) do nothing;

-- IA livrée par code Rewarble (carte Visa virtuelle dédiée au service, activée par le client sur son compte)
insert into products (slug, name, category, tagline, description, price, compare_price, duration_label, delivery_mode, color, badge, featured, active, sort, includes) values
('chatgpt-plus-1-mois', 'ChatGPT Plus : 1 mois', 'IA', 'Sans carte bancaire, sur ton propre compte', 'Tu reçois un code Rewarble de 25 $. Tu l''actives sur rewarble.com/redeem : il devient une carte Visa virtuelle à ton nom, que tu ajoutes dans ChatGPT (Paramètres > Abonnement) pour passer à Plus. Ton compte reste à toi, aucun mot de passe à donner. Pense à annuler le renouvellement si tu ne recharges pas la carte.', 18900, null, '1 mois', 'auto', '#10A37F', 'Le plus demandé', true, true, 3, null),
('chatgpt-plus-3-mois', 'ChatGPT Plus : 3 mois', 'IA', 'Trois mois de ChatGPT Plus d''un coup', 'Code Rewarble de 75 $ qui devient une carte Visa virtuelle rechargeant ton abonnement ChatGPT Plus pendant environ 3 mois. Activation sur ton propre compte, sans mot de passe.', 52900, 56700, '3 mois', 'auto', '#0B7A5E', 'Économise 3 800 F', true, true, 4, null),
('midjourney-25', 'Midjourney : carte 25 $', 'IA', 'Environ 2 mois de Midjourney Basic pour créer des visuels', 'Code Rewarble de 25 $ qui devient une carte Visa virtuelle pour payer Midjourney sur ton propre compte (environ 2 mois de forfait Basic à 10 $).', 18900, null, 'Env. 2 mois', 'auto', '#1B1B3A', null, true, true, 5, null),
('pack-ia-createur', 'Pack IA Créateur', 'IA', 'ChatGPT Plus 1 mois + Midjourney 25 $', 'Les deux outils pour écrire et créer des visuels pros : un code Rewarble ChatGPT 25 $ et un code Rewarble Midjourney 25 $, livrés ensemble.', 35900, 37800, '1 à 2 mois', 'manual', '#5B2EFF', 'Pack', true, true, 6, array['ChatGPT Plus 1 mois','Midjourney 25 $'])
on conflict (slug) do nothing;

-- Pack composé et paiement en 2 fois : voir aussi supabase/pack.sql

alter table orders add column if not exists installments int not null default 1;
alter table orders add column if not exists second_due int not null default 0;          -- montant de la 2e tranche restant à payer
alter table orders add column if not exists second_due_at timestamptz;                   -- échéance de la 2e tranche
alter table orders add column if not exists second_paid_at timestamptz;
alter table orders add column if not exists second_payment_ref text;

create table if not exists pack_services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  detail text,                                   -- ex. "Standard avec pub", "Ligue 1+ inclus"
  color text not null default '#1F3BFF',
  active boolean not null default true,
  sort integer not null default 100,
  created_at timestamptz not null default now()
);

create table if not exists pack_durations (
  id uuid primary key default gen_random_uuid(),
  months integer not null check (months > 0),
  label text not null,
  price integer not null check (price >= 0),     -- unités mineures (centimes en euros)
  compare_price integer,
  allow_two_installments boolean not null default false,
  badge text,
  active boolean not null default true,
  sort integer not null default 100,
  created_at timestamptz not null default now()
);

alter table pack_services enable row level security;
alter table pack_durations enable row level security;
