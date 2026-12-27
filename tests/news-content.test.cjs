const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const matter = require('gray-matter');

// Ordered SHA-256 snapshots of all ten original content strings, including links.
const originalContentHashes = {
  english: [
    '81c258792dc9d41a453922069f184ca5e482eea8243ae7b39a5ceed338b0fb10',
    'a0ba1bc0879a5464cd4ec472a901a4ea3565751947a4343c9b35838ea8c9cac2',
    'd30b9f8e7c341cd1ac93ceb5d770934df2489d1ce9835e6622adb9ee4c0fec9b',
    '0683b9b157bc322c0c008b46b5d5f26a8aced7244e272eaad6300aac556eb607',
    '93288c13852108ade699df66b312c8aea29a00eb46f88637dca4ed46d4f5195a',
    '64e28b99ebc4dd681212f13276129e7ded4b7ecced686a2a89efec9139016416',
    'eb2ad53f99ceb12278653766ed55b739120f9a1c62570805fbf08a13cd44438e',
    'fa2783715b697d3dfd6db8569a24f184d97964c997156d3c6eaf7c7454af791b',
    '87d15c9808ce05815583625b96ca7cee716b53a9d73bc2d68a77b344f56bb4d0',
    '25c391a7e947e664464c158b1d931f4a2dc0fbd599d6d461e400f6be3b0a6cf1',
  ],
  french: [
    'ae3f02c0f7f293857117689858e3905ab5e29f491a7aac73bb7e906b4d436174',
    '93d67993eeb2b87550860e0c1a73e811654f77666f7da57ded163ebc91dbab58',
    'f2c8740c985afb9adcaa615900ae059cfc21a46d16f1bf4a2242a13b3107fadc',
    '7e7470f4bb0eaa78c1f8113b7253cfc09b33722facb567ef01a220a2a78a3114',
    '587c293f5d3d3db0b60d946193aabbe478534cd4d0b64680ec643e974b279910',
    '23e488e158f7db7bedd9709b5003c62c9f74de3c041ed108f9b41a8fc4a56258',
    '01b53941c622de0dfc02eb7ec9e81f120e53846a5b8c84df39d6c913cb014bba',
    '92996c45dacb178b658c184ffdb1f1b8ba8a97670ec1394514d11e739c561a58',
    'e855cb63573279f506abb17b39bcdc83d402aeb66c0f583d15009d544a96fc82',
    '6b1f806a72730461d4fe15cca2a5ab06c5faf0f243dc6f9c84b5915fb831306c',
  ],
};

for (const language of ['english', 'french']) {
  const cards = matter(fs.readFileSync(path.join(__dirname, '..', 'src', 'content', 'sections', language, 'testimonial.md'), 'utf8')).data.testimonials;
  const news = cards.filter((card) => card.name !== '2026. NEWS');

  test(`${language}: start marker is first, unique, and nonempty`, () => {
    assert.equal(cards[0].name, '2026. NEWS');
    assert.equal(cards.filter((card) => card.name === '2026. NEWS').length, 1);
    assert.equal(cards[0].avatar, '');
    assert.equal(cards[0].designation, '');
    assert.match(cards[0].content, /START/);
    assert.match(cards[0].content, language === 'english' ? /latest news/i : /最新ニュース/);
    assert.match(cards[0].content, language === 'english' ? /own pace/i : /ペース/);
    assert.equal(cards.length, 11);
  });

  test(`${language}: every actual news card has a year and month`, () => {
    assert.equal(news.length, 10);
    for (const card of news) {
      assert.match(card.name, /\b\d{4}, (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\./);
    }
    assert.deepEqual(news.map((card) => card.name), [
      '2026, Dec.', '2026, Dec.', '2026, Dec.', '2026, Dec.',
      ...Array(2).fill(language === 'english' ? '2026, Dec. (posted)' : '2026, Dec.（投稿）'),
      '2026, Nov.', '2026, Nov.', '2026, Oct.', '2026, Oct.',
    ]);
  });

  test(`${language}: all original news text, links, and order are intact`, () => {
    assert.deepEqual(news.map((card) => createHash('sha256').update(card.content).digest('hex')), originalContentHashes[language]);
  });

  test(`${language}: life and visitors categories are preserved as designations`, () => {
    assert.equal(news[1].designation, language === 'english' ? 'Lab life' : '研究室の日常');
    for (const index of [4, 5]) {
      assert.equal(news[index].designation, language === 'english' ? 'Lab visitors' : '研究室への来訪');
    }
    for (const index of [0, 2, 3, 6, 7, 8, 9]) assert.equal(news[index].designation, '');
    assert.ok(news.every((card) => card.avatar === ''));
  });
}
