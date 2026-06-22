# EduPlan Pro - Task Manager

EduPlan Pro is a React + TypeScript web application for managing study tasks, deadlines, projects, members, tags, and reminders. The app is designed for students and small study teams, with support for Uzbek and Japanese UI text.

## Features

- Dashboard with total tasks, today's deadlines, completion count, completion rate, upcoming deadlines, project progress, and tag statistics
- Task management with create, edit, delete, complete toggle, search, status filter, priority filter, tag filter, and project filter
- Calendar page with month and week views
- Project management with color labels, date range, and progress tracking
- Member management with roles, email, avatar upload, and preferred language
- Settings for language, dark mode, notifications, reminder time, auto translation, tags, export, and reset
- Browser localStorage persistence
- JSON data export
- Optional auto translation using MyMemory Translation API

## Tech Stack

- React 19
- TypeScript
- Vite
- React Router
- Tailwind CSS
- lucide-react
- date-fns
- react-hot-toast
- uuid

## Project Structure

```text
TASKMANAGER/
  index.html
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  src/
    App.tsx
    main.tsx
    index.css
    types.ts
    context/
    hooks/
    pages/
    components/
    utils/
    i18n/
  submission_docs/
```

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## Notes

- The app stores data in the user's browser localStorage.
- No backend server or database is required.
- If auto translation is enabled, entered text may be sent to the external MyMemory Translation API.
- Generated Word documents for the school submission are in `submission_docs/`.

## Author

Sherbek
