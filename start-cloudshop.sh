#!/bin/bash

# Ordner für Daten erstellen
mkdir -p .data/moto .data/azurite

echo "🚀 Starte CloudShop Services (No-Docker Mode)..."

# 1. Redis starten (Homebrew Service)
echo "📦 Starting Redis..."
brew services start redis

# 2. Azurite (Azure Mock) starten (Background)
echo "☁️  Starting Azurite (Azure Storage)..."
azurite --silent --location .data/azurite --debug .data/azurite/debug.log &
AZURITE_PID=$!

# 3. Moto (AWS Mock) starten
echo "🔥 Starting Moto Server (AWS S3/Secrets)..."
# Moto läuft im Vordergrund oder Hintergrund. Hier Hintergrund:
moto_server -p 5000 > .data/moto/moto.log 2>&1 &
MOTO_PID=$!

echo "✅ Alle Services laufen!"
echo "   - AWS (Moto): http://127.0.0.1:5000"
echo "   - Azure (Azurite): http://127.0.0.1:10000"
echo "   - Redis: localhost:6379"
echo ""
echo "Drücke ENTER um die Services zu stoppen..."
read

# Cleanup bei Enter
kill $AZURITE_PID
kill $MOTO_PID
brew services stop redis
echo "🛑 Services gestoppt."