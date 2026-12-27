# Smart URL Shortener with Automated DevOps Pipeline

## 1. Project Overview and Objectives
- **Project:** Smart URL Shortener with Automated DevOps Pipeline.
- **Goal:** Build a robust, production-ready full-stack web application while learning modern software development, containerization, automated testing, CI/CD, and cloud deployment step by step.
- **Target Audience:** Beginner-friendly development environment with clear, educational explanations for every file, component, and architectural decision.

## 2. Technology Stack
- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Version Control:** Git + GitHub
- **Containerization:** Docker + Docker Compose
- **CI/CD:** GitHub Actions
- **Cloud Deployment:** AWS

## 3. Current Project Architecture
- **3-Tier Architecture:**
  - React Frontend (User interface, forms, redirection handling).
  - Node.js + Express Backend (`backend/src/server.js`, API endpoints for shortening and redirecting).
  - PostgreSQL Database (Stores long URLs, short codes, click counts, created timestamps).
- **Local Development:** Orchestrated via Docker Compose (`docker-compose.yml`) running PostgreSQL locally without manual database installation.

## 4. Development Roadmap
- **Phase 1:** Local Environment Setup & Database Design (Git, Folders, PostgreSQL via Docker).
- **Phase 2:** Backend Core API Development & Testing (Node.js, Express, PostgreSQL connection, Jest & Supertest).
- **Phase 3:** Frontend User Interface (React, Vite, Tailwind CSS, API integration).
- **Phase 4:** Containerization with Docker (Dockerfiles for frontend/backend, Docker Compose orchestration).
- **Phase 5:** CI/CD Pipeline with GitHub Actions (Automated linting and test execution).
- **Phase 6:** Cloud Deployment on AWS (Provisioning and deployment).

## 5. Beginner-Friendly Explanation Requirements
- Every new file created, important code section, and architectural concept must be explained clearly in simple, beginner-friendly language.
- Avoid unexplained technical jargon; break down *what* code does, *why* it is written that way, and *how* components interact.

## 6. Rules for File Modifications, Installations, and Approvals
- **Explicit Approval Required:** Never create, modify, or delete any files, install packages, or run system-changing commands without prior explanation and explicit user approval.
- **Scope Limitation:** Approval granted for one specific action does not authorize any additional or unrelated actions. Each step requires its own explicit approval.
- **Incremental Steps:** Build feature-by-feature or file-by-file; do not implement multiple phases or bulk-create unrequested files.

## 7. Security Rules for Credentials and Environment Variables
- **Never Hardcode Secrets:** API keys, database passwords, JWT secrets, and connection strings must never be hardcoded into source files.
- **Environment Variables:** Always use `.env` files for local configuration and provide `.env.example` templates. Ensure `.env` is listed in `.gitignore`.
- **Git Safety:** Explicitly prohibit committing `.env` files and any secrets to Git under any circumstances.

## 8. Coding and Testing Guidelines
- **Backend Entry Point:** Standardized as `backend/src/server.js`.
- **Automated Testing:** Backend endpoints must be verified using automated tests (Jest & Supertest).
- **Clean Code:** Keep code modular, well-commented, and organized according to our professional folder structure.
