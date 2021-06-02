# robinstrategy

An **algorithmic trading** system in JavaScript — pulls market data, computes
technical indicators, runs strategies against them, and places orders through a
brokerage API.

> **Provenance:** written **2021**, by hand, years before AI coding assistants.
> Published as a portfolio archive. Commit history is the original 2021 timeline
> (migrated from SVN, dates preserved). Secrets and API config are excluded.

## Structure

- **`src/Market/`** — market-data + brokerage adapters: **Alpaca** (orders /
  account), **Polygon.io** and **Alpha Vantage** (prices, splits, fundamentals),
  behind a common interface.
- **`src/Trading/Indicators/`** — technical indicators computed over price series.
- **`src/Trading/Strategy/`** — strategies that turn indicators into buy/sell
  signals.
- **`src/Cache/`** — a caching layer over the data providers (rate-limit / cost
  control).
- **`src/Utils/`**, **`src/Poc/`** — helpers and proofs-of-concept.

## Design notes

Each data/brokerage provider is wrapped so the keys are loaded lazily through a
`config.getAPIKey()` / `getAPIClient()` indirection rather than hard-wired into
the call sites — so swapping providers or credentials touches one file.

## Running it

Config and secrets are not included. You'd supply your own `src/Configs/` modules
(`alpaca.js`, `polygon.js`, `alphavantage.js`, Firebase) exporting the relevant
`getAPIKey` / `getAPIClient` / `getAPISecret` accessors, plus a Firebase project.
Then `npm install` and run.
