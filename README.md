# RoBoard — Roblox Game Analytics Dashboard

RoBoard gives Roblox developers a clean, readable view of how any public Roblox game is performing — no spreadsheet archaeology, no digging through a dozen pages.

Enter a game's universe ID and RoBoard shows live numbers from Roblox's public APIs: current players, total visits, favorites, like ratio, max players per server, and last-updated date. Look up a second game and RoBoard compares the two side by side, highlighting which one leads on each metric.

## The problem

Small and mid-size Roblox developers (myself included — my fishing game passed 155,000 visits) make update and marketing decisions from numbers that are scattered across the Creator Dashboard, the game page, and third-party trackers that are either paywalled or noisy. For a quick question like *"is my competitor's game actually bigger than mine, and where do I win?"* there is no simple, free, at-a-glance tool.

## What RoBoard does

- **Game lookup by universe ID** — one search returns a stat card set for any public game.
- **Live data, not samples** — every number comes from Roblox's public APIs at lookup time.
- **Two-game comparison** — the second lookup opens a comparison table (playing now, visits, favorites, like ratio) with the leading value highlighted.
- **Readable by design** — stat cards use a fixed label/value/hint pattern so the eye learns the layout once and scans fast; the comparison table answers "who wins where" without reading paragraphs.

## Architecture

```
src/
  api/roblox.ts        Typed client for the Roblox public APIs (single responsibility:
                       fetching + normalizing; components never call fetch directly)
  types.ts             GameStats / GameVotes models + like-ratio calculation
  components/
    GameSearch.tsx     Universe-ID input with validation and busy state
    GameCard.tsx       One game's stat-card grid
    ComparePanel.tsx   Two-game comparison table
  App.tsx              Orchestrates lookups, keeps the last two games, surfaces errors
```

Design decisions worth noting:

- **One API layer.** All Roblox endpoints, response shapes, and error handling live in `api/roblox.ts`. It exposes three small functions (`fetchGameStats`, `fetchVotes`, `fetchIconUrl`) plus `resolveUniverseId` for place-ID input, and throws a typed `RobloxApiError` with a user-readable message. If Roblox changes a payload, exactly one file changes.
- **Parallel fetches.** Votes and the game icon load in parallel after the main game payload, so a lookup costs two round trips, not three sequential ones.
- **In-memory cache.** Repeat lookups of the same universe are served from a `Map` cache in the API layer — comparisons and re-renders never refetch.
- **Comparison keeps the last two games.** State holds at most two `GameStats`; a third lookup replaces the oldest. This keeps the comparison honest ("the two games you are looking at") and the UI predictable.
- **No backend.** The Roblox endpoints used here are public and CORS-enabled, so a static front end is the whole deployment. If an endpoint ever loses CORS access, the API layer's base URLs are the single place to route through a proxy.

## Data sources (Roblox public APIs)

| Need | Endpoint |
| --- | --- |
| Game stats | `GET https://games.roblox.com/v1/games?universeIds={id}` |
| Votes | `GET https://games.roblox.com/v1/games/votes?universeIds={id}` |
| Game icon | `GET https://thumbnails.roblox.com/v1/games/icons?universeIds={id}&size=512x512&format=Png` |
| Place → universe | `GET https://apis.roblox.com/universes/v1/places/{placeId}/universe` |

## Run it

```bash
npm install
npm run dev     # local development
npm run build   # type-check + production build
```

## Roadmap

- [ ] Accept a game **link or place ID** in search (resolve to universe ID automatically)
- [ ] Search games **by name** via the Roblox games search endpoint
- [ ] Visits/players **trend chart** with locally stored snapshots (IndexedDB)
- [ ] "My games" watchlist pinned to the top, persisted in localStorage
- [ ] CSV export of a comparison for sharing with a team
- [ ] GitHub Pages deployment

## Process log

- **Scoping:** Chose a single-question tool ("how is this game doing, and how does it compare?") instead of a full analytics suite — depth on two views (lookup, compare) over breadth.
- **Scaffold:** Vite + React + TypeScript; strict TS config; components kept small and single-purpose.
- **API layer first:** Built and typed the Roblox client before the UI so components only ever see clean `GameStats` objects.

## Author

Wiranata Sutoyo (Remike Dev) — Roblox game developer & UI/UX designer.
Portfolio: https://kirax-12.github.io/remike-dev-portofolio/
