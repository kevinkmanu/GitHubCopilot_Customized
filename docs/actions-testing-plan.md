# Plan: GitHub Actions testing demo

Branch: `actions-testing` -> PR to `main` on `kevinkmanu/GitHubCopilot_Customized` (public repo).

## Agreed decisions
- Runnable, small examples (no placeholders); demo repo, keep config simple.
- Focus the demo on unit, functional, end-to-end, and security testing in pull requests and before publishing.
- No code coverage reporting or thresholds.
- Required PR checks (~10 min target): `api-tests`, `frontend-tests`, `e2e`, `security`.
- k6 performance: bonus only. Manual `workflow_dispatch` workflow, not required, not in the main demo script.
- Nightly/manual: OWASP ZAP baseline against the running app.
- Free/OSS tools only; isolated in-memory seed data; no production data or credentials.
- Release: GitHub-only `demo` environment (no Azure). Push to `main` -> all required jobs pass -> publish images to GHCR. This does not deploy a persistent running application.
- Deployment smoke test: optional bonus if time permits; not part of the required pipeline or main demo.
- Merge enforcement: live ruleset on `main`, shown to user before applying.
- Docs: new `docs/actions-testing-demo.md`, linked from `docs/demo-script.md`.

## Baseline (measured)
- API: one test file, `branch.test.ts`.
- Frontend: no tests, no `test` script, and no jsdom test setup.
- No CI/deploy workflows; no frontend Dockerfile.

## Implementation steps
1. **API testability**: extract Express app from `api/src/index.ts` into `api/src/app.ts`; `index.ts` only listens.
2. **API test setup**: configure Vitest as needed to run API tests.
3. **API tests**: add focused Supertest route tests for representative success and error paths.
4. **Frontend test setup**: add a `test` script and a `test` block in `vite.config.ts` (jsdom, setup file with jest-dom).
5. **Frontend tests**: add focused Testing Library tests for existing behavior, mocking API requests as needed.
6. **E2E**: Playwright config + 1-2 journeys (home -> products list; login -> admin products) against API + frontend started via `webServer`.
7. **Frontend Dockerfile** (nginx or vite preview) with runtime API URL config.
8. **`.github/workflows/ci.yml`** (PRs + push to main), Node 22, `npm ci`, least-privilege permissions:
   - `api-tests`: `npm run test --workspace=api`.
   - `frontend-tests`: lint + `npm run test --workspace=frontend`.
   - `e2e`: install Playwright Chromium, run, upload report on failure.
   - `security`: CodeQL (javascript-typescript), `actions/dependency-review-action` (PR only, fail on high), `npm audit --audit-level=high`.
   - `publish-demo` (push to main only, `needs` all four, environment `demo`): build/push images to GHCR tagged with short SHA.
9. **`.github/workflows/nightly.yml`**: schedule + manual; start app, OWASP ZAP baseline scan, upload report.
10. **`.github/workflows/performance.yml`** (bonus): manual only; start API, k6 run with p95 < 500 ms and error rate < 1% thresholds.
11. **Docs**: `docs/actions-testing-demo.md` (testing pipeline overview, ruleset settings, setup, presenter fail->pass script, bonus k6 and smoke test sections); link from `docs/demo-script.md`.
12. **Validate locally**: both workspace test commands, lint, build, and Playwright pass; verify GitHub CLI access and repository permissions, then push branch, open PR, and confirm all checks green.
13. **Repo settings (after confirming with user)**: create `demo` environment; create ruleset on `main`:
    - require pull request (0 approvals, so solo presenter can merge), block force pushes + deletion
    - required status checks: `api-tests`, `frontend-tests`, `e2e`, `security`; require branch up to date
    - no bypass actors
14. **Demo PR** (after CI merged): demonstrate the different test checks, including a deliberate regression caught by a required test -> merge blocked -> fix the regression -> checks pass -> merge -> `publish-demo` runs. Product discovery may be used as an example, but is not the focus.
15. **Optional deployment smoke test** (if time permits): run the published containers and check that they respond; keep this outside the required pipeline and main demo.

## Risks / notes
- Without a coverage gate, untested new code does not automatically fail CI.
- Publishing images is not a deployment; a persistent deployment target is not included in this plan.
- CodeQL adds a few minutes; within ~10 min target is a goal, not a guarantee.
