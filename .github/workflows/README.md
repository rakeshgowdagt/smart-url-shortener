# GitHub Actions CI Configuration

This directory contains the GitHub Actions workflow for the Smart URL Shortener project.

- **Purpose:** Automates testing on every pull request and push to the `master` branch to ensure code quality and prevent regression.
- **Workflow:** Runs automated backend integration tests (Jest/Supertest) against a disposable PostgreSQL test service container (`url_shortener_test`) launched by GitHub Actions.
- **Security:**
  - The PostgreSQL service uses disposable credentials for an isolated test database only — these are not production or real local credentials.
  - Real local and production credentials must never be committed to this repository. Actual secrets are provided at runtime through environment variables and must never be hardcoded in source files.
