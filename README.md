# Hashillion

**A daily computer science trivia game where the rarest correct answer wins.**

Every day there are seven prompts, such as *"Name a sorting algorithm"*, and you have 25 seconds for each one.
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
- **Rarity scoring**: answers are scored against what everyone else answered for that prompt. Until enough people have played, each answer's estimated popularity (its *weight*) fills in.
- **Forgiving input**: case, spacing and punctuation don't matter, aliases count (`JS` = `JavaScript`), and small typos are forgiven. Numbers must be exact.
- **Results**: a hash-table view of your answers, the most common answers, rare answers you could have given, your percentile, and a shareable emoji grid.
- **Admin panel** at `/admin`:
  - **Schedule**: choose the 7 prompts for any day and put them in order, or use *Suggest 7*. Days you leave open are filled automatically, preferring questions not used in the last 30 days and covering different categories.
  - **Question bank**: add and edit prompts and their accepted answers.
  - **Generate**: describe a topic and Claude writes new prompts with long lists of answers. You review them, edit them, and save the ones you want.
  - **Unrecognized answers**: see what players typed that wasn't accepted. If an answer is actually correct, accept it, and everyone who typed it gets their points back.
  - **Stats**: players, average and best score, and answer counts per prompt for any day.
- 22 sample questions to start with, covering algorithms, networking, languages, systems, theory, history and more.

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
| `ANTHROPIC_API_KEY` | Lets the admin panel generate questions with Claude. Get one at [console.anthropic.com](https://console.anthropic.com). |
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
