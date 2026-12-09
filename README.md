# Hashillion

**A daily computer science trivia game where the rarest correct answer wins.**

Every day there are seven prompts, such as *"Name a sorting algorithm"* or *"Name a component inside a CPU"*, and you have 25 seconds for each one.
Every prompt has many right answers. The fewer other players gave yours, the better its time complexity:

| Tier | Meaning | Points |
|---|---|---|
| `O(1)` | almost nobody said that | 100 |
| `O(log n)` | a rare find | 80 |
| `O(n log n)` | nicely uncommon | 60 |
| `O(n²)` | a fair few said it | 40 |
| `O(2ⁿ)` | popular pick | 25 |
| `O(n!)` | everyone said that | 10 |
| `Segfault` | not an accepted answer | 0 |

At the end you see your answers as a hash table: a rare answer sits alone in its bucket, and a common one shows a chain of collisions.
Your total (out of 700) gives you a rank from *Hello World* to *Turing Laureate*.

Inspired by [Krillion](https://krillion.io).

## Features

- **Daily dive**: the same 7 prompts for everyone, starting at midnight in the timezone you set. Each player can play once a day, with no account needed.
- **Retry until time is up**: a wrong answer isn't locked in. You can keep guessing, and only a time-out is a `Segfault`.
- **Rarity scoring**: answers are scored against what everyone else answered for that prompt. Until enough people have played, each answer's estimated popularity (its *weight*) fills in.
- **Careful answer recognition** (`server/scoring.js`):
  - Case, spacing, punctuation, accents and possessives don't matter.
  - Filler words from the prompt are ignored, so "XOR gate", "quick sort algorithm" and "ext4 file system" all count.
  - Plurals count ("registers"), and so do aliases ("eax" = RAX, "std::vector" = vector).
  - Typos are forgiven, including swapped letters ("unsgined").
  - Short answers stay exact, so `jl` and `jle` are different, and port numbers must match exactly.
  - Typing several answers at once is rejected.
- **40 low-level sample questions with 3,200+ accepted answers**: algorithms, data structures, CPU internals, pipelines, caches, memory, digital logic, C/C++, x86, Linux, git, file systems and more. Some 275 rare answers come with a one-sentence explanation.
- **Results**: your answers drawn as a hash table (buckets, linked-list nodes, collision chains, NULL). Tap a bucket to see every accepted answer grouped by rarity, with search and explanations.
- **Admin panel** at `/admin`:
  - **Schedule**: choose the 7 prompts for any day, or use *Suggest 7*. Days you leave open fill themselves automatically.
  - **Question bank**: add and edit prompts. Answers are written one per line as `Answer|alias|alias:weight # explanation`.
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
The weights act as 100 imaginary players. An answer's share is:

```
share = (weight / total weight × 100 + real players who said it) / (100 + real valid answers)
```

So scores make sense from the very first player, and as more people play, real answers take over.
Each answer is scored when it is submitted, against everyone who answered before you.
The share then maps to a tier: under 0.5% is `O(1)`, under 2% is `O(log n)`, under 5% is `O(n log n)`, under 10% is `O(n²)`, under 20% is `O(2ⁿ)`, and anything more common is `O(n!)`.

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
