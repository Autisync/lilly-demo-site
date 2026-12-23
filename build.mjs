// Copies src/ to dist/ and writes dist/config.js. No install step.
//
//   CHAT_KEY       the website chat's key from the CRM (wc_...)
//   CRM_API_URL    default https://api.autisync.com/api
//   CRM_APP_URL    default https://app.autisync.com
//   BOOKING_SLUG   default lilly-preview (the CRM calendar)
//   TRACK_KEY      optional: counts visits in the CRM (as_...)
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

const env = (name, fallback = '') => String(process.env[name] || fallback).trim();
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('src', 'dist', { recursive: true });
const config = {
  site: 'lilly',
  chatKey: env('CHAT_KEY'),
  bookingSlug: env('BOOKING_SLUG', 'lilly-preview'),
  siteSlug: env('BOOKING_SLUG', 'lilly-preview'),
  api: env('CRM_API_URL', 'https://api.autisync.com/api').replace(/\/+$/, ''),
  app: env('CRM_APP_URL', 'https://app.autisync.com').replace(/\/+$/, ''),
  trackKey: env('TRACK_KEY'),
  listingsKey: '',
};
writeFileSync('dist/config.js', `window.SITE_CONFIG = ${JSON.stringify(config)};\n`);
console.log(config.chatKey ? `Built. Books into ${config.bookingSlug}.` : 'Built without CHAT_KEY: the chat buttons stay hidden.');
