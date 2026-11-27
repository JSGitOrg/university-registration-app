// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { CourseCatalogue } from '../src/components/CourseCatalogue'
import { mockCourses } from '../src/data/mockData'

afterEach(cleanup)

describe('CourseCatalogue', () => {
  it('displays course details and a register button', () => {
    render(<CourseCatalogue courses={mockCourses} onRegister={() => {}} />)

    const course = screen.getByRole('heading', { name: 'Computer Systems' }).closest('li')
    expect(course).not.toBeNull()
    if (!course) throw new Error('Course card not found')
    expect(within(course).getByText('CS202')).toBeTruthy()
    expect(within(course).getByText('Computer Science - 3 credits')).toBeTruthy()
    expect(within(course).getByText('0')).toBeTruthy()
    expect(within(course).getByText('CS101')).toBeTruthy()
    expect((within(course).getByRole('button', { name: 'Register for CS202' }) as HTMLButtonElement).disabled).toBe(false)
  })

  it('searches by course code without case sensitivity', async () => {
    const user = userEvent.setup()
    render(<CourseCatalogue courses={mockCourses} onRegister={() => {}} />)

    await user.type(screen.getByLabelText('Search by course code or title'), 'cs202')

    expect(screen.getByRole('heading', { name: 'Computer Systems' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Data Structures' })).toBeNull()
  })

  it('searches by part of a title and shows an empty state for no matches', async () => {
    const user = userEvent.setup()
    render(<CourseCatalogue courses={mockCourses} onRegister={() => {}} />)
    const search = screen.getByLabelText('Search by course code or title')

    await user.type(search, 'writing')
    expect(screen.getByRole('heading', { name: 'Academic Writing' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Data Structures' })).toBeNull()

    await user.clear(search)
    await user.type(search, 'no such course')
    expect(screen.getByText('No courses match your filters.')).toBeTruthy()
  })

  it('combines the department filter with search and clears both', async () => {
    const user = userEvent.setup()
    render(<CourseCatalogue courses={mockCourses} onRegister={() => {}} />)
    const search = screen.getByLabelText('Search by course code or title')
    const department = screen.getByLabelText('Department')

    await user.selectOptions(department, 'English')
    expect(screen.getByRole('heading', { name: 'Academic Writing' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Data Structures' })).toBeNull()

    await user.type(search, 'research')
    expect(screen.getByRole('heading', { name: 'Research Writing' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Academic Writing' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect((search as HTMLInputElement).value).toBe('')
    expect((department as HTMLSelectElement).value).toBe('')
    expect(screen.getByRole('heading', { name: 'Data Structures' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Academic Writing' })).toBeTruthy()
  })
})
