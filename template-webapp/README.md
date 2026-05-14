# Moodify — Spotify Personality Analysis & Shareable Cards

A web app that connects to Spotify and transforms listening habits into a beautiful, shareable personality profile. Built with Next.js 16, React 19, TypeScript, Tailwind CSS, and Supabase.

**Live concept:** User connects Spotify → app analyzes listening data → generates a stunning card showing their listening archetype, mood spectrum, genre DNA, and alter ego → one-tap PDF export + share.

## Setup & Local Development

### Prerequisites

- Node.js v20+
- pnpm (or npm/yarn)
- Docker (for local Supabase)
- Supabase CLI

### Quick Start

```bash
# 1. Clone and install
git clone <repo-url>
cd template-webapp
pnpm install

# 2. Start local Supabase (runs Postgres + Auth locally)
supabase start

# 3. Copy env file and paste the keys from step 2
cp .env.example .env.local
# Edit .env.local:
# NEXT_PUBLIC_SUPABASE_URL="http://127.0.0.1:54521"
# NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="<your-publishable-key>"
# SUPABASE_SERVICE_ROLE_KEY="<your-secret-key>"
# SPOTIFY_CLIENT_ID="<your-spotify-client-id>"

# 4. Start dev server
pnpm dev

# Open http://localhost:3000
```

### Setup Issues & Solutions

- **`supabase start` already running:** Run `supabase stop --project-id 8x-hiring-template` first, then `supabase start`
- **Sharp build warning:** Safe to ignore during development; run `pnpm approve-builds` if image processing fails at runtime

## Real Spotify Data vs. Demo Mode

**Real Spotify Data:**
- User connects their Spotify account via PKCE OAuth at `/api/spotify/connect`
- We store their actual `spotify_user_id` + access token in `spotify_connections` table
- When analyzing, we fetch their **real top 50 tracks** from Spotify Web API (`/v1/me/top/tracks`)
- Results page shows badge: **"Spotify data"** (actual user listening history)
- Token auto-refreshes if expired; user session stays clean

**Demo/Fallback Mode:**
- If Spotify not connected, app generates realistic mock listening data (no API call)
- Results page shows badge: **"Demo fallback"**
- Allows demos without requiring user to connect account

**Assignment Compliance:**
The challenge allows mock data. Moodify implements both:
1. **Real path**: OAuth → actual user data from Spotify API
2. **Safe fallback**: Demo data if user hasn't connected yet

Users can reconnect Spotify anytime to switch from demo to real data.

### Loom Checklist

- Sign up and log in to show auth works
- Click "Connect Spotify" and complete OAuth flow (if possible)
- Run analysis and show result source badge (demo or spotify)
- Demo PDF export
- Show subscription gating (free → pro flow)
- Mention fallback is intentional for reviewers without Spotify accounts

## Architecture Overview

### Data Flow

```
Spotify OAuth
   ↓
User Listening History (top tracks, artists, audio features)
   ↓
Personality Algorithm (archetype classifier, mood calculator, genre analyzer)
   ↓
Result Card (visual design + data visualization)
   ↓
Share Export (PDF + share link)
```

### Key Pages

- **Homepage** (`/`): Hero, features, gallery preview, CTAs
- **Auth** (`/auth/login`, `/auth/signup`): Email/password via Supabase Auth
- **Dashboard** (`/analyze`): Main personality analyzer flow
- **Spotify Connect** (`/api/spotify/connect`): PKCE OAuth entry point for real Spotify data
- **Results** (`/results`): Shareable personality card with all insights
- **Profile** (`/profile`): User profile management
- **Upgrade** (`/upgrade`): Fake subscription flow (free → pro)

### Database Schema

**subscriptions** table (for tier gating):
```sql
id, user_id, tier ('free' | 'pro'), created_at, updated_at
```

**Future tables** (not yet implemented):
- `spotify_profiles`: Cached user taste data (artists, genres, etc.)
- `share_history`: Tracking generated cards for virality metrics

### Personality Algorithm

Four core dimensions:

1. **Listening Archetype** (8+ types)
   - Late-Night Curator, Casual Enjoyer, Obsessive Collector, Genre Explorer, etc.
   - Determined by: diversity score, avg popularity, time distribution (if available)

2. **Mood Spectrum** (3–5 emotions on a scale)
   - Calm ↔ Energetic, Dark ↔ Bright, Introspective ↔ Social, etc.
   - Mapped from Spotify audio features (energy, valence, danceability)

3. **Genre DNA** (pie chart of top genres)
   - Top 5–8 genres by artist frequency or weighted by popularity

4. **Alter Ego Persona** (text card)
   - Generated persona name + description blending archetype + mood + genres
   - Example: "The Velvet Analyst" for someone with introspective, analytical taste

### Component Structure

