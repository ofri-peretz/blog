# Agents — blog

Turborepo for ofriperetz.dev. Binding rules: [CLAUDE.md](./CLAUDE.md).

| path                 | what                              |
| :------------------- | :-------------------------------- |
| `apps/blog`          | Next.js site; `content/articles/` |
| `apps/engage`        | local engagement dashboard        |
| `sdlc/`              | article stage templates           |
| `docs/sdlc/intents/` | repo intents and plans            |

Root: `npm run build|test|lint|format|sdlc:detect`. `apps/blog`: `dev`, `test:coverage`,
`audit:layout:local`. `apps/engage`: `selfcheck`.
