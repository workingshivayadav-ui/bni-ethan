# BNI Ethan - Setup Guide

## Overview
This app is configured with **PostgreSQL** as the database and **Cloudinary** for image storage. Follow these steps to get everything set up.

---

## Step 1: Cloudinary Setup (Required)

### 1.1 Create a Cloudinary Account
1. Go to https://cloudinary.com/users/register/free
2. Sign up with your email (free tier available)
3. Complete email verification

### 1.2 Get Cloudinary Credentials
1. Log in to your Cloudinary Dashboard
2. Look for these three values in the dashboard:
   - **Cloud Name** - Unique identifier (e.g., "dh1234567")
   - **API Key** - Your API key
   - **API Secret** - Your API secret (keep this private!)

### 1.3 Add Credentials to `.env`
Update the `.env` file in the project root:

```env
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

**Test:** Run the app and upload a member photo. The image should be stored on Cloudinary instead of in the database.

---

## Step 2: PostgreSQL Setup (Optional but Recommended)

The app currently uses a **JSON file** (`members-db.json`) as a fallback database. For production, you should use PostgreSQL.

### Option A: Docker + PostgreSQL (Recommended)

**Prerequisites:** Install [Docker Desktop](https://www.docker.com/products/docker-desktop)

#### 1. Start PostgreSQL
```bash
docker-compose up -d postgres
```

This creates a PostgreSQL container with:
- Database: `bni_ethan`
- User: `postgres`
- Password: `password`
- Port: `5432`

#### 2. Create the Database Table
The app will auto-create the table on first connection. If you want to create it manually:

```sql
CREATE TABLE public.bni_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  first_name VARCHAR(60) NOT NULL,
  last_name VARCHAR(60) NOT NULL,
  profession VARCHAR(120) NOT NULL,
  tagline VARCHAR(120),
  company VARCHAR(160) NOT NULL,
  website VARCHAR(300),
  services TEXT[] NOT NULL,
  referral VARCHAR(400),
  service_area VARCHAR(160),
  mobile VARCHAR(30) NOT NULL,
  email VARCHAR(160) NOT NULL,
  address VARCHAR(400),
  whatsapp VARCHAR(30),
  linkedin VARCHAR(300),
  notes VARCHAR(600),
  photo_data_url TEXT,
  attachments JSONB DEFAULT '[]'
);

CREATE INDEX idx_members_email ON public.bni_members(email);
CREATE INDEX idx_members_created_at ON public.bni_members(created_at DESC);
```

#### 3. Update `.env`
The `DATABASE_URL` in `.env` is already configured for local PostgreSQL:

```env
DATABASE_URL="postgres://postgres:password@localhost:5432/bni_ethan?sslmode=disable"
```

**Test:** 
```bash
npm run dev
```
The server will log: "✅ Connected to PostgreSQL"

### Option B: Cloud PostgreSQL (Alternative)

If you don't want to install Docker:

1. **Neon.tech** (easiest):
   - Go to https://neon.tech
   - Create free account
   - Create new project → Copy connection string
   - Paste into `.env` as `DATABASE_URL`

2. **Railway** (also free):
   - Go to https://railway.app
   - Connect GitHub or use email signup
   - Create PostgreSQL database
   - Copy connection string to `.env`

3. **Supabase** (also works):
   - Go to https://supabase.com
   - Create project
   - Copy PostgreSQL URI to `.env`

---

## Step 3: Run the App

### Start Development Server
```bash
npm install  # if needed
npm run dev
```

The app will:
1. Try to connect to PostgreSQL (from `DATABASE_URL`)
2. Fall back to JSON file database if PostgreSQL is unavailable
3. All images will upload to Cloudinary automatically

### Test the Flow
1. Navigate to http://localhost:8081
2. Submit a member form with a photo
3. Photo should be stored on Cloudinary
4. Member data stored in PostgreSQL (or JSON file)
5. View roster to confirm

---

## Environment Variables

Create a `.env` file in the project root:

```env
# Database (PostgreSQL connection string)
DATABASE_URL="postgres://postgres:password@localhost:5432/bni_ethan?sslmode=disable"

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

---

## Troubleshooting

### "Could not upload image"
- Check Cloudinary credentials in `.env`
- Images will fall back to base64 if Cloudinary fails
- Check browser console for errors

### "PostgreSQL connection failed"
- Ensure `docker-compose up -d postgres` is running
- Or use cloud PostgreSQL option (Neon, Railway, Supabase)
- App will automatically use JSON fallback

### "Member form not submitting"
- Check that `.env` file exists in project root
- Ensure Cloudinary credentials are correct
- Check server logs for errors: `npm run dev`

### "Roster shows 0 members after restart"
- If using JSON database, `members-db.json` may be reset
- Use PostgreSQL for persistent data
- Check that `members-db.json` exists in project root

---

## Production Deployment

When deploying to production:

1. **Use cloud PostgreSQL** (not JSON file)
   - Neon, Railway, or Supabase recommended
   - Add `DATABASE_URL` as environment variable on your host

2. **Use Cloudinary**
   - Required for image storage on production
   - Images won't work properly without it

3. **Environment variables**
   - Set `CLOUDINARY_*` and `DATABASE_URL` on your hosting platform
   - Never commit `.env` to version control

---

## File Structure

```
project/
├── src/lib/
│   ├── cloudinary.ts           # Cloudinary upload/delete functions
│   ├── api/members.functions.ts # API endpoints (using Cloudinary)
│   └── lovable/database.ts     # Database layer (PostgreSQL + fallback)
├── .env                         # Environment variables
├── docker-compose.yml          # PostgreSQL Docker config
└── members-db.json            # JSON fallback database (auto-created)
```

---

## Next Steps

1. ✅ Configure Cloudinary (free account)
2. ✅ Choose: Docker PostgreSQL OR cloud PostgreSQL
3. ✅ Run `npm run dev` and test the flow
4. ✅ Deploy to production when ready

**Questions?** Check the console logs or test with a simple member form submission.
