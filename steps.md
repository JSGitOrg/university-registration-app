# AI-Native Development

## 1. Application We Will Build

### Student Course Registration System

The sample application will allow a student to:

1. View available courses.
2. Search and filter courses.
3. See prerequisites and seat availability.
4. Register for an eligible course.
5. Receive an explanation when registration is rejected.
6. View registered courses.
7. Drop a registered course.

For a faculty demonstration, keep the first version intentionally small:

- React frontend
- TypeScript
- Local mock data
- Browser storage for registrations
- Automated unit tests
- No database or cloud deployment in the first iteration

This provides enough functionality to demonstrate the full AI-native workflow without spending the session troubleshooting infrastructure.

## 2. AI-Native Concepts Applied

Use this mapping throughout the demonstration:

| AI-native concept | How we apply it |
|---|---|
| Intent-driven development | Describe the expected outcome before implementation |
| Specification as source of truth | Store requirements in Markdown files |
| Context engineering | Give Copilot project rules and domain knowledge |
| Plan before execution | Ask Copilot to create a plan before changing files |
| Incremental delivery | Build one feature at a time |
| Agent-assisted implementation | Let Copilot coordinate changes across files |
| Continuous validation | Require tests, linting and build checks |
| Human-in-the-loop | Review plans, code, tests and decisions |
| Traceability | Connect requirements, implementation and tests |
| Reusable workflows | Store repeatable prompts in the repository |

3. Prepare the development environment
Install:
	• Visual Studio Code
	• Git
	• Node.js LTS
	• A GitHub account
	• Access to GitHub Copilot
GitHub states that Copilot use in an IDE requires either limited access through Copilot Free or an applicable paid Copilot plan.
In Visual Studio Code:
	1. Open Extensions.
	2. Search for GitHub Copilot.
	3. Install the extension.
	4. Sign in with your GitHub account.
	5. Open the Copilot Chat view.
	6. Confirm that Copilot responds to a simple question.

Use this test prompt:

"Explain the difference between React state and props in three short points."

Do not begin the application until the Copilot connection works.

4. Create an empty project workspace
Open a terminal and run:
Shell

mkdir university-registration-app
cd university-registration-app
git init
code .

If the code command is unavailable, open Visual Studio Code manually and select:

File → Open Folder → university-registration-app

Create the initial folders:

university-registration-app/
├── .github/
│ ├── instructions/
│ └── prompts/
├── docs/
│ ├── specifications/
│ └── decisions/
├── src/
└── tests/

At this point, do not create the React application yet.

Teaching point
	“In traditional development, we often begin by selecting a technology and creating code. In AI-native development, we first make the intent and constraints machine-readable.”

5. Create the product specification
Create: docs/specifications/product-spec.md

Add markdown :

# Student Course Registration System
 
## Objective
 
Create a simple web application that allows university students to
discover courses and register for eligible courses.
 
## Primary user
 
University student.
 
## Core capabilities
 
1. View all available courses.
2. Search courses by course code or title.
3. Filter courses by department.
4. View course credits, prerequisites and available seats.
5. Register for an eligible course.
6. Prevent registration when:
- the student has not completed a prerequisite;
- the course has no available seats;
- the student is already registered;
- the course would create a timetable conflict.
7. Show a clear explanation when registration is rejected.
8. View registered courses.
9. Drop a registered course.
 
## Data
 
Use local mock data for the first version.
 
Each course must contain:
 
- id
- code
- title
- department
- credits
- prerequisites
- availableSeats
- schedule
 
The sample student must contain:
 
- id
- name
- completedCourses
- activeRegistrations
 
## User experience
 
- The application must be easy to demonstrate.
- Use accessible labels and buttons.
- Do not rely only on color to communicate status.
- Show a confirmation after registration or withdrawal.
- Show a meaningful explanation for rejected registration.
 
## Non-functional requirements
 
- Use React and TypeScript.
- Use small, testable components.
- Separate business rules from UI components.
- Add unit tests for registration eligibility.
- Do not use a backend in the first version.
- Do not add authentication in the first version.
 
## Out of scope
 
- Real student records
- Payments
- Administrative approval workflows
- Production authentication
- Cloud database

