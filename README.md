# Castle & Nest Properties LLC — AI-Powered Dubai Real Estate MVP

Next.js 15 (App Router) · TypeScript · Tailwind CSS · next-intl (`en` + `ar` RTL) · Prisma · NextAuth · Zod

Covers all six RFP modules: corporate site, centralised inventory, lightweight CRM, buyer & investor AI agents, unified messaging (Web / WhatsApp / Email), and append-only governance logs.

## Quick start

```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init   # or: npx prisma db push
npx prisma db seed
npm run dev
```

Open http://localhost:3000 (redirects to `/en`) or http://localhost:3000/ar for the RTL Arabic experience.

### Seed login
- Admin: `admin@castlenest.ae` / `CastleNest2026!`
- Agent: `agent@castlenest.ae` / `CastleNest2026!`

Seed data: 8 Dubai properties (Downtown Dubai, Dubai Marina, Palm Jumeirah, Business Bay, Dubai Hills Estate), 5 leads, 3 investor profiles, 4 opportunities, 2 viewings, 1 sample conversation.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | `file:./dev.db` for local SQLite MVP; `postgresql://castlenest:castlenest@localhost:5432/castlenest` with `docker compose up -d` |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | NextAuth JWT signing & base URL |
| `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` | Any OpenAI-compatible endpoint (OpenAI, Anthropic proxy, Ollama, vLLM). When `LLM_API_KEY` is empty the agents run in **deterministic fallback mode** with zero external calls. |
| `WHATSAPP_TOKEN`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Meta WhatsApp Business Cloud API |
| `EMAIL_API_KEY`, `EMAIL_FROM` | Resend API stub |

### PostgreSQL (production / Docker)
`docker-compose.yml` provides PostgreSQL 16. To switch from the local SQLite MVP:
1. `docker compose up -d`
2. In `prisma/schema.prisma`, set `provider = "postgresql"` (and remove `previewFeatures = ["driverAdapters"]`).
3. Set `DATABASE_URL="postgresql://castlenest:castlenest@localhost:5432/castlenest?schema=public"` in `.env`.
4. `npx prisma migrate dev --name init && npx prisma db seed`.

`src/lib/prisma.ts` automatically uses the `better-sqlite3` driver adapter only for `file:` URLs and the standard Prisma client for PostgreSQL.

## curl test commands

```bash
# Public catalogue with filters
curl "http://localhost:3000/api/properties?area=Dubai%20Marina&maxPrice=2500000"

# AI Buyer Acquisition Agent (deterministic fallback works without LLM_API_KEY)
curl -X POST http://localhost:3000/api/agents/buyer \
  -H 'Content-Type: application/json' \
  -d '{"message":"I want a 2-bedroom in Dubai Marina under AED 2.5M for investment, email sophie@example.com"}'

# AI Investor Intelligence Agent
curl -X POST http://localhost:3000/api/agents/investor \
  -H 'Content-Type: application/json' \
  -d '{"criteria":{"name":"Crescent Capital","entity":"Crescent Capital DIFC","region":"UAE","ticketSizeAed":4000000,"targetYieldPct":7.5,"strategy":"Income apartments"}}'

# Inventory sync adapter (upserts by externalId, marks missing FEED listings SOLD, writes AuditLog)
curl -X POST http://localhost:3000/api/properties/sync \
  -H 'Content-Type: application/json' \
  -d '{"source":"FEED","properties":[{"externalId":"CN-SYNC-001","title":"Creek Harbour 2BR","description":"Waterfront apartment","area":"Dubai Creek Harbour","type":"Apartment","bedrooms":2,"priceAed":2100000,"sqft":1100,"status":"AVAILABLE","images":[]}]}'

# WhatsApp verification handshake
curl "http://localhost:3000/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=castle-nest-verify-token&hub.challenge=hello-castle-nest"

# WhatsApp inbound message → Buyer Agent
curl -X POST http://localhost:3000/api/webhooks/whatsapp \
  -H 'Content-Type: application/json' \
  -d '{"entry":[{"changes":[{"value":{"messages":[{"from":"971501234567","text":{"body":"Looking for a 1BR in Business Bay under 1.3M"}}]}}]}]}'

# Outbound email stub
curl -X POST http://localhost:3000/api/email/send \
  -H 'Content-Type: application/json' \
  -d '{"to":"sophie@example.com","subject":"Viewing confirmation","body":"Your Dubai Marina viewing is confirmed."}'
```

## Admin dashboard
Sign in at `/en/admin/login`, then explore:
- `/en/admin` — KPIs, lead score overview, recent audit activity
- `/en/admin/inventory` — status toggles & "Run Feed Sync"
- `/en/admin/crm` — pipeline filters, inline lead status updates, viewings
- `/en/admin/investors` — investor qualification & opportunity board
- `/en/admin/inbox` — unified Web/WhatsApp/Email conversations with AI replies highlighted

## Swapping the lightweight CRM
The MVP uses Prisma models (`Lead`, `Client`, `Conversation`, `Message`, `Viewing`) as a lightweight CRM behind `/api/leads` and the AI agents. To integrate an external CRM:
- **Salesforce / HubSpot**: map `POST /api/leads` and `PATCH /api/leads/[id]` to CRM lead/contact upserts, keep `Conversation`/`Message` mirrored to CRM activities, and store the external CRM ID on `Lead`.
- **UAE-focused CRMs** (Property Finder Manager, Bayut Pro CRM, Bitrix24): wire `/api/properties/sync` to their inventory webhook/API feed and push `Viewing` records back to their calendar.
- Keep `AuditLog` as the internal system of record for every AI action regardless of the CRM.
