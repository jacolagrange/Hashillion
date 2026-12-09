# Hashillion

**A daily computer science trivia game where the rarest correct answer wins.**

Every day there are seven prompts, such as *"Name a sorting algorithm"* or *"Name a component inside a CPU"*, and you have 25 seconds for each one.
Every prompt has many right answers. The fewer other players gave yours, the better its time complexity:

| Tier | Which answers | Points |
|---|---|---|
| `O(1)` | exactly **one** answer per question: an iconic, genuinely rare one (e.g. TempleOS for operating systems) | 100 |
| `O(log n)` | the rarest answers after that | 80 |
| `O(n log n)` | uncommon answers (next 20%) | 60 |
| `O(n²)` | fairly common (next 15%) | 40 |
| `O(2ⁿ)` | popular (next 12%) | 25 |
| `O(n!)` | the most common answers (top 10%) | 10 |
| `Segfault` | time ran out without an accepted answer | 0 |

Tiers are assigned **by rank**. All accepted answers are sorted from most to least common, using real player answers blended with estimated popularity. Every tier except O(1) holds at least 10 answers, and every sample question has more than 51 answers.

At the end you see your answers as a hash table: a rare answer sits alone in its bucket, and a common one shows a chain of collisions.
Your total (out of 700) gives you a rank from *Hello World* to *Turing Laureate*.

