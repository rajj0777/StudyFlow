# StudyFlow — Academic Study Planner

StudyFlow is a responsive, dark-themed study planner web application designed to help students organize coursework, prioritize deadlines, and monitor study completion progress. All task data persists locally in the browser using `localStorage`, requiring no external database or paid APIs.

**Developer:** Nagaraj Wagdargi  
**University:** REVA University

---

## Features

- **Create Study Tasks:** Add tasks with subject name (with quick suggestions), detailed study notes/description, target deadline date, and priority level (`High`, `Medium`, `Low`).
- **View & Manage Tasks:** Clean, responsive card grid displaying task details, priority indicators, and human-readable deadline countdowns (`Due today`, `Due in 3 days`, `Overdue`).
- **Edit Existing Tasks:** Update any task's subject, description, deadline, or priority via an accessible edit modal.
- **Delete with Confirmation:** Safely remove tasks using a confirmation dialog to prevent accidental deletion.
- **Completion Tracking:** Toggle tasks between `Pending` and `Completed` states with a single click.
- **Search & Multi-Filter Controls:**
  - Live search across subjects and descriptions.
  - Filter by status (`All`, `Pending`, `Completed`, `Overdue`).
  - Filter by priority (`High`, `Medium`, `Low`) or specific subject.
  - Sort by earliest deadline, highest priority, or recently added.
- **Progress Dashboard:** Live summary displaying total tasks, completed tasks, pending tasks, overdue alerts, and a completion progress bar.
- **Persistent Browser Storage:** Tasks automatically save to `localStorage` and remain intact across page refreshes.
- **Responsive Dark Interface:** Adaptive layout with a collapsible mobile navigation drawer and desktop sidebar.

---

## Technologies Used

- **React 19** — Component-based UI and state management
- **TypeScript** — Type-safe data models and utilities
- **Tailwind CSS v4** — Utility-first responsive dark theme styling
- **Vite** — Fast development server and production bundler
- **Lucide React** — Crisp UI icons
- **Browser `localStorage`** — Client-side persistence without external dependencies

---

## Getting Started

### Prerequisites

- Node.js (v18 or later recommended)
- npm

### Installation & Running Locally

1. Install project dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open the application in your browser at `http://localhost:3000`.

### Build for Production

To create an optimized production bundle:

```bash
npm run build
```

To type-check the codebase:

```bash
npm run lint
```

---

## Project Structure

```text
├── index.html
├── package.json
├── README.md
└── src
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components
    │   ├── DashboardSummary.tsx
    │   ├── DeleteConfirmModal.tsx
    │   ├── FilterToolbar.tsx
    │   ├── TaskCard.tsx
    │   └── TaskModal.tsx
    ├── types
    │   └── study.ts
    └── utils
        ├── dateUtils.ts
        └── storage.ts
```
