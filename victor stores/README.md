# Victor Stores

Minimal full-stack e-commerce scaffold for Victor Peter.

Features implemented:
- Admin seeding (Victor Peter) from env vars
- User signup/login with email/SMS verification code
- Seller product uploads with live pictures (stored in `public/uploads`)
- Searchable product list and product pages
- Order creation and WhatsApp notification to Victor via Twilio
- Admin routes to view users/products/orders

Quick start

1. Install dependencies

```powershell
cd "c:\Users\GTECH-COMUTER'S\victor stores"
npm install
```

2. Create an `.env` from `.env.example` and fill values (MongoDB URI, JWT secret, Twilio creds, SMTP if used).

3. Start the server (development):

```powershell
npm run dev
```

4. Open http://localhost:4000 in your browser.

Admin (Victor Peter)
- Set `VICTOR_ADMIN_EMAIL` and `VICTOR_ADMIN_PASSWORD` in `.env`. The server will seed the admin user at startup.

WhatsApp orders
- Configure Twilio credentials and `TWILIO_WHATSAPP_FROM` and `VICTOR_WHATSAPP_NUMBER` (format: `whatsapp:+123...`). The server will send a WhatsApp message when an order is placed.

Notes
- Images are stored on disk under `public/uploads`.
- This is a minimal scaffold intended as a starting point; further hardening, file storage (S3), payments, and production deployment steps recommended.
