# Prowider — Mini Lead Distribution System

A full-stack Next.js application implementing a fair lead distribution system for service providers.

## Live Demo
Deploy to Vercel by connecting this repo. Set the env vars below.

## Setup Instructions

### Prerequisites
- Node.js 18+
- A Supabase project (PostgreSQL)

### Environment Variables
Create `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Install & Run
```bash
npm install
npm run dev
```

### Database Setup
Run the migrations in `/migrations/` folder against your Supabase project, or use the Supabase MCP tool.

---

## Architecture & Design Decisions

### Allocation Algorithm
The lead assignment is implemented as a **PostgreSQL stored function** (`assign_lead_to_providers`) for atomicity and concurrency safety.

**Steps:**
1. Acquire PostgreSQL advisory lock (`pg_advisory_xact_lock`) — prevents race conditions under simultaneous lead creation
2. Assign mandatory providers per service rules (checking quota)
3. Fill remaining slots using **round-robin from pool** — the current index is stored in `allocation_state` table and updated atomically within the same transaction
4. Update `providers.leads_received` counters atomically

**Pool definitions:**
- Service 1: Mandatory = [P1], Pool = [P2, P3, P4]
- Service 2: Mandatory = [P5], Pool = [P6, P7, P8]
- Service 3: Mandatory = [P1, P4], Pool = [P2, P3, P5, P6, P7, P8]

### Concurrency Handling
- **PostgreSQL advisory lock** (`pg_advisory_xact_lock(12345678)`) acquired at the start of every assignment transaction
- This ensures that even if 10 leads are created simultaneously, each one processes sequentially without corrupting the round-robin state or exceeding provider quotas
- The lock is transaction-scoped and released automatically on commit/rollback
- Duplicate phone+service protection is enforced at the **database level** via a `UNIQUE INDEX` — frontend validation is supplementary only

### Webhook Idempotency
- Every webhook call must include an `idempotency_key`
- Before processing, the system checks the `webhook_events` table for this key
- If found: return `{ idempotent: true }` immediately without re-processing
- If not found: process the event, then insert the key — atomically preventing duplicate effects
- Quota can **only** be reset via the `/api/webhook` endpoint, never from the user-facing form

### Real-time Dashboard
- Uses **Supabase Realtime** (WebSocket under the hood) to subscribe to `INSERT` events on `lead_assignments` and `UPDATE` events on `providers`
- When a new assignment fires, the dashboard fetches fresh data and highlights the updated provider card for 5 seconds

---

## Database Schema

```sql
services         -- id, name
providers        -- id, name, monthly_quota, leads_received
leads            -- id, customer_name, phone_number, city, service_id, description
lead_assignments -- lead_id, provider_id (UNIQUE per pair)
allocation_state -- service_id, pool_key, last_provider_index (round-robin state)
webhook_events   -- event_key UNIQUE, event_type (idempotency log)
```

## Routes
- `/request-service` — Customer lead submission form
- `/dashboard` — Provider dashboard with real-time updates
- `/test-tools` — Webhook simulation, idempotency test, concurrent lead generation

## API Endpoints
- `POST /api/leads` — Create lead + auto-assign
- `GET /api/leads` — List all leads
- `GET /api/providers` — Provider data with assignments
- `POST /api/webhook` — Process webhook (quota reset, idempotent)
- `POST /api/test/generate` — Generate N concurrent leads
