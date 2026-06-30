# TravelMind AI

An AI-powered trip planning web app that helps users plan, manage, and collaborate on travel itineraries — with real-time chat, budget tracking, map views, and PDF exports.

---

## Features

- **AI Trip Planner** — Generate full itineraries using Groq AI with streaming responses
- **Interactive Maps** — Visualize destinations with Mapbox GL JS and Leaflet
- **Budget Analytics** — Track expenses, categorize spending, view charts with Recharts
- **AI Chat Assistant** — Real-time travel Q&A powered by Groq
- **Group Trips** — Invite collaborators, share itineraries, split costs
- **PDF Export** — Download trip plans as PDFs via Puppeteer
- **Receipt OCR** — Scan receipts using Tesseract.js
- **Weather Integration** — Live weather data for destinations via OpenWeatherMap
- **Real-time Updates** — Socket.io for live collaboration
- **PWA Support** — Installable as a mobile/desktop app

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Radix UI, Framer Motion |
| Backend | Node.js, Express, Socket.io |
| Database | MongoDB Atlas (Mongoose) |
| AI | Groq SDK (LLaMA 3) |
| Maps | Mapbox GL JS, React Leaflet |
| Auth | JWT, bcryptjs |
| Charts | Recharts |
| PDF | Puppeteer |
| OCR | Tesseract.js |
| State | Zustand, React Context |

---

## Project Structure

```
travelmind-ai/
├── backend/
│   └── src/
│       ├── config/        # MongoDB connection
│       ├── controllers/   # Route handlers (auth, trips, ai, budget...)
│       ├── middleware/    # JWT auth, error handler
│       ├── models/        # Mongoose schemas (User, Trip, Expense, Group...)
│       ├── routes/        # Express routers
│       ├── services/      # AI, PDF, Socket, Email services
│       └── utils/         # Winston logger
│
└── frontend/
    └── src/
        ├── components/    # Reusable UI (layout, shared)
        ├── context/       # Auth & Trip context providers
        ├── pages/         # Route pages (dashboard, auth, public)
        ├── services/      # Axios API client
        └── utils/         # Helpers
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier)
- Groq API key — [console.groq.com](https://console.groq.com) (free)
- OpenWeatherMap API key — [openweathermap.org](https://openweathermap.org) (free tier)
- Mapbox token — [mapbox.com](https://mapbox.com) (free tier)

### 1. Clone the repo

```bash
git clone https://github.com/Incharapm0915/Travelmind-AI.git
cd Travelmind-AI
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in your keys in .env
npm run dev
# Runs at http://localhost:5000
```

### 3. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Set VITE_MAPBOX_TOKEN if you have one
npm run dev
# Runs at http://localhost:5173
```

---

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_random_32_char_secret
JWT_EXPIRES_IN=7d
GROQ_API_KEY=your_groq_api_key
WEATHER_API_KEY=your_openweathermap_key
FRONTEND_URL=http://localhost:5173
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

### Frontend (`frontend/.env.local`)

```env
VITE_API_URL=http://localhost:5000/api
VITE_MAPBOX_TOKEN=your_mapbox_token
```

---

## API Routes

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/trips` | Get all trips |
| POST | `/api/trips` | Create trip |
| GET | `/api/trips/:id` | Get trip details |
| POST | `/api/ai/generate` | Generate AI itinerary |
| POST | `/api/ai/chat` | AI chat response |
| GET | `/api/weather/:city` | Get weather data |
| POST | `/api/budget` | Add expense |
| GET | `/api/budget/:tripId` | Get budget analytics |
| POST | `/api/pdf/:tripId` | Export trip as PDF |
| GET | `/api/groups` | Get group trips |

---

## Deployment

### Frontend → Vercel

```bash
cd frontend && npm run build
# Push to GitHub → import in vercel.com
# Add VITE_API_URL and VITE_MAPBOX_TOKEN in Vercel env vars
```

### Backend → Render

```bash
# Push to GitHub → create Web Service on render.com
# Build command: npm install
# Start command: npm start
# Add all .env variables in Render dashboard
```

---

## Screenshots

> Add screenshots of Landing Page, Dashboard, AI Planner, Map View, and Budget Analytics here.

---

## License

MIT