Inspired by [Krillion](https://krillion.io).

## Features

- **Daily dive**: the same 7 prompts for everyone, starting at midnight in the timezone you set. Each player can play once a day, with no account needed.
- **Unlimited random dives**: 7 random prompts, as many times as you like. They avoid today's prompts and the next week's, and don't affect the daily rarity stats.
- **The dive**: every point takes you 10 m deeper, down through the computer stack from Userland to Silicon (7,000 m for a perfect score).
- **Retry until time is up**: a wrong answer isn't locked in. You can keep guessing, and only a time-out is a `Segfault`.
- **Rarity scoring**: answers are scored against what everyone else answered for that prompt. Until enough people have played, each answer's estimated popularity (its *weight*) fills in.
- **Careful answer recognition** (`server/scoring.js`):
  - Case, spacing, punctuation, accents and possessives don't matter.
  - Filler words from the prompt are ignored, so "XOR gate", "quick sort algorithm" and "ext4 file system" all count.
  - Plurals count ("registers"), and so do aliases ("eax" = RAX, "std::vector" = vector).
  - Typos are forgiven, including swapped letters ("unsgined").
  - Short answers stay exact, so `jl` and `jle` are different, and port numbers must match exactly.
  - Typing several answers at once is rejected.
- **A large sample bank**: low-level CS, tooling, maths and machine learning, each question with 51+ accepted answers: algorithms, data structures, CPU internals, pipelines, caches, memory, digital logic, C/C++, x86, Linux, git, file systems and more. Over 330 rare answers come with a one-sentence explanation.
- **Results**: your answers drawn as a hash table (buckets, linked-list nodes, collision chains, NULL). Tap a bucket to see every accepted answer grouped by rarity, with search and explanations.
- **Admin panel** at `/admin`:
  - **Schedule**: choose the 7 prompts for any day, or use *Suggest 7*. Days you leave open fill themselves automatically.
  - **Question bank**: add and edit prompts. Answers are written one per line as `Answer|alias|alias:weight # explanation`. A line starting with `* ` marks the question's single O(1) answer.
  - **Add questions**: copy a ready-made prompt into any Claude chat, paste the reply back, review, and save. No API key needed. With an API key it can also generate directly.
  - **Unrecognized**: everything players typed that wasn't accepted. If one is correct, accept it as a new answer or as another name for an existing answer.
  - **Stats**: players, scores and answer counts per day.
- **Optional Claude referee**: with `ANTHROPIC_API_KEY` set, answers that aren't on the list are checked by Claude once each, and correct ones are added for everyone. Without a key it's simply off.

## Run it locally

You need Node.js 22.13 or newer.

```bash
npm install
cp .env.example .env      # then set ADMIN_PASSWORD (and ANTHROPIC_API_KEY to generate questions)
npm start                 # http://localhost:3000, admin at http://localhost:3000/admin
```

`npm run dev` restarts the server when you change files, and `npm test` runs the tests.

## Configuration

| Variable | What it does |
|---|---|
| `ADMIN_PASSWORD` | Password for `/admin`. The admin panel is off until you set it. |
| `SESSION_SECRET` | Long random string used to sign admin sessions. Set it in production so logins survive restarts. |
| `ANTHROPIC_API_KEY` | Optional. Lets the admin panel generate questions directly, and turns on the Claude referee for unlisted answers. Everything else works without it. |
| `JUDGE` | Set to `off` to disable the Claude referee even when a key is set. |
| `ANTHROPIC_MODEL` | Model used to generate questions (default `claude-sonnet-5-5`). |
| `GAME_TZ` | Timezone where a new dive starts at midnight (default `Europe/Brussels`). |
| `DB_PATH` | Where the SQLite database is stored (default `./hashillion.db`). |
| `GAME_NAME` | Display name, in case you rename the game. |
| `PORT` | Port to listen on (default `3000`). |

Gameplay constants (questions per dive, seconds per question) are in `server/config.js`. Tier cut-offs and rank names are in `server/scoring.js`.

## Put it online

The app is a single Node.js server that stores its data in a SQLite file. **The one requirement is a persistent disk.** Otherwise every deploy erases the answers that rarity scoring is built on.

### Railway (easiest)

1. Push this repo to GitHub.
2. In [Railway](https://railway.app), create a project with **Deploy from GitHub repo** and pick this repo. Railway detects the Dockerfile.
3. Add a **Volume** to the service, mounted at `/data`.
4. Under **Variables**, set `ADMIN_PASSWORD`, `SESSION_SECRET` and `ANTHROPIC_API_KEY`.
5. Under **Settings → Networking**, generate a domain or add your own, such as `hashillion.dev`.

### Render

Create a **Web Service** from the repo (runtime: Docker), add a **Disk** mounted at `/data`, and set the same environment variables. A disk requires a paid instance.

### Fly.io

```bash
fly launch --no-deploy
fly volumes create data --size 1
# in fly.toml add:  [mounts] source = "data"  destination = "/data"
fly secrets set ADMIN_PASSWORD=... SESSION_SECRET=... ANTHROPIC_API_KEY=...
fly deploy
```

### Any VPS

```bash
docker build -t hashillion .
docker run -d -p 80:3000 -v hashillion-data:/data \
  -e ADMIN_PASSWORD=... -e SESSION_SECRET=... -e ANTHROPIC_API_KEY=... hashillion
```

Put it behind a reverse proxy such as Caddy or nginx for HTTPS.

## How scoring works

For each prompt, every accepted answer has a *weight*, which is a guess at how often people say it.
The weights act as 1,000 imaginary players, so a few early players can't reshuffle the tiers. An answer's share is:

```
share = (weight / total weight × 1000 + real players who said it) / (1000 + real valid answers)
```

Answers are ranked by share. The pinned answer, or the rarest one if none is pinned, is the only `O(1)`. The rest is split by rank: top 10% `O(n!)`, next 12% `O(2ⁿ)`, next 15% `O(n²)`, next 20% `O(n log n)`, and the remainder `O(log n)`. Each of these gets at least 10 answers. Ties are broken by weight, then by a stable random order. Your answer is scored when you submit it, against everyone who answered before you.

## Project layout

```
server/
  index.js      HTTP server and API routes
  game.js       daily dives, playing, results, auto-picking questions
  scoring.js    answer matching, typo tolerance, tiers and ranks
  generate.js   question generation with Claude
  db.js         SQLite schema and queries
  config.js     settings
data/
  seed-questions.js   sample question bank (loaded on first start)
public/
  index.html, app.js      the game
  admin.html, admin.js    the admin panel
  styles.css              shared styles
test/             node:test tests
```