AI-native concept
The specification becomes a shared contract between:
	• Stakeholder
	• Developer
	• AI agent
	• Tester
	

6. Ask Copilot to review the specification

Open Copilot Chat and attach or reference product-spec.md.

Use this prompt:

"Review docs/specifications/product-spec.md as a business analyst.
 
Do not generate code.
 
Identify:
 
1. ambiguous requirements;
2. missing business rules;
3. important edge cases;
4. assumptions that should be documented;
5. questions that need stakeholder decisions.
 
Return the result as a structured review."


Review the response before accepting anything.
Likely questions could include:
	• Can students register when only one seat remains?
	• Can a student enroll in two courses scheduled at the same time?
	• Is there a maximum credit limit?
	• What happens when prerequisite information is unavailable?
	• Are prerequisite courses identified by ID or course code?

Human decision gate
For the demonstration, make the following decisions:

Maximum credit limit: 18 credits
Seat rule: availableSeats must be greater than zero
Prerequisites: every prerequisite must be completed
Schedule: overlapping course times are not allowed
Duplicate registration: not allowed
Add those decisions to the specification.

Teaching point:

	“AI can identify ambiguity, but it should not silently invent university policy. A human stakeholder must make the policy decision.”

7. Create acceptance criteria
Create:

docs/specifications/acceptance-criteria.md

Ask Copilot:


"Using docs/specifications/product-spec.md, create acceptance criteria
for the initial release.
 
Use Given-When-Then format.
 
Cover:
 
- successful registration;
- missing prerequisites;
- no available seats;
- duplicate registration;
- timetable conflict;
- maximum credit limit;
- dropping a course;
- searching and filtering.
 
Do not create implementation code.
Review and save a result similar to:
Markdown


## Successful registration
 
Given that a student has completed all prerequisites
And the course has available seats
And the course does not conflict with an existing registration
And the student's total load will not exceed 18 credits
When the student selects Register
Then the course is added to active registrations
And a success message is displayed
 
## Missing prerequisite
 
Given that a student has not completed a required prerequisite
When the student attempts to register
Then registration is rejected
And the missing prerequisite is identified
 
## No available seats
 
Given that a course has zero available seats
When the student attempts to register
Then registration is rejected
And the student is informed that the course is full



This creates traceability:

Business requirement
↓
Acceptance criterion
↓
Implementation
↓
Automated test

8. Give Copilot persistent project instructions
Create:
.github/copilot-instructions.md
GitHub's documented location for repository-wide instructions is .github/copilot-instructions.md; the instructions are written in natural-language Markdown and apply to requests in the repository context. [docs.github.com], [docs.github.com]
Add:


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
8. summarize changes and remaining limitations.
 
Teaching Point
“We are not trying to write a perfect prompt every time. We are moving durable knowledge into the repository.”

9. Add agent-level instructions
Create:

AGENTS.md
GitHub documents AGENTS.md as a source of instructions used by AI agents, with the nearest applicable file in the directory tree taking precedence. [docs.github.com], [docs.github.com]
Add:


# Agent Working Agreement
 
Before editing code:
 
1. Read the product specification.
2. Read the acceptance criteria.
3. Inspect the existing repository.
4. Describe the proposed implementation.
5. Identify assumptions and risks.
 
During implementation:
 
1. Make small, reviewable changes.
2. Follow the existing architecture.
3. Keep domain logic independent of the UI.
4. Add tests for each business rule.
5. Do not silently change requirements.
 
After implementation:
 
1. Run the test suite.
2. Run the production build.
3. Report commands executed.
4. Report failures honestly.
5. Summarize changed files.
6. Identify unimplemented requirements.
This is your agentic governance layer.

10. Ask Copilot to produce an implementation plan
Switch Copilot Chat to the available planning or agent-assisted workflow in your current Visual Studio Code installation.

Use this prompt:

Read:
 
- AGENTS.md
- .github/copilot-instructions.md
- docs/specifications/product-spec.md
- docs/specifications/acceptance-criteria.md
 
Do not write code yet.
 
Create an implementation plan for the first working version.
 
The plan must include:
 
1. proposed folder structure;
2. domain model;
3. registration validation rules;
4. UI components;
5. test strategy;
6. implementation sequence;
7. risks and assumptions;
8. validation commands.
 
