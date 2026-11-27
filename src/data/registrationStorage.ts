import { evaluateRegistration, type Course, type Registration, type Student } from '../domain/registration'

export class RegistrationStorageError extends Error {
  readonly reason: 'invalid' | 'unavailable'

  constructor(reason: 'invalid' | 'unavailable') {
    super(reason === 'invalid' ? 'Saved registrations are invalid' : 'Browser storage is unavailable')
    this.reason = reason
  }
}

export function registrationStorageKey(studentId: string): string {
  return `registration-app:registrations:${studentId}`
}

export function loadRegistrations(student: Student, courses: Course[]): Registration[] {
  let saved: string | null
  try {
    saved = localStorage.getItem(registrationStorageKey(student.id))
  } catch {
    throw new RegistrationStorageError('unavailable')
  }
  if (saved === null) return student.activeRegistrations

  let ids: unknown
  try {
    ids = JSON.parse(saved)
  } catch {
    throw new RegistrationStorageError('invalid')
  }
  if (
    !Array.isArray(ids) ||
    !ids.every((id): id is string => typeof id === 'string') ||
    new Set(ids).size !== ids.length
  ) {
    throw new RegistrationStorageError('invalid')
  }

  const initialIds = new Set(student.activeRegistrations.map((registration) => registration.courseId))
  const registrations = student.activeRegistrations.filter(
    (registration) => ids.includes(registration.courseId),
  ).map((registration) => {
    const course = courses.find((item) => item.id === registration.courseId)
    if (!course) throw new RegistrationStorageError('invalid')
    return { courseId: course.id, credits: course.credits, schedule: course.schedule }
  })
  for (const id of ids) {
    if (initialIds.has(id)) continue
    const course = courses.find((item) => item.id === id)
    if (!course) throw new RegistrationStorageError('invalid')
    const decision = evaluateRegistration({ ...student, activeRegistrations: registrations }, course)
    if (!decision.eligible) throw new RegistrationStorageError('invalid')
    registrations.push({ courseId: course.id, credits: course.credits, schedule: course.schedule })
  }
  return registrations
}

export function saveRegistrations(studentId: string, registrations: Registration[]): void {
  try {
    localStorage.setItem(
      registrationStorageKey(studentId),
      JSON.stringify(registrations.map((registration) => registration.courseId)),
    )
  } catch {
    throw new RegistrationStorageError('unavailable')
  }
}
