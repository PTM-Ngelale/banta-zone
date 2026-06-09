# BantaZone — Project Context for Claude Code

## What We're Building
BantaZone is a mobile-first football banter app for African fans — specifically the Nigerian market. It lets fans of opposing teams go head-to-head in structured, game-like banter sessions tied to real match fixtures. Think rival fan trash talk, but with game mechanics, leaderboards, and shareable cards built for WhatsApp.

## Current Status
- All screens have been designed in Google Stitch and implemented in React Native (Expo)
- Screens are currently static/hardcoded — no real data or logic yet
- Next phase: wire everything up with Supabase, real fixture data, and realtime chat

## Tech Stack
- **Framework:** React Native with Expo (managed workflow)
- **Backend / Auth:** Supabase (auth, database, realtime)
- **Football Data:** API-Football (free tier) — fixtures, scores, lineups
- **Push Notifications:** Expo Notifications
- **Card Generation:** react-native-view-shot
- **File Sharing:** expo-sharing (WhatsApp share)
- **Build:** Expo EAS Build

## Folder Structure
```
bantazone/
├── app/
│   ├── (auth)/
│   │   └── login.jsx
│   ├── (tabs)/
│   │   ├── matches.jsx
│   │   ├── leaderboard.jsx
│   │   └── profile.jsx
│   └── banter/
│       └── [matchId].jsx
├── components/
├── constants/
│   └── theme.js
├── hooks/
└── lib/
    └── supabase.js
```

## Supabase Database Tables
- `users` — profile info, supported team, banter score
- `matches` — fixture data
- `messages` — banter room chat messages
- `predictions` — user match predictions
- `votes` — banter message votes

## Screens Already Built (Static)
1. **Onboarding** — team selection on first launch
2. **Match Hub** — fixture list with competition filter tabs (World Cup, EPL, UCL, AFCON)
3. **Banter Room** — split chat UI, home vs away fans, emoji reactions
4. **Banter Card** — shareable image card with match result and top banter quote
5. **Profile** — banter score, badges, supported team, win rate

## Feature Priority — MVP (must ship by June 11, 2026)
- Supabase auth (email, Google OAuth, phone OTP)
- Team selection on signup — saved to users table, shown once
- Match fixture list from API-Football with competition filter
- Realtime banter room chat per fixture (Supabase Realtime)
- Home vs away fan separation in chat rooms
- Basic word filter + report button for moderation
- Banter card generation (react-native-view-shot)
- One-tap WhatsApp share (expo-sharing)
- Basic banter scoring and global leaderboard
- Match predictions with points

## Feature Priority — V1.1 (post-launch)
- Live score updates during matches
- Push notifications before matches
- Banter voting (vote on who won an exchange)
- Pinned hot takes (most voted comments)
- Pidgin English mode
- Achievement badges
- Follow system
- Fan club private rooms
- Custom banter card styles (premium)

## Feature Priority — V2.0 (longer term)
- Rival system (mark a user as your rival)
- Win streak tracking
- Advanced analytics

## Design
- **Primary color:** #1A1A2E (deep navy)
- **Accent color:** #E94560 (red)
- **Style:** Dark theme, bold typography, high contrast
- **Target device:** Android-first (80%+ of Nigerian market)

## Target Market
- Nigerian football fans aged 18-35
- Mobile-first, WhatsApp-native
- Follows EPL, UCL, AFCON, and Super Eagles
- Secondary: West African diaspora, general African football fans

## Monetisation (Phase 1 — World Cup Window)
- Google AdMob on card generation and leaderboard screens
- Focus on user acquisition, not revenue during this phase

## Monetisation (Phase 2 — Post Tournament)
- BantaZone Pro subscription — ad-free, custom cards (₦500-₦1,000/month)
- Affiliate marketing — jerseys, fantasy football, streaming apps
- Brand sponsorships — telecoms, betting platforms, sports drinks
- Digital products — prediction guides, fan newsletters

## Key Notes
- Nigeria did NOT qualify for the 2026 World Cup — marketing should lean into "whose African team goes furthest" angle and position around AFCON as the next big event
- The shareable banter card is the core viral mechanic — every share is a free ad with BantaZone watermark
- Seed initial users via Expo Go APK link shared in football WhatsApp groups before Play Store submission
- Supabase free tier handles ~500 concurrent connections — monitor at 1,000 DAU

## Build Order (follow this sequence)
1. Supabase auth — login, signup, session persistence with AsyncStorage
2. Team selection onboarding — write to users table, show once
3. Match Hub — API-Football integration, competition filter, caching
4. Banter Room — Supabase Realtime chat, home/away split, word filter
5. Banter Card — ViewShot screenshot, WhatsApp share via expo-sharing
6. Profile + Leaderboard — user stats, banter score, badges
