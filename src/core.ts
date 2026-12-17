// Core word-extraction logic, kept separate from the CLI so it can be
// unit-tested without stdin, stdout or the network.

import { parse } from 'parse5';

export type Level = 'a1' | 'a2' | 'b1' | 'b2' | 'c1' | 'c2';

export const levels: Record<Level, number> = {
  a1: 500,
  a2: 1000,
  b1: 2000,
  b2: 3000,
  c1: 5000,
  c2: 10000,
};

export const commonWords: ReadonlySet<string> = new Set(['the','be','to','of','and','a','in','that','have','i','it','for','not','on','with','he','as','you','do','at','this','but','his','by','from','they','we','say','her','she','or','an','will','my','one','all','would','there','their','what','so','up','out','if','about','who','get','which','go','me','when','make','can','like','time','no','just','him','know','take','people','into','year','your','good','some','could','them','see','other','than','then','now','look','only','come','its','over','think','also','back','after','use','two','how','our','work','first','well','way','even','new','want','because','any','these','give','day','most','us']);

// Non-content elements skipped when collecting text.
const skipTags = new Set(['script', 'style', 'noscript', 'template']);

interface NodeLike {
  tagName?: string;
  nodeName: string;
  value?: string;
  childNodes?: NodeLike[];
}

function findBody(node: NodeLike): NodeLike | null {
  if (node.tagName === 'body') return node;
  for (const child of node.childNodes || []) {
    const found = findBody(child);
    if (found) return found;
  }
  return null;
}

function collectText(node: NodeLike, out: string[]): void {
  if (node.tagName && skipTags.has(node.tagName)) return;
  if (node.nodeName === '#text') {
    if (node.value !== undefined) out.push(node.value);
    return;
  }
  for (const child of node.childNodes || []) collectText(child, out);
}

/** Extract the visible text from an HTML document. */
export function extractText(html: string): string {
  const doc = parse(html) as unknown as NodeLike;
  const body = findBody(doc) || doc;
  const parts: string[] = [];
  collectText(body, parts);
  return parts.join(' ');
}

/** Count lowercase words of 4+ letters in the text. */
export function wordFrequencies(text: string): Map<string, number> {
  const words = text.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];
  const freq = new Map<string, number>();
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1);
  return freq;
}

/**
 * Pick the advanced (non-common) words for a level, most frequent first.
 * Higher levels assume a larger known vocabulary, so fewer words qualify.
 */
export function selectAdvancedWords(
  freq: Map<string, number>,
  level: string,
): Array<[string, number]> {
  const threshold = levels[level.toLowerCase() as Level] || 1000;
  return [...freq.entries()]
    .filter(([w]) => !commonWords.has(w))
    .sort((a, b) => b[1] - a[1])
    .slice(0, threshold / 100);
}
