<div align="center">

# Will Rec

**Portfolio and smart-quote website for my freelance videomaking business in Teresina, Brazil.**

A mobile-first site that feels like an Instagram profile, with a 7-step quiz that prices a shoot instantly
from the real business rules and hands the lead off to WhatsApp.

[![CI](https://github.com/WilliamSousaTech/Willrec/actions/workflows/ci.yml/badge.svg)](https://github.com/WilliamSousaTech/Willrec/actions/workflows/ci.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20modules-F7DF1E?logo=javascript&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-serverless-000?logo=vercel)
![Gemini](https://img.shields.io/badge/Gemini-summary%20only-4285F4?logo=googlegemini&logoColor=white)
![Firebase](https://img.shields.io/badge/Firestore-leads%20%2B%20admin-FFCA28?logo=firebase&logoColor=black)
[![License: MIT](https://img.shields.io/badge/code-MIT-yellow.svg)](LICENSE)

**Live:** [willrec.vercel.app](https://willrec.vercel.app) · [Português](docs/README.pt-BR.md)

<img src="docs/assets/willrec-mobile.webp" alt="Will Rec on a phone: photo opening screen and the smart quote quiz" width="520">

</div>

## What it does

- **Smart quote in seconds.** Seven questions (profile, event type, duration, location, deadline, deliverable, name) return a price range and a ready-to-send WhatsApp message.
- **The price never comes from the AI.** All pricing lives in one pure module, [`js/pricing.js`](js/pricing.js), shared by the browser and the serverless function, so the number is instant and identical everywhere. Gemini only rewrites the summary sentence, and its answer is rejected if it quotes any other amount or takes longer than 4 s.
- **Instagram-style portfolio.** A Reels feed, a grid and category highlights, all generated from [`data/videos.json`](data/videos.json); HD video with sound, posters in three sizes, and a scroll-driven opening (`animation-timeline: scroll()` with a JS fallback).
- **Private admin panel** (`/admin`): bookings calendar, quote requests, monthly income and reminders, behind Google sign-in and Firestore rules that only the owner can read.
- **Light and dark theme**, reduced-motion support and a bottom dock for one-handed use.

## How the quote works

```mermaid
flowchart LR
    Q["Quiz<br/>(script.js)"] --> P["js/pricing.js<br/>rules: base by hours,<br/>travel, urgency, deliverable"]
    P --> R["Price range<br/>+ WhatsApp message"]
    Q -. in parallel .-> API["api/quote.js<br/>validate answers<br/>rate limit 20/min"]
    API --> P
    API --> G["Gemini<br/>summary text only"]
    G -->|guard: same range,<br/>no other R$, ≤ 4 s| R
```

The serverless function only accepts answers that exist in the quiz options, so no free text reaches the model; the customer's name is trimmed to 60 characters and stripped of line breaks before it goes into the WhatsApp message.

## Tests

```bash
npm test         # pricing rules over every valid quiz combination + the serverless handler
npm run check    # syntax check of every JS file
```

The pricing tests walk all 756 valid answer combinations and check the invariants that matter to the business: never below the floor, ranges rounded to R$5, more hours or a rush deadline never cost less, and big weddings start at R$500. CI runs both on every push.

## Stack

HTML, CSS and vanilla JavaScript (ES modules, no framework) · Vercel serverless functions (Node.js) · Google Gemini via `@google/genai` · Firebase Auth + Firestore · ffmpeg pipeline for web video ([`tools/otimizar-videos.sh`](tools/otimizar-videos.sh)) · Playwright QA script ([`tools/qa/revisar-site.py`](tools/qa/revisar-site.py)).

## Run it

```bash
npx vercel dev            # site + /api/quote on localhost:3000
```

Without `GEMINI_API_KEY` everything still works: the price and the default summary come from the rules. Setup of the admin panel is in [`docs/LEIA-ME_PAINEL.md`](docs/LEIA-ME_PAINEL.md); the pre-release checklist is [`docs/QA_CHECKLIST.md`](docs/QA_CHECKLIST.md).

## Author

**William Sousa** · videomaker and developer · [GitHub](https://github.com/WilliamSousaTech)

Code under the [MIT License](LICENSE). Photos, videos and the Will Rec brand are not covered by the license: all rights reserved.
