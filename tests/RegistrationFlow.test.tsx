// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { mockStudent } from '../src/data/mockData'
import { registrationStorageKey } from '../src/data/registrationStorage'

const storageKey = registrationStorageKey(mockStudent.id)
const originalLocks = Object.getOwnPropertyDescriptor(navigator, 'locks')

beforeEach(() => {
  localStorage.removeItem(storageKey)
  let pending = Promise.resolve()
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: {
      request: (_name: string, _options: unknown, callback: () => unknown) => {
        const result = pending.then(callback)
        pending = result.then(() => undefined, () => undefined)
        return result
      },
    },
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.removeItem(storageKey)
  if (originalLocks) {
    Object.defineProperty(navigator, 'locks', originalLocks)
  } else {
    Reflect.deleteProperty(navigator, 'locks')
  }
})

function courseCard(title: string): HTMLElement {
  const card = screen.getByRole('heading', { name: title }).closest('li')
  if (!card) throw new Error(`Course card not found: ${title}`)
  return card
}

describe('registration flow', () => {
  it('registers an eligible course, reduces seats and restores it after remount', async () => {
    const user = userEvent.setup()
    const app = render(<App />)
    const card = courseCard('Software Engineering')
    expect(within(card).getByText('20')).toBeTruthy()

    await user.click(within(card).getByRole('button', { name: 'Register for CS302' }))

    expect(screen.getByText('Registered for CS302 - Software Engineering.')).toBeTruthy()
    expect(within(card).getByText('19')).toBeTruthy()
    expect(JSON.parse(localStorage.getItem(storageKey) ?? 'null')).toEqual([
      'CS201', 'MATH201', 'CS302',
    ])

    app.unmount()
    render(<App />)
    expect(within(courseCard('Software Engineering')).getByText('19')).toBeTruthy()
    expect(within(courseCard('Data Structures')).getByText('18')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Register for CS302' }))
    expect(screen.getByRole('alert').textContent).toContain('already registered')
    expect(within(courseCard('Software Engineering')).getByText('19')).toBeTruthy()
    expect(JSON.parse(localStorage.getItem(storageKey) ?? 'null')).toHaveLength(3)
  })

  it.each([
    ['CS202', 'Computer Systems', 'no available seats'],
    ['CS301', 'Algorithms', 'missing prerequisite'],
    ['MATH101', 'Calculus I', 'conflicts'],
    ['CS303', 'Database Systems', '18-credit maximum'],
    ['CS201', 'Data Structures', 'already registered'],
  ])('shows the evaluator explanation for rejected registration of %s', async (code, title, explanation) => {
    const user = userEvent.setup()
    render(<App />)
    const card = courseCard(title)
    const seats = within(card).getByText('Available seats').nextElementSibling?.textContent

    await user.click(within(card).getByRole('button', { name: `Register for ${code}` }))

    expect(screen.getByRole('alert').textContent).toContain(explanation)
    expect(within(card).getByText('Available seats').nextElementSibling?.textContent).toBe(seats)
    expect(localStorage.getItem(storageKey)).toBeNull()
  })

  it('does not claim success or change seats if saving fails', async () => {
    const user = userEvent.setup()
    render(<App />)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is full', 'QuotaExceededError')
    })

    await user.click(screen.getByRole('button', { name: 'Register for CS302' }))

    expect(screen.getByRole('alert').textContent).toContain('Unable to save')
    expect(within(courseCard('Software Engineering')).getByText('20')).toBeTruthy()
    expect(localStorage.getItem(storageKey)).toBeNull()
  })

  it('reports invalid saved registrations without overwriting them', () => {
    localStorage.setItem(storageKey, 'invalid data')
    render(<App />)

    expect(screen.getByRole('alert').textContent).toContain('Unable to load')
    expect(screen.getByRole('alert').textContent).toContain('saved data is invalid')
    expect((screen.getByRole('button', { name: 'Register for CS302' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByText('Registration information is unavailable.')).toBeTruthy()
    expect(screen.queryByText('Total registered credits: 14')).toBeNull()
    expect(within(courseCard('Software Engineering')).getByText('Unavailable')).toBeTruthy()
    expect(localStorage.getItem(storageKey)).toBe('invalid data')
  })

  it('does not invent registrations or seats when storage cannot be read on startup', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError')
    })
    render(<App />)

    expect(screen.getByRole('alert').textContent).toContain('browser storage is unavailable')
    expect(screen.getByText('Registration information is unavailable.')).toBeTruthy()
    expect(screen.queryByText('Total registered credits: 14')).toBeNull()
    expect(within(courseCard('Software Engineering')).getByText('Unavailable')).toBeTruthy()
  })

  it.each([
    JSON.stringify(['CS201', 'CS201']),
    JSON.stringify(['CS201', 'UNKNOWN']),
  ])('does not overwrite invalid stored IDs: %s', (saved) => {
    localStorage.setItem(storageKey, saved)
    render(<App />)

    expect(screen.getByRole('alert').textContent).toContain('saved data is invalid')
    expect(screen.getByText('Registration information is unavailable.')).toBeTruthy()
    expect(localStorage.getItem(storageKey)).toBe(saved)
  })

  it('rejects saved registrations that violate the eligibility rules', () => {
    const saved = JSON.stringify(['CS201', 'MATH201', 'CS202'])
    localStorage.setItem(storageKey, saved)
    render(<App />)

    expect(screen.getByRole('alert').textContent).toContain('Unable to load')
    expect((screen.getByRole('button', { name: 'Register for CS302' }) as HTMLButtonElement).disabled).toBe(true)
    expect(localStorage.getItem(storageKey)).toBe(saved)
  })

  it('retains a new registration after reload, then drops it and restores credits and seats', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    const app = render(<App />)
    const registrations = () => screen.getByRole('region', { name: 'My Registrations' })

    expect(within(registrations()).getByText('Total registered credits: 14')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Register for CS302' }))
    expect(within(registrations()).getByText('Total registered credits: 18')).toBeTruthy()
    expect(within(registrations()).getByText('CS302 - Software Engineering')).toBeTruthy()
    expect(within(courseCard('Software Engineering')).getByText('19')).toBeTruthy()

    app.unmount()
    const reloaded = render(<App />)
    expect(within(registrations()).getByText('CS302 - Software Engineering')).toBeTruthy()
    expect(within(registrations()).getByText('Total registered credits: 18')).toBeTruthy()
    await user.click(within(registrations()).getByRole('button', { name: 'Drop CS302' }))

    expect(confirm).toHaveBeenCalledWith('Drop CS302 - Software Engineering?')
    expect(within(registrations()).getByText('Dropped CS302 - Software Engineering.')).toBeTruthy()
    expect(within(registrations()).queryByText('CS302 - Software Engineering')).toBeNull()
    expect(within(registrations()).getByText('Total registered credits: 14')).toBeTruthy()
    expect(within(courseCard('Software Engineering')).getByText('20')).toBeTruthy()
    expect(JSON.parse(localStorage.getItem(storageKey) ?? 'null')).toEqual(['CS201', 'MATH201'])

    reloaded.unmount()
    render(<App />)
    expect(within(registrations()).queryByText('CS302 - Software Engineering')).toBeNull()
    expect(within(registrations()).getByText('Total registered credits: 14')).toBeTruthy()
    expect(within(courseCard('Software Engineering')).getByText('20')).toBeTruthy()
  })

  it('does not withdraw when confirmation is cancelled', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Drop CS201' }))

    expect(screen.getByText('CS201 - Data Structures')).toBeTruthy()
    expect(screen.getByText('Total registered credits: 14')).toBeTruthy()
    expect(within(courseCard('Data Structures')).getByText('18')).toBeTruthy()
    expect(localStorage.getItem(storageKey)).toBeNull()
  })

  it('restores a seat for an initial registration and supports registering it again', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const app = render(<App />)

    await user.click(screen.getByRole('button', { name: 'Drop CS201' }))
    expect(screen.getByText('Total registered credits: 8')).toBeTruthy()
    expect(within(courseCard('Data Structures')).getByText('19')).toBeTruthy()
    expect(JSON.parse(localStorage.getItem(storageKey) ?? 'null')).toEqual(['MATH201'])

    app.unmount()
    const reloaded = render(<App />)
    expect(screen.getByText('Total registered credits: 8')).toBeTruthy()
    expect(within(courseCard('Data Structures')).getByText('19')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Register for CS201' }))
    expect(screen.getByText('Total registered credits: 14')).toBeTruthy()
    expect(within(courseCard('Data Structures')).getByText('18')).toBeTruthy()

    reloaded.unmount()
    render(<App />)
    expect(screen.getByText('Total registered credits: 14')).toBeTruthy()
    expect(within(courseCard('Data Structures')).getByText('18')).toBeTruthy()
  })

  it('persists an empty registration list after dropping all courses', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const app = render(<App />)

    await user.click(screen.getByRole('button', { name: 'Drop CS201' }))
    await user.click(screen.getByRole('button', { name: 'Drop MATH201' }))
    expect(screen.getByText('You have no active registrations.')).toBeTruthy()
    expect(screen.getByText('Total registered credits: 0')).toBeTruthy()
    expect(JSON.parse(localStorage.getItem(storageKey) ?? 'null')).toEqual([])

    app.unmount()
    render(<App />)
    expect(screen.getByText('You have no active registrations.')).toBeTruthy()
    expect(screen.getByText('Total registered credits: 0')).toBeTruthy()
    expect(within(courseCard('Data Structures')).getByText('19')).toBeTruthy()
    expect(within(courseCard('Calculus II')).getByText('17')).toBeTruthy()
  })

  it('keeps the registration and seat unchanged when saving a withdrawal fails', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is full', 'QuotaExceededError')
    })

    await user.click(screen.getByRole('button', { name: 'Drop CS201' }))

    expect(screen.getByRole('alert').textContent).toContain('Unable to save your withdrawal')
    expect(screen.getByText('CS201 - Data Structures')).toBeTruthy()
    expect(screen.getByText('Total registered credits: 14')).toBeTruthy()
    expect(within(courseCard('Data Structures')).getByText('18')).toBeTruthy()
    expect(localStorage.getItem(storageKey)).toBeNull()
  })

  it('retains and labels last-known registrations if a later storage read fails', async () => {
    render(<App />)
    await screen.findByText('Total registered credits: 14')
    const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError')
    })

    act(() => window.dispatchEvent(new StorageEvent('storage', { key: storageKey })))
    expect(screen.getByRole('alert').textContent).toContain('browser storage is unavailable')
    expect(screen.getByText('Showing last-known registrations; totals may be out of date.')).toBeTruthy()
    expect(screen.getByText('Total registered credits: 14')).toBeTruthy()
    expect(within(courseCard('Software Engineering')).getByText('Unavailable')).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Drop CS201' }) as HTMLButtonElement).disabled).toBe(true)

    read.mockRestore()
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: storageKey })))
    expect(screen.queryByText('Showing last-known registrations; totals may be out of date.')).toBeNull()
    expect(within(courseCard('Software Engineering')).getByText('20')).toBeTruthy()
  })

  it('disables changes with an explanation when cross-tab locking is unsupported', () => {
    Object.defineProperty(navigator, 'locks', { configurable: true, value: undefined })
    render(<App />)

    expect(screen.getByRole('alert').textContent).toContain('does not support cross-tab locking')
    expect((screen.getByRole('button', { name: 'Register for CS302' }) as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByRole('button', { name: 'Drop CS201' }) as HTMLButtonElement).disabled).toBe(true)
    expect(localStorage.getItem(storageKey)).toBeNull()
  })

  it('reports lock acquisition failure without changing registrations', async () => {
    Object.defineProperty(navigator, 'locks', {
      configurable: true,
      value: { request: () => Promise.reject(new Error('Lock unavailable')) },
    })
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Register for CS302' }))

    expect((await screen.findByRole('alert')).textContent).toContain('Unable to safely complete')
    expect(screen.getByText('Total registered credits: 14')).toBeTruthy()
    expect(localStorage.getItem(storageKey)).toBeNull()
  })

  it('updates registrations, credits and seats after a storage event from another tab', async () => {
    render(<App />)
    await screen.findByText('Total registered credits: 14')
    localStorage.setItem(storageKey, JSON.stringify(['CS201', 'MATH201', 'CS302']))

    act(() => window.dispatchEvent(new StorageEvent('storage', { key: storageKey })))
    expect(screen.getByText('CS302 - Software Engineering')).toBeTruthy()
    expect(screen.getByText('Total registered credits: 18')).toBeTruthy()
    expect(within(courseCard('Software Engineering')).getByText('19')).toBeTruthy()

    localStorage.setItem(storageKey, JSON.stringify(['CS201', 'MATH201']))
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: storageKey })))
    expect(screen.queryByText('CS302 - Software Engineering')).toBeNull()
    expect(screen.getByText('Total registered credits: 14')).toBeTruthy()
    expect(within(courseCard('Software Engineering')).getByText('20')).toBeTruthy()
  })

  it('serializes competing registrations and rechecks eligibility inside the lock', async () => {
    const first = render(<App />)
    const second = render(<App />)
    fireEvent.click(within(first.container).getByRole('button', { name: 'Register for CS302' }))
    fireEvent.click(within(second.container).getByRole('button', { name: 'Register for ENG101' }))

    await waitFor(() => {
      expect(within(first.container).getByText('Registered for CS302 - Software Engineering.')).toBeTruthy()
      expect(within(second.container).getByRole('alert').textContent).toContain('18-credit maximum')
    })
    expect(JSON.parse(localStorage.getItem(storageKey) ?? 'null')).toEqual(['CS201', 'MATH201', 'CS302'])
    expect(within(second.container).getByText('Total registered credits: 18')).toBeTruthy()
  })

  it('preserves both a concurrent registration and withdrawal', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const first = render(<App />)
    const second = render(<App />)
    fireEvent.click(within(first.container).getByRole('button', { name: 'Register for CS302' }))
    fireEvent.click(within(second.container).getByRole('button', { name: 'Drop CS201' }))

    await waitFor(() => {
      expect(within(first.container).getByText('Registered for CS302 - Software Engineering.')).toBeTruthy()
      expect(within(second.container).getByText('Dropped CS201 - Data Structures.')).toBeTruthy()
    })
    expect(JSON.parse(localStorage.getItem(storageKey) ?? 'null')).toEqual(['MATH201', 'CS302'])
    act(() => window.dispatchEvent(new StorageEvent('storage', { key: storageKey })))
    expect(within(first.container).getByText('Total registered credits: 12')).toBeTruthy()
    expect(within(second.container).getByText('Total registered credits: 12')).toBeTruthy()
  })
})
