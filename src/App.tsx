import { useEffect, useState } from 'react'
import { CourseCatalogue } from './components/CourseCatalogue'
import { MyRegistrations } from './components/MyRegistrations'
import { mockCourses, mockStudent } from './data/mockData'
import { registrationLockAvailable, withRegistrationLock } from './data/registrationLock'
import {
  loadRegistrations,
  registrationStorageKey,
  RegistrationStorageError,
  saveRegistrations,
} from './data/registrationStorage'
import { evaluateRegistration, getAvailableSeats, type Course, type Registration } from './domain/registration'
import './App.css'

interface RegistrationState {
  registrations: Registration[] | null
  error: string | null
}

interface Message {
  type: 'success' | 'error'
  text: string
  section: 'catalogue' | 'registrations'
}

interface Outcome {
  state: RegistrationState
  message: Message | null
}

function readRegistrationState(): RegistrationState {
  try {
    return { registrations: loadRegistrations(mockStudent, mockCourses), error: null }
  } catch (error) {
    let message = 'Unable to load saved registrations due to an unexpected error. No saved data was changed.'
    if (error instanceof RegistrationStorageError) {
      message = error.reason === 'invalid'
        ? 'Unable to load saved registrations: the saved data is invalid or no longer matches the catalogue. No saved data was changed.'
        : 'Unable to load saved registrations: browser storage is unavailable. Check your browser settings.'
    }
    return { registrations: null, error: message }
  }
}

function App() {
  const [registrationState, setRegistrationState] = useState(readRegistrationState)
  const [message, setMessage] = useState<Message | null>(null)
  const lockAvailable = registrationLockAvailable()
  const registrations = registrationState.registrations
  const courses = mockCourses.map((course) => ({
    ...course,
    availableSeats: registrations
      ? getAvailableSeats(course, mockStudent.activeRegistrations, registrations)
      : course.availableSeats,
  }))

  function applyState(next: RegistrationState) {
    setRegistrationState((previous) => next.error
      ? { ...next, registrations: previous.registrations }
      : next)
  }

  useEffect(() => {
    let active = true
    function refresh() {
      const next = readRegistrationState()
      applyState(next)
      setMessage(null)
    }
    function onStorage(event: StorageEvent) {
      if (event.key === registrationStorageKey(mockStudent.id) || event.key === null) {
        refresh()
      }
    }
    window.addEventListener('storage', onStorage)
    queueMicrotask(() => {
      if (active) refresh()
    })
    return () => {
      active = false
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  async function performChange(section: Message['section'], operation: () => Outcome) {
    try {
      const outcome = await withRegistrationLock(mockStudent.id, operation)
      const latest = outcome.state.error ? outcome.state : readRegistrationState()
      if (latest.error && outcome.state.registrations) {
        setRegistrationState({ registrations: outcome.state.registrations, error: latest.error })
      } else {
        applyState(latest)
      }
      setMessage(outcome.message)
    } catch {
      setMessage({
        type: 'error',
        text: 'Unable to safely complete this change. No change was confirmed; please try again.',
        section,
      })
    }
  }

  function register(course: Course) {
    void performChange('catalogue', () => {
      const latest = readRegistrationState()
      if (latest.error || !latest.registrations) return { state: latest, message: null }

      const currentCourse = mockCourses.find((item) => item.id === course.id)
      if (!currentCourse) {
        return { state: latest, message: { type: 'error', text: 'This course is no longer available.', section: 'catalogue' } }
      }
      const decision = evaluateRegistration(
        { ...mockStudent, activeRegistrations: latest.registrations },
        { ...currentCourse, availableSeats: getAvailableSeats(currentCourse, mockStudent.activeRegistrations, latest.registrations) },
      )
      if (!decision.eligible) {
        return { state: latest, message: { type: 'error', text: `${course.code}: ${decision.explanation}`, section: 'catalogue' } }
      }

      const updated = [
        ...latest.registrations,
        { courseId: currentCourse.id, credits: currentCourse.credits, schedule: currentCourse.schedule },
      ]
      try {
        saveRegistrations(mockStudent.id, updated)
      } catch {
        return { state: latest, message: { type: 'error', text: 'Unable to save your registration. Please check your browser storage and try again.', section: 'catalogue' } }
      }
      return {
        state: { registrations: updated, error: null },
        message: { type: 'success', text: `Registered for ${course.code} - ${course.title}.`, section: 'catalogue' },
      }
    })
  }

  function drop(course: Course) {
    if (!window.confirm(`Drop ${course.code} - ${course.title}?`)) return

    void performChange('registrations', () => {
      const latest = readRegistrationState()
      if (latest.error || !latest.registrations) return { state: latest, message: null }
      if (!latest.registrations.some((registration) => registration.courseId === course.id)) {
        return { state: latest, message: { type: 'error', text: `You are no longer registered for ${course.code}.`, section: 'registrations' } }
      }

      const updated = latest.registrations.filter((registration) => registration.courseId !== course.id)
      try {
        saveRegistrations(mockStudent.id, updated)
      } catch {
        return { state: latest, message: { type: 'error', text: 'Unable to save your withdrawal. Please check your browser storage and try again.', section: 'registrations' } }
      }
      return {
        state: { registrations: updated, error: null },
        message: { type: 'success', text: `Dropped ${course.code} - ${course.title}.`, section: 'registrations' },
      }
    })
  }

  const availabilityMessage = registrationState.error
    ? { type: 'error' as const, text: registrationState.error }
    : !lockAvailable
      ? { type: 'error' as const, text: 'Registration changes are unavailable because this browser does not support cross-tab locking.' }
      : null
  const changesDisabled = registrationState.error !== null || !lockAvailable

  return (
    <main>
      <CourseCatalogue
        courses={courses}
        onRegister={register}
        registrationDisabled={changesDisabled}
        seatsKnown={registrationState.error === null}
        message={availabilityMessage ?? (message?.section === 'catalogue' ? message : null)}
      />
      <MyRegistrations
        registrations={registrations}
        courses={mockCourses}
        onDrop={drop}
        disabled={changesDisabled}
        stale={registrationState.error !== null && registrations !== null}
        message={message?.section === 'registrations' ? message : null}
      />
    </main>
  )
}

export default App
