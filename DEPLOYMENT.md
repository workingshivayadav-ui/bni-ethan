# Deployment Guide

## ✅ Local Deployment (Working)
**URL:** http://localhost:8082
**Status:** ✅ Fully functional with all features

To run locally:
```bash
npm run dev
```

---

## Vercel Deployment (Issues)
**Attempted URL:** https://bni-ethan-main.vercel.app

❌ **Issue:** Vercel's free tier doesn't natively support TanStack Start's Node server.

**Solution Options:**

### Option 1: Use Railway (Recommended) ⭐
Railway natively supports Node.js apps and is very easy to set up:

1. Go to https://railway.app
2. Click "Start a New Project"
3. Select "Deploy from GitHub" (or upload your repo)
4. Connect your GitHub account
5. Select this repository
6. Railway will auto-detect the Node app
7. Add environment variables (optional):
   - `DATABASE_URL` - PostgreSQL connection string
   - `CLOUDINARY_CLOUD_NAME` - Your Cloudinary cloud name
   - `CLOUDINARY_API_KEY` - Your Cloudinary API key
   - `CLOUDINARY_API_SECRET` - Your Cloudinary API secret
8. Deploy!

**Railway gives you a free tier that's perfect for hobby projects.**

---

### Option 2: Use Fly.io
Similar to Railway, great for Node apps:

1. Install fly CLI: https://fly.io/docs/getting-started/installing-flyctl/
2. Run: `flyctl launch`
3. Follow the prompts
4. Deploy: `flyctl deploy`

---

### Option 3: Use Render.com
Easy Node.js hosting:

1. Go to https://render.com
2. Create new Web Service
3. Connect GitHub
4. Select this repo
5. Set Build Command: `npm run build`
6. Set Start Command: `npm start`
7. Deploy!

---

## Current Status

✅ **Local:** Working perfectly  
✅ **Database:** JSON fallback operational (ready for PostgreSQL)  
✅ **Cloudinary:** Integrated and ready  
✅ **Features:** All working (form, roster, CSV export)

---

## Recommended Next Steps

1. **For Development:** Keep using local (`npm run dev`)
2. **For Staging/Testing:** Use Railway (free tier)
3. **For Production:** Upgrade to Railway paid plan or similar

---

## Environment Variables Needed for Deployment

Create a `.env.production` file or add to your hosting provider:

```env
# Database (optional - will use JSON fallback if not set)
DATABASE_URL="postgres://user:password@host:port/dbname"

# Cloudinary (optional - images will store as base64 if not set)
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
```

---

## Quick Deploy to Railway

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

Then visit the generated URL!