Keep the application suitable for a live demonstration.

Human review checklist
Before allowing implementation, verify:
	• Is business logic separated from the UI?
	• Are all acceptance criteria represented?
	• Is the plan small enough for a demonstration?
	• Has Copilot added unnecessary infrastructure?
	• Is test automation included?
	• Are the assumptions reasonable?
	
If the plan includes authentication, a database or cloud infrastructure, respond:

Ask copiliot

"Revise the plan"
 
Authentication, backend services and cloud infrastructure are outside
the first-version scope. Use local mock data and browser storage.
 
Preserve domain separation and automated testing.

11. Scaffold the React project

You can scaffold manually:
Shell

npm create vite@latest . -- --template react-ts
npm install
npm run dev
However, because the root directory already contains documentation, the scaffold command may ask how to handle existing files.
For a controlled demonstration, create the application in a temporary folder:
Shell

npm create vite@latest temp-app -- --template react-ts
Then copy the generated application files into the repository root without deleting:
	• .github
	• AGENTS.md
	• docs
After copying:
Shell

npm install
npm run dev
Open the local address displayed by Vite.
Commit the baseline:
Shell

git add .
git commit -m "chore: initialize registration application"

12. Ask Copilot to inspect, not immediately change
Use the prompt:

Inspect the generated React and TypeScript project.
 
Compare it with:
 
- docs/specifications/product-spec.md
- the approved implementation plan;
- .github/copilot-instructions.md.
 
Do not modify files.
 
Tell me:
 
1. which generated files are unnecessary;
2. which folders should be added;
3. the first smallest implementation increment;
4. how that increment will be tested.

Teaching Point

This demonstrates an important AI-native practice: AI observes the existing system before acting.

13. Implement the domain model first

Ask Copilot:

Implement only the domain model and registration eligibility evaluator.
 
Create domain types for:
 
- Course
- Student
- Registration
- RegistrationDecision
- RegistrationRejectionReason
 
Create a pure function that evaluates whether a student may register
for a course.
 
It must evaluate:
 
1. duplicate registration;
2. seat availability;
3. prerequisites;
4. schedule conflict;
5. 18-credit maximum.
 
Return a structured decision containing:
 
- eligible;
- rejection code;
- user-friendly explanation.
 
Do not create React components yet.
 
Add comprehensive unit tests based on the acceptance criteria.
Run the relevant tests and report the result.

Why domain logic first?
It keeps the most important rules:
	• independent of React;
	• easier to test;
	• reusable by different interfaces;
	• traceable to acceptance criteria.
A satisfactory structure might be:

src/
├── domain/
│ ├── course.ts
│ ├── student.ts
│ ├── registration.ts
│ └── evaluateRegistration.ts
└── domain/
└── evaluateRegistration.test.ts
Do not require Copilot to use these exact filenames if its planned structure is coherent.

14. Review the generated tests

Ask Copilot:

Review the tests for the registration evaluator.
 
Create a traceability report showing:
 
- acceptance criterion;
- corresponding test;
- implemented rule;
- any uncovered scenario.
 
Do not change code during this review.
Check whether tests exist for:
	• correct prerequisites;
	• missing one prerequisite;
	• missing several prerequisites;
	• zero available seats;
	• existing registration;
	• schedule conflict;
	• exactly 18 credits;
	• more than 18 credits;
	• multiple rejection conditions.

Teaching Point
	“The AI did not only generate implementation. It also helped compare the implementation against the specification.”

15. Create realistic mock data
Ask copilot and use the below prompt:

Create fictional mock data for the course registration demonstration.
 
Include at least:
 
- eight courses;
- three departments;
- courses with and without prerequisites;
- one full course;
- two courses with a schedule conflict;
- one student with completed courses;
- two existing registrations.
 
Do not use real student information.
 
Ensure the dataset supports every acceptance-criteria demonstration.
Add a short comment describing which scenario each special course supports.
Expected location:
src/data/mockData.ts
Review the data manually. Confirm that IDs and prerequisite references are consistent.

16. Build the course catalogue

Ask copilot and use the below prompt:

Implement the Course Catalogue feature.
 
Requirements:
 
