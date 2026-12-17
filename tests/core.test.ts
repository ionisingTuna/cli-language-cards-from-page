import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  levels,
  commonWords,
  extractText,
  wordFrequencies,
  selectAdvancedWords,
} from '../src/core.ts';

const PAGE = `<!doctype html><html><head><title>t</title>
<style>.x { color: red; }</style>
<script>var secretword = 1;</script>
</head><body>
<article><p>The adventurous traveller wandered through misty mountains,
discovering ancient ruins and forgotten pathways.</p>
<p>Misty mountains, misty mornings.</p></article>
<template><span>hiddentext</span></template>
</body></html>`;

test('extractText returns visible body text only', () => {
  const text = extractText(PAGE);
  assert.match(text, /adventurous traveller/);
  assert.ok(!text.includes('secretword'), 'script content excluded');
  assert.ok(!text.includes('color'), 'style content excluded');
  assert.ok(!text.includes('hiddentext'), 'template content excluded');
});

test('extractText handles a document without a body', () => {
  assert.match(extractText('<p>hello world</p>'), /hello world/);
});

test('wordFrequencies counts lowercase words of 4+ letters', () => {
  const freq = wordFrequencies('The misty MISTY mountains, and a cat on a mat');
  assert.equal(freq.get('misty'), 2);
  assert.equal(freq.get('mountains'), 1);
  assert.equal(freq.get('the'), undefined, '3-letter words excluded');
  assert.equal(freq.get('cat'), undefined, 'short words excluded');
});

test('selectAdvancedWords drops common words and sorts by frequency', () => {
  const freq = wordFrequencies(extractText(PAGE));
  const advanced = selectAdvancedWords(freq, 'b1');
  assert.ok(advanced.length > 0);
  assert.equal(advanced[0]![0], 'misty', 'most frequent first');
  for (const [w] of advanced) {
    assert.ok(!commonWords.has(w), `${w} is not a common word`);
  }
});

test('higher levels select fewer words', () => {
  const freq = new Map<string, number>();
  for (let i = 0; i < 30; i++) freq.set(`uncommonword${i}`, 1);
  const a1 = selectAdvancedWords(freq, 'a1').length;
  const c2 = selectAdvancedWords(freq, 'c2').length;
  assert.equal(a1, levels.a1 / 100);
  assert.equal(c2, 30, 'c2 slice of 100 covers all 30');
  assert.ok(a1 < 30);
});

test('unknown level falls back to the b1-equivalent threshold', () => {
  const freq = new Map<string, number>([['uncommonword', 3]]);
  assert.equal(selectAdvancedWords(freq, 'x9').length, 1);
});
