# **Demo Script: Agentic SDLC with GitHub Copilot**

## 1. Planning Stage: Requirement to User Story

**Goal:** Use a reusable GitHub Copilot skill to turn a rough product requirement into a consistent, backlog-ready GitHub issue.

### Prerequisites

- Ensure there are no existing GitHub issues for the product search and filters requirement.
- Decide whether to create the skill live (step 2) or show the pre-built skill at [`.github/skills/user-story-writer/SKILL.md`](../.github/skills/user-story-writer/SKILL.md).

### Demo Flow

1. Switch to the GitHub Copilot app.
2. Ask GitHub Copilot to create a reusable user story skill.

   **Prompt**

   > Create a reusable skill named `user-story-writer` that turns feature requests, requirements, or rough ideas into clear, actionable user stories ready for backlog refinement. Each story should include: a concise, outcome-focused title; the story written in Gherkin format; clear validation acceptance criteria; story points on the Fibonacci scale; relevant risks and dependencies; and assumptions and open questions.

   > **Presenter note:** Highlight that the skill lives in the repo (`.github/skills/`), so every team member and agent gets the same story format.

3. Invoke the skill with the product requirement.

   **Prompt**

   > /user-story-writer Add product search and filters so users can easily find what they need as the catalog grows. Let users filter by category, price, supplier, and sale items, and sort the results. Make the experience easy to use on mobile and desktop, and keep it fast as more products are added.

4. Review the generated user story: Gherkin scenarios, measurable acceptance criteria (e.g., mobile/desktop, performance), story points, risks, and open questions.
5. Ask GitHub Copilot to create the corresponding GitHub issue.

   **Prompt**

   > Create a GitHub issue in my fork of this project.

---

## 2. Development & Validation Stage: Issue to Pull Request

**Goal:** Show the developer workflow from an assigned issue through implementation, testing, validation, and pull request creation.

### Prerequisites

- Ensure a `develop` branch exists in your fork.
- Configure or show an existing ruleset targeting **both** `main` and `develop` that:
  - Requires a pull request before merging.
  - Requires at least one approval.
  - Triggers GitHub Copilot code review when a pull request is created.

> **Presenter note:** The agent merges into `develop`, not `main`. This mirrors a Git Flow model where agent-driven changes land in an integration branch, and promotion to `main` stays a human-controlled release step.

> **Rehearsal check:** If the agent's PR shows you as the author, you can't approve your own PR, and the merge will wait on the required approval. Either have a second account approve live, or set required approvals to 0 on `develop` only and rely on Copilot code review and status checks there.

### Demo Flow

1. In the GitHub Copilot app, go to the **Issues** list.
2. Find the product search and filters issue created during the planning stage.
3. Select **New session**, with the issue preselected as context.
4. Ask GitHub Copilot to implement and validate the user story.

   **Prompt**

   > Implement this user story in a new branch. Create unit tests for the API and frontend changes, and add Playwright end-to-end tests that cover the Gherkin scenarios on both desktop and mobile viewports. Capture screenshots during the e2e tests as evidence for each acceptance criterion. Once completed, comment on the GitHub issue with the results and attach the validation screenshots. Create a pull request targeting the `develop` branch that links the issue.

   > **Presenter note:** The repo has Vitest for unit tests but no e2e framework yet, so the agent will also set up Playwright.

5. Review:
   - Implementation changes (search, filters, sorting, responsive layout).
   - Unit tests and Playwright e2e tests.
   - Updated GitHub issue with screenshots as acceptance-criteria evidence.
   - Created pull request.
   - GitHub Copilot code review results.
6. **Agent merge:** From the pull request in the GitHub Copilot app, have the agent take the PR to merge.

   **Prompt**

   > Address the Copilot code review comments, make sure all checks pass, merge this pull request into `develop`, and then close the linked issue with a comment referencing the merged PR.

   Show the agent resolving review feedback, re-running validation, satisfying the `develop` ruleset, completing the merge, and closing the issue.

   > **Presenter note:** GitHub only auto-closes issues linked with `Closes #<n>` when the PR merges into the **default** branch. Because this PR targets `develop`, the agent closes the issue explicitly.

---

## 3. Deployment Stage: CI with GitHub Actions

**Goal:** Demonstrate using the cloud agent to create the CI portion of the deployment workflow.

> **Presenter note:** In the interest of time, we will demonstrate creation of the CI workflow rather than the deployment itself.

### Demo Flow

1. Open a new GitHub Copilot session on GitHub.com for the repository.
2. Ask GitHub Copilot to create the CI workflow.

   **Prompt**

   > Create a CI pipeline as a GitHub Actions workflow in the `iac` branch. The CI workflow should run on pushes to any branch and include lint and build stages.

3. Review the generated GitHub Actions workflow and explain where deployment stages could be added.

---

## 4. Security & Quality Stage: Continuous Feedback and Remediation

**Goal:** Show how security and code quality become part of the development workflow rather than separate activities.

### Demo Setup

Enable or show the following repository capabilities:

- **Dependabot**
  - Dependabot alerts
  - Dependabot security updates
  - Dependabot version updates
- **Code scanning**
  - CodeQL analysis
  - AI scanning for pull requests
- **Code quality**
  - Enable code quality analysis

### Demo Flow

1. Show security and quality findings.
2. Review findings surfaced in the development/PR workflow.
3. Show available automated or AI-assisted remediation.
4. Demonstrate how findings can feed back into the developer workflow.

### Closing Message

> This completes the lifecycle: **Plan → Develop & Validate → Deploy → Secure & Improve**, with GitHub Copilot and GitHub capabilities assisting throughout the SDLC.
