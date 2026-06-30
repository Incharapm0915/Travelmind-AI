# TravelMind AI — Setup Guide

## Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)
- OpenAI API key
- Mapbox account (for maps)
- OpenWeatherMap API key (free tier)

---

## 1. Backend Setup

```bash
cd backend
npm install

# Copy and fill in env vars
cp .env.example .env
# Edit .env with your keys

npm run dev
# Backend runs at http://localhost:5000
```

**Required .env values:**
- `MONGODB_URI` — your MongoDB Atlas connection string
- `JWT_SECRET` — any random 32+ char string
- `OPENAI_API_KEY` — from platform.openai.com

---

## 2. Frontend Setup

```bash
cd frontend
npm install

# Copy and fill env
cp .env.example .env.local
# Set VITE_MAPBOX_TOKEN if you have one

npm run dev
# Frontend runs at http://localhost:5173
```

---

## 3. Getting API Keys

| Service | URL | Free Tier |
|---------|-----|-----------|
| OpenAI | platform.openai.com | Pay per use (~$5 credit) |
| MongoDB Atlas | cloud.mongodb.com | 512MB free |
| Mapbox | mapbox.com | 50K loads/month free |
| OpenWeatherMap | openweathermap.org | 60 calls/min free |

---

## 4. Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Push to GitHub, import in vercel.com
# Set env vars in Vercel dashboard
```

### Backend → Render
```bash
# Push to GitHub
# Create new Web Service on render.com
# Set build command: npm install
# Set start command: npm start
# Add all .env vars in Render dashboard
```

---

## 5. Project Structure

```
travelmind-ai/
├── backend/
│   ├── src/
│   │   ├── config/       # DB connection
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/   # Auth, errors
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # Express routers
│   │   ├── services/     # AI, PDF, Socket
│   │   └── utils/        # Logger
│   └── server.js
│
└── frontend/
    └── src/
        ├── components/   # Reusable UI
        ├── context/      # Auth, Trip state
        ├── pages/        # Route pages
        ├── services/     # API client
        └── utils/        # Helpers
```

---

## 6. Key Features Implementation

| Feature | Tech |
|---------|------|
| AI Itinerary | OpenAI GPT-4o + streaming |
| Auth | JWT + bcrypt |
| Realtime | Socket.io |
| PDF Export | Puppeteer |
| Maps | Mapbox GL JS |
| Budget Charts | Recharts |
| OCR Receipts | Tesseract.js |
| Weather | OpenWeatherMap API |
| Voice | Web Speech API |
| PWA | Vite PWA plugin |

---

## 7. Demo Credentials (add manually)

After backend runs, create a test user via `/api/auth/register` or use the signup page.
