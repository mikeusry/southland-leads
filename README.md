# leads.southlandorganics

Lead review dashboard for Southland Organics. Review incoming calls and form submissions, then send qualified leads to HubSpot.

## Features

- **Call Review**: Review incoming calls from Quo (phone system) with voicemail transcripts
- **Pixel Matching**: Automatically matches calls to website visitor journeys via CDP pixel data
- **HubSpot Integration**: One-click to create HubSpot contacts with enriched data
- **Lead Filtering**: Filter by new/all status

## Stack

- **Frontend**: Next.js 16, React 19, shadcn/ui, Tailwind CSS
- **Database**: point.dog Supabase (`crm_leads` table)
- **Integrations**: HubSpot API, Quo webhooks

## Setup

1. Clone the repo
2. Copy `.env.local.example` to `.env.local`
3. Add your credentials:
   - `HUBSPOT_ACCESS_TOKEN` - HubSpot Private App token
   - `NEXT_PUBLIC_SUPABASE_URL` - point.dog Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon key
   - `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key

4. Start development:
   ```bash
   npm install
   npm run dev
   ```

> **Note**: This app uses the existing `crm_leads` table in point.dog Supabase. No migrations needed.

## Deployment

Deploy to Vercel:

```bash
vercel
```

Set environment variables in Vercel dashboard.

## API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/leads` | GET | List leads for Southland Organics |
| `/api/leads` | POST | Create new lead |
| `/api/leads/[id]` | PATCH | Update lead status |
| `/api/hubspot` | POST | Send lead to HubSpot |
| `/api/webhook/quo` | POST | Receive Quo call webhooks |

## Quo Webhook Setup

1. Go to Quo settings > Webhooks
2. Add webhook URL: `https://leads.southlandorganics.com/api/webhook/quo`
3. Select events: `call.completed`, `voicemail.received`

## Site ID

Southland Organics site_id: `21f83386-0f05-4ef4-9f83-ef00c20ca67d`
