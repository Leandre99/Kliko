-- Pack « compose tes 5 abonnements » + paiement en 2 fois.
-- À exécuter après schema.sql (déjà inclus dans schema.sql pour une nouvelle base).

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
