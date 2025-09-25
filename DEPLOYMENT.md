# 🚀 Deployment Guide - Nederlandse Focus Groep Simulator

## Vercel Deployment Steps

### Prerequisites
- Vercel account (gratis beschikbaar op vercel.com)
- GitHub repository met je code
- Anthropic API key

### 1. Voorbereiding
```bash
# Controleer dat alles werkt lokaal
npm run dev

# Controleer of build succesvol is
npm run build
npm start
```

### 2. Vercel Dashboard Setup
1. Ga naar [vercel.com](https://vercel.com) en log in
2. Klik op "New Project"
3. Import je GitHub repository: `focus-group-simulator`
4. Selecteer framework: **Next.js** (wordt automatisch gedetecteerd)

### 3. Environment Variables Configuratie
In Vercel project settings → Environment Variables:

```
ANTHROPIC_API_KEY=sk-ant-api03-jouw-api-key-hier
```

**Belangrijk**: Voeg je Anthropic API key toe in Vercel dashboard, niet in de code!

### 4. Build & Deployment Settings
- **Framework Preset**: Next.js
- **Build Command**: `npm run build` (default)
- **Output Directory**: `.next` (default)
- **Install Command**: `npm install` (default)
- **Node.js Version**: 18.x (recommended)

### 5. Custom Domain (Optioneel)
1. Koop een domein (bijvoorbeeld: focusgroepsimulator.nl)
2. In Vercel project → Settings → Domains
3. Voeg je custom domain toe
4. Update DNS records zoals aangegeven door Vercel

## Alternative Deployment Options

### Netlify
1. Push naar GitHub
2. Connect Netlify account
3. Deploy from GitHub
4. Add environment variables in Netlify dashboard

### Railway
1. Connect GitHub repository
2. Add ANTHROPIC_API_KEY environment variable
3. Deploy automatically

## Post-Deployment Checklist

- [ ] Test persona form met Nederlandse input
- [ ] Controleer AI discussie generatie
- [ ] Test download functionaliteit
- [ ] Verifieer responsive design op mobile
- [ ] Check Nederlandse taal in alle componenten
- [ ] Controleer API rate limits voor productie gebruik

## Monitoring & Maintenance

### Analytics (Optioneel)
```bash
# Voeg Google Analytics toe
npm install @next/third-parties
```

### Error Monitoring
```bash
# Voeg Sentry toe voor error tracking
npm install @sentry/nextjs
```

## Kosten Inschatting

### Vercel (Hobby Plan - Gratis)
- ✅ Gratis voor personal projects
- ✅ Automatische HTTPS
- ✅ Global CDN
- ⚠️ 100GB bandwidth/maand limit

### Anthropic API Kosten
- Claude Sonnet 4: ~$15 per 1M input tokens
- Gemiddeld focus groep gesprek: ~2,000 tokens
- **Inschatting**: €0.03 per gegenereerde discussie

### Custom Domain
- .nl domein: ~€10-15/jaar
- .com domein: ~€12-20/jaar

---

**Gegenereerd voor Nederlandse Focus Groep Simulator v1.0**
*Powered by Claude Sonnet 4 & Next.js 14*