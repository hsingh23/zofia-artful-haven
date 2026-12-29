import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blogPosts, formatPostDate } from '../data/blogPosts.ts';
import { parseBlocks, parseLinks } from './markdown.ts';
import { mailtoUrl } from './mailto.ts';

process.env.TZ = 'America/New_York';

test('splits headings, lists that follow a paragraph line, and paragraphs', () => {
  assert.deepEqual(parseBlocks('# Title\n\nLayers of:\n- wind\n- rain\n\n### Next\nOne\nline.'), [
    { type: 'heading', level: 1, text: 'Title' },
    { type: 'paragraph', text: 'Layers of:' },
    { type: 'list', items: ['wind', 'rain'] },
    { type: 'heading', level: 3, text: 'Next' },
    { type: 'paragraph', text: 'One line.' },
  ]);
});

test('links only become links for http(s) addresses', () => {
  assert.deepEqual(parseLinks('On [Bandcamp](https://a.example/x).'), [
    { text: 'On ' }, { text: 'Bandcamp', href: 'https://a.example/x' }, { text: '.' },
  ]);
  assert.deepEqual(parseLinks('[x](javascript:alert(1))'), [{ text: '[x](javascript:alert(1))' }]);
});

test('every post has its own slug, starts with its title and leaves no Markdown behind', () => {
  assert.equal(new Set(blogPosts.map(p => p.slug)).size, blogPosts.length);
  for (const post of blogPosts) {
    const [first, ...rest] = parseBlocks(post.content);
    assert.deepEqual(first, { type: 'heading', level: 1, text: post.title });
    const text = rest.flatMap(b => b.type === 'list' ? b.items : [b.text]).flatMap(t => parseLinks(t)).map(p => p.text).join('\n');
    assert.doesNotMatch(text, /^#|^- |\]\(|\*\*|`/m, post.slug);
  }
});

test('post dates do not slip a day west of UTC', () => {
  assert.equal(formatPostDate('2024-01-15'), 'January 15, 2024');
});

test('mail links keep line breaks and special characters', () => {
  const url = new URL(mailtoUrl('Rock & roll?', 'Hi,\nit is 100% me'));
  assert.equal(url.pathname, 'hello@zzzoofia.com');
  assert.equal(url.searchParams.get('subject'), 'Rock & roll?');
  assert.equal(url.searchParams.get('body'), 'Hi,\nit is 100% me');
});
