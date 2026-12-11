# TempBox — Temporary Email & Demo Inbox Platform

A production-ready, full-stack temporary email generator and real-time demo inbox platform built with **React + Vite + Tailwind CSS**, **Node.js + Express + Socket.IO**, and **MongoDB Atlas**.

## Key Features

- **Cryptographically Secure Aliases**: Generates unique disposable email addresses (`adjective.noun.hex@yourdomain`) paired with 256-bit secret access tokens (stored only as SHA-256 hashes).
- **Real Inbound Email Receiving**: Receives genuine emails through Resend's managed receiving domain at `POST /api/webhooks/inbound`, verifies Svix signatures, and fetches message bodies from Resend.
- **Intelligent OTP Detection**: Automatically extracts 4–8 digit verification codes from email subjects and bodies while filtering out phone numbers, dates, years, currency amounts, and invoice numbers.
- **Real-Time & Auto-Refresh Inbox**: Pushes new emails instantly over authenticated Socket.IO rooms, backed by a 5-second automatic polling fallback and manual refresh.
- **Automatic Expiration (TTL)**: MongoDB TTL indexes automatically purge expired email addresses and messages.
- **XSS-Safe Email Rendering**: Sanitizes incoming HTML on both the backend (`sanitize-html`) and frontend (`DOMPurify`) and renders HTML inside a locked-down sandboxed `<iframe>`.
- **Modern Responsive UI**: Mobile-first layout, light/dark mode, live `MM:SS` expiration countdown, dedicated OTP spotlight card, and one-click copy buttons.

## Folder Structure

```
temp-mail-platform/
├── .env.example
├── README.md
├── DEPLOYMENT.md
├── backend/
│   ├── package.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── socket/
│   └── tests/
│       └── runTests.js
└── frontend/
    ├── package.json
    ├── vercel.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── components/
        ├── hooks/
        ├── pages/
        └── services/
```

## Quick Local Setup

1. **Copy environment variables:**
   ```bash
   cp .env.example .env
   ```
   Fill in `MONGODB_URI`, `EMAIL_DOMAIN` (your Resend managed `*.resend.app` receiving domain), `EMAIL_PROVIDER_API_KEY`, `EMAIL_WEBHOOK_SECRET`, and `JWT_SECRET`.

2. **Start the Backend:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   Run unit tests:
   ```bash
   npm test
   ```

3. **Start the Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/email/generate` | Public (Rate-limited) | Generate a new temporary email & access token |
| `GET` | `/api/email/inbox/:email` | `Bearer <token>` | Fetch active messages for an inbox |
| `DELETE` | `/api/email/inbox/:email` | `Bearer <token>` | Delete all messages in an inbox |
| `GET` | `/api/email/message/:id` | `Bearer <token>` | Fetch a single message |
| `DELETE` | `/api/email/message/:id` | `Bearer <token>` | Delete a single message |
| `POST` | `/api/webhooks/inbound` | Webhook Signature | Receive & parse real inbound emails |
| `GET` | `/api/health` | Public | Health & MongoDB connection status |
