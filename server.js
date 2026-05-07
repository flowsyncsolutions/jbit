import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import Stripe from 'stripe';

const app = express();
const port = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, 'public');
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

const services = {
  website: {
    name: 'Custom Website',
    description: 'A polished business website built around your brand, services, and lead flow.',
    amount: 150000
  },
  application: {
    name: 'Custom Application',
    description: 'A custom web app or internal tool designed for your workflow and users.',
    amount: 250000
  }
};

app.use(express.json({ limit: '32kb' }));
app.use(express.static(publicDir));

app.get('/', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.get('/success.html', (_req, res) => {
  res.sendFile(path.join(publicDir, 'success.html'));
});

app.get('/api/services', (_req, res) => {
  res.json({
    services: Object.entries(services).map(([id, service]) => ({
      id,
      name: service.name,
      description: service.description,
      amount: service.amount,
      currency: 'usd'
    }))
  });
});

app.post('/api/create-checkout-session', async (req, res) => {
  const { selectedServices, businessName, email, projectNotes } = req.body || {};

  if (!Array.isArray(selectedServices) || selectedServices.length === 0) {
    return res.status(400).json({ error: 'Choose at least one service.' });
  }

  const uniqueIds = [...new Set(selectedServices)];
  const selected = uniqueIds.map((id) => services[id]).filter(Boolean);

  if (selected.length !== uniqueIds.length) {
    return res.status(400).json({ error: 'One or more selected services are invalid.' });
  }

  if (!stripe) {
    return res.status(500).json({
      error: 'Stripe is not configured. Add STRIPE_SECRET_KEY to .env before taking payments.'
    });
  }

  const origin = (process.env.SITE_URL || req.get('origin') || `http://localhost:${port}`).replace(/\/$/, '');

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: typeof email === 'string' && email.includes('@') ? email : undefined,
      line_items: selected.map((service) => ({
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: service.amount,
          product_data: {
            name: service.name,
            description: service.description
          }
        }
      })),
      metadata: {
        selected_services: uniqueIds.join(','),
        business_name: String(businessName || '').slice(0, 500),
        project_notes: String(projectNotes || '').slice(0, 500)
      },
      success_url: `${origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=cancelled`
    });

    return res.json({ url: session.url });
  } catch (error) {
    console.error('Stripe checkout session failed:', error);
    return res.status(500).json({
      error: 'Unable to start checkout right now. Please try again.'
    });
  }
});

export default app;

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`JBIT checkout page running at http://localhost:${port}`);
  });
}
