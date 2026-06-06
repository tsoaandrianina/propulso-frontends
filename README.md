# Propulso

This is a monorepo powered by Turborepo that contains:

- Two frontend apps using Vite + React + TypeScript
  - **dashboard**: Admin dashboard application
  - **web**: Public-facing web application

## Requirements

- Node.js (v20+ recommended)
- yarn

## Setup Instructions

### 1. Clone the Repository

```bash
git clone git@github.com:VIZION-STUDIO/propulso-frontends.git
cd propulso-frontends
yarn install
```

### 2. Creating your env files

For frontend apps, create a **.env.local** file in each app directory with variables like:

**apps/dashboard/.env.local:**

```env
VITE_BASE_API_URL=http://localhost:8080
VITE_ACCESS_TOKEN=your-access-token
```

**apps/web/.env.local:**

```env
VITE_BASE_API_URL=http://localhost:8080
```

### 3. Running your applications

Go to the root of your project and run:

```bash
yarn dev
```

This command will start all the frontend apps concurrently (dashboard, web
