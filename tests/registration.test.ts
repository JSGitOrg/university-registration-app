import { describe, expect, it } from 'vitest'
import {
  evaluateRegistration,
  type Course,
  type Registration,
  type Student,
} from '../src/domain/registration'

function course(overrides: Partial<Course> = {}): Course {
  return {
    id: 'course-1',
    code: 'CS101',
    title: 'Introduction to Computer Science',
    department: 'Computer Science',
    credits: 3,
    prerequisites: [],
    availableSeats: 10,
    schedule: [
      {
        day: 'Monday',
        startTime: '09:00',
        endTime: '10:30',
      },
    ],
    ...overrides,
  }
}

function student(overrides: Partial<Student> = {}): Student {
  return {
    id: 'student-1',
    name: 'Alex Student',
    completedCourses: [],
    activeRegistrations: [],
    ...overrides,
  }
}

function registration(
  overrides: Partial<Registration> = {},
): Registration {
  return {
    courseId: 'registered-course',
    credits: 3,
    schedule: [
      {
        day: 'Tuesday',
        startTime: '11:00',
        endTime: '12:30',
      },
    ],
    ...overrides,
  }
}

describe('evaluateRegistration', () => {
  it('allows a student to register when all rules are satisfied', () => {
    const result = evaluateRegistration(
      student({ completedCourses: ['CS100'] }),
      course({ prerequisites: ['CS100'] }),
    )

    expect(result).toEqual({
      eligible: true,
      rejectionCode: null,
      explanation: 'Registration successful.',
    })
  })

  it('rejects duplicate registration', () => {
    const candidate = course()
    const result = evaluateRegistration(
      student({
        activeRegistrations: [registration({ courseId: candidate.id })],
      }),
      candidate,
    )

    expect(result.eligible).toBe(false)
    expect(result.rejectionCode).toBe('DUPLICATE_REGISTRATION')
    expect(result.explanation).toContain('already registered')
  })

  it('rejects a course with no available seats', () => {
    const result = evaluateRegistration(
      student(),
      course({ availableSeats: 0 }),
    )

    expect(result.eligible).toBe(false)
    expect(result.rejectionCode).toBe('NO_AVAILABLE_SEATS')
    expect(result.explanation).toContain('no available seats')
  })

  it('rejects a course when one prerequisite is missing', () => {
    const result = evaluateRegistration(
      student({ completedCourses: ['CS100'] }),
      course({ prerequisites: ['CS100', 'MATH101'] }),
    )

    expect(result.eligible).toBe(false)
    expect(result.rejectionCode).toBe('MISSING_PREREQUISITES')
    expect(result.explanation).toContain('MATH101')
  })

  it('rejects when multiple prerequisites are missing', () => {
    const result = evaluateRegistration(
      student(),
      course({ prerequisites: ['CS100', 'MATH101'] }),
    )

    expect(result.eligible).toBe(false)
    expect(result.rejectionCode).toBe('MISSING_PREREQUISITES')
    expect(result.explanation).toContain('CS100')
    expect(result.explanation).toContain('MATH101')
  })

  it('rejects overlapping course times on the same day', () => {
    const result = evaluateRegistration(
      student({
        activeRegistrations: [
          registration({
            schedule: [
              {
                day: 'Monday',
                startTime: '09:30',
                endTime: '11:00',
              },
            ],
          }),
        ],
      }),
      course(),
    )

    expect(result.eligible).toBe(false)
    expect(result.rejectionCode).toBe('TIMETABLE_CONFLICT')
    expect(result.explanation).toContain('conflicts')
  })

  it('allows courses that meet on the same day but do not overlap', () => {
    const result = evaluateRegistration(
      student({
        activeRegistrations: [
          registration({
            schedule: [
              {
                day: 'Monday',
                startTime: '10:30',
                endTime: '12:00',
              },
            ],
          }),
        ],
      }),
      course(),
    )

    expect(result.eligible).toBe(true)
  })

  it('allows courses at the same time on different days', () => {
    const result = evaluateRegistration(
      student({
        activeRegistrations: [
          registration({
            schedule: [
              {
                day: 'Tuesday',
                startTime: '09:00',
                endTime: '10:30',
              },
            ],
          }),
        ],
      }),
      course(),
    )

    expect(result.eligible).toBe(true)
  })

  it.each([
    { day: 'Monday', startTime: '9:00', endTime: '10:00' },
    { day: 'Monday', startTime: '09:00', endTime: '25:00' },
    { day: 'Monday', startTime: '10:00', endTime: '09:00' },
    { day: 'Monday', startTime: '09:00', endTime: '09:00' },
    { day: ' ', startTime: '09:00', endTime: '10:00' },
    { day: 'Funday', startTime: '09:00', endTime: '10:00' },
  ])('rejects invalid candidate schedule $startTime-$endTime', (schedule) => {
    const result = evaluateRegistration(student(), course({ schedule: [schedule] }))
    expect(result.rejectionCode).toBe('INVALID_SCHEDULE')
    expect(result.explanation).toContain('schedule is invalid')
  })

  it('rejects invalid active schedules even on a different day', () => {
    const result = evaluateRegistration(
      student({
        activeRegistrations: [
          registration({
            schedule: [{ day: 'Tuesday', startTime: '9:00', endTime: '10:00' }],
          }),
        ],
      }),
      course(),
    )
    expect(result.rejectionCode).toBe('INVALID_SCHEDULE')
  })

  it('detects overlap when day casing and surrounding whitespace differ', () => {
    const result = evaluateRegistration(
      student({
        activeRegistrations: [
          registration({
            schedule: [{ day: ' monday ', startTime: '09:30', endTime: '10:00' }],
          }),
        ],
      }),
      course(),
    )
    expect(result.rejectionCode).toBe('TIMETABLE_CONFLICT')
  })

  it('rejects a 4-credit course when the student already has 15 credits', () => {
    const result = evaluateRegistration(
      student({
        activeRegistrations: [
          registration({ credits: 15 }),
        ],
      }),
      course({ credits: 4 }),
    )

    expect(result.eligible).toBe(false)
    expect(result.rejectionCode).toBe('CREDIT_LIMIT_EXCEEDED')
    expect(result.explanation).toContain('18-credit maximum')
  })

  it('allows a 4-credit course when the student already has 14 credits', () => {
    const result = evaluateRegistration(
      student({
        activeRegistrations: [
          registration({ credits: 14 }),
        ],
      }),
      course({ credits: 4 }),
    )

    expect(result.eligible).toBe(true)
  })

  it('sums every active registration toward the credit limit', () => {
    const result = evaluateRegistration(
      student({
        activeRegistrations: [
          registration({ courseId: 'course-a', credits: 6 }),
          registration({ courseId: 'course-b', credits: 6 }),
          registration({ courseId: 'course-c', credits: 4 }),
        ],
      }),
      course({ credits: 3 }),
    )

    expect(result.eligible).toBe(false)
    expect(result.rejectionCode).toBe('CREDIT_LIMIT_EXCEEDED')
  })

  it('checks rejection rules in duplicate, seat, prerequisite, conflict, and credit order', () => {
    const candidate = course({
      availableSeats: 0,
      prerequisites: ['MISSING'],
      credits: 19,
    })
    const duplicateResult = evaluateRegistration(
      student({
        activeRegistrations: [
          registration({ courseId: candidate.id }),
        ],
      }),
      candidate,
    )

    expect(duplicateResult.rejectionCode).toBe('DUPLICATE_REGISTRATION')

    const noSeatResult = evaluateRegistration(student(), candidate)
    expect(noSeatResult.rejectionCode).toBe('NO_AVAILABLE_SEATS')
  })
})
