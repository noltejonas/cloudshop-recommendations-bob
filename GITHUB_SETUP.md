# GitHub Repository Setup Anleitung

## Schnellanleitung für deinen Chef

Das Repository ist lokal vorbereitet. Folge diesen Schritten, um es auf GitHub zu veröffentlichen:

### Option 1: Über GitHub CLI (Empfohlen - Schnellste Methode)

```bash
# GitHub CLI installieren (falls noch nicht installiert)
# macOS:
brew install gh

# Authentifizieren
gh auth login

# Repository erstellen und pushen
gh repo create cloudshop-recommendations --public --source=. --remote=origin --push
```

**Fertig!** Dein Repository ist jetzt unter `https://github.com/DEIN-USERNAME/cloudshop-recommendations` verfügbar.

---

### Option 2: Über GitHub Web Interface (Manuelle Methode)

#### Schritt 1: Repository auf GitHub erstellen

1. Gehe zu [github.com](https://github.com) und melde dich an
2. Klicke auf das **"+"** Symbol oben rechts → **"New repository"**
3. Fülle die Felder aus:
   - **Repository name:** `cloudshop-recommendations`
   - **Description:** `CloudShop E-Commerce Platform with AI-powered Recommendations Engine`
   - **Visibility:** Wähle **Public** ✅
   - **WICHTIG:** Setze KEINE Haken bei:
     - ❌ Add a README file
     - ❌ Add .gitignore
     - ❌ Choose a license
4. Klicke auf **"Create repository"**

#### Schritt 2: Repository mit GitHub verbinden und pushen

Kopiere diese Befehle in dein Terminal (ersetze `DEIN-USERNAME` mit deinem GitHub-Benutzernamen):

```bash
# Remote hinzufügen
git remote add origin https://github.com/DEIN-USERNAME/cloudshop-recommendations.git

# Branch umbenennen (falls nötig)
git branch -M main

# Zum GitHub pushen
git push -u origin main
```

#### Schritt 3: Repository-Link teilen

Nach dem Push ist dein Repository verfügbar unter:
```
https://github.com/DEIN-USERNAME/cloudshop-recommendations
```

Diesen Link kannst du deinem Chef geben! 🎉

---

## Was ist bereits vorbereitet?

✅ Git Repository initialisiert  
✅ `.gitignore` erstellt (schützt sensible Daten)  
✅ Erster Commit erstellt  
✅ Alle Projektdateien sind bereit zum Push  

## Wichtige Hinweise

### Geschützte Dateien (werden NICHT hochgeladen)
Die `.gitignore` schützt automatisch:
- 🔒 `.env` Dateien (Secrets & API Keys)
- 🔒 `node_modules/` (Dependencies)
- 🔒 Sensible Testdaten in `data/seed/`
- 🔒 Terraform State Files
- 🔒 Private Keys (`.key`, `.pem`)

### Was dein Chef sehen wird
✅ Kompletter Source Code (Frontend & Backend)  
✅ Dokumentation (README, API Docs)  
✅ Konfigurationsdateien (`.example` Dateien)  
✅ Infrastruktur Code (Terraform)  
✅ Setup Scripts  

---

## Troubleshooting

### Problem: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/DEIN-USERNAME/cloudshop-recommendations.git
```

### Problem: "Authentication failed"
```bash
# GitHub Personal Access Token erstellen:
# 1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
# 2. Generate new token → repo scope auswählen
# 3. Token kopieren und beim Push als Passwort verwenden
```

### Problem: "Permission denied"
Stelle sicher, dass du:
1. Bei GitHub angemeldet bist
2. Die richtige Repository-URL verwendest
3. Schreibrechte für das Repository hast

---

## Nach dem Push

Dein Chef kann dann:
1. Das Repository klonen: `git clone https://github.com/DEIN-USERNAME/cloudshop-recommendations.git`
2. Die README.md lesen für Setup-Anweisungen
3. Das Projekt lokal starten (siehe `backend/QUICKSTART.md`)

---

## Nächste Schritte (Optional)

Nach dem erfolgreichen Push kannst du:
- [ ] Repository-Beschreibung auf GitHub hinzufügen
- [ ] Topics hinzufügen (typescript, react, nodejs, e-commerce, recommendations)
- [ ] GitHub Actions für CI/CD einrichten
- [ ] Branch Protection Rules aktivieren
- [ ] Collaborators hinzufügen (deinen Chef als Collaborator)

---

**Viel Erfolg! 🚀**