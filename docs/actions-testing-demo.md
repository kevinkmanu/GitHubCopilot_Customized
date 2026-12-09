# GitHub Actions testing foundation

The CI workflow runs on pull requests targeting `main` and on pushes to `main`.
A `changes` job first detects which parts of the repository changed, then only
the relevant test jobs run:

- `api-tests`: runs when `api/**` changes. Runs the API tests against the Express
  application and builds the API.
- `frontend-tests`: runs when `frontend/**` changes. Runs frontend lint, component
  tests, and the frontend build.
- `java-tests`: runs only when a tracked Maven (`pom.xml`) or Gradle
  (`build.gradle[.kts]`) project exists and Java or build files change. Runs JUnit
  with Java 21 (Temurin), preferring `./mvnw` or `./gradlew` when present.

Changes to the workflow, root `package.json`, or `package-lock.json` run both npm
jobs. Jobs skipped by these conditions report as successful required checks.

Each test job writes JUnit XML and publishes it as a check run (skipped for pull
requests from forks, which cannot be granted `checks: write`). Vitest writes its
reports to `<workspace>/test-results/junit.xml`.

The workflow requests read access to repository contents, plus `checks: write`
for test reports and `pull-requests: read` for change detection. It does not publish
or deploy the application, and it does not configure branch protection. Browser
end-to-end testing and security checks are not yet part of this foundation.

## Run the checks locally

From the repository root:

```shell
npm ci
npm run test --workspace=api -- --run
# Optional: also write a JUnit report
npm run test --workspace=api -- --run --reporter=default --reporter=junit --outputFile.junit=test-results/junit.xml
npm run build --workspace=api
npm run lint --workspace=frontend
npm run test --workspace=frontend -- --run
npm run build --workspace=frontend
```

The API tests import the Express app without starting a server. Normal startup
still uses `api/src/index.ts` to listen on the configured port.
