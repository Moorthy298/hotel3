const ADMIN_AUTH_KEY = 'temple_city_admin_auth'

export interface AdminUserSession {
  email: string
  name: string
  role: 'Owner / Admin'
  loggedInAt: string
}

export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@prakashrestaurant.in',
  password: 'prakash123',
} as const

export function getAdminSession(): AdminUserSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(ADMIN_AUTH_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AdminUserSession
  } catch {
    return null
  }
}

export function isAdminAuthenticated(): boolean {
  return getAdminSession() !== null
}

export function loginAdmin(
  email: string,
  password: string,
): { ok: true; session: AdminUserSession } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase()
  if (
    normalizedEmail !== DEMO_ADMIN_CREDENTIALS.email ||
    password !== DEMO_ADMIN_CREDENTIALS.password
  ) {
    return { ok: false, error: 'Invalid demo admin email or password.' }
  }

  const session: AdminUserSession = {
    email: DEMO_ADMIN_CREDENTIALS.email,
    name: 'Prakash Restaurant Admin',
    role: 'Owner / Admin',
    loggedInAt: new Date().toISOString(),
  }

  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(session))
    } catch {
      // Ignore storage failures
    }
  }

  return { ok: true, session }
}

export function logoutAdmin(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(ADMIN_AUTH_KEY)
  } catch {
    // Ignore storage failures
  }
}
