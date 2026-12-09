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

## Add your own questions

Questions live in `data/bank/`. Add a `.js` file there (for example `data/bank/99-mine.js`) or add entries to an existing file, then restart with `npm start`. New questions are loaded automatically.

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

Run `npm test` to check that every answer is recognised and the format is correct.

To share your questions with everyone, commit and push them (or open a pull request):

```bash
git add data/bank
git commit -m "Add questions about ..."
git push
```

Everyone else gets them with `git pull`.

## Settings

All settings are optional. To change the port, timezone or database location, copy `.env.example` to `.env` and edit it. To start over with a fresh database, delete `hashillion.db`.
