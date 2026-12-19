# OneHome — Five Apps, One Home

A unified business operations platform combining **Projects**, **Clients**, **Finance**, **Hiring**, and **Sales** into one cohesive SaaS application, featuring:

- **Home Dashboard** — Cross-module attention center, KPIs, revenue chart, sales pipeline, upcoming meetings, deadlines, notifications, and live activity feed.
- **Projects** — Table & card views, search/filters, create project modal, slide-over detail drawer with interactive task checklist that live-recalculates completion %.
- **Clients** — Directory with unmistakable **Waiting on Us** (rose) vs **Waiting on Client** (amber) badges, profile drawer, approval ownership switcher, requirements, and communication logging.
- **Finance** — Revenue/expense/profit KPIs, 6-month cashflow chart, invoices management (Mark Paid / Remind / Create), transactions ledger, and expense tracking.
- **Hiring** — Open positions (with optional client links), Kanban recruitment pipeline, candidates table, interview schedule, and stage movement.
- **Sales** — Pipeline board, weighted revenue forecast, deals table, performance analytics, and quick stage updates.
- **Before the Client Call** — Zero-scroll call preparation brief pulling live data for any selected client from all 5 modules, with the **latest client message**, **Waiting on Us vs Waiting on Client**, and **pre-call checklist** prominently at the top.
- **Design System** — Live colors (click-to-copy hex), typography scale, spacing scale, and all **8 core reusable UI components** used throughout the app.
- **Role Focus Navigation** — Switch between **Workspace Admin (5/5)**, **Editor (Projects & Clients only)**, **Finance Manager**, **Talent Partner**, **Account Executive**, or pin any custom combination of modules.

## Quick Start (Windows 11 / VS Code)

1. Open the folder `five-apps-one-home` in VS Code.
2. Open the integrated terminal (`Ctrl + ~`).
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the URL shown in the terminal (default `http://localhost:5173`).

## Build for Production

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Go to [vercel.com](https://vercel.com), click **Add New Project**, and import your repo.
3. Vercel auto-detects **Vite** (`npm run build`, output folder `dist`).
4. Click **Deploy**.
