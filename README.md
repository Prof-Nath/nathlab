# NathLab

NathLab is an evolving learning and productivity project under THE BLUES. The current repository contains a bilingual Nath AI workspace built with React and TypeScript.

## Current implementation

The current interface includes:

- English and Yoruba interface options.
- AI chat conversations with locally stored conversation history.
- Search across saved conversations and notes.
- Reusable saved prompts.
- A notes workspace with local-device persistence.
- A backend `POST /api/chat` route that validates incoming messages and calls the AppDeploy-managed AI service.
- A health-check route at `GET /api/_healthcheck`.

The wider learning-platform vision may evolve. Features not present in the current code should be treated as planned work, not as shipped functionality.

## Technology

- React 19
- TypeScript 5.7
- Vite 6
- Tailwind CSS 3
- Lucide React
- AppDeploy client and server SDKs for platform integration

## Development

The repository provides these scripts:

```sh
npm run dev
npm run build
npm run preview
```

The application imports `@appdeploy/client` and the backend imports `@appdeploy/sdk`. Those integrations are supplied by the AppDeploy runtime, so a standalone local setup may require the corresponding platform environment and packages.

## Project status

**In development.** This repository is an active project, not a claim of a finished commercial learning platform. The current code and available platform integrations define what is implemented; roadmap items remain separate.

## Data and privacy

Conversation history, notes and language preference are stored in the browser's local storage in the current client implementation. Do not use a shared or public device for private notes. Do not commit credentials, API keys, production data or private user information.

## Repository

Source code: https://github.com/Prof-Nath/nathlab

