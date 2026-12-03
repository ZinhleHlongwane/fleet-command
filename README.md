 <div align="center">

# 🛰️ Fleet Command

**A full-stack drone fleet manager built with the PERN stack: PostgreSQL, Express, React and Node.**

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?logo=postgresql&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)

</div>

Register drones, dispatch them on missions, and track their battery and position over time. Anyone can view the dashboard, while authenticated operators can manage the fleet.

## Why I built it

I already had a drone fleet backend built with Spring Boot in my Cloud Fleet project.

I wanted to rebuild the same domain using the Node.js and Express stack so I could compare how the same type of system feels in **Spring Boot versus Express**.

I later migrated the backend from JavaScript to TypeScript to add static typing and improve maintainability.

This version also gave me more practice building a complete application with both a backend and a frontend.

I intentionally used raw SQL instead of an ORM so I could keep the database interactions visible and understand what was happening underneath the application.

## What you can do

- 🔐 Register and log in as an operator using JWT authentication
- 🚁 Add, update and remove drones
- 📍 Dispatch drones to missions
- ✅ Complete or abort missions
- 🔋 Track drone battery levels
- 🧭 Track drone grid positions
- 📊 View telemetry history for each drone
- 🔄 Recall drones back to base
- 🖥️ Monitor fleet activity through a central dashboard
- 🗺️ View drone positions on a tactical fleet map using operational grid coordinates
- 🔎 Open individual drone detail pages with battery, position, home base and last-seen information
- 📋 Review mission history and recent telemetry for individual drones
- 🔒 Access protected operator actions through authenticated routes

## How it fits together

```mermaid
flowchart LR

  U["User"] --> UI["React Frontend"]

  UI -->|HTTP / REST| API["Express API"]

  API --> AUTH["JWT Authentication"]

  API --> D["Drone Routes"]
  API --> M["Mission Routes"]
  API --> T["Telemetry Routes"]

  D --> DB[("PostgreSQL")]
  M --> DB
  T --> DB
  AUTH --> DB
```

## Tech stack

| Area | Technology |
|---|---|
| **Database** | PostgreSQL |
| **Backend** | Node.js, Express, TypeScript |
| **Authentication** | JWT, bcrypt |
| **Frontend** | React, Vite, React Router |
| **Styling** | Plain CSS |
| **Database access** | `pg` with raw SQL |
| **API style** | REST |
| **Testing** | Node.js built-in test runner, Supertest |
| **Development** | TypeScript, tsx, nodemon |

## Frontend application

The React frontend provides the operator interface for managing and monitoring the fleet.

### Dashboard

The dashboard brings the main fleet information together:

- Fleet summary cards showing total, active and idle drones, plus active missions
- Fleet overview with individual drone cards
- Tactical fleet map showing drone positions on an operational grid
- Mission tracking panel showing recent mission activity

### Drone details

Each drone has its own detail page containing:

- Aircraft identity, model and current status
- Battery level and operational position
- Registered home base and last-seen timestamp
- Mission history for that drone
- Recent telemetry readings
- Operator actions to recall or remove a drone

### Other application pages

- **Missions:** View and manage dispatched missions.
- **Login and registration:** Authenticate operators.
- **Protected routes:** Restrict operator-only actions to authenticated users.

The tactical map currently uses the drones' stored grid coordinates. It is not GPS tracking or a live WebSocket feed.

## Project screenshots

The screenshots below show the application interface, including the dashboard and its main pages.

