# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.
Contains a Discord bot (style iHorizon) integrated into the Express API server.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Discord**: discord.js v14

## Discord Bot

- **Prefix**: `+`
- **Token secret**: `DISCORD_TOKEN`
- **Entry point**: `artifacts/api-server/src/bot/index.ts`
- **Commands**: `artifacts/api-server/src/bot/commands/`
- **Events**: `artifacts/api-server/src/bot/events/`
- **Handlers**: `artifacts/api-server/src/bot/handlers/`

### Commandes disponibles

| Catégorie | Commandes |
|-----------|-----------|
| Général | `+help`, `+botinfo`, `+invite` |
| Utilitaire | `+ping`, `+userinfo`, `+serverinfo`, `+avatar`, `+roleinfo`, `+say`, `+embed` |
| Modération | `+kick`, `+ban`, `+mute`, `+clear` |
| Fun | `+poll`, `+8ball`, `+coinflip` |

### Ajouter une commande

1. Créer le fichier dans `artifacts/api-server/src/bot/commands/<nom>.ts`
2. L'importer dans `artifacts/api-server/src/bot/handlers/commandHandler.ts`
3. L'ajouter dans le tableau `ALL_COMMANDS`
4. Rebuilder : `pnpm --filter @workspace/api-server run build`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server + Discord bot locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
