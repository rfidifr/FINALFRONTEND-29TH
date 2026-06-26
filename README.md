# RFID Frontend

dashboard for an arcade/amusement RFID card management system. This project is built with React, Vite, Tailwind CSS, and React Router, and includes separate employee and admin dashboard flows.

## Overview

The app provides a role-based interface for managing RFID cards, token balances, machines, refunds, logs, and downloadable reports. 

## Tech Stack

- React 18
- Vite 5
- React Router DOM 7
- Tailwind CSS
- Recharts
- jsPDF
- Lucide React

## Features

- Landing page with role-based access selection
- Login flow for employee and admin users
- Protected routes for both dashboards
- Employee dashboard for:
  - live transactions
  - machine monitoring
  - token storage and RFID card management
  - refunds
  - logs
  - CSV/PDF report export
  - about and support pages
- Admin dashboard for:
  - overview metrics and revenue trends
  - token storage
  - refunds
  - machine management
  - logs
  - about and support pages
- `localStorage` persistence for cards, transactions, machines, logs, and logged-in user
- Undo support for selected destructive actions like deleting cards or machines
- Cross-tab state synchronization using the browser `storage` event

## Default Login Credentials

Employee:

- Username: `employee`
- Password: `employee123`

Admin:

- Username: `admin`
- Password: `admin123`

## Getting Started

### Prerequisites

- Node.js 
- npm

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

## Available Scripts

- `npm run dev` - Start the Vite development server
- `npm run build` - Create a production build
- `npm run preview` - Preview the production build locally
- `npm run lint` - Run ESLint

## App Routes

Public routes:

- `/` - Landing page
- `/login` - Login screen

Employee routes:

- `/employee`
- `/employee/transactions`
- `/employee/machines`
- `/employee/storage`
- `/employee/refunds`
- `/employee/logs`
- `/employee/reports`
- `/employee/about`
- `/employee/support`

Admin routes:

- `/admin`
- `/admin/dashboard`
- `/admin/storage`
- `/admin/refunds`
- `/admin/machines`
- `/admin/logs`
- `/admin/about`
- `/admin/support`

## Data Model Notes

This project does not currently depend on an API. The application state is initialized with sample/mock data and then persisted in the browser.

Stored keys include:

- `inventory`
- `transactions`
- `machines`
- `logs`
- `user`

If you want to reset the app to its initial sample state, clear these keys from browser local storage.

## Folder Structure

```text
src/
  components/   Reusable UI pieces
  context/      Global app state and actions
  layouts/      Employee/admin dashboard shells
  pages/        Route-level screens
  App.jsx       Route configuration
  main.jsx      App entry point
```

## Notes
- Authentication is mock/demo-based and handled in the client.
- Reports can be exported as CSV or PDF from the employee dashboard.

"# rfidfrontend-26th-june" 
