import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PUBLIC_LANGS, homeCanonical, homePath } from './lib/public-language.mjs';
import { cityBySlug } from './lib/regions.mjs';
import { render, preparePage, blogPosts } from './dist/render.mjs';

test('Localised home links and structured breadcrumbs point to the canonical root', () => {
  for (const lang of PUBLIC_LANGS) {
    assert.equal(homeCanonical(lang), '/');
    assert.equal(homePath(lang), '/');
  }
});

test('Ad image dimensions reserve the uploaded height to width ratio', () => {
  for (const [ratio, height] of [[0.5, 350], [2, 1400], [1, 700]]) {
    const initial = { settings: { adImage:'/uploads/example.webp', adImageRatio:ratio, adLink:'' }, profiles:[] };
    const html = render(preparePage({ page:'blog', initial, language:'en', blogPage:1 }));
    const tag = html.match(/<img [^>]*src="\/uploads\/example.webp"[^>]*>/)?.[0] || '';
    assert.match(tag, /width="700"/);
    assert.match(tag, new RegExp('height="' + height + '"'));
  }
});

test('Article city links lead to active regional pages', () => {
  const linked = [];
  for (const post of blogPosts) {
    const data = preparePage({ page:'article', language:post.language, slug:post.slug });
    for (const city of data.blog.citySlugs) linked.push(city);
  }
  assert.ok(linked.includes('karachi'));
  assert.deepEqual(linked.filter(city => !cityBySlug(city)), []);
});

