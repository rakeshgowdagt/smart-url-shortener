# Smart URL Shortener with Automated DevOps Pipeline

A full-stack URL shortening service with a complete DevOps pipeline including automated testing, containerization, CI/CD, and monitoring — built as a step-by-step learning project.

---

## Overview

**Smart URL Shortener** is a portfolio/learning project that converts long URLs into short, shareable links. It demonstrates modern software development practices including a 3-tier architecture, automated testing, Docker containerization, GitHub Actions CI/CD, and Prometheus/Grafana monitoring.

---

## Features

- **URL Shortening** — Generates a unique 6-character alphanumeric short code for any valid HTTP/HTTPS URL
- **URL Redirection** — Redirects short links to their original URLs with atomic click-count tracking
- **Analytics** — Retrieves click counts, original URLs, and creation timestamps for any short code
- **Automated Testing** — 12 integration tests covering URL shortening, validation, redirection, stats, and health endpoints
- **Containerization** — Fully Dockerized with multi-stage frontend builds and health checks
- **CI/CD Pipeline** — Automated testing on GitHub-hosted runners and deployment on a self-hosted Windows runner
- **Monitoring** — Prometheus metrics collection and a Grafana dashboard with 6 panels
- **Database Persistence** — PostgreSQL data preserved across deployments via Docker volumes

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite 8, Tailwind CSS 4 |
| **Backend** | Node.js 24, Express 4 |
| **Database** | PostgreSQL 17 |
| **Containerization** | Docker, Docker Compose v2 |
| **Version Control** | Git, GitHub |
| **CI/CD** | GitHub Actions (GitHub-hosted Ubuntu + self-hosted Windows) |
| **Monitoring** | Prometheus, Grafana |
| **Testing** | Jest, Supertest |

---

## System Architecture

```mermaid
graph TD
    subgraph "Client"
        A[Browser] -->|HTTP :3000| B[Frontend - Nginx]
    end

    subgraph "Docker Compose Network"
        B -->|Proxy /api/| C[Backend - Express :5000]
        C -->|SQL| D[PostgreSQL :5432]
        E[Prometheus :9090] -->|Scrape /metrics| C
        F[Grafana :3001] -->|Query| E
    end

    subgraph "Volumes"
        D -->|Persistent Data| G[(postgres_data)]
        E -->|Persistent Data| H[(prometheus_data)]
        F -->|Persistent Data| I[(grafana_data)]
    end
```

---

## Project Structure

```
url-shortener/
├── .github/
│   └── workflows/
│       ├── backend-ci.yml        # CI/CD pipeline (test + deploy)
│       └── README.md
├── backend/
│   ├── src/
│   │   ├── app.js                # Express app with metrics middleware
│   │   ├── server.js             # Server entry point
│   │   ├── config/
│   │   │   └── db.js             # PostgreSQL connection pool
│   │   ├── controllers/
│   │   │   └── urlController.js  # URL shortening, redirect, stats
│   │   ├── routes/
│   │   │   ├── urlRoutes.js      # /api/shorten, /api/stats/:code
│   │   │   └── redirectRoutes.js # /:shortCode redirect
│   │   └── metrics.js            # Prometheus metrics definitions
│   ├── tests/
│   │   ├── setup.js              # Jest setup with DB safety guards
│   │   ├── url.test.js           # URL endpoint integration tests
│   │   └── health.test.js        # Health check tests
│   ├── Dockerfile                # Backend container
│   ├── jest.config.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # Main app component
│   │   ├── components/
│   │   │   ├── URLShortener.jsx  # Shorten URL form
│   │   │   └── Analytics.jsx     # Stats lookup form
│   │   └── services/
│   │       └── api.js            # Frontend API client
│   ├── Dockerfile                # Multi-stage frontend build
│   ├── nginx.conf                # SPA routing + API proxy
│   └── package.json
├── grafana/
│   └── provisioning/
│       ├── datasources/
│       │   └── datasource.yml    # Prometheus datasource config
│       └── dashboards/
│           ├── dashboard.yml      # Dashboard provider config
│           └── url-shortener.json # 6-panel monitoring dashboard
├── prometheus/
│   └── prometheus.yml            # Prometheus scrape config
├── docker-compose.yml            # Full-stack orchestration
├── .env.example                  # Environment variable template
├── .gitignore
├── CLAUDE.md                     # Project rules and roadmap
└── README.md
```

