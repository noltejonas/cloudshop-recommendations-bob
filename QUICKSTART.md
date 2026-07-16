# 🚀 CloudShop Quick Start Guide

## Schnellstart mit einem Befehl

```bash
./start-cloudshop.sh
```

**ODER direkt mit npm:**

```bash
npm run dev
```

Das war's! Die App startet automatisch Backend und Frontend parallel.

## Voraussetzungen

### Erforderlich
- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **PostgreSQL Datenbank** (z.B. [Neon](https://neon.tech) - kostenlos)

### Optional (für lokale Entwicklung)
```bash
# Redis (für Caching & Rate Limiting)
brew install redis

# Azurite (Azure Storage Emulator)
npm install -g azurite

# Moto (AWS Mock Server)
pip install moto[server]
```

## Erste Schritte

### 1. Repository klonen
```bash
git clone <repository-url>
cd cloudshop-recommendations
```

### 2. Dependencies installieren
```bash
npm run install:all
```

### 3. Umgebungsvariablen konfigurieren

#### Backend (.env)
```bash
cd backend
cp .env.example .env
```

Bearbeite `backend/.env` und füge deine **DATABASE_URL** ein:
```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require
```

**Kostenlose PostgreSQL Datenbank erhalten:**
1. Gehe zu [neon.tech](https://neon.tech)
2. Erstelle ein kostenloses Konto
3. Erstelle ein neues Projekt
4. Kopiere die Connection String
5. Füge sie in `backend/.env` ein

#### Frontend (.env)
```bash
cd frontend
cp .env.example .env
```

Die Frontend `.env` ist bereits korrekt konfiguriert:
```env
VITE_API_URL=http://localhost:3000
```

### 4. Datenbank initialisieren
```bash
cd backend
npm run prisma:push
```

### 5. Starten!

**Option A: Mit Start-Script**
```bash
./start-cloudshop.sh
```

**Option B: Direkt mit npm**
```bash
npm run dev
```

### 6. Öffnen
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

### 7. Stoppen
Drücke `CTRL+C` im Terminal

## Verfügbare npm Scripts

### Root-Level (komplette App)
```bash
npm run dev              # Startet Backend + Frontend parallel
npm run install:all      # Installiert alle Dependencies
npm run build            # Baut Backend + Frontend für Production
```

### Backend
```bash
cd backend
npm run dev              # Development Server mit Hot Reload
npm run build            # Production Build
npm run start            # Startet Production Build
npm run prisma:generate  # Generiert Prisma Client
npm run prisma:push      # Pusht Schema zur Datenbank
npm run prisma:migrate   # Erstellt Migration
npm run prisma:studio    # Öffnet Prisma Studio (DB GUI)
npm run test             # Führt Tests aus
```

### Frontend
```bash
cd frontend
npm run dev              # Development Server mit Hot Reload
npm run build            # Production Build
npm run preview          # Preview des Production Builds
npm run lint             # Code Linting
```

## Troubleshooting

### "Safari kann keine Verbindung aufbauen"

**Problem:** Backend oder Frontend läuft nicht richtig.

**Lösung:**
```bash
# 1. Prüfe ob Ports belegt sind
lsof -i :3000  # Backend
lsof -i :5173  # Frontend

# 2. Stoppe alte Prozesse
pkill -f "tsx watch"
pkill -f "vite"

# 3. Starte neu
npm run dev
```

### "DATABASE_URL nicht konfiguriert"

**Problem:** Backend kann nicht zur Datenbank verbinden.

**Lösung:**
1. Erstelle kostenlose Datenbank auf [neon.tech](https://neon.tech)
2. Kopiere Connection String
3. Füge in `backend/.env` ein:
   ```env
   DATABASE_URL=postgresql://...
   ```
4. Initialisiere Datenbank:
   ```bash
   cd backend && npm run prisma:push
   ```

### Port bereits belegt

```bash
# Backend Port 3000
lsof -ti:3000 | xargs kill -9

# Frontend Port 5173
lsof -ti:5173 | xargs kill -9
```

### Dependencies fehlen

```bash
# Alle Dependencies neu installieren
npm run install:all

# Oder einzeln
cd backend && npm install
cd frontend && npm install
```

### Redis Fehler

Redis ist optional. Wenn du es nicht installiert hast:
```bash
brew install redis
brew services start redis
```

Oder ignoriere die Warnung - die App funktioniert auch ohne Redis.

## Entwicklung

### Backend entwickeln

```bash
cd backend
npm run dev          # Hot Reload aktiviert
```

Änderungen in `backend/src/` werden automatisch neu geladen.

### Frontend entwickeln

```bash
cd frontend
npm run dev          # Hot Reload aktiviert
```

Änderungen in `frontend/src/` werden automatisch neu geladen.

### Datenbank-Schema ändern

```bash
cd backend

# 1. Bearbeite prisma/schema.prisma
# 2. Pushe Änderungen zur DB
npm run prisma:push

# 3. Generiere neuen Client
npm run prisma:generate
```

### Datenbank GUI öffnen

```bash
cd backend
npm run prisma:studio
```

Öffnet Prisma Studio auf http://localhost:5555

## Produktions-Deployment

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
# Serve dist/ mit einem Static File Server
```

## Architektur

```
cloudshop-recommendations/
├── backend/              # Express.js API
│   ├── src/
│   │   ├── server.ts    # Entry Point
│   │   ├── routes/      # API Routes
│   │   ├── controllers/ # Business Logic
│   │   ├── services/    # Services (GDPR, Recommendations)
│   │   └── middleware/  # Auth, Logging
│   └── prisma/
│       └── schema.prisma # Datenbank Schema
│
├── frontend/            # React + Vite + Carbon Design
│   ├── src/
│   │   ├── main.tsx    # Entry Point
│   │   ├── pages/      # Page Components
│   │   ├── components/ # Reusable Components
│   │   └── services/   # API Client
│   └── public/
│
└── package.json        # Root Scripts (dev, build)
```

## Weitere Dokumentation

- [Architecture](./ARCHITECTURE.md) - System-Architektur
- [Backend README](./backend/README.md) - Backend-Dokumentation
- [Frontend README](./frontend/README.md) - Frontend-Dokumentation
- [GDPR API](./backend/docs/GDPR_API.md) - GDPR-Compliance
- [Recommendation Engine](./backend/docs/RECOMMENDATION_ENGINE.md) - Empfehlungs-Engine

## Support

Bei Problemen:
1. Prüfe ob DATABASE_URL in `backend/.env` korrekt ist
2. Stelle sicher, dass Ports 3000 und 5173 frei sind
3. Versuche `npm run dev` neu zu starten
4. Öffne ein Issue im Repository

## Häufige Fragen

**Q: Brauche ich Redis/Azurite/Moto?**
A: Nein, diese sind optional. Die App funktioniert auch ohne sie.

**Q: Wo bekomme ich eine kostenlose Datenbank?**
A: [Neon.tech](https://neon.tech) bietet kostenlose PostgreSQL Datenbanken.

**Q: Kann ich eine lokale PostgreSQL Datenbank verwenden?**
A: Ja! Installiere PostgreSQL lokal und verwende:
```env
DATABASE_URL=postgresql://localhost:5432/cloudshop
```

**Q: Wie füge ich Test-Daten hinzu?**
A: Verwende Prisma Studio (`npm run prisma:studio`) oder erstelle Seed-Scripts.