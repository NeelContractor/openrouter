# OpenRouter

A full-stack LLM routing platform built as a Turborepo monorepo. Route requests to multiple AI providers through a single unified API.

---

## Architecture

```
openrouter/
├── apps/
│   ├── primary-backend/     # Auth, API keys, credits, models (Elysia.js + Prisma)
│   ├── api-backend/         # LLM proxy — routes requests to providers (Elysia.js)
│   └── dashboard-frontend/  # React dashboard (Bun + React 19 + Tailwind)
└── packages/
    └── db/                  # Prisma schema + client (shared across backends)
```

### Ports

| Service              | Port |
|----------------------|------|
| dashboard-frontend   | 3001 |
| primary-backend      | 3000 |
| api-backend          | 4000 |

---

## Tech Stack

- **Runtime** — [Bun](https://bun.sh)
- **Monorepo** — [Turborepo](https://turbo.build)
- **Backend framework** — [Elysia.js](https://elysiajs.com) with Eden treaty for type-safe client
- **Database** — PostgreSQL via [Prisma 7](https://www.prisma.io) + `@prisma/adapter-pg`
- **Frontend** — React 19, React Router v7, TanStack Query, Tailwind CSS v4, shadcn/ui
- **Auth** — JWT via `@elysiajs/jwt`, stored as httpOnly cookie

---

## Prerequisites

- Bun >= 1.x
- PostgreSQL running locally
- Google AI Studio API key (free at [aistudio.google.com](https://aistudio.google.com))

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo>
cd openrouter
bun install
```

### 2. Environment variables

Create a `.env` at the **monorepo root**:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mydb"
```

Create `apps/api-backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mydb"
GOOGLE_API_KEY="your-google-ai-studio-key"
ANTHROPIC_API_KEY=''
OPENAI_API_KEY=''
```

Create `apps/primary-backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mydb"
JWT_SECRET="your-secret-here"
```

### 3. Database setup

```bash
cd packages/db
bunx prisma migrate dev --name init
bunx prisma db seed
```

The seed creates Google as a company, seeds Gemini models (2.5 Flash, 2.0 Flash, etc.) and maps them to the Google API provider.

### 4. Run

```bash
# From monorepo root — starts all three apps
bun run dev
```

Or run individually:

```bash
# Terminal 1
cd apps/primary-backend && bun run dev

# Terminal 2
cd apps/api-backend && bun run dev

# Terminal 3
cd apps/dashboard-frontend && bun run dev
```

---

## API

### Primary Backend (`localhost:3000`)

| Method | Endpoint              | Description              | Auth     |
|--------|-----------------------|--------------------------|----------|
| POST   | `/auth/sign-up`       | Create account           | Public   |
| POST   | `/auth/sign-in`       | Sign in (sets cookie)    | Public   |
| POST   | `/auth/sign-out`      | Sign out (clears cookie) | Required |
| GET    | `/auth/profile`       | Get credits balance      | Required |
| GET    | `/models`             | List all models          | Public   |
| GET    | `/models/providers`   | List all providers       | Public   |
| GET    | `/models/:id/providers` | Providers for a model  | Public   |
| GET    | `/api-keys`           | List your API keys       | Required |
| POST   | `/api-keys`           | Create API key           | Required |
| PUT    | `/api-keys`           | Enable/disable key       | Required |
| DELETE | `/api-keys/:id`       | Delete API key           | Required |
| POST   | `/payments/onramp`    | Add 1,000 credits        | Required |

### API Backend (`localhost:4000`)

| Method | Endpoint                      | Description         | Auth          |
|--------|-------------------------------|---------------------|---------------|
| POST   | `/api/v1/chat/completions`    | Send chat request   | Bearer token  |

#### Example request

```bash
curl -X POST http://localhost:4000/api/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk-or-v1-your-api-key" \
  -d '{
    "model": "google/gemini-2.0-flash",
    "messages": [
      { "role": "user", "content": "Hello!" }
    ]
  }'
```

#### Response shape

```json
{
  "completions": {
    "choices": [
      { "message": { "content": "Hello! How can I help you?" } }
    ]
  },
  "inputTokensConsumed": 10,
  "outputTokensConsumed": 24
}
```

---

## Supported Models

Currently seeded with Google Gemini models (free tier via AI Studio):

| Model slug                    | Notes                    |
|-------------------------------|--------------------------|
| `google/gemini-2.5-flash`     | Best free option         |
| `google/gemini-2.5-pro`       | Most capable             |
| `google/gemini-2.0-flash`     | Fast and efficient       |
| `google/gemini-2.0-flash-lite`| Lightest/fastest         |
| `google/gemini-flash-latest`  | Always latest flash      |
| `google/gemini-pro-latest`    | Always latest pro        |

To add more providers (OpenAI, Anthropic, Groq), add entries to the DB and implement the corresponding class in `apps/api-backend/src/llms/`.

---

## Credits System

- New users get **1,000 credits** on signup
- Credits are consumed per request based on token usage:
  ```
  creditsUsed = (inputTokens × inputCost + outputTokens × outputCost) / 10
  ```
- Top up with 1,000 credits at a time via the Credits page or `POST /payments/onramp`
- Each API key tracks its own `creditsConsumed`

---

## Dashboard

Visit `http://localhost:3001` to access the dashboard.

- **Overview** — credits balance, active keys, model count, last activity
- **API Keys** — create, enable/disable, delete keys; reveal and copy key values
- **Credits** — view balance, per-key breakdown, add credits
- **Models** — browse available models, copy slugs, test with generated cURL commands