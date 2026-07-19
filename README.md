# Shield Service

Shield Service is a production-grade backend security framework for Node.js. It provides framework-agnostic security primitives (authentication, authorization, cryptography, rate limiting, and inputs validation) along with adapter middlewares for popular web frameworks like Express.js.

## Monorepo Workspace Structure

This project is organized as a monorepo workspace managed by `pnpm`:

* **`packages/shield-core`**: The core package containing framework-agnostic security abstractions. It defines core error hierarchies, service container injection, abstract interfaces, and default Node.js-based implementations (such as JWT verification, Bcrypt hashing, AES/RSA hybrid encryption, and Zod schema validation).
* **`packages/shield-express`**: The Express.js adapter package. It translates core Shield services into ready-to-use Express middleware functions (`authenticate`, `authorize`, `validate`, and `protect`).
* **`examples/express-demo`**: A complete, runnable example application showcasing how to integrate Shield Service with Express.js, PostgreSQL, and Prisma.

---

## Prerequisites

* **Node.js**: `>= 20.14.0`
* **pnpm**: `>= 9.0.0`

---

## Getting Started

Follow these steps to set up the repository locally:

### 1. Install Dependencies
From the project root:
```bash
pnpm install
```

### 2. Generate Prisma Client
Generate the Prisma Database client types for the demo:
```bash
pnpm --filter express-demo db:generate
```

### 3. Build All Workspace Packages
Compile TypeScript source files into executable JavaScript:
```bash
pnpm build
```

### 4. Verify Types
Verify that all packages typecheck successfully with no compilation errors:
```bash
pnpm typecheck
```

---

## Workspace Scripts Summary

Run these scripts from the project root directory:

* `pnpm install` — Installs dependencies across all packages.
* `pnpm build` — Builds all packages in the workspace recursively.
* `pnpm typecheck` — Runs TypeScript compiler checks on all packages without emitting files.
* `pnpm test` — Runs the unit test suite across the workspace.
* `pnpm clean` — Cleans build directories (`dist/`).

---

## Running the Express Demo App

To start the demo app inside `examples/express-demo`:

1. Navigate to the demo directory:
   ```bash
   cd examples/express-demo
   ```
2. Copy the sample environment file:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and fill in the required variables (database connection string, JWT secrets, and RSA keys).
4. Run migrations and start the development server:
   ```bash
   pnpm db:migrate
   pnpm dev
   ```