- display course code, title, department and credits;
- show available seats;
- show prerequisites;
- allow search by code or title;
- allow filtering by department;
- provide a Register button;
- use accessible form labels;
- do not implement registration state yet;
- use the existing mock data and domain types;
- add component tests for searching and filtering.
 
Run tests and the production build after implementation.
Validate manually:
	1. Search for a course code.
	2. Search for part of a title.
	3. Filter by department.
	4. Clear filters.
	5. Check keyboard navigation.
	6. Confirm the application still builds.


Commit:
Shell >>
git add .
git commit -m "feat: add searchable course catalogue"

17. Connect registration rules to the UI
Ask copilot and use the below prompt:

Implement course registration using the existing domain evaluator.
 
When Register is selected:
 
1. evaluate the course using the existing domain function;
2. if eligible, add it to active registrations;
3. update the displayed seat count;
4. show a confirmation;
5. if ineligible, display the evaluator's explanation;
6. do not duplicate eligibility logic inside React components.
 
Persist active registrations using localStorage.
 
Add tests for successful and rejected registration.
 
Run tests and the build.

Critical review question
Ask copilot and use the below prompt:

Show me every location where registration eligibility is determined.
 
Confirm whether any business rule has been duplicated in the UI.
Do not modify files.


If Copilot identifies duplication, ask it to refactor.

Teaching Point
This shows faculty that humans can use AI not only for generation, but also for architectural conformance review.

18. Add “My Registrations”
Ask copilot and us the below prompt:

Implement a My Registrations view.
 
It must:
 
- list active registrations;
- show the student's total registered credits;
- allow a course to be dropped;
- restore a seat when a course is dropped;
- request confirmation before withdrawal;
- update localStorage;
- display an empty state when there are no registrations.
 
Add tests and run the complete validation suite.
Manual checks:
	• Register for an eligible course.
	• Refresh the browser.
	• Confirm registration remains.
	• Drop the course.
	• Confirm the seat is restored.
	• Confirm total credits are updated.

19. Ask Copilot to perform an adversarial review
Instead of immediately treating the application as complete, change Copilot's role:

Act as a critical QA engineer.
 
Review the application against:
 
- docs/specifications/product-spec.md
- docs/specifications/acceptance-criteria.md
 
Do not edit files.
 
Identify:
 
1. missing requirements;
2. untested edge cases;
3. accessibility concerns;
4. state-management defects;
5. inconsistent error messages;
6. ways localStorage data could be invalid;
7. scenarios that could produce incorrect seat counts.
 
Rank findings as high, medium or low priority.
Then select only the high-priority items:
Plain Text

Create a remediation plan for the high-priority findings.
 
Do not implement yet.
 
For each item, provide:
 
- related requirement;
- affected files;
- intended change;
- required tests;
- risk of the change.
Review the plan, then say:
Plain Text

Implement the approved high-priority remediation plan.
 
Do not implement medium- or low-priority suggestions.
 
Run all tests and the production build.

20. Add reusable prompt files
Create prompts under:
.github/prompts/

GitHub's repository-instructions documentation also covers prompt files for Visual Studio Code, alongside repository and path-specific instructions. [docs.github.com], [docs.github.com]
Examples:
.github/prompts/implement-feature.prompt.md

Read the product specification, acceptance criteria and repository
instructions.
 
For the requested feature:
 
1. identify the related requirement;
2. inspect the existing implementation;
3. propose a plan;
4. identify assumptions;
5. implement the smallest complete change;
6. add or update tests;
7. run tests and the production build;
8. summarize changed files and remaining limitations.
 
Do not change the specification without explicit approval.
.github/prompts/review-requirements.prompt.md

Review the selected requirement as a business analyst and tester.
 
Identify:
 
- ambiguity;
- missing rules;
- edge cases;
- conflicting requirements;
- acceptance criteria;
- assumptions requiring human approval.
 
Do not generate application code.
.github/prompts/quality-review.prompt.md

Review the implementation against the specification.
 
Examine:
 
- correctness;
- test coverage;
- accessibility;
- maintainability;
- duplicated business logic;
- security and privacy;
- error handling.
 
Do not edit code. Return prioritized findings.

Teaching Point
The AI-native benefit is repeatability. Team members are not relying only on personal prompting styles.

