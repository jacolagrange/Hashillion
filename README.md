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

To update later, run `git pull` and then `npm start`.

## Admin panel

To use the admin panel, create a `.env` file:

```bash
cp .env.example .env
```

Set `ADMIN_PASSWORD` in it, restart, and open http://localhost:3000/admin. From there you can choose the daily dive, edit questions and answers, and review answers the game didn't recognise.

## Add your own questions

Add a `.js` file to `data/bank/` (for example `data/bank/99-mine.js`), or add entries to an existing file. New questions are loaded the next time the server starts.

```js
'use strict';

module.exports = [
  {
    p: 'Name a sorting algorithm',  // the question
    c: 'Algorithms',                // category (see topicGroups in server/config.js)
    d: 'easy',                      // easy | medium | hard
    pin: 'Stalin sort',             // the one rare O(1) answer
    a: 'Quicksort|quick sort; Merge sort; Bubble sort; ...; Stalin sort',
    info: { 'Stalin sort': 'Deletes every element that is out of order.' }, // optional
  },
];
```

- List the answers in `a` from most common to least common, separated by `;`.
- Put alternative spellings after `|`.
- Give each question at least 51 answers, so every time-complexity tier has at least 10.
- For number questions, you can add `rule: 'prime'` (or `power-of-two`, `fibonacci`, `perfect-square`, `perfect-cube`, `triangular`, `perfect-number`). Any correct number is then accepted, including expressions like `2^31-1`.

Run `npm test` to check that every answer is recognised and that the format is correct.

## Settings

All settings are optional and go in `.env` (see `.env.example`): port, admin password, timezone, and database path. To start over with a fresh database, delete `hashillion.db`.
