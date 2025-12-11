# Exception Manager - Invoice Holds Portal

A customer-facing portal for managing invoice exceptions and holds, built with React, TypeScript, and Tailwind CSS.

## Features

### US-1: Consolidated Exception List
- Single, consolidated table of all exceptions in "On Hold" status
- Filter by Vendor, Region, Exception Reason, and Owner
- Sortable by Aging, Last Activity, Amount, Vendor, Invoice Number

### US-2: Real-time Alerting and Aging Insights
- Visual indicators for invoices with aging > 5 days (warning) or > 10 days (urgent)
- Color-coded left border on table rows
- Status badges with icons

### US-3: Root Cause Diagnosis and Context
- Detailed exception reason with human-readable labels
- Missing input field identification
- Full root cause explanation from policy engine

### US-4: In-Platform Collaboration
- Document upload functionality
- Comments/notes with user attribution and timestamps
- Activity feed showing all interactions

### US-5: Customer Self-Service Resolution
- Approve/Reject buttons in detail panel
- Status updates reflected immediately
- Audit log entries for all actions

### US-6: Centralized Audit Trail
- Complete timeline of all actions
- User ID and timestamp for every event
- Uneditable history for compliance

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Lucide React** - Icons
- **date-fns** - Date formatting

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run linting
npm run lint
```

## Project Structure

```
src/
├── components/
│   ├── Layout.tsx           # Main layout with sidebar
│   ├── Sidebar.tsx          # L1 navigation
│   ├── TopNav.tsx           # Top navigation bar
│   ├── FilterBar.tsx        # Filter controls
│   ├── ExceptionTable.tsx   # Exception list table
│   └── ExceptionDetailPanel.tsx  # Detail/action panel
├── data/
│   └── mockData.ts          # Mock data for demo
├── pages/
│   └── HoldsPage.tsx        # Main holds page
├── types/
│   └── index.ts             # TypeScript interfaces
├── App.tsx                  # Routes configuration
├── main.tsx                 # Entry point
└── index.css               # Global styles
```

## Design System

The portal follows the BlueCargo design system:

- **Primary Color**: Green (#16a34a)
- **Warning Color**: Amber (#f59e0b)
- **Danger Color**: Red (#ef4444)
- **Font**: Inter

## API Integration Notes

The current implementation uses mock data. To integrate with a real API:

1. Replace `mockExceptions` in `HoldsPage.tsx` with API calls
2. Update `handleApprove`, `handleReject`, and `handleAddComment` in `ExceptionDetailPanel.tsx`
3. Add proper error handling and loading states
4. Implement file upload to your storage service

## License

Proprietary - BlueCargo Inc.
