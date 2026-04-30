# StayFund Frontend

The frontend for StayFund, built with React, Vite, TypeScript, and shadcn/ui.

## Features
- **Investor Dashboard**: Track total invested, monthly earnings, and portfolio allocation.
- **Operator Dashboard**: Create and manage rental projects.
- **Admin Panel**: Approve projects and trigger profit distributions.
- **Project Browsing**: Explore and invest in active projects.
- **Authentication**: JWT-based login and registration.

## Tech Stack
- **Framework**: React (Vite)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Charts**: Recharts
- **State Management**: React Context (Auth)
- **API Client**: Axios

## Getting Started

### Prerequisites
- Node.js

### Installation
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```

## Development
The frontend is configured to proxy API requests from `/api` to `http://localhost:3000`. Ensure the backend is running for full functionality.

## Project Structure
- `src/pages`: Main application pages.
- `src/components`: UI and Layout components.
- `src/hooks`: Custom hooks (Auth).
- `src/services`: API service configuration.
- `src/types`: TypeScript interfaces.
