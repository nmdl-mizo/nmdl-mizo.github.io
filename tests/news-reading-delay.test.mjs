import test from 'node:test';
import assert from 'node:assert/strict';

test('news reading delay is at least twelve seconds and grows for longer text', async () => {
  const { newsReadingDelay } = await import('../src/lib/utils/newsReadingDelay.mjs');
  assert.equal(newsReadingDelay('短いニュース'), 12000);
  assert.ok(newsReadingDelay('研究成果について詳しく説明します．'.repeat(15)) > newsReadingDelay('短いニュース'));
  assert.ok(newsReadingDelay('A detailed research result. '.repeat(35)) >= 30000);
});
