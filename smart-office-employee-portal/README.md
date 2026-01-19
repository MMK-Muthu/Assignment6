# Smart Office Employee Portal

A React + Vite application for managing employee attendance, tasks, and profiles with secure authentication.

## Project Overview

This is a full-stack employee management portal built with:
- **Frontend**: React with Redux Toolkit for state management and React Router for navigation
- **Backend**: Node.js server with JSON Server for mock database
- **Build Tool**: Vite for fast development and optimized production builds
- **Authentication**: JWT-based authentication

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd smart-office-employee-portal
```

2. Install dependencies:
```bash
npm install
```

## Running the Project

### Development Mode

Start both the frontend development server and backend server:
```bash
npm run dev
```

This will:
- Start the Vite development server with Hot Module Replacement (HMR)
- Start the Node.js backend server
- Open the application in your browser (typically at `http://localhost:5173`)

### Production Build

Build the project for production:
```bash
npm run build
```

### Production Mode (Windows)

Run the application in production mode on Windows:
```bash
npm run start:win
```

### Production Mode (macOS/Linux)

Run the application in production mode:
```bash
npm run start
```

### Preview Build

Preview the production build locally:
```bash
npm run preview
```

### Code Quality

Run ESLint to check code quality:
```bash
npm run lint
```

## Project Structure

- `src/` - React frontend source code
  - `components/` - Reusable UI components
  - `pages/` - Page components (Dashboard, Login, Profile, Tasks, Attendance)
  - `services/` - API service layer
  - `store/` - Redux store configuration and slices
- `server/` - Backend server code
  - `server.cjs` - Express server configuration
  - `db.json` - Mock database file
- `public/` - Static assets
- `index.html` - HTML entry point

## Features

- **Secure Login**: JWT-based authentication
- **Dashboard**: Overview of employee information
- **Attendance Tracking**: Monitor attendance records
- **Task Management**: Create and manage tasks
- **Profile Management**: Update employee profile information
- **Responsive Design**: Works on desktop and mobile devices

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Run production server (macOS/Linux) |
| `npm run start:win` | Run production server (Windows) |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint checks |
