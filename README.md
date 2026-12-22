# Mountains Expeditions

Responsive React and Vite application for exploring Ukrainian Carpathian routes and booking expeditions with an Express + MySQL backend. The interface is available in Ukrainian and English.

## Run locally

1. Copy `.env.example` to `.env` and fill in your MySQL and JWT settings.
2. Seed the database and start the API server:

```sh
npm install
npm run seed
npm run api
```

3. Start the frontend dev server in another terminal:

```sh
npm run dev
```

## Checks

```sh
npm run lint
npm run format:check
npm run test
npm run build
```

Vitest and Testing Library cover unit tests. Cypress runs end-to-end scenarios on a separate Vite server. Husky runs lint-staged before commits, applying ESLint and Prettier to staged files.
