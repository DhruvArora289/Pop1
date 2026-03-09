# Pop1 CRM

Internal GTM/Sales CRM for the POP team.

## Tech Stack
- **Frontend:** React 18 + Vite
- **Database:** Supabase (PostgreSQL)
- **AI Service:** FastAPI + Whisper + Gemini 2.5 Flash (separate repo)

## Local Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
The `.env` file is already configured. For production, create a `.env.local`:
```
VITE_SUPABASE_URL=https://ypnomcfvpawwetazxapf.supabase.co
VITE_SUPABASE_KEY=your_anon_key_here
VITE_AI_BASE=http://localhost:8000
```

### 3. Set up Supabase tables
Run this SQL in your Supabase dashboard → SQL Editor:
```sql
create table if not exists calls (
  id text primary key, round text, client text, company text,
  region text, rep text, product text, medium text,
  type text, status text, date text, time text, tags text[]
);
create table if not exists reps (
  name text primary key,
  role text default 'Sales Rep',
  region text default 'USA'
);
```

### 4. Run the app
```bash
npm run dev
```
Open http://localhost:5173

### 5. (Optional) Run AI service
```bash
cd ../AI-Negotiator/ai_service
uvicorn main:app --reload --port 8000
```

## Login Credentials
| Username | Password | Role |
|----------|----------|------|
| admin    | admin123 | Admin |
| priya    | rep123   | Rep |
| arjun    | rep123   | Rep |
| sneha    | rep123   | Rep |
| rahul    | rep123   | Rep |

## Deploy
- **Frontend:** Push to GitHub → connect to Vercel → auto-deploys
- **AI Service:** Connect GitHub repo to Render.com

## Project Structure
```
src/
├── components/     # Reusable UI (Badge, Modal, Navbar, forms)
├── pages/          # One file per tab/page
├── hooks/          # useData.js — all Supabase operations
├── lib/            # supabase.js — API client config
├── constants/      # Shared data, colors, styles
└── App.jsx         # Root — just wires pages together
```
