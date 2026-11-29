# Agents — blog repository

The canonical, public blog at ofriperetz.dev: a Turborepo monorepo. Rules that bind every
session (the 9.5 publish floor, what merging publishes, locks) are in
[CLAUDE.md](./CLAUDE.md); the article lifecycle is [sdlc/README.md](./sdlc/README.md).

| path                 | what it is                                                       |
| :------------------- | :--------------------------------------------------------------- |
| `apps/blog`          | the Next.js site; articles live in `apps/blog/content/articles/` |
| `apps/engage`        | the local engagement dashboard (port 7777)                       |
| `sdlc/`              | per-stage templates and records for articles                     |
| `docs/sdlc/intents/` | repo-level intents and their plans                               |

Commands (root, through turbo): `npm run build`, `npm run test` (the locks), `npm run lint`,
`npm run format`, `npm run sdlc:detect`. In `apps/blog`: `npm run dev`, `npm run test:coverage`,
`npm run audit:layout:local`. In `apps/engage`: `npm run selfcheck`.

dev.to publishing is the manual `publish-devto.yml` dispatch, never a merge. Everything else is a
check whose message names the fix.
