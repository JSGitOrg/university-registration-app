# Repository Instructions
 
## Product context
 
This repository contains a demonstration Student Course Registration System.
 
The product requirements are stored in:
 
- docs/specifications/product-spec.md
- docs/specifications/acceptance-criteria.md
 
Treat these documents as the source of truth.
 
## Technology
 
- React
- TypeScript
- Vite
- Vitest
- React Testing Library
 
## Architecture
 
- Keep domain rules separate from React components.
- Store registration eligibility logic under src/domain.
- Store reusable UI components under src/components.
- Store mock data under src/data.
- Do not put complex business logic directly inside JSX.
- Do not add a backend unless the specification is changed.
 
## Development rules
 
- Plan before making multi-file changes.
- Implement one feature at a time.
- Prefer small, readable functions.
- Use descriptive names.
- Avoid unnecessary dependencies.
- Do not modify requirements to make implementation easier.
- Explain important assumptions.
- Preserve existing behavior unless a specification requires change.
 
## Quality rules
 
- Add or update tests whenever business logic changes.
- Test success and failure paths.
- Run tests after implementation.
- Run the production build after significant changes.
- Do not report completion when tests or the build are failing.
- Do not disable tests merely to obtain a passing result.
 
## Security and privacy
 
- Use fictional student and course data.
- Do not store credentials or personal data.
- Do not commit secrets.
- Validate untrusted input.
- Do not generate production authentication for this demonstration.
 
## Response behavior
 
For substantial requests:
 
1. summarize your understanding;
2. identify relevant specification sections;
3. propose a plan;
4. identify files to create or change;
5. wait for confirmation when the change is high impact;
6. implement;
7. run validation;
- summarize changes and remaining limitations.

For minor requests:

1. understand the request;
2. identify relevant specification sections;
3. implement;
4. run validation;
5. summarize changes and remaining limitations.
