# DevOps Task Tracker on Cloudflare

A portfolio project demonstrating Git, GitHub, Linux (Ubuntu on WSL2), Cloudflare Workers, D1 SQL, and GitHub Actions CI/CD.

## Architecture

Browser -> Cloudflare Worker -> D1 database
                 |
                 +-> Static frontend assets

Git push to `main` -> GitHub Actions -> unit tests -> Cloudflare deployment

## Features

- Responsive task dashboard
- Create, list, update status, and delete tasks
- JSON REST API and health endpoint
- D1 database with a versioned SQL migration
- Automated tests and GitHub Actions deployment

## Local development

1. Install Node.js LTS and Git.
2. Run `npm install`.
3. Run `npx wrangler login`.
4. Create a D1 database: `npx wrangler d1 create devops-task-tracker-db`.
5. Copy the returned database UUID into `wrangler.jsonc`.
6. Apply local migration: `npx wrangler d1 migrations apply devops-task-tracker-db --local`.
7. Start: `npm run dev`.

## Production

Apply the migration remotely with `npx wrangler d1 migrations apply devops-task-tracker-db --remote`, then deploy with `npm run deploy`.

## GitHub Actions secrets

Add repository secrets named `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

## API

- `GET /api/health`
- `GET /api/tasks`
- `POST /api/tasks` with `{ "title": "Learn Linux", "description": "Practice permissions", "status": "todo" }`
- `PATCH /api/tasks/:id` with title, description, and status
- `DELETE /api/tasks/:id`

Allowed statuses: `todo`, `in-progress`, `done`.

## Security notes

Never commit API tokens, passwords, `.dev.vars`, or `.env` files. This demo has no user authentication; do not use it for private or sensitive task data without adding authentication and authorization.
