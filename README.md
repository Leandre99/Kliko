# Kliko : boutique de produits numériques

Une boutique Next.js pour vendre des cartes cadeaux, des abonnements, des packs et des services. Les clients paient en Mobile Money (FedaPay), par carte (Stripe) ou sur WhatsApp. Les codes en stock sont livrés automatiquement, le reste est livré à la main depuis l'admin.

**Stack :** Next.js 15 (App Router) · Tailwind · Supabase (Postgres) · FedaPay · Stripe · Resend (e-mails, optionnel) · déploiement sur Vercel.

## Ce que fait le site

| Côté client | Côté admin (`/admin`) |
|---|---|
| Accueil, catalogue avec catégories et recherche, fiche produit | Liste des commandes, CA sur 30 jours, filtre « À livrer » |
| Panier enregistré dans le navigateur | Confirmer un paiement WhatsApp, annuler une commande |
| Paiement Mobile Money, carte ou WhatsApp | Livrer un article à la main (code, lien, instructions) : le client reçoit un e-mail |
| Page de suivi privée avec les codes et un bouton Copier | Créer, modifier, masquer et supprimer des produits |
| E-mail de livraison automatique | Stock de codes : coller 1 code par ligne, attribution automatique |

**Livraison automatique :** quand une commande est payée, chaque produit en mode `auto` prend des codes libres dans le stock. La réservation est atomique, donc un même code ne part jamais deux fois. S'il n'y a plus de stock, la commande reste « À livrer » : tu ajoutes des codes et tu cliques sur « Relancer la livraison auto ».

**Sécurité :** les prix sont recalculés côté serveur à partir de la base. Le paiement FedaPay est revérifié auprès de l'API FedaPay et le webhook Stripe est signé. Les tables Supabase sont fermées au public (RLS) et seul le serveur y accède.

## Deux boutiques, un seul code

La variable `NEXT_PUBLIC_MARKET` choisit la boutique :

| | `bj` (par défaut) | `fr` |
|---|---|---|
| Devise | FCFA | Euro (prix stockés en centimes) |
| Paiement | Numéro marchand MoMo, FedaPay, Stripe, WhatsApp | Stripe (carte, Apple Pay, Google Pay), WhatsApp |
| Accueil | Catalogue de produits | Composeur « 5 abonnements au choix » |
| Admin | Commandes, Produits, Stock | + **Packs** (services, durées, prix, paiement en 2 fois) |

Chaque boutique est un projet Vercel distinct qui pointe sur ce même dépôt, avec **sa propre base Supabase**.

**Paiement en 2 fois** : une durée cochée « 2 fois » dans `/admin/packs` se paie moitié à la commande et moitié 30 jours plus tard. Le client règle la 2e tranche depuis sa page de commande, par carte (Stripe, webhook `installment=2`) ou sur WhatsApp. Dans l'admin, une carte « 2e tranches à encaisser » signale les retards et un bouton permet de marquer une tranche payée à la main.

## Lancer en local

```bash
npm install
cp .env.example .env.local   # puis remplis les valeurs
npm run dev                  # http://localhost:3000
```

Sans Supabase, le site tourne en **mode démo**, avec un catalogue d'exemple et des commandes désactivées.

## Mettre en ligne (environ 30 min)

### 1. Supabase (base de données, gratuit)
1. Crée un projet sur supabase.com.
2. Va dans **SQL Editor**, colle tout `supabase/schema.sql` et lance-le. Les tables et 8 produits d'exemple sont créés.
3. Dans **Project settings > API**, copie l'URL du projet et la clé **service_role** (garde-la secrète).

### 2. Code sur GitHub
```bash
git init && git add . && git commit -m "Kliko"
gh repo create kliko --private --source=. --push
```

