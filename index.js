#!/usr/bin/env node
import readline from 'readline';
import { extractText, wordFrequencies, selectAdvancedWords, } from './core.js';
import { reportUnexpectedCommandFailure } from './monitoring.js';
async function main() {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const lines = rl[Symbol.asyncIterator]();
    // Async-iterator prompting also works with piped stdin, where rl.question can hang.
    const ask = async (q) => {
        process.stdout.write(q);
        const { value } = await lines.next();
        return value ?? '';
    };
    const level = await ask('Level (a1/a2/b1/b2/c1/c2): ');
    const url = await ask('URL: ');
    rl.close();
    const res = await fetch(url);
    if (!res.ok) {
        console.error(`Failed to fetch ${url}: HTTP ${res.status}`);
        process.exit(1);
    }
    const html = await res.text();
    const text = extractText(html);
    const freq = wordFrequencies(text);
    const advanced = selectAdvancedWords(freq, level);
    console.log('\nAdvanced words:');
    advanced.slice(0, 50).forEach(([w, c]) => console.log(`${w} (${c})`));
}
try {
    await main();
}
catch (error) {
    await reportUnexpectedCommandFailure();
    throw error;
}