21. Create a lightweight decision record
Create:

docs/decisions/001-local-first-demo.md
Add:
Markdown


# Decision 001: Local-first demonstration architecture
 
## Context
 
The application is intended for a live faculty demonstration of
AI-native software development.
 
## Decision
 
The first version will use:
 
- React and TypeScript;
- mock course and student data;
- localStorage for registrations;
- no backend;
- no authentication;
- no cloud deployment requirement.
 
## Reasons
 
- reduces infrastructure setup;
- keeps attention on the AI-native workflow;
- supports offline or controlled demonstration;
- makes business rules easy to test.
 
## Limitations
 
- not suitable for production;
- localStorage can be altered;
- no multi-user capability;
- no concurrency control;
- no institutional integration.

Teaching Point
This is another important AI-native principle: AI should have access not only to what was decided, but why it was decided.

22. Perform the final Copilot review
Ask copilot and use the below prompt:

Perform a release-readiness review for the demonstration version.
 
Read all specifications, decision records and repository instructions.
 
Do not edit files.
 
Report:
 
1. implemented requirements;
2. partially implemented requirements;
3. unimplemented requirements;
4. passing validation checks;
5. known limitations;
6. a five-minute live demonstration sequence;
7. whether the repository is safe to present using fictional data.


Then run the commands yourself in the terminal:
Shell >>

npm test
npm run build
npm run lint
Use the scripts that exist in the generated package.json. If a command is not defined, do not claim that it passed.
Commit the finished version:
Shell

git add .
git commit -m "feat: complete student registration demonstration"

23. Recommended live faculty demonstration
Part 1: Show the specification
Open:
Plain Text

docs/specifications/product-spec.md
Say:
	“We started with intent rather than code.”
Part 2: Show persistent context
Open:
Plain Text

.github/copilot-instructions.md
AGENTS.md
Say:
	“This repository teaches the AI how the team expects work to be performed.”
Part 3: Ask Copilot to plan
Use:

Propose a plan to add a waitlist for courses with no available seats.
Do not implement it.

Ask the audience to inspect whether the plan is reasonable.
Part 4: Refine a requirement
Add:

A student may join the waitlist only once.

Ask Copilot to update the plan.
Part 5: Generate acceptance criteria
Use:

Create Given-When-Then acceptance criteria for the waitlist feature.
Do not implement it.
Part 6: Implement a small increment
Use:

Implement only the waitlist domain model and business rules.
Add tests, but do not modify the UI.
Part 7: Validate
Show:
	• code changes;
	• tests;
	• traceability;
	• Copilot's summary;
	• human review.
	
This sequence teaches AI-native development much better than asking Copilot to create an entire application in one step.

24. How the personas change in this demonstration
Stakeholder
Defines the outcome:
	Students must not register without satisfying prerequisites.
Business Analyst + AI
Turns the need into:
	• requirements;
	• ambiguity questions;
	• acceptance criteria.
Architect + AI
Defines:
	• separation of domain and UI;
	• local-first architecture;
	• project structure.
Developer + AI
Uses the approved specification to:
	• plan;
	• generate;
	• refactor;
	• explain code.
Tester + AI
Uses the same specification to:
	• generate tests;
	• find missing scenarios;
	• perform adversarial review.
DevOps + AI
Runs and interprets:
	• tests;
	• linting;
	• production build;
	• release-readiness checks.
Human reviewers
Remain accountable for:
	• institutional policy;
	• architecture decisions;
	• security;
	• correctness;
	• acceptance;
	• deployment approval.

25. Final comparison for your session
Traditional delivery

Requirement
↓
Documentation
↓
Design
↓
Code
↓
Tests
↓
Deployment

Each stage commonly creates a handoff.
AI-assisted delivery

Human performs each stage
+
AI assists with individual tasks
AI-native delivery

Intent and specifications
↓
Persistent AI context
↓
Plan and human approval
↓
Agent-assisted implementation
↓
Automated validation
↓
Human evaluation
↓
Next incremental specification

The final message to faculty should be:
	“AI-native development is not merely faster code generation. It is the disciplined use of specifications, persistent context, AI agents, automated validation and human judgment across the complete software lifecycle.”
