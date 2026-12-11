# Deployment Guide — MongoDB Atlas, Resend, Render & Vercel

## 1. MongoDB Atlas Setup

1. Create a free or dedicated cluster in **MongoDB Atlas**.
2. Under **Database Access**, create a database user with `readWrite` permissions on the `tempbox` database.
3. Under **Network Access**, add your Render outbound IPs (or `0.0.0.0/0` if using dynamic Render IPs, secured by strong credentials and TLS).
4. Copy the connection string into `MONGODB_URI`:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/tempbox?retryWrites=true&w=majority
   ```
5. Mongoose automatically creates the `expiresAt` TTL indexes (`expireAfterSeconds: 0`) on `email_addresses` and `messages` at startup.

## 2. Resend Inbound Email Setup (No Custom Domain Required)

1. In Resend, open **Emails → Receiving → Receiving address** and copy the managed `*.resend.app` receiving domain. Use this as `EMAIL_DOMAIN`; no custom domain or DNS records are needed.
2. Create an API key in **API Keys** with receiving email read access and save it as `EMAIL_PROVIDER_API_KEY`.
3. Open **Webhooks → Add Webhook**, set endpoint to `https://<your-render-backend>.onrender.com/api/webhooks/inbound`, and subscribe to `email.received`.
4. Copy the webhook signing secret (`whsec_...`) into `EMAIL_WEBHOOK_SECRET`.
5. The webhook endpoint verifies the Svix signature over the raw request body and fetches full message content from Resend's receiving API.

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
   - `EMAIL_PROVIDER_API_KEY=re_<your-resend-api-key>`
   - `EMAIL_WEBHOOK_SECRET=whsec_<your-resend-signing-secret>`
   - `EMAIL_DOMAIN=<your-managed-id>.resend.app`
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
2. Open your Vercel frontend URL; confirm a unique address at your managed `@<id>.resend.app` domain is generated with a `15:00` countdown.
3. From Gmail/Outlook, send a real email with subject `Your verification code is 482910` to the generated address.
4. In Resend Receiving, confirm the email and `email.received` webhook delivery succeed.
5. Confirm the backend fetches the email body, the message appears via Socket.IO, and OTP `482910` appears in the **Detected Verification Code** card.
