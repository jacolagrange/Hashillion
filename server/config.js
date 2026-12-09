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
  /** Questions per daily dive. */
  diveLength: 7,
  /** Seconds a player gets per question. */
  secondsPerQuestion: 25,
  /** Extra seconds of slack for network delay before an answer counts as timed out. */
  graceSeconds: 3,
};
