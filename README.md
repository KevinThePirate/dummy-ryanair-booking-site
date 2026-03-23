# ✈ RyanAir Practice Booking Site

A realistic flight-booking practice site for teaching computer basics to beginners. Looks and works like the real RyanAir website, but is completely safe — no real bookings, no charges.

## Features

- 🔵 **RyanAir-style UI** — matching colours, fonts, and layout
- 🔍 **Step 1: Search flights** — 50+ European airports, one-way or return, passenger selector
- ✈️ **Step 2: Choose flights** — 3 flight options with Value / Regular / Plus fare tiers and real pricing
- 👤 **Step 3: Passenger details** — name, date of birth, email, phone with form validation
- ✅ **Step 4: Booking confirmation** — booking reference, printable confirmation
- 📧 **Optional email** — sends a beautiful HTML confirmation email (requires free Resend account)
- 📱 **Fully responsive** — works on mobile, tablet, and desktop

---

## Deploying to Vercel (Free)

### Step 1 — Push to GitHub

1. Create a new repository on [github.com](https://github.com/new)
2. Open a terminal in this folder and run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ryanair-practice.git
git push -u origin main
```

### Step 2 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (free account)
2. Click **"Add New Project"**
3. Import your GitHub repository
4. Click **"Deploy"** — Vercel will automatically build and deploy it!

Your site will be live at `https://ryanair-practice.vercel.app` (or similar).

---

## Setting Up Email Confirmation (Optional)

The site works perfectly without email. If you want students to receive real confirmation emails:

### Step 1 — Get a free Resend account

1. Go to [resend.com](https://resend.com) and sign up for free
2. Free tier includes **3,000 emails/month** (100/day)
3. In the Resend dashboard, click **API Keys** → **Create API Key**
4. Copy the key (starts with `re_`)

### Step 2 — Add your domain (recommended)

To send to any email address (not just your own), you need to verify a sending domain:
1. In Resend, go to **Domains** → **Add Domain**
2. Add the DNS records shown to your domain registrar
3. Wait for verification (usually a few minutes)

### Step 3 — Add the API key to Vercel

1. In your Vercel project, go to **Settings** → **Environment Variables**
2. Add these variables:

| Variable | Value |
|----------|-------|
| `RESEND_API_KEY` | `re_your_key_here` |
| `RESEND_FROM_EMAIL` | `Booking Confirmation <bookings@yourdomain.com>` |

3. Click **Save** and **Redeploy**

> **Without a verified domain:** You can use `onboarding@resend.dev` as the from address, but emails can only be sent to the email address registered on your Resend account. Great for testing yourself!

---

## Running Locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000)

For email testing locally, create a `.env.local` file:
```
RESEND_API_KEY=re_your_api_key_here
RESEND_FROM_EMAIL=Booking Confirmation <bookings@yourdomain.com>
```

---

## Teaching Notes

This site is designed for elderly or beginner computer users. Each step teaches a different skill:

| Step | Skill practised |
|------|----------------|
| Search | Using dropdowns, date pickers, number inputs |
| Flights | Reading information, comparing options, clicking cards |
| Details | Typing into form fields, email validation |
| Confirmation | Reading confirmation screens, printing |

---

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Resend** (optional, for emails)
- **Vercel** (hosting)

All completely free!
