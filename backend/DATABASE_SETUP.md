# Database Setup Guide

## Problem: "Invalid port number in database URL"

Dieser Fehler tritt auf, wenn die DATABASE_URL in der `.env` Datei nicht korrekt formatiert ist.

## Lösung: Korrekte DATABASE_URL Format

### Neon Postgres (Empfohlen)

1. **Neon Account erstellen** (falls noch nicht vorhanden):
   - Gehe zu https://neon.tech
   - Erstelle einen kostenlosen Account
   - Erstelle ein neues Projekt

2. **Connection String kopieren**:
   - Im Neon Dashboard: "Connection Details" öffnen
   - "Connection string" kopieren
   - Format: `postgresql://username:password@host.neon.tech/dbname?sslmode=require`

3. **In .env einfügen**:
   ```env
   DATABASE_URL="postgresql://username:password@host.neon.tech/dbname?sslmode=require"
   ```

### Beispiel einer korrekten DATABASE_URL

```env
# Neon Postgres (Produktiv)
DATABASE_URL="postgresql://myuser:mypassword@ep-cool-darkness-123456.us-east-2.aws.neon.tech/cloudshop?sslmode=require"

# Lokaler PostgreSQL (Entwicklung)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cloudshop?sslmode=prefer"

# Docker PostgreSQL
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/cloudshop"
```

## Häufige Fehler

### ❌ Falsch: Platzhalter nicht ersetzt
```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require
```

### ❌ Falsch: Ungültiger Port
```env
DATABASE_URL=postgresql://user:pass@host:PORT/db
```

### ❌ Falsch: Fehlende Anführungszeichen bei Sonderzeichen
```env
DATABASE_URL=postgresql://user:p@ssw0rd!@host:5432/db
```

### ✅ Richtig: Sonderzeichen URL-encoded
```env
DATABASE_URL="postgresql://user:p%40ssw0rd%21@host:5432/db"
```

## URL-Encoding für Sonderzeichen

Wenn dein Passwort Sonderzeichen enthält, müssen diese URL-encoded werden:

| Zeichen | Encoded |
|---------|---------|
| @ | %40 |
| ! | %21 |
| # | %23 |
| $ | %24 |
| % | %25 |
| ^ | %5E |
| & | %26 |
| * | %2A |
| ( | %28 |
| ) | %29 |

## Alternative: Lokaler PostgreSQL mit Docker

Falls du keine Neon-Datenbank verwenden möchtest:

```bash
# PostgreSQL mit Docker starten
docker run --name cloudshop-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=cloudshop \
  -p 5432:5432 \
  -d postgres:15

# In .env eintragen
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cloudshop"
```

## Schritt-für-Schritt Setup

### 1. .env Datei erstellen
```bash
cd backend
cp .env.example .env
```

### 2. DATABASE_URL eintragen
Öffne `backend/.env` und ersetze die DATABASE_URL:

```env
# Ersetze mit deiner echten Neon Connection String
DATABASE_URL="postgresql://dein-user:dein-password@dein-host.neon.tech/cloudshop?sslmode=require"
```

### 3. Verbindung testen
```bash
# Prisma versucht sich zu verbinden
npx prisma db pull
```

Wenn keine Fehler auftreten, ist die Verbindung korrekt!

### 4. Migrationen ausführen
```bash
npx prisma migrate dev
```

### 5. Seed-Daten laden
```bash
npm run seed
```

## Troubleshooting

### "Connection timed out"
- Überprüfe, ob deine IP-Adresse in Neon zugelassen ist
- Neon Dashboard → Settings → IP Allow List

### "Authentication failed"
- Überprüfe Username und Passwort
- Stelle sicher, dass Sonderzeichen URL-encoded sind

### "Database does not exist"
- Erstelle die Datenbank in Neon Dashboard
- Oder verwende `?createDatabaseIfNotExists=true` (nur bei lokalen DBs)

### "SSL connection required"
- Füge `?sslmode=require` am Ende der URL hinzu
- Neon erfordert immer SSL

## Neon Postgres - Schnellstart

1. **Registrieren**: https://neon.tech
2. **Projekt erstellen**: "New Project" → Name: "cloudshop"
3. **Connection String kopieren**: Dashboard → Connection Details
4. **In .env einfügen**: `DATABASE_URL="..."`
5. **Migrieren**: `npx prisma migrate dev`
6. **Seeden**: `npm run seed`

## Support

Bei weiteren Problemen:
- Neon Docs: https://neon.tech/docs
- Prisma Docs: https://www.prisma.io/docs/reference/database-reference/connection-urls
- PostgreSQL Docs: https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING