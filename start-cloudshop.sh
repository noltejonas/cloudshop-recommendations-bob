#!/bin/bash

# CloudShop Complete Startup Script
# Startet Backend und Frontend mit einem Befehl

set -e  # Exit on error

# Farben für Output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║           🚀 CloudShop Complete Startup                   ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# 1. Prüfe Voraussetzungen
log_info "Prüfe Voraussetzungen..."

if ! command -v node &> /dev/null; then
    log_error "Node.js ist nicht installiert!"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    log_error "npm ist nicht installiert!"
    exit 1
fi

log_success "Node.js $(node --version) und npm $(npm --version) gefunden"

# 2. Prüfe und erstelle .env Dateien
log_info "Prüfe Environment-Dateien..."

if [ ! -f "backend/.env" ]; then
    log_warning "backend/.env nicht gefunden, erstelle aus .env.example..."
    cp backend/.env.example backend/.env
    log_warning "⚠️  WICHTIG: Bitte backend/.env anpassen (DATABASE_URL)!"
    echo ""
    read -p "Drücke ENTER um fortzufahren..."
fi

if [ ! -f "frontend/.env" ]; then
    cp frontend/.env.example frontend/.env
    log_success "frontend/.env erstellt"
fi

# 3. Installiere Dependencies
if [ ! -d "backend/node_modules" ] || [ ! -d "frontend/node_modules" ]; then
    log_info "Installiere Dependencies..."
    npm run install:all
    log_success "Dependencies installiert"
fi

# 4. Starte optionale Services
echo ""
log_info "Starte optionale Services..."

if command -v redis-server &> /dev/null; then
    brew services start redis 2>/dev/null || true
    log_success "Redis gestartet"
else
    log_warning "Redis nicht installiert (optional für Caching)"
fi

if command -v azurite &> /dev/null; then
    mkdir -p .data/azurite
    azurite --silent --location .data/azurite &
    log_success "Azurite gestartet"
else
    log_warning "Azurite nicht installiert (optional für Azure Storage)"
fi

if command -v moto_server &> /dev/null; then
    mkdir -p .data/moto
    moto_server -p 5000 > .data/moto/moto.log 2>&1 &
    log_success "Moto gestartet"
else
    log_warning "Moto nicht installiert (optional für AWS Mock)"
fi

# 5. Starte Backend und Frontend
echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║              ✨ Starte Backend & Frontend ✨               ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "📍 URLs:"
echo "   • Frontend:  http://localhost:5173"
echo "   • Backend:   http://localhost:3000"
echo ""
echo "🛑 Zum Stoppen: Drücke CTRL+C"
echo ""

# Starte mit concurrently
npm run dev

# Made with Bob
