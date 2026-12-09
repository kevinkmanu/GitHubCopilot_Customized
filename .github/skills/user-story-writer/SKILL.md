---
name: user-story-writer
description: 'Turn feature requests, requirements, and rough ideas into actionable user stories with Gherkin acceptance criteria, Fibonacci story points, risks, dependencies, assumptions, and open questions. Use when asked to write, refine, or break down user stories for a backlog.'
---

# User Story Writer

Turn the supplied request into user-centered, independently valuable stories ready for backlog refinement. Preserve the user's terminology and constraints. Do not invent business rules, technical requirements, or confirmed decisions.

## Workflow

1. Identify the user or stakeholder, the desired outcome, and the value. Split broad requests into small, independently valuable stories when appropriate; keep related work and dependencies explicit.
2. For each story, write an outcome-focused title and a user story in the form "As a ... I want ... so that ...".
3. Express acceptance criteria as Gherkin scenarios using `Given`, `When`, and `Then`, with `And` where needed. Cover the main outcome and relevant edge or failure cases. Make each expected result observable and testable; use concrete thresholds only when provided or clearly labeled as assumptions.
4. Estimate each story using Fibonacci points: 1, 2, 3, 5, 8, 13, or 21. Consider relative complexity, uncertainty, and effort, not elapsed time. Use the team's scale and reference stories if provided. Label estimates as provisional, briefly explain the rationale, and recommend splitting oversized stories. If the information is insufficient to estimate responsibly, write `TBD` and explain what is needed.
5. List relevant risks and dependencies, distinguishing known facts from potential concerns. Capture assumptions and open questions separately. If a category has no known items, say so rather than inventing one.
6. If an essential ambiguity prevents a meaningful draft, ask a focused question. Otherwise, produce a draft and identify unresolved details as assumptions or open questions for refinement.

## Output format

Repeat the following for each story:

````markdown
## {Concise, outcome-focused title}

```gherkin
Feature: {Outcome-focused title}
  As a {user or stakeholder}
  I want {capability or outcome}
  So that {value}

  Scenario: {Main outcome}
    Given {initial context}
    When {action}
    Then {observable result}

  Scenario: {Relevant edge or failure case}
    Given {initial context}
    When {action}
    Then {observable result}
```

**Story points:** {Fibonacci estimate or TBD} - {provisional rationale or information needed}

**Risks:** {Relevant risks, or none known}

**Dependencies:** {Relevant dependencies, or none known}

**Assumptions:** {Explicit assumptions, or none}

**Open questions:** {Questions for refinement, or none}
````

Include only scenarios relevant to the request; add more when needed to validate the behavior. Keep the stories concise and avoid implementation prescriptions unless the user has specified them.
