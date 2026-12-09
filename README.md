# Hashillion

A daily computer-science trivia game in the style of Krillion. Name an answer: the rarer it is, the better your time complexity. The rarest answer scores O(1), the most common O(n!), and running out of time gives you a Segfault.

There are 250 questions covering math, algorithms, data structures, low-level programming, computer architecture, machine learning and more. You can play the daily dive or unlimited random dives, and pick which topics you want.

## Run it locally

You need [Node.js 22](https://nodejs.org) or newer.

```bash
git clone https://github.com/jacolagrange/Hashillion.git
cd Hashillion
npm install
npm start
```

Open http://localhost:3000.

To update later, click **Check for updates** at the bottom of the home page. The game pulls the latest version and reloads by itself. (Or run `git pull` and restart `npm start`.)

## Add your own questions

Questions live in `data/bank/`. Add a `.js` file there (for example `data/bank/99-mine.js`) or add entries to an existing file, then restart with `npm start`. New questions are loaded automatically.

```js
'use strict';

module.exports = [
  {
    p: 'Name a sorting algorithm',  // the question
    c: 'Algorithms',                // category (see topicGroups in server/config.js)
    d: 'easy',                      // easy | medium | hard
    pin: 'XXXXX',             // the one rare O(1) answer
    a: 'XXXXX|YYYYY; XXXXX; XXXXX; ...; XXXXX',
    info: { 'XXXXX': 'Deletes every element that is out of order.' }, // optional
  },
];
```

- List the answers in `a` from most common to least common, separated by `;`.
- Put alternative spellings after `|`.
- Give each question at least 51 answers, so every time-complexity tier has at least 10.
- For number questions, you can add `rule: 'prime'` (or `power-of-two`, `fibonacci`, `perfect-square`, `perfect-cube`, `triangular`, `perfect-number`). Any correct number is then accepted, including expressions like `2^31-1`.  

Run `npm test` to check that every answer is recognised and the format is correct.

To share your questions with everyone, commit and push them (or open a pull request):

```bash
git add data/bank
git commit -m "Add questions about ..."
git push
```

Everyone else gets them with `git pull`.

## Suggest a missing answer

After a dive, open a question on the results screen and tap **Missing an answer? Suggest it**. The game first checks whether your answer already counts. If it doesn't, a pre-filled GitHub issue opens; submit it (you need a GitHub account).

The maintainer replies with one command and a bot adds the answer to `data/community.json`:

| Reply | Result |
| --- | --- |
| `/o1 <one-sentence explanation>` | Becomes the new O(1); the old O(1) answer drops to O(log n) |
| `/logn` `/nlogn` `/n2` `/2n` `/nfact` | Added in that tier (an explanation may follow) |
| `/reject` | Closed without adding |

Add `!` (for example `/logn!`) to add it even if the game thinks it already counts. Extra lines `name: Proper Name` and `aliases: one, two` fix the spelling or add other spellings.

## Settings

All settings are optional. To change the port, timezone or database location, copy `.env.example` to `.env` and edit it. To start over with a fresh database, delete `hashillion.db`.

## License

MIT © Jaco Lagrange. See [LICENSE](LICENSE).
