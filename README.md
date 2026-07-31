# 🌿 Campus Biodiversity Mapper

An AI-powered web platform that identifies, geotags, and maps plant species across a college campus — creating a live digital biodiversity inventory while promoting environmental awareness and sustainable campus management.

Built for **Sanjivani University's Innovation Sprint Hackathon 2026** (Surprise Problem Statement track).

**🔗 Live app:** [campus-biodiversity.netlify.app](https://campus-biodiversity.netlify.app)

---

## 📋 Problem Statement

Educational institutions often lack a digital system to document and monitor campus biodiversity. This platform provides an AI-based plant identification system, an interactive geotagged biodiversity map, a digital plant inventory with QR-code integration, and biodiversity analytics — as a scalable solution for any educational institution.

---

## ✨ Features

- **AI Plant Identification** — Photograph any plant and get an instant species match with a confidence score, powered by the Pl@ntNet API
- **AI-Generated Descriptions** — Google Gemini generates a short, student-friendly description covering ecological role and a fun fact
- **Automatic Geo-tagging** — Captures GPS coordinates live via the browser's Geolocation API, with a manual-entry fallback for unreliable devices
- **Interactive Satellite Map** — Species-color-coded markers on a satellite basemap, with live search and auto-fit bounds
- **QR Code Integration** — Every plant record gets a unique QR code for instant mobile access from anywhere on campus
- **Biodiversity Analytics Dashboard** — Total plants logged, unique species count, average confidence, and sighting trends over time
- **Full Record Control** — Entries can be edited or deleted if added by mistake, keeping the inventory accurate
- **No-login Model** — Open citizen-science contribution, so any student can log a sighting instantly

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, lucide-react (icons) |
| Routing | React Router |
| Backend | Supabase (Postgres, Storage, Edge Functions on Deno) |
| AI — Identification | Pl@ntNet API |
| AI — Descriptions | Google Gemini API |
| Maps | React-Leaflet + Esri World Imagery (satellite tiles) |
| Charts | Chart.js + react-chartjs-2 |
| QR Codes | qrcode.react |
| Hosting | Netlify |

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- A [Supabase](https://supabase.com) account/project
- A [Pl@ntNet](https://my.plantnet.org) API key
- A [Google Gemini](https://aistudio.google.com/apikey) API key

### 1. Clone the repo
```bash
git clone https://github.com/AditiKadam-09/campus-biodiversity-mapper.git
cd campus-biodiversity-mapper
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Create a `.env` file in the root:
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Link and configure Supabase
```bash
npm install -D supabase
npx supabase login
npx supabase link --project-ref your_project_ref
npx supabase db push
```

Create a public storage bucket named `plant-photos` in your Supabase Dashboard (**Storage → New bucket**).

### 5. Set Edge Function secrets
```bash
npx supabase secrets set PLANTNET_API_KEY=your_plantnet_key
npx supabase secrets set GEMINI_API_KEY=your_gemini_key
```

### 6. Deploy Edge Functions
```bash
npx supabase functions deploy identify-plant
npx supabase functions deploy plant-description
```

### 7. Run locally
```bash
npm run dev
```
Open `http://localhost:5173`

### 8. Build for production
```bash
npm run build
```
Deploy the `dist/` folder to Netlify, Vercel, or your preferred static host.

---

## 📁 Project Structure

```
├── src/
│   ├── pages/          # Home, Upload, MapView, PlantDetail, Dashboard
│   ├── lib/             # Supabase client + API helper functions
│   └── types.ts         # Shared TypeScript types
├── supabase/
│   ├── functions/       # Edge Functions (identify-plant, plant-description)
│   └── migrations/      # Database schema + RLS policies
├── public/
│   └── _redirects       # SPA routing rules for Netlify
└── package.json
```

---

## 🔮 Future Scope
- IoT soil/plant health sensor integration
- Offline scan mode with background sync
- Multi-season population trend tracking
- Multi-campus deployment support
- Optional authentication layer for moderation
- Gamification (badges, contribution leaderboards)

---

## 👥 Team
Built by Aditi Kadam, Tanuja Gawali, Harshal Adhav, and Sakshi Kapse — Dept. of AIML, Sanjivani University.

---

## 📄 License

This project was built for educational and hackathon purposes.
