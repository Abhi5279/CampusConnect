# CampusConnect

<div align="center">

<img src="./client/public/favicon.svg" alt="CampusConnect logo" width="96" />

**A privacy-aware campus assistance and item-handoff platform**

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![PWA](https://img.shields.io/badge/PWA-Enabled-5A0FC8)](https://web.dev/progressive-web-apps/)

</div>

CampusConnect helps verified students create, discover, accept, track, and complete campus assistance requests for items and handoffs. It combines role-based access, progressive privacy controls, AI-assisted request parsing, OTP-based handoff verification, and administration tools in a single responsive experience.

## Why CampusConnect

Campus communities often rely on fragmented group chats for peer assistance. CampusConnect provides a structured workflow with clear request statuses, eligibility checks, privacy boundaries, and accountability.

## Features

### For Students

- Student registration and admin approval workflow
- Manual or AI-assisted assistance request creation
- Public request board with category, urgency, and risk filters
- Three concurrent active request limit
- Request editing, cancellation, and automatic 48-hour expiration
- Helper interest, confirmation, and accepted-request tracking
- Progressive disclosure of private location and contact details
- Six-digit OTP verification for completed handoffs
- In-app conversations and notifications
- Reliability, campus points, and completed-handoff profiles
- Request disputes and PWA installation support

### For Administrators

- Pending student registration approvals and rejection
- Student suspension controls
- Request monitoring and force cancellation
- Dispute review and resolution
- Audit logs for administrative and request activity

### Platform Capabilities

- JWT authentication and protected API routes
- Role-based authorization for students and administrators
- Gemini-powered text extraction with a local heuristic fallback
- OTP hashing and attempt limits
- Helmet security headers and API rate limiting
- MongoDB primary connection with in-memory fallback for local development
- Gmail notification transport with a console fallback
- Responsive React UI and installable PWA

## Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | React 18, Vite 5, React Router, Tailwind CSS, Axios, Lucide React |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| AI | Google Gemini API with heuristic fallback |
| Email | Nodemailer with Gmail SMTP |
| Security | Helmet, CORS, express-rate-limit |
| PWA | Web manifest and service worker |

## Architecture

```mermaid
flowchart LR
    U[Student or Administrator] --> C[React PWA]
    C -->|REST API / JWT| A[Express API]
    A --> AU[Authentication & Roles]
    A --> RR[Request Workflow]
    A --> AD[Admin Services]
    A --> CH[Chat & Notifications]
    RR -->|Private Data DTOs| PP[Progressive Privacy]
    A --> DB[(MongoDB)]
    RR --> AI[Gemini API]
    AI -. fallback .-> HE[Local Heuristics]
    CH --> EM[Gmail / Console]
```

## Request Lifecycle

```mermaid
stateDiagram-v2
    [*] --> OPEN: Request created
    OPEN --> PENDING_ACCEPTANCE: Helper expresses interest
    PENDING_ACCEPTANCE --> ACCEPTED: Requester confirms helper
    ACCEPTED --> IN_PROGRESS
    IN_PROGRESS --> COMPLETED: OTP verified
    OPEN --> CANCELLED: Cancelled
    PENDING_ACCEPTANCE --> CANCELLED: Cancelled
    ACCEPTED --> DISPUTED: Dispute raised
    OPEN --> EXPIRED: 48-hour limit
```

## Project Structure

```text
CampusConnect/
├── client/
│   ├── public/                 # PWA icons, manifest, and service worker
│   └── src/
│       ├── components/         # Shared and feature components
│       ├── context/            # Authentication and sidebar state
│       ├── pages/              # Student and administrator pages
│       └── services/           # Axios API client
└── server/
    └── src/
        ├── config/             # Database, Gemini, and email setup
        ├── controllers/        # Application and route logic
        ├── middleware/         # Authentication, roles, and errors
        ├── models/             # Mongoose schemas
        ├── routes/             # Express API routes
        ├── services/           # AI, email, OTP, privacy, and notifications
        └── utils/              # Shared utilities
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB Atlas or a local MongoDB instance
- Optional: Google Gemini API key
- Optional: Gmail account with an app password

### 1. Clone the repository

```bash
git clone https://github.com/Abhi5279/CampusConnect.git
cd CampusConnect
```

### 2. Configure the backend

Create `server/.env` or a root `.env` file:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/campusconnect
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_secure_password

GEMINI_API_KEY=
GMAIL_USER=
GMAIL_APP_PASSWORD=
```

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URI` | No | MongoDB connection string. The server falls back to an in-memory MongoDB instance when unavailable. |
| `JWT_SECRET` | Production | Secret used to sign JWT tokens. |
| `CLIENT_URL` | No | Frontend origin. Separate multiple origins with commas. |
| `ADMIN_EMAIL` | No | Email used when seeding the first administrator. |
| `ADMIN_PASSWORD` | No | Password used when seeding the first administrator. |
| `GEMINI_API_KEY` | No | Enables Gemini extraction. If omitted, local heuristic parsing is used. |
| `GMAIL_USER` | No | Gmail address used for notification emails. |
| `GMAIL_APP_PASSWORD` | No | Gmail app password used by Nodemailer. |
| `PORT` | No | Backend port; defaults to `5000`. |
| `NODE_ENV` | No | Set to `production` for production deployments. |
| `SERVE_STATIC` | No | Set to `true` to serve the built React app from the backend. |

> Never use the built-in development or seed credentials in production. Set a strong JWT secret and administrator password.

### 3. Configure the frontend

Create `client/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

If `VITE_API_URL` is omitted, the client currently uses the configured hosted backend URL in `client/src/services/api.js`.

### 4. Install and run

Install and start the backend:

```bash
cd server
npm install
npm run dev
```

In a second terminal, install and start the frontend:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

### Production build

```bash
cd client
npm install
npm run build
```

The optimized frontend is generated in `client/dist`. The backend can serve it when `SERVE_STATIC=true` or when `client/dist` is present.

## API Overview

The backend exposes the following route groups:

| Route group | Purpose |
| --- | --- |
| `/api/auth` | Registration, login, and current-user profile |
| `/api/requests` | AI extraction and the full assistance request lifecycle |
| `/api/conversations` | Request-related conversations and messages |
| `/api/notifications` | User notifications and read status |
| `/api/admin` | Approvals, student management, disputes, force cancellation, and audit logs |
| `/api/health` | Service health check |

Example health check:

```bash
curl http://localhost:5000/api/health
```

## Privacy and Security

- Exact pickup locations, personal instructions, and contact information are withheld from public request responses.
- Private details are exposed only to the requester or confirmed helper in eligible request states.
- Passwords are hashed with bcrypt.
- Protected routes validate JWTs and role permissions.
- OTP values are hashed and expire after use.
- Request input is limited, routes are rate-limited, and sensitive errors are hidden in production.

## Deployment Notes

- Set `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLIENT_URL`, and `NODE_ENV=production`.
- Configure `VITE_API_URL` to the deployed backend `/api` endpoint at build time.
- Keep `GEMINI_API_KEY` and `GMAIL_APP_PASSWORD` as deployment secrets.
- Add the deployed frontend origin to `CLIENT_URL`.
- Configure HTTPS and restrict database and network access to trusted sources.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a focused feature branch.
3. Make and test your changes.
4. Open a pull request with a clear description and relevant screenshots or test evidence.

## Repository

- GitHub: [Abhi5279/CampusConnect](https://github.com/Abhi5279/CampusConnect)
