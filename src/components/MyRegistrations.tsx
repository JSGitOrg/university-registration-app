import { getRegisteredCredits, type Course, type Registration } from '../domain/registration'

interface MyRegistrationsProps {
  registrations: Registration[] | null
  courses: Course[]
  onDrop: (course: Course) => void
  disabled: boolean
  stale: boolean
  message: { type: 'success' | 'error'; text: string } | null
}

export function MyRegistrations({ registrations, courses, onDrop, disabled, stale, message }: MyRegistrationsProps) {

  return (
    <section className="my-registrations" aria-labelledby="registrations-heading">
      <h2 id="registrations-heading">My Registrations</h2>
      {registrations && <p>Total registered credits: {getRegisteredCredits(registrations)}</p>}
      {stale && <p>Showing last-known registrations; totals may be out of date.</p>}
      {message && (
        <p className={`registration-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
          {message.text}
        </p>
      )}
      {registrations === null ? (
        <p className="empty-state">Registration information is unavailable.</p>
      ) : registrations.length === 0 ? (
        <p className="empty-state">You have no active registrations.</p>
      ) : (
        <ul className="registration-list">
          {registrations.map((registration) => {
            const course = courses.find((item) => item.id === registration.courseId)
            if (!course) {
              return <li key={registration.courseId}>Course not found: {registration.courseId}</li>
            }
            return (
              <li key={registration.courseId} className="registration-item">
                <div>
                  <strong>{course.code} - {course.title}</strong>
                  <p>{registration.credits} {registration.credits === 1 ? 'credit' : 'credits'}</p>
                </div>
                <button
                  type="button"
                  className="drop-button"
                  disabled={disabled}
                  onClick={() => onDrop(course)}
                  aria-label={`Drop ${course.code}`}
                >
                  Drop
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
