'use strict';

const crypto = require('node:crypto');

module.exports = {
  /** Game name, shown in the UI. Change it here to rename the game. */
  gameName: process.env.GAME_NAME || 'Hashillion',
  port: Number(process.env.PORT) || 3000,
  dbPath: process.env.DB_PATH || './hashillion.db',
  timezone: process.env.GAME_TZ || 'Europe/Brussels',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  sessionSecret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  anthropicKey: process.env.ANTHROPIC_API_KEY || '',
  anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
  /** Model that referees answers which aren't on the list (fast, during play). */
  judgeModel: process.env.JUDGE_MODEL || 'claude-haiku-5-5',
  /** Set JUDGE=off to only accept answers on the list. */
  judgeEnabled: (process.env.JUDGE || 'on') !== 'off',
  judgeTimeoutMs: 8000,
  /** Questions per daily dive. */
  diveLength: 7,
  /** Seconds a player gets per question. */
  secondsPerQuestion: 25,
  /** Extra seconds of slack for network delay before an answer counts as timed out. */
  graceSeconds: 3,
};