> **To add the images locally:** Download the [cropped screenshot archive](https://github.com/ZinhleHlongwane/fleet-command/tree/docs/add-project-screenshots/screenshots) and extract the `screenshots/` folder into the repository root. The image links below use these paths.

| Dashboard and fleet overview | Fleet map and monitoring |
|---|---|
| ![Fleet Command screenshot 01](screenshots/fleet-01.jpg) | ![Fleet Command screenshot 02](screenshots/fleet-02.jpg) |
| ![Fleet Command screenshot 03](screenshots/fleet-03.jpg) | ![Fleet Command screenshot 04](screenshots/fleet-04.jpg) |
| ![Fleet Command screenshot 05](screenshots/fleet-05.jpg) | ![Fleet Command screenshot 06](screenshots/fleet-06.jpg) |
| ![Fleet Command screenshot 07](screenshots/fleet-07.jpg) | ![Fleet Command screenshot 08](screenshots/fleet-08.jpg) |
| ![Fleet Command screenshot 09](screenshots/fleet-09.jpg) | ![Fleet Command screenshot 10](screenshots/fleet-10.jpg) |
| ![Fleet Command screenshot 11](screenshots/fleet-11.jpg) | ![Fleet Command screenshot 12](screenshots/fleet-12.jpg) |
| ![Fleet Command screenshot 13](screenshots/fleet-13.jpg) | ![Fleet Command screenshot 14](screenshots/fleet-14.jpg) |
| ![Fleet Command screenshot 15](screenshots/fleet-15.jpg) | ![Fleet Command screenshot 16](screenshots/fleet-16.jpg) |
| ![Fleet Command screenshot 17](screenshots/fleet-17.jpg) | ![Fleet Command screenshot 18](screenshots/fleet-18.jpg) |
| ![Fleet Command screenshot 19](screenshots/fleet-19.jpg) | ![Fleet Command screenshot 20](screenshots/fleet-20.jpg) |
| ![Fleet Command screenshot 21](screenshots/fleet-21.jpg) | ![Fleet Command screenshot 22](screenshots/fleet-22.jpg) |

## Run it

### 1. Start PostgreSQL

Using Docker:

```bash
docker compose up -d
```

Or create a local PostgreSQL database called:

```text
fleet_command
```

### 2. Start the backend

```bash
cd backend
cp .env.example .env
npm install
npm run db:init
npm run dev
```

On Windows, if `cp` is unavailable:

```powershell
Copy-Item .env.example .env
```

The backend runs on:

```text
http://localhost:5000
```

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

The Vite development server proxies `/api` requests to the backend.

### 4. Optional sample data

```bash
psql -d fleet_command -f backend/src/db/seed.sql
```

## Backend testing

The backend uses Node.js's built-in test runner with Supertest for API testing.

Run the tests from the backend directory:

```bash
cd backend
npm test
```

To check TypeScript types without generating build files:

```bash
npx tsc --noEmit
```

To compile the backend:

```bash
npm run build
```

The test suite covers:

- Operator registration and login
- Authentication and protected routes
- Drone operations, including creation, updates, deletion and recall
- Request validation and missing required fields
- Error handling for unsuccessful requests

## Project structure

```text
fleet-command/
├── backend/
│   ├── src/
│   │   ├── config/        database connection
│   │   ├── db/            schema, seed data and init script
│   │   ├── middleware/    authentication, validation and error handling
│   │   ├── controllers/   request logic
│   │   └── routes/        REST endpoints
│   └── test/              backend tests
│
└── frontend/
    └── src/
        ├── api/
        │   └── client.js              API client
        ├── components/
        │   ├── BatteryBadge.jsx       battery indicator
        │   ├── DroneCard.jsx          fleet drone card
        │   ├── FleetMap.jsx           tactical fleet map
        │   ├── Navbar.jsx             application navigation
        │   ├── ProtectedRoute.jsx     authenticated route guard
        │   └── StatusBadge.jsx        status indicator
        ├── context/
        │   └── AuthContext.jsx        operator authentication state
        └── pages/
            ├── Dashboard.jsx          fleet dashboard
            ├── DroneDetail.jsx        individual drone details
            ├── Login.jsx              operator login
            ├── Missions.jsx            mission management
            └── Register.jsx            operator registration
```

## API

All API routes begin with:

```text
/api
```

### Authentication

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register` | No | Create an operator account |
| POST | `/auth/login` | No | Log in and receive a JWT |

### Drones

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/drones` | No | List drones |
| GET | `/drones/:id` | No | View one drone |
| POST | `/drones` | Yes | Add a drone |
| PATCH | `/drones/:id` | Yes | Update a drone |
| DELETE | `/drones/:id` | Yes | Remove a drone |
| POST | `/drones/:id/recall` | Yes | Recall a drone back to base |

### Missions

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/missions` | No | List missions |
| GET | `/missions/drone/:droneId` | No | View missions for one drone |
| POST | `/missions` | Yes | Dispatch a mission |
| PATCH | `/missions/:id/status` | Yes | Update mission status |

### Telemetry

| Method | Route | Auth | Purpose |
|---|---|---|---|
| GET | `/telemetry/drone/:droneId` | No | View telemetry history |
| POST | `/telemetry/drone/:droneId` | Yes | Log a telemetry reading |

Protected routes expect:

```text
Authorization: Bearer <token>
```

## Database design

The database contains four main tables:

### `operators`

Stores:

- id
- name
- email
- password hash
- creation timestamp

### `drones`

Stores:

- call sign
- model
- status
- battery percentage
- current grid position
- home base
- last-seen timestamp

### `missions`

Stores:

- assigned drone
- operator
- mission title
- destination
- mission status
- notes
- creation time
- completion time

### `telemetry_logs`

Stores historical:

- battery readings
- position readings
- timestamps

Mission and drone statuses use PostgreSQL `CHECK` constraints so the allowed values remain visible directly in the schema.

## Authentication flow

When an operator logs in:

```text
Login form
   ↓
Express API
   ↓
Verify email + password
   ↓
Generate JWT
   ↓
Return token
   ↓
React stores authentication state
   ↓
Protected requests include Authorization header
```

Passwords are hashed using `bcrypt` before being stored in PostgreSQL.

## What I learned rebuilding the fleet idea

Building the same domain in two different stacks made the differences much easier to understand.

### Spring Boot

Spring Boot gives a lot of structure out of the box.

Things like dependency injection, application configuration and data access follow established patterns, which makes a larger backend feel organised quickly.

### Express

Express gives me much more direct control over how the application is structured.

That also means I have to make more decisions myself about middleware, validation, routing and error handling.

### TypeScript

Migrating the backend from JavaScript to TypeScript introduced static typing into the application.

Defining interfaces for database records and request bodies made data structures more explicit and helped catch type-related issues during development.

### Raw SQL

Using `pg` without an ORM forced me to work directly with SQL queries, joins and constraints instead of relying on an abstraction layer.

Rebuilding the same domain helped me understand that the technology changes, but the underlying engineering problems stay similar: authentication, validation, state changes, persistence and API design.

## What's next

- [x] Migrate backend from JavaScript to TypeScript
- [x] Add backend tests with Node.js test runner and Supertest
- [x] Add input-validation tests
- [x] Protect the telemetry write endpoint
- [x] Add Helmet
- [x] Add rate limiting
- [x] Add GitHub Actions for backend tests
- [ ] Add WebSockets for live telemetry
- [ ] Add operator and admin roles
- [ ] Add pagination to missions and telemetry
- [x] Add a tactical fleet map using operational grid coordinates
- [ ] Deploy the frontend and backend

## License

MIT

---

<p align="center">Built by <a href="https://github.com/ZinhleHlongwane">Zinhle Hlongwane</a> · Johannesburg 🇿🇦 · <a href="https://www.linkedin.com/in/zinhle-hlongwane-872354209">LinkedIn</a></p>
