import type { Course, Registration, Student } from '../domain/registration'

export const mockCourses: Course[] = [
  // Supports successful registration: no prerequisites and a 3-credit load.
  {
    id: 'CS101',
    code: 'CS101',
    title: 'Introduction to Computer Science',
    department: 'Computer Science',
    credits: 3,
    prerequisites: [],
    availableSeats: 30,
    schedule: [
      { day: 'Monday', startTime: '09:00', endTime: '10:30' },
      { day: 'Wednesday', startTime: '09:00', endTime: '10:30' },
    ],
  },
  // Supports an existing registration and prerequisite completion paths.
  {
    id: 'CS201',
    code: 'CS201',
    title: 'Data Structures',
    department: 'Computer Science',
    credits: 6,
    prerequisites: ['CS101'],
    availableSeats: 18,
    schedule: [
      { day: 'Tuesday', startTime: '10:00', endTime: '11:30' },
      { day: 'Thursday', startTime: '10:00', endTime: '11:30' },
    ],
  },
  // Supports the full-course rejection.
  {
    id: 'CS202',
    code: 'CS202',
    title: 'Computer Systems',
    department: 'Computer Science',
    credits: 3,
    prerequisites: ['CS101'],
    availableSeats: 0,
    schedule: [
      { day: 'Monday', startTime: '13:00', endTime: '14:30' },
    ],
  },
  // Supports the missing-one-prerequisite demonstration.
  {
    id: 'CS301',
    code: 'CS301',
    title: 'Algorithms',
    department: 'Computer Science',
    credits: 4,
    prerequisites: ['CS201'],
    availableSeats: 20,
    schedule: [
      { day: 'Monday', startTime: '11:00', endTime: '12:30' },
      { day: 'Wednesday', startTime: '11:00', endTime: '12:30' },
    ],
  },
  // Supports the exactly 18-credit scenario: 14 existing credits plus 4 credits.
  {
    id: 'CS302',
    code: 'CS302',
    title: 'Software Engineering',
    department: 'Computer Science',
    credits: 4,
    prerequisites: [],
    availableSeats: 20,
    schedule: [
      { day: 'Friday', startTime: '13:00', endTime: '14:30' },
    ],
  },
  // Supports the more-than-18-credit rejection: 14 existing credits plus 5 credits.
  {
    id: 'CS303',
    code: 'CS303',
    title: 'Database Systems',
    department: 'Computer Science',
    credits: 5,
    prerequisites: [],
    availableSeats: 14,
    schedule: [
      { day: 'Tuesday', startTime: '15:00', endTime: '16:30' },
    ],
  },
  {
    id: 'MATH101',
    code: 'MATH101',
    title: 'Calculus I',
    department: 'Mathematics',
    credits: 4,
    prerequisites: [],
    availableSeats: 24,
    schedule: [
      { day: 'Monday', startTime: '09:00', endTime: '10:30' },
    ],
  },
  // Supports an existing timetable conflict with MATH101.
  {
    id: 'MATH201',
    code: 'MATH201',
    title: 'Calculus II',
    department: 'Mathematics',
    credits: 8,
    prerequisites: ['MATH101'],
    availableSeats: 16,
    schedule: [
      { day: 'Monday', startTime: '09:30', endTime: '11:00' },
    ],
  },
  // Supports the missing-several-prerequisites demonstration.
  {
    id: 'ENG310',
    code: 'ENG310',
    title: 'Technical Writing Seminar',
    department: 'English',
    credits: 3,
    prerequisites: ['ENG201', 'ENG202'],
    availableSeats: 12,
    schedule: [
      { day: 'Wednesday', startTime: '13:00', endTime: '14:30' },
    ],
  },
  // Supports courses in a third department and schedule-search demonstrations.
  {
    id: 'ENG101',
    code: 'ENG101',
    title: 'College Composition',
    department: 'English',
    credits: 3,
    prerequisites: [],
    availableSeats: 22,
    schedule: [
      { day: 'Tuesday', startTime: '13:00', endTime: '14:30' },
    ],
  },
  {
    id: 'ENG201',
    code: 'ENG201',
    title: 'Academic Writing',
    department: 'English',
    credits: 3,
    prerequisites: ['ENG101'],
    availableSeats: 15,
    schedule: [
      { day: 'Thursday', startTime: '13:00', endTime: '14:30' },
    ],
  },
  {
    id: 'ENG202',
    code: 'ENG202',
    title: 'Research Writing',
    department: 'English',
    credits: 3,
    prerequisites: ['ENG101'],
    availableSeats: 15,
    schedule: [
      { day: 'Friday', startTime: '09:00', endTime: '10:30' },
    ],
  },
]

const existingRegistrations: Registration[] = [
  // The first existing registration contributes 6 credits.
  {
    courseId: 'CS201',
    credits: 6,
    schedule: mockCourses.find((course) => course.id === 'CS201')?.schedule ?? [],
  },
  // The second existing registration contributes 8 credits, for 14 active credits.
  {
    courseId: 'MATH201',
    credits: 8,
    schedule: mockCourses.find((course) => course.id === 'MATH201')?.schedule ?? [],
  },
]

export const mockStudent: Student = {
  id: 'student-demo-001',
  name: 'Demo Student',
  completedCourses: ['CS101', 'MATH101', 'ENG101'],
  activeRegistrations: existingRegistrations,
}
