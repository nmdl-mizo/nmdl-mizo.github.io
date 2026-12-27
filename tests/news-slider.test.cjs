const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const slider = fs.readFileSync(path.join(__dirname, '../src/lib/newsSlider.ts'), 'utf8');
const template = fs.readFileSync(path.join(__dirname, '../src/layouts/partials/Testimonial.astro'), 'utf8');

test('all news uses a uniform four-second interval', () => {
  assert.match(slider, /delay:\s*4000/);
  assert.doesNotMatch(template, /data-swiper-autoplay|newsReadingDelay/);
});

test('the slider has no added text controls or instructions', () => {
  assert.doesNotMatch(template, /news-control|data-news-toggle|data-news-previous|data-news-next|data-news-start>/);
  assert.doesNotMatch(template, /labels\.hint/);
});

test('autoplay continues after swiping and does not stop merely on hover', () => {
  assert.match(slider, /disableOnInteraction:\s*false/);
  assert.match(slider, /pauseOnMouseEnter:\s*false/);
  assert.doesNotMatch(slider, /userPaused|stopForReading|focusin|pointerenter/);
});
