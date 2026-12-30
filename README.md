# cli-language-cards-from-page

Extract advanced words from a webpage based on your language level.

## Screenshots

Synthetic examples with fictional data.

![Synthetic terminal showing words above B1 level from a fictional page](screenshots/terminal-results.png)

![Synthetic word cards ranked by CEFR level and frequency](screenshots/word-cards.png)

## Usage
```
node index.js
```

Enter level (a1-c2) and URL when prompted. Shows top 50 advanced words above your level.
## Development

The CLI is written in TypeScript under `src/`: `core.ts` holds the pure
extraction logic (HTML text extraction, word frequencies, level-based
selection) and `index.ts` is the CLI entry point. The runnable `index.js`
and `core.js` at the repo root are compiled artifacts:

```bash
npm install
npm run typecheck   # strict tsc check
npm test            # unit tests for the core logic (no network needed)
npm run build       # regenerates index.js and core.js
```

CI runs the type check, rebuilds the artifacts (failing if the committed
files are stale), and runs the tests on every push and pull request.

## Architecture

```mermaid
flowchart TD
    A["index.js: ask for a level and URL"] --> B["src/index.ts: fetch the page"]
    B --> C["src/core.ts: extract words, count and rank them"]
    C --> D["Print up to 50 words with counts"]
    E["npm run build"] --> F["Compiled index.js and core.js"]
```

## Local setup

```mermaid
flowchart TD
    A["Node.js and npm"] --> B["npm ci"]
    B --> C["node index.js"]
    B --> D["npm run typecheck and npm test"]
    B --> E["npm run build after changing TypeScript"]
```

## Optional error reporting

The CLI runs without Sentry by default. An operator can explicitly opt in by
setting `LANGUAGE_CARDS_CLI_SENTRY_ENABLED=true` and `LANGUAGE_CARDS_CLI_SENTRY_DSN` to
an HTTPS Sentry project DSN. `LANGUAGE_CARDS_CLI_SENTRY_ENVIRONMENT` can label
the deployment.

A failing command sends a fixed error category only. No arguments, fetched
content, local filenames, request data, user data or raw errors are sent.
Local output and exit behavior are unchanged.
