# World Cup Predictions Webapp - Setup Guide

## Overview
A full-featured Next.js webapp for making World Cup predictions with friends and competing on the leaderboard.

### Features
- 🎯 **User Authentication** - Signup/Login with Supabase
- 📊 **Make Predictions** - Predict match scores before games start
- 🏆 **Scoring System** - 10 points for exact score, 5 for correct result
- 📈 **Leaderboard** - Real-time rankings based on total points

## Prerequisites
- Node.js 18+
- Supabase account (free tier works)
- football-data.org API key (free tier available)

## Setup Instructions

### 1. Get Your API Keys

#### Supabase Setup
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Copy your **Project URL** and **Anon Key** from Settings → API
3. Go to SQL Editor and run the following SQL commands:

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  created_at timestamp with time zone default now()
);

create table public.matches (
  id bigint generated always as identity primary key,
  external_match_id integer unique,
  home_team text not null,
  away_team text not null,
  kickoff_at timestamp with time zone not null,
  status text not null default 'SCHEDULED',
  home_score integer,
  away_score integer,
  stage text,
  created_at timestamp with time zone default now()
);

create table public.predictions (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  match_id bigint not null references public.matches(id) on delete cascade,
  pred_home integer not null,
  pred_away integer not null,
  points_awarded integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  unique(user_id, match_id)
);

-- Create function to get leaderboard
create or replace function get_leaderboard()
returns table(id uuid, username text, total_points bigint, predictions_count bigint) as $$
  select 
    p.id,
    p.username,
    coalesce(sum(pred.points_awarded), 0) as total_points,
    count(pred.id) as predictions_count
  from profiles p
  left join predictions pred on p.id = pred.user_id
  group by p.id, p.username
  order by total_points desc
$$ language sql;
```

4. Go to Authentication → Providers and enable Email/Password

#### football-data.org Setup
1. Go to [football-data.org](https://www.football-data.org/)
2. Sign up for a free account
3. Copy your API key from the settings

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Football Data API
FOOTBALL_DATA_API_KEY=your_football_data_api_key
```

### 3. Install Dependencies & Run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` in your browser!

## Project Structure

```
fifa_predictions/
├── app/
│   ├── api/
│   │   ├── sync-matches/        # Fetch matches from football-data.org
│   │   └── calculate-points/    # Calculate points for finished matches
│   ├── auth/
│   │   ├── login/               # Login page
│   │   └── signup/              # Signup page
│   ├── predictions/             # Make predictions for upcoming matches
│   ├── leaderboard/             # View rankings
│   └── layout.tsx               # Root layout
├── components/
│   └── Navigation.tsx           # Navigation bar
├── lib/
│   ├── supabase.ts             # Supabase client
│   ├── football-data.ts        # Football API integration
│   ├── scoring.ts              # Scoring logic
│   └── auth-context.tsx        # Auth context provider
└── .env.local                  # Environment variables
```

## Key Features

### Authentication
- Email/Password signup and login
- Username creation for leaderboard display
- Session management with Supabase Auth

### Predictions
- Browse upcoming World Cup matches
- Submit predictions for home/away scores
- Edit predictions before matches start
- View final scores after matches end

### Scoring System
- **10 points**: Exact score prediction
- **5 points**: Correct result (win/draw/loss)
- **0 points**: Wrong prediction

### Leaderboard
- Ranked by total points
- Shows number of predictions made
- Real-time updates

## Syncing Data

### Sync Matches
To fetch latest matches from football-data.org API:

```bash
curl http://localhost:3000/api/sync-matchnes
```

### Calculate Points
To calculate points for finished matches:

```bash
curl http://localhost:3000/api/calculate-points
```

### Automated Syncing (Optional)
You can set up cron jobs using external services like:
- **Vercel Cron Functions** (if deployed on Vercel)
- **AWS Lambda** with CloudWatch Events
- **GitHub Actions** scheduled workflows

Example GitHub Actions workflow (.github/workflows/sync.yml):

```yaml
name: Sync World Cup Data

on:
  schedule:
    - cron: '0 */6 * * *'  # Every 6 hours

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - name: Sync matches
        run: curl ${{ secrets.APP_URL }}/api/sync-matches
      - name: Calculate points
        run: curl ${{ secrets.APP_URL }}/api/calculate-points
```

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Add environment variables in project settings
4. Deploy!

### Other Platforms
- **Netlify**: Similar to Vercel, supports Next.js
- **Railway**: Simple deployment with environment variables
- **Render**: Good free tier option

## Troubleshooting

### "Cannot find module '@/lib/supabase'"
Make sure all files in `/lib` exist. Run:
```bash
ls -la lib/
```

### "Supabase error: Invalid JWT"
Check that your `NEXT_PUBLIC_SUPABASE_ANON_KEY` is correct in `.env.local`

### "Football API rate limit exceeded"
The free tier has 10 requests/minute. Don't call sync too frequently.

### Predictions not showing
- Make sure you're logged in
- Check browser console for errors
- Verify matches exist in database: `curl http://localhost:3000/api/sync-matches`

## Tips for Users

1. **Create Username Early**: Make sure to create an account quickly so your username is unique
2. **Predict Early**: Submit predictions before match kickoff times
3. **Check Leaderboard**: See how you're doing against coworkers
4. **Exact Scores Win**: Try to predict exact scores for max points

## Future Enhancements

- [ ] Profile pages with prediction history
- [ ] Export leaderboard as CSV
- [ ] Email notifications for upcoming matches
- [ ] Player MVP predictions
- [ ] Season history/past tournaments
- [ ] Admin panel to manage predictions

## Support

For issues:
1. Check the troubleshooting section above
2. Review Supabase documentation: https://supabase.com/docs
3. Check football-data.org API docs: https://www.football-data.org/documentation

Enjoy the tournament! ⚽🏆
