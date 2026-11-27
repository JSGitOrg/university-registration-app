import { useId, useState } from 'react'
import type { Course } from '../domain/registration'

interface CourseCatalogueProps {
  courses: Course[]
  onRegister: (course: Course) => void
  registrationDisabled?: boolean
  seatsKnown?: boolean
  message?: { type: 'success' | 'error'; text: string } | null
}

export function CourseCatalogue({ courses, onRegister, registrationDisabled = false, seatsKnown = true, message }: CourseCatalogueProps) {
  const searchId = useId()
  const departmentId = useId()
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('')
  const departments = [...new Set(courses.map((course) => course.department))].sort()
  const query = search.trim().toLowerCase()
  const visibleCourses = courses.filter((course) => {
    const matchesSearch =
      course.code.toLowerCase().includes(query) ||
      course.title.toLowerCase().includes(query)
    return matchesSearch && (!department || course.department === department)
  })

  function clearFilters() {
    setSearch('')
    setDepartment('')
  }

  return (
    <section aria-labelledby="catalogue-heading">
      <header className="catalogue-header">
        <p className="eyebrow">Student course registration</p>
        <h1 id="catalogue-heading">Course catalogue</h1>
        <p>Explore available courses and find your next class.</p>
      </header>

      <div className="filters">
        <div className="field">
          <label htmlFor={searchId}>Search by course code or title</label>
          <input
            id={searchId}
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="e.g. CS101 or writing"
          />
        </div>
        <div className="field">
          <label htmlFor={departmentId}>Department</label>
          <select
            id={departmentId}
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
          >
            <option value="">All departments</option>
            {departments.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>
        <button type="button" className="clear-button" onClick={clearFilters}>
          Clear filters
        </button>
      </div>

      <div className="catalogue-summary">
        <p role="status">
          {visibleCourses.length} {visibleCourses.length === 1 ? 'course' : 'courses'} found
        </p>
      </div>

      {message && (
        <p className={`registration-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
          {message.text}
        </p>
      )}

      {visibleCourses.length === 0 ? (
        <p className="empty-state">No courses match your filters.</p>
      ) : (
        <ul className="course-list">
          {visibleCourses.map((course) => (
            <li key={course.id} className="course-card">
              <div className="course-heading">
                <p className="course-code">{course.code}</p>
                <h2>{course.title}</h2>
                <p>{course.department} - {course.credits} {course.credits === 1 ? 'credit' : 'credits'}</p>
              </div>
              <dl className="course-details">
                <div>
                  <dt>Available seats</dt>
                  <dd>{seatsKnown ? course.availableSeats : 'Unavailable'}</dd>
                </div>
                <div>
                  <dt>Prerequisites</dt>
                  <dd>{course.prerequisites.length ? course.prerequisites.join(', ') : 'None'}</dd>
                </div>
              </dl>
              <button
                type="button"
                disabled={registrationDisabled}
                onClick={() => onRegister(course)}
                aria-label={`Register for ${course.code}`}
              >
                Register
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
