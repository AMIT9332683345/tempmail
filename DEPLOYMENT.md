# Deployment Guide — MongoDB Atlas, Mailgun, Render & Vercel

## 1. MongoDB Atlas Setup

1. Create a free or dedicated cluster in **MongoDB Atlas**.
2. Under **Database Access**, create a database user with `readWrite` permissions on the `tempbox` database.
3. Under **Network Access**, add your Render outbound IPs (or `0.0.0.0/0` if using dynamic Render IPs, secured by strong credentials and TLS).
4. Copy the connection string into `MONGODB_URI`:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tempbox?retryWrites=true&w=majority
   ```
5. Mongoose automatically creates the `expiresAt` TTL indexes (`expireAfterSeconds: 0`) on `email_addresses` and `messages` at startup.

## 2. Custom Domain, MX Records & Mailgun Inbound Routing

1. **Choose a dedicated subdomain** for temporary mail (e.g., `mail.yourdomain.com`) so it does not interfere with your root domain email.
2. **Add the domain in Mailgun** (`Sending` → `Domains` → `Add New Domain`).
3. **Configure DNS records** at your DNS provider (Cloudflare, Route53, Namecheap, etc.):
   - Add the **MX records** provided by Mailgun (typically `mxa.mailgun.org` priority `10` and `mxb.mailgun.org` priority `10`) for `mail.yourdomain.com`.
   - Add the **TXT (SPF)** and **DKIM** records if you also plan to send test emails from the domain.
4. **Create a Catch-All Inbound Route in Mailgun** (`Receiving` → `Create Route`):
   - **Expression Type:** `Match Recipient`
   - **Recipient:** `.*@mail.yourdomain.com`
   - **Action — Forward:** `https://<your-render-backend>.onrender.com/api/webhooks/inbound`
   - **Action — Store and notify:** Optional
   - **Priority:** `0`
5. **Copy your Webhook Signing Key:**
   - In Mailgun (`API Security` → `HTTP webhook signing key`), copy the signing key and set it as `EMAIL_WEBHOOK_SECRET` on Render.

## 3. Backend Deployment on Render

1. Push the repository to GitHub/GitLab.
2. In **Render**, create a new **Web Service** connected to your repository.
3. Configure service settings:
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add Environment Variables in Render:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGODB_URI=<your-atlas-uri>`
   - `FRONTEND_URL=https://<your-vercel-app>.vercel.app`
   - `BACKEND_URL=https://<your-render-backend>.onrender.com`
   - `EMAIL_PROVIDER_API_KEY=<your-mailgun-api-key>`
   - `EMAIL_WEBHOOK_SECRET=<your-mailgun-webhook-signing-key>`
   - `EMAIL_DOMAIN=mail.yourdomain.com`
   - `JWT_SECRET=<64-char-random-hex-secret>`
   - `INBOX_TTL_MINUTES=15`

## 4. Frontend Deployment on Vercel

1. In **Vercel**, import the same repository.
2. Configure project settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variables in Vercel:
   - `VITE_API_URL=https://<your-render-backend>.onrender.com`
   - `VITE_SOCKET_URL=https://<your-render-backend>.onrender.com`
4. Deploy. Update `FRONTEND_URL` on Render if Vercel assigns a custom domain.

## 5. End-to-End Verification Checklist

1. Visit `https://<your-render-backend>.onrender.com/api/health` and confirm `status: "ok"` and `database: "connected"`.
2. Open your Vercel frontend URL; confirm a unique `@mail.yourdomain.com` address is generated with a `15:00` countdown.
3. From an authorized email account (e.g., Gmail/Outlook), send a real email with subject `Your verification code is 482910` to the generated address.
4. Confirm the email appears in the inbox within seconds via Socket.IO, the `482910` OTP appears in the **Detected Verification Code** spotlight card, and **Copy OTP** works.
