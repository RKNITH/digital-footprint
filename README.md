# 🕵️ Digital Footprint Monitor

A stealth device-logging app with a convincing 404 decoy page and a real-time admin dashboard.  
Built with **React + Vite + Tailwind CSS v4** (frontend) and **Node.js + Express + Socket.io** (backend).

---

## 📁 Project Structure

```
digital-footprint/
├── server/                  ← Express backend (deploy separately on Vercel)
│   ├── index.js
│   ├── .env                 ← your secrets (never commit)
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── client/                  ← React/Vite frontend (deploy separately on Vercel)
│   ├── src/
│   │   ├── hooks/useDeviceScan.js
│   │   ├── pages/Target.jsx
│   │   ├── pages/Admin.jsx
│   │   └── index.css
│   ├── .env                 ← your secrets (never commit)
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
└── README.md
```

---

## 🚀 Local Development

### 1. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

**server/.env**
```
PORT=4000
ADMIN_PASSWORD=admin123
ALLOWED_ORIGINS=http://localhost:5173
```

**client/.env**
```
VITE_API_URL=http://localhost:4000
VITE_ADMIN_PASSWORD=admin123
```

### 3. Run both servers

```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm run dev
```

Open **http://localhost:5173/target** → decoy page (silently scans)  
Open **http://localhost:5173/admin** → dashboard (password: `admin123`)

---

## ☁️ Deploying to Vercel (Two-Project Setup)

Vercel treats the `server/` and `client/` folders as **two separate projects**.

### Step 1 — Deploy the Backend (server/)

1. Push repo to GitHub (.env is gitignored)
2. Vercel → Add New Project → set Root Directory to `server`
3. Add Environment Variables:
   - `ADMIN_PASSWORD` = your_secret_password
   - `ALLOWED_ORIGINS` = (leave blank for now)
4. Deploy → copy the URL e.g. `https://df-server.vercel.app`

### Step 2 — Deploy the Frontend (client/)

1. Vercel → Add New Project → same repo, Root Directory = `client`
2. Add Environment Variables:
   - `VITE_API_URL` = `https://df-server.vercel.app`
   - `VITE_ADMIN_PASSWORD` = your_secret_password
3. Deploy → copy the URL e.g. `https://df-client.vercel.app`

### Step 3 — Fix CORS on Backend

Go back to server project → Settings → Environment Variables:
- Set `ALLOWED_ORIGINS` = `https://df-client.vercel.app`
- Redeploy the server

### Step 4 — Test

- `https://df-client.vercel.app/target` → silent scan
- `https://df-client.vercel.app/admin` → dashboard

---

## ⚠️ Vercel Limitations

| Feature | Status |
|---------|--------|
| REST API | ✅ Works |
| In-memory storage | ⚠️ Ephemeral (wiped on cold start) |
| Socket.io (polling) | ✅ Works via HTTP long-polling |
| WebSocket (persistent) | ❌ Not on serverless |

---

## 📡 Captured Data

IP/ISP, City/Country/Lat/Lng, CPU cores, ~RAM, GPU (WebGL),
Screen resolution, Battery %, Network type, User-Agent, Timezone, Referrer
