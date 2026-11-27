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
This is another important AI-native principle:
