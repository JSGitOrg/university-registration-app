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
 
## Registration rules

    - A student's total credits across active registrations must not exceed 18.
    - A course can be registered only when availableSeats is greater than zero.
    - Every prerequisite for a course must be completed.
    - Overlapping course times are not allowed.
    - Duplicate registration for a course is not allowed.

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
