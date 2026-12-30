const COUNTER_AUTH_KEY = 'temple_city_counter_auth'

export interface CounterStaffSession {
  email: string
  name: string
  station: string
  loggedInAt: string
}

export const DEMO_COUNTER_CREDENTIALS = {
  email: 'counter@prakashrestaurant.in',
  password: 'counter123',
} as const

export function getCounterSession(): CounterStaffSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(COUNTER_AUTH_KEY)
    if (!raw) return null
    return JSON.parse(raw) as CounterStaffSession
  } catch {
    return null
  }
}

export function isCounterAuthenticated(): boolean {
  return getCounterSession() !== null
}

export function loginCounter(
  email: string,
  password: string,
): { ok: true; session: CounterStaffSession } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase()
  if (
    normalized !== DEMO_COUNTER_CREDENTIALS.email ||
    password !== DEMO_COUNTER_CREDENTIALS.password
  ) {
    return { ok: false, error: 'Invalid counter cashier email or password.' }
  }

  const session: CounterStaffSession = {
    email: DEMO_COUNTER_CREDENTIALS.email,
    name: 'Front Desk Cashier',
    station: 'POS Station 01',
    loggedInAt: new Date().toISOString(),
  }

  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(COUNTER_AUTH_KEY, JSON.stringify(session))
    } catch {
      // Ignore storage errors
    }
  }

  return { ok: true, session }
}

export function logoutCounter(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(COUNTER_AUTH_KEY)
  } catch {
    // Ignore storage errors
  }
}