### 3. Vercel
1. Va sur vercel.com, puis **Add New > Project** et importe le dépôt.
2. Dans **Environment Variables**, ajoute toutes les variables de `.env.example` :
   - `NEXT_PUBLIC_SITE_URL` : l'URL finale (ex. `https://kliko.vercel.app` ou ton domaine)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` : ex. `22901XXXXXXXX`
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD` (solide) et `ADMIN_SECRET` (longue chaîne aléatoire : `openssl rand -hex 32`)
3. Clique sur **Deploy**. Pour un domaine perso, va dans **Settings > Domains**.

### 4 bis. Numéro marchand Mobile Money (sans commission d'agrégateur)
Ajoute `NEXT_PUBLIC_MOMO_MERCHANT` (ton numéro marchand) et `NEXT_PUBLIC_MOMO_MERCHANT_NAME` dans Vercel, puis redéploie. L'option « Mobile Money direct » apparaît en premier au panier.
Le client paie sur ton numéro puis saisit l'ID de transaction sur sa page de commande. Dans `/admin`, la commande apparaît en « Paiement à vérifier » : tu contrôles l'ID et le montant dans ton historique marchand, puis tu cliques sur « Confirmer le paiement ». La livraison part alors toute seule. Si `ADMIN_EMAIL` et Resend sont configurés, tu reçois un e-mail à chaque paiement déclaré.

### 4. FedaPay (Mobile Money)
1. Crée ton compte sur fedapay.com et commence en **sandbox**.
2. Copie ta clé secrète dans `FEDAPAY_SECRET_KEY` et mets `FEDAPAY_ENV=sandbox`.
3. Dans **Webhooks**, ajoute `https://TON-SITE/api/webhooks/fedapay` avec l'événement `transaction.approved`.
4. Une fois le compte validé, passe en clé live et mets `FEDAPAY_ENV=live`.

### 5. Stripe (cartes)
1. Copie la clé secrète dans `STRIPE_SECRET_KEY`.
2. Dans **Developers > Webhooks**, ajoute `https://TON-SITE/api/webhooks/stripe` avec l'événement `checkout.session.completed`, puis copie le *signing secret* dans `STRIPE_WEBHOOK_SECRET`.
3. Les montants sont envoyés en XOF. Vérifie dans ton tableau de bord Stripe que la devise est acceptée pour ton compte. Sinon, change `currency` dans `app/api/checkout/route.ts`.

### 6. E-mails (optionnel)
Crée un compte resend.com, vérifie ton domaine, puis remplis `RESEND_API_KEY` et `MAIL_FROM`. Sans ça, les clients retrouvent leurs codes sur leur page de suivi.

Après chaque changement de variables, redéploie (**Deployments > Redeploy**).

## Tester une commande de bout en bout
1. En sandbox FedaPay, ajoute un produit `auto` au panier et paie avec un numéro de test FedaPay.
2. Tu es renvoyé sur la page de suivi, et le code apparaît si le stock en contient un (ajoute-en dans `/admin/stock`).
3. Pour WhatsApp, commande, puis dans `/admin` ouvre la commande et clique sur « Confirmer le paiement ».

## Ce que tu peux vendre
Vends seulement ce que tu as le droit de revendre :
- des cartes cadeaux et recharges achetées chez des **distributeurs autorisés** (ex. Reloadly, Ding, grossistes agréés) ;
- des abonnements via les **programmes revendeur ou d'affiliation** officiels ;
- tes propres produits (templates, ebooks, formations) et tes services.

Les comptes partagés revendus, l'IPTV non licenciée et les comptes « premium » de source inconnue font bannir les comptes clients. Ils font aussi fermer les comptes FedaPay et Stripe, qui interdisent ce type de vente.

## Structure
```
app/(shop)/        pages publiques (accueil, catalogue, produit, panier, commande, aide, cgv)
app/admin/         espace admin + server actions
app/api/           checkout, retour FedaPay, webhooks FedaPay et Stripe, login admin
lib/               accès base, commandes et livraison, paiements, e-mails
supabase/schema.sql
```

À personnaliser avant la mise en ligne : `app/(shop)/cgv/page.tsx` (informations légales) et les horaires et la ville dans `components/Footer.tsx`.