---

## Prerequisites

- **Docker Desktop** (with Docker Compose v2)
- **Node.js 24** (for local development without Docker)
- **Git** (for version control)
- **PostgreSQL** (only if running backend locally without Docker)

---

## Local Installation

### 1. Clone the Repository

```bash
git clone https://github.com/rakeshgowdagt/smart-url-shortener.git
cd smart-url-shortener
```

### 2. Configure Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```
POSTGRES_USER=your_db_user
POSTGRES_PASSWORD=your_db_password
POSTGRES_DB=url_shortener
BASE_URL=http://localhost:5000
```

### 3. Start the Full Stack

```bash
docker compose --project-name url-shortener up -d --build
```

This starts:
- **PostgreSQL** on port `5432`
- **Backend API** on port `5000`
- **Frontend** on port `3000`
- **Prometheus** on port `9090`
- **Grafana** on port `3001`

### 4. Verify

```bash
curl http://localhost:5000/health
# {"status":"ok","message":"API and Database are healthy"}
```

Open in your browser:
- Frontend: http://localhost:3000
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

### 5. Stop the Stack

```bash
docker compose --project-name url-shortener down
```

> **Note:** `docker compose down` preserves the `postgres_data` volume. Use `docker compose down -v` only if you want to delete all data (not recommended).

---

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `POSTGRES_USER` | Database username | `your_db_user` |
| `POSTGRES_PASSWORD` | Database password | `your_db_password` |
| `POSTGRES_DB` | Database name | `url_shortener` |
| `BASE_URL` | Backend public URL | `http://localhost:5000` |
| `GF_SECURITY_ADMIN_PASSWORD` | Grafana admin password | *(generated locally)* |

See `.env.example` for the template.

---

## API Endpoints

### Shorten URL
```http
POST /api/shorten
Content-Type: application/json

{
  "url": "https://www.example.com"
}
```

**Response (201):**
```json
{
  "originalUrl": "https://www.example.com",
  "shortUrl": "http://localhost:5000/aB3xYz"
}
```

### Redirect
```http
GET /:shortCode
```
Returns `302` redirect to the original URL.

### URL Statistics
```http
GET /api/stats/:shortCode
```

**Response (200):**
```json
{
  "shortCode": "aB3xYz",
  "originalUrl": "https://www.example.com",
  "clickCount": 5,
  "createdAt": "2026-12-27T12:00:00.000Z"
}
```

### Health Check
```http
GET /health
```

**Response (200):**
```json
{
  "status": "ok",
  "message": "API and Database are healthy"
}
```

### Metrics (Prometheus)
```http
GET /metrics
```
Returns Prometheus-formatted metrics including HTTP request counts, response durations, redirect counts, and Node.js process metrics.

---

## Automated Testing

### Backend Tests

```bash
cd backend
npm install
npm test
```

**Test Suites:** 2 (`url.test.js`, `health.test.js`)
**Tests:** 12 (URL shortening, validation, redirection, stats, health)

### Test Database Safety

Tests use a separate database (`url_shortener_test`) with dual-layer safety guards:
1. Environment variable check (`POSTGRES_DB === 'url_shortener_test'`)
2. Actual connected database verification (`SELECT current_database()`)

The schema is automatically initialized via `CREATE TABLE IF NOT EXISTS` in the Jest `beforeAll` hook.

---

## CI/CD Pipeline

### Continuous Integration (GitHub Actions)

**Workflow:** `.github/workflows/backend-ci.yml`

- **Triggers:** Push and Pull Request to `master`
- **Runner:** GitHub-hosted Ubuntu
- **Steps:**
  1. Checkout code
  2. Set up Node.js 24
  3. Install dependencies (`npm ci`)
  4. Run tests (`npm test`) against a PostgreSQL 17 test container

### Continuous Deployment (Self-Hosted Windows Runner)

- **Trigger:** Push to `master` only (never on pull requests)
- **Runner:** Self-hosted Windows runner (`self-hosted, Windows, X64`) installed on the developer's own machine — not a cloud production server. Deployment runs Docker Compose locally on that machine.
- **Steps:**
  1. Checkout code
  2. Build and deploy with Docker Compose using local `.env`
  3. Retry-based health checks for backend (`:5000/health`) and frontend (`:3000`)
  4. Fail deployment if either service remains unhealthy

