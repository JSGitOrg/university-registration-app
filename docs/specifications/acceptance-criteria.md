## Successful registration

Given that a student has completed every prerequisite for a course
And the course has more than zero available seats
And the course does not overlap with any active registration
And the student is not already registered for the course
And the student's total credits including the course will not exceed 18
When the student selects Register for the course
Then the course is added to the student's active registrations
And a success confirmation is displayed

## Missing prerequisites

Given that a student has not completed at least one prerequisite for a course
When the student attempts to register for the course
Then registration is rejected
And the student is informed that a prerequisite is missing

## No available seats

Given that a course has zero available seats
When the student attempts to register for the course
Then registration is rejected
And the student is informed that the course has no available seats

## Duplicate registration

Given that a student is already registered for a course
When the student attempts to register for that course again
Then registration is rejected
And the student is informed that they are already registered

## Timetable conflict

Given that a course's schedule overlaps with an active registration
When the student attempts to register for the course
Then registration is rejected
And the student is informed that the course conflicts with their timetable

## Maximum credit limit

Given that a student's active registrations total 15 credits
And the course is worth 4 credits
When the student attempts to register for the course
Then registration is rejected
And the student is informed that the registration would exceed the 18-credit limit

Given that a student's active registrations total 14 credits
And the course is worth 4 credits
And all other registration rules are satisfied
When the student attempts to register for the course
Then registration is allowed
And the student's total active registration load is 18 credits

## Dropping a course

Given that a course is in the student's active registrations
When the student selects the option to drop the course
Then the course is removed from the student's active registrations
And a withdrawal confirmation is displayed

## Searching and filtering

Given that the course list contains courses with different codes and titles
When the student searches using a course code or title
Then courses matching the search are shown

Given that the course list contains courses from multiple departments
When the student filters by a department
Then courses belonging to the selected department are shown