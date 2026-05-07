# JBIT service checkout

A small Express app for selling custom website and custom application project deposits through Stripe Checkout.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

## Stripe setup

1. Create or open your Stripe account.
2. Copy a test secret key from Stripe Developers > API keys.
3. Put it in `.env`:

```bash
STRIPE_SECRET_KEY=sk_test_your_key_here
SITE_URL=http://localhost:3000
PORT=3000
```

The browser never receives the secret key. The page posts selected services to `/api/create-checkout-session`, and `server.js` creates the hosted Stripe Checkout session.

## Change pricing

Edit the `services` object in `server.js`.

Amounts are in cents:

```js
amount: 150000 // $1,500
```

## Deploy

Set these environment variables with your host:

```bash
STRIPE_SECRET_KEY=sk_live_your_live_key
SITE_URL=https://your-domain.com
PORT=3000
```

Use `npm start` as the start command.

## Deploy with GitHub and Vercel

Initialize Git, commit the project, and push it to a new GitHub repository:

```bash
git init
git add .
git commit -m "Initial JBIT checkout site"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

Then in Vercel:

1. Click Add New > Project.
2. Import the GitHub repository.
3. Keep the detected project settings unless you need to override them.
4. Add environment variables:

```bash
STRIPE_SECRET_KEY=sk_test_or_live_key
SITE_URL=https://your-vercel-domain.vercel.app
```

5. Deploy.
6. After deployment, update `SITE_URL` to your final production domain if you connect a custom domain.

Every push to `main` will trigger a new production deployment. Pull requests create preview deployments.