### Security
- `.env` is gitignored and never committed
- No secrets are exposed in workflow logs
- Least-privilege permissions (`contents: read`) on all jobs
- Deployment only triggers on approved merges to `master`

---

## Monitoring Setup

### Prometheus
- **URL:** http://localhost:9090
- **Scrape Interval:** 15 seconds
- **Target:** `backend:5000/metrics` (internal Docker network)
- **Data Volume:** `prometheus_data` (15-day retention)

### Grafana
- **URL:** http://localhost:3001
- **Datasource:** Prometheus at `http://prometheus:9090`
- **Dashboard URL:** http://localhost:3001/d/url-shortener-monitoring/url-shortener-monitoring

### Dashboard Panels
1. **Total HTTP Requests** — Stat panel showing cumulative request count
2. **Requests Per Second** — Graph showing request rate over time
3. **Successful URL Redirects** — Stat panel showing total redirect count
4. **HTTP Error Rate** — Graph showing 5xx error rate
5. **Average Response Time** — Graph showing mean request duration
6. **Backend Memory Usage (RSS)** — Graph showing process resident memory

### Backend Metrics Endpoint
```
GET /metrics
```
Returns Prometheus-formatted metrics including:
- `http_requests_total` — Counter with labels: method, route, status_code
- `http_request_duration_seconds` — Histogram with labels: method, route, status_code
- `url_redirects_total` — Counter for successful redirects
- Default Node.js process metrics (CPU, memory, event loop)

### /metrics Access
The `/metrics` endpoint is accessible from the host at `http://localhost:5000/metrics` because backend port 5000 is published to the host (0.0.0.0). Prometheus also scrapes it internally through the Docker network (`backend:5000`). For production, restrict host access by binding the backend port to `127.0.0.1`.

---

## Troubleshooting

### `docker compose config` fails
- Verify Docker Desktop is running
- Check YAML syntax in `docker-compose.yml`

### Backend fails to connect to database
- Ensure `postgres_data` volume is not corrupted
- Check `.env` credentials match the PostgreSQL container
- Verify the `postgres` service is healthy: `docker compose ps`

### Tests fail with "relation urls does not exist"
- The Jest `setup.js` automatically creates the table — ensure `url_shortener_test` database exists
- Run `npm test` from the `backend/` directory

### Frontend cannot reach backend
- Verify Nginx proxy config in `frontend/nginx.conf`
- Check that `API_BASE` in `api.js` uses `/api` for production builds

### Grafana dashboard not loading
- Verify provisioning files are mounted: check `docker inspect url_shortener_grafana`
- Dashboard and datasource files must be in `grafana/provisioning/`
- Restart Grafana: `docker compose restart grafana`

### Self-hosted runner fails
- Ensure Docker Desktop is running on the runner machine
- Verify runner labels match: `self-hosted, Windows, X64`
- Check that `pwsh` is not required (use `powershell` shell)

---

## Security Considerations

- **Secrets Management**: All credentials are stored in `.env` (gitignored). Never commit `.env` or expose its contents.
- **Database Persistence**: The `postgres_data` volume preserves all data across container restarts and rebuilds. Never use `docker compose down -v` in production.
- **Monitoring Volumes**: `prometheus_data` and `grafana_data` preserve metrics and dashboard configurations.
- **Network Security**: In the current Docker Compose configuration, all service ports are published to the host (0.0.0.0): backend `5000`, PostgreSQL `5432`, Prometheus `9090`, and Grafana `3001`. This means these services are reachable from any network interface on the host machine. For a production deployment, bind these ports to `127.0.0.1` (or restrict via a firewall/reverse proxy) so they are only accessible locally.
- **CI/CD Security**: The self-hosted runner executes only on approved pushes to `master`. No `pull_request_target` or `workflow_run` triggers are used.
- **Least Privilege**: All GitHub Actions jobs use `permissions: contents: read`.

---

## Persistent Volumes

| Volume | Service | Mount Path | Purpose |
|--------|---------|------------|---------|
| `postgres_data` | PostgreSQL | `/var/lib/postgresql/data` | Database files |
| `prometheus_data` | Prometheus | `/prometheus` | Time-series metrics (15-day retention) |
| `grafana_data` | Grafana | `/var/lib/grafana` | Dashboards, users, settings |

> **Warning:** Never run `docker compose down -v` unless you intend to permanently delete all data.

---

## License

This project is for educational purposes. Built as part of a step-by-step DevOps learning journey.