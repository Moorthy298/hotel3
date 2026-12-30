const KITCHEN_AUTH_KEY = 'temple_city_kitchen_auth'

export interface KitchenStaffSession {
  email: string
  name: string
  station: string
  loggedInAt: string
}

export const DEMO_KITCHEN_CREDENTIALS = {
  email: 'kitchen@prakashrestaurant.in',
  password: 'kitchen123',
} as const

export function getKitchenSession(): KitchenStaffSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(KITCHEN_AUTH_KEY)
    if (!raw) return null
    return JSON.parse(raw) as KitchenStaffSession
  } catch {
    return null
  }
}

export function isKitchenAuthenticated(): boolean {
  return getKitchenSession() !== null
}

export function loginKitchen(
  email: string,
  password: string,
): { ok: true; session: KitchenStaffSession } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase()
  if (
    normalized !== DEMO_KITCHEN_CREDENTIALS.email ||
    password !== DEMO_KITCHEN_CREDENTIALS.password
  ) {
    return { ok: false, error: 'Invalid kitchen staff email or password.' }
  }

  const session: KitchenStaffSession = {
    email: DEMO_KITCHEN_CREDENTIALS.email,
    name: 'Head Chef / KDS',
    station: 'Main Kitchen Pass',
    loggedInAt: new Date().toISOString(),
  }

  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(KITCHEN_AUTH_KEY, JSON.stringify(session))
    } catch {
      // Ignore storage errors
    }
  }

  return { ok: true, session }
}

export function logoutKitchen(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(KITCHEN_AUTH_KEY)
  } catch {
    // Ignore storage errors
  }
}