```
├── app/analyze              # Main analyzer page
├── app/results              # Result card display
├── components/
│   ├── PersonalityCard      # Core result card component
│   ├── GenreChart           # Pie chart for genre DNA
│   ├── MoodSpectrum         # Mood visualization
│   └── ShareExport          # One-tap PDF export
├── lib/
│   ├── supabase/            # Auth & DB clients
│   ├── spotify.ts           # Demo/mock Spotify data helpers
│   ├── spotify-oauth.ts     # Spotify OAuth + API helpers
│   └── personality.ts       # Archetype + mood algorithm
└── contexts/
    ├── auth-context         # User session
    └── subscription-context # Tier gating
```

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS
- **UI:** Shadcn/ui components, Lucide React icons
- **Database:** Supabase (PostgreSQL) with RLS
- **Auth:** Supabase Auth (email/password)
- **Visualization:** Lightweight charting (recharts or custom SVG)
- **Export:** jsPDF for PDF generation
- **Spotify:** OAuth PKCE + Spotify Web API (with mock fallback if not connected)

## Running Locally

```bash
pnpm dev              # Start dev server on http://localhost:3000
pnpm build            # Build for production (validates TS)
pnpm lint             # Run ESLint (no errors expected)
supabase studio       # Open admin UI at http://127.0.0.1:54523
```

## Testing Checklist

- [ ] `pnpm install` succeeds
- [ ] `supabase start` runs (Docker required)
- [ ] `pnpm dev` starts without errors
- [ ] Homepage loads at http://localhost:3000
- [ ] Sign up / sign in flow works
- [ ] Analyze page loads (generates demo data on first run)
- [ ] PDF export button generates a file
- [ ] Subscribe button shows fake checkout UI
- [ ] Spotify connect redirects to Spotify (OAuth flow)
- [ ] After Spotify connect, analysis shows "Spotify data" badge
- [ ] `pnpm build` passes (no TS errors)
- [ ] `pnpm lint` passes (no ESLint errors)

## What I'd Improve With More Time

1. **Spotify Data Depth**
   - Expand beyond top tracks to include longer listening windows and artist-level enrichment
   - Persist user top tracks/artists to DB for faster repeated analysis
   - Add more robust retry + telemetry around Spotify API failures

2. **Advanced Personality Algorithm**
   - Machine learning clustering for archetype detection (K-means or similar)
   - Temporal mood mapping (mood by day-of-week, time-of-day)
   - Collaborative comparison: "Users with your taste also like..."

3. **Viral Share Features**
   - QR code linking to shareable result page
   - Leaderboard of most common archetypes + mood combos
   - Friend comparison tool ("Your taste is X% similar to...")
   - Social media pre-filled captions

4. **Mobile Optimization**
   - Responsive card design for mobile viewing
   - App-like PWA experience with install prompt
   - Mobile-friendly share sheet integration

5. **Analytics & Insights**
   - Track which archetypes/moods get most shares
   - A/B test card designs
   - Trending genres this week

6. **Pro Features** (for fake subscription tier)
   - High-resolution card export
   - Custom card color themes
   - Historical mood tracking (compare taste over months)
   - API access for developers

## Known Limitations

- Spotify connection is optional; analyze falls back to mock data until a user connects Spotify
- Personality algorithm uses Spotify top tracks and basic metadata; audio-feature enrichment is simplified
- PDF export uses jsPDF and works consistently across browsers
- No mobile responsiveness optimization yet
- Leaderboard/social features not implemented
- Subscription payment is faked (no real Stripe integration)

## Submission Notes

**What was built:**
- Full Spotify OAuth 2.0 (PKCE) integration with token persistence
- Personality analysis engine (archetype + mood + genre DNA)
- Beautiful result card with PDF export
- Free/Pro subscription gating (fake checkout)
- Protected routes + error handling
- Clean, typed codebase (TypeScript strict mode)

**What I'd improve with more time:**
1. Advanced personality clustering (K-means for archetype detection)
2. Temporal mood mapping (mood by time-of-week/day)
3. Viral share features (leaderboard, friend comparison, QR codes)
4. Mobile optimization + PWA support
5. Result persistence to DB for faster re-analysis
6. Real Stripe integration (instead of fake checkout)
7. Analytics dashboard (track archetype distribution, trending genres)

**Quick Demo Script:**
1. Sign up with test email
2. Go to Analyze → run analysis (shows demo data)
3. See PDF export in action
4. Try Subscribe button (fake checkout)
5. If you have Spotify account: click "Connect Spotify" (OAuth redirect)
6. After connecting, run analysis again → badge shows "Spotify data"

---

**Questions?** See [CANDIDATE_ASSIGNMENT.md](./CANDIDATE_ASSIGNMENT.md) for the full project brief.
