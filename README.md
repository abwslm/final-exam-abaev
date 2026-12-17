# ReadTrack

**Student:** Salim Abaev  
**Project number:** 5  
**Type:** Reading habit and streak tracker

ReadTrack is a responsive, bilingual reading tracker with a Minimal Light interface. Users track reading routines, check them off each day, earn XP, and review their activity. Its exam rule makes Saturday and Sunday neutral days for streak continuity.

## Goals

- Make reading goals easy to record and review.
- Keep streaks fair by excluding weekends from missed-day breaks.
- Demonstrate a static website connected to Supabase, with no build step.
- Provide English and Russian interface translations.

## Technologies

HTML5, CSS3, vanilla JavaScript, Supabase JavaScript CDN, GitHub Pages.

## Features

- Nickname profile and locally remembered language preference.
- Create, edit, archive, and restore reading habits with weekly goals.
- Daily duplicate protection and future-date validation.
- Per-habit and dashboard streaks, XP, levels, weekly progress, and 14-day activity view.
- Supabase persistence when configured; localStorage demo mode when it is not.
- Browser-based business logic self-tests in `tests.html`.
- Responsive sidebar and mobile navigation.
- 3D Interactive Minimalism styling with pointer-reactive depth, soft specular highlights, and reduced-motion support.

## Screenshots

_Add screenshots here after capturing the deployed application._

## Run locally

Open `index.html` directly in a modern browser. This ReadTrack deployment is connected to its own Supabase project. When reusing the code for another project, set the Project URL and public publishable key in `app.js`. If no credentials are configured, the app shows a notice and stores demo data in this browser's localStorage.

## Supabase setup

1. Create a Supabase project.
2. The deployed app is configured with the ReadTrack Project URL and public publishable key in `app.js`. For a different Supabase project, replace `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. Never use a `service_role` or secret key in this static application.
3. In Supabase SQL Editor, run the SQL below.
4. Reload the site and use a nickname. Existing nickname records will load from Supabase.

### Database SQL

```sql
create extension if not exists pgcrypto;

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  nickname text not null,
  name text not null,
  goal_per_week integer not null default 5 check (goal_per_week between 1 and 7),
  category text not null default 'reading',
  description text not null default '',
  created_at timestamptz not null default now(),
  archived boolean not null default false
);

create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  checkin_date date not null,
  xp_earned integer not null default 10 check (xp_earned >= 0),
  created_at timestamptz not null default now(),
  constraint checkins_habit_date_unique unique (habit_id, checkin_date)
);

create index if not exists habits_nickname_created_at_idx on public.habits (nickname, created_at desc);

alter table public.habits enable row level security;
alter table public.checkins enable row level security;

grant usage on schema public to anon;

grant select, insert, update on public.habits to anon;

grant select, insert on public.checkins to anon;

-- Deliberately public demo policies. Nickname is not identity or authorization.
drop policy if exists "demo habits readable" on public.habits;
create policy "demo habits readable" on public.habits for select to anon using (true);
drop policy if exists "demo habits insertable" on public.habits;
create policy "demo habits insertable" on public.habits for insert to anon with check (true);
drop policy if exists "demo habits updatable" on public.habits;
create policy "demo habits updatable" on public.habits for update to anon using (true) with check (true);
drop policy if exists "demo checkins readable" on public.checkins;
create policy "demo checkins readable" on public.checkins for select to anon using (true);
drop policy if exists "demo checkins insertable" on public.checkins;
create policy "demo checkins insertable" on public.checkins for insert to anon with check (true);
```

The client filters habits by nickname, but anyone with the public site and publishable key can read or modify anonymous records through the API. These policies are only suitable for an exam demonstration. They do **not** make records private. Do not store sensitive data. For a real product, add real authentication and policies tied to verified user identities.

## GitHub Pages deployment

1. Create a public repository named `final-exam-abaev` and push these files to the repository root on branch `main`.
2. Open repository **Settings → Pages**.
3. Under Build and deployment, select **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.
5. Wait for the Pages deployment workflow to complete and open its published URL.

**Live application:** [https://abwslm.github.io/final-exam-abaev/](https://abwslm.github.io/final-exam-abaev/)  
**Repository:** [https://github.com/abwslm/final-exam-abaev](https://github.com/abwslm/final-exam-abaev)

There is no build command. Keep `index.html`, `style.css`, `app.js`, `logic.js`, and `translations.js` at the root.

## Rule concept map

- Habit forms and Supabase/local data adapter → `app.js`
- Habit and check-in validation, streaks, XP, weekly progress → `logic.js`
- English and Russian interface strings → `translations.js`
- Layout, responsive styling, focus states → `style.css`
- SQL schema, uniqueness, RLS → this README and Supabase
- Self-tests → `tests.html`

### Weekend streak rule

Streak math uses ISO calendar dates and UTC date arithmetic to avoid parsing localized date strings. Saturday and Sunday are skipped when walking between expected check-in dates. Friday and Monday are adjacent streak days; a missing Tuesday between Monday and Wednesday breaks a streak. Weekends are neutral and do not add a missed day. The reusable calculations are in `logic.js` and have dedicated tests in `tests.html`.

### XP and levels

A successful check-in awards 10 XP. The level is `Math.floor(XP / 100) + 1`, so each 100 XP advances one level. Duplicate check-ins do not award XP. The unique database constraint provides a second duplicate guard.

### Languages

The top-right switcher changes the interface immediately without reloading. `translations.js` centralizes UI strings. `localStorage` remembers the language (`readtrack-lang`) and nickname. Date labels use `Intl.DateTimeFormat` with `en-US` or `ru-RU`. Habit records are not changed by switching languages.

## AI log

Example prompts used to guide implementation:

1. “Build a responsive bilingual reading habit tracker using plain HTML, CSS and JavaScript.”
2. “Implement reusable streak calculations where weekends never break a streak, and test Friday-to-Monday continuity.”
3. “Add Supabase persistence with a public publishable key, a unique habit/date check-in constraint, and setup instructions.”

**Example mistake and correction:** a naive consecutive-calendar-date streak would break from Friday to Monday. The corrected rule skips weekend dates and tests that continuity explicitly.

## Suggested exam commit sequence

Make genuine commits as work progresses; do not create commits that misrepresent work. Suggested milestones: initial structure and README; responsive HTML; Minimal Light CSS; habit management; weekend streak logic; Supabase integration; translations; self-tests and final improvements. For the teacher's later change request, test the change and use a commit message beginning `CHANGE:`.
