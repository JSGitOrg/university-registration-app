export interface Schedule {
  day: string
  startTime: string
  endTime: string
}

export interface Course {
  id: string
  code: string
  title: string
  department: string
  credits: number
  prerequisites: string[]
  availableSeats: number
  schedule: Schedule[]
}

export interface Registration {
  courseId: string
  credits: number
  schedule: Schedule[]
}

export interface Student {
  id: string
  name: string
  completedCourses: string[]
  activeRegistrations: Registration[]
}

export type RegistrationRejectionReason =
  | 'DUPLICATE_REGISTRATION'
  | 'NO_AVAILABLE_SEATS'
  | 'MISSING_PREREQUISITES'
  | 'INVALID_SCHEDULE'
  | 'TIMETABLE_CONFLICT'
  | 'CREDIT_LIMIT_EXCEEDED'

export type RegistrationDecision =
  | {
      eligible: true
      rejectionCode: null
      explanation: string
    }
  | {
      eligible: false
      rejectionCode: RegistrationRejectionReason
      explanation: string
    }

const MAX_CREDITS = 18
const DAYS = new Set(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])

export function getRegisteredCredits(registrations: Registration[]): number {
  return registrations.reduce((total, registration) => total + registration.credits, 0)
}

export function getAvailableSeats(
  course: Course,
  initialRegistrations: Registration[],
  activeRegistrations: Registration[],
): number {
  const initiallyRegistered = initialRegistrations.some(
    (registration) => registration.courseId === course.id,
  )
  const currentlyRegistered = activeRegistrations.some(
    (registration) => registration.courseId === course.id,
  )
  return course.availableSeats + Number(initiallyRegistered) - Number(currentlyRegistered)
}

function timeToMinutes(time: string): number | null {
  if (typeof time !== 'string') return null
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time)
  if (!match) {
    return null
  }

  return Number(match[1]) * 60 + Number(match[2])
}

function hasValidSchedule(schedule: Schedule[]): boolean {
  return Array.isArray(schedule) && schedule.every((entry) => {
    if (!entry || typeof entry.day !== 'string' || !DAYS.has(entry.day.trim().toLowerCase())) return false
    const start = timeToMinutes(entry.startTime)
    const end = timeToMinutes(entry.endTime)
    return start !== null && end !== null && start < end
  })
}

function schedulesOverlap(first: Schedule, second: Schedule): boolean {
  if (first.day.trim().toLowerCase() !== second.day.trim().toLowerCase()) {
    return false
  }

  const firstStart = timeToMinutes(first.startTime)
  const firstEnd = timeToMinutes(first.endTime)
  const secondStart = timeToMinutes(second.startTime)
  const secondEnd = timeToMinutes(second.endTime)

  if (
    firstStart === null ||
    firstEnd === null ||
    secondStart === null ||
    secondEnd === null
  ) {
    throw new Error('Cannot compare invalid schedules')
  }

  return firstStart < secondEnd && secondStart < firstEnd
}

export function evaluateRegistration(
  student: Student,
  course: Course,
): RegistrationDecision {
  if (
    student.activeRegistrations.some(
      (registration) => registration.courseId === course.id,
    )
  ) {
    return {
      eligible: false,
      rejectionCode: 'DUPLICATE_REGISTRATION',
      explanation: 'You are already registered for this course.',
    }
  }

  if (course.availableSeats <= 0) {
    return {
      eligible: false,
      rejectionCode: 'NO_AVAILABLE_SEATS',
      explanation: 'This course has no available seats.',
    }
  }

  const missingPrerequisites = course.prerequisites.filter(
    (prerequisite) => !student.completedCourses.includes(prerequisite),
  )

  if (missingPrerequisites.length > 0) {
    return {
      eligible: false,
      rejectionCode: 'MISSING_PREREQUISITES',
      explanation: `You are missing prerequisite course${missingPrerequisites.length === 1 ? '' : 's'}: ${missingPrerequisites.join(', ')}.`,
    }
  }

  if (
    !hasValidSchedule(course.schedule) ||
    student.activeRegistrations.some((registration) => !hasValidSchedule(registration.schedule))
  ) {
    return {
      eligible: false,
      rejectionCode: 'INVALID_SCHEDULE',
      explanation: 'Unable to evaluate registration because a course schedule is invalid.',
    }
  }

  const conflictsWithRegistration = student.activeRegistrations.some(
    (registration) =>
      course.schedule.some((courseSchedule) =>
        registration.schedule.some((registrationSchedule) =>
          schedulesOverlap(courseSchedule, registrationSchedule),
        ),
      ),
  )

  if (conflictsWithRegistration) {
    return {
      eligible: false,
      rejectionCode: 'TIMETABLE_CONFLICT',
      explanation: 'This course conflicts with a course in your timetable.',
    }
  }

  const currentCredits = getRegisteredCredits(student.activeRegistrations)

  if (currentCredits + course.credits > MAX_CREDITS) {
    return {
      eligible: false,
      rejectionCode: 'CREDIT_LIMIT_EXCEEDED',
      explanation:
        'This registration would exceed the 18-credit maximum.',
    }
  }

  return {
    eligible: true,
    rejectionCode: null,
    explanation: 'Registration successful.',
  }
}
