# Amplif.ai

> **Your block. Your people. Connected by AI.**

Amplif.ai is a hyperlocal neighbor-connection platform built for New York City. It uses AI matching to connect people on the same block by skills, hobbies, and music taste — turning strangers into neighbors and neighbors into a community.

🏆 **Won 2 consecutive hackathons**  
🌐 **[Live Demo →](https://home-block-amplified.lovable.app)**

---

## What It Does

- **Skill swaps:** find neighbors who have what you need and offer what you know
- **Matching that explains itself:** every neighbor gets a 0-100 score and the reasons behind it (they have a skill you need, you have one they need, shared hobbies, shared music, how close you live), computed from your profile in `src/lib/matching.ts`
- **You choose the radius:** block, neighborhood, borough or all of NYC; matches respect it
- **Direct messaging and block-party coordination:** UI for 1-on-1 conversations and local events

### How the matching works

| Signal | Max points |
|---|---|
| A skill they have that you need | 36 |
| A skill you have that they need (reciprocity) | 18 |
| Shared hobbies | 18 |
| Shared music taste | 16 |
| Proximity (same neighborhood / borough / elsewhere) | 12 |

Each signal is capped so none can dominate, matching is case-insensitive, and ties keep a stable order. It is a transparent scoring function rather than a model, which is why it can show its reasons. It has unit tests (`npm test`).

### Scope of this repo

This is a **front-end prototype**: React + TypeScript + Tailwind + shadcn/ui, with no backend or database. The neighbors are a fixed sample list in `src/data/neighbors.ts`, your profile is saved in your browser's `localStorage` only, and messaging is UI only. It was built for hackathons; the next step to make it a product is a real backend for accounts, profiles and messages.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion |
| Matching | Pure TypeScript scoring function, tested with Vitest |
| Hosting | Lovable |
| CI | GitHub Actions: lint, typecheck, test, build |

---

## Getting Started

```bash
# Clone the repo
git clone https://github.com/Tatopapi3/Amplif.ai.git
cd Amplif.ai

# Install dependencies
npm install

# Start development server
npm run dev

# Lint, typecheck, test, build
npm run lint && npx tsc -p tsconfig.app.json --noEmit && npm test && npm run build
```

---

## The Story
Amplif.ai was born out of a simple observation: NYC is the most densely populated city in the US, yet most people don't know their neighbors. We built this at a hackathon in a single weekend — and won. Then we built it again, better, for a Brooklyn PowerUp competition.

The idea is simple: your block is already full of talented, interesting people. Amplif.ai just makes the introduction.

## Built By
Juan Fernandez, AI Product Engineer and former technical recruiter, NYC
