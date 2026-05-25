const AUTH_KEY = 'dwarka-auth-session'

const VALID_USERNAME = 'omthorat8379'
const VALID_PASSWORD = 'om@077'

export function validateLogin(username: string, password: string): boolean {
  return username.trim() === VALID_USERNAME && password === VALID_PASSWORD
}

export function isAuthenticated(): boolean {
  return sessionStorage.getItem(AUTH_KEY) === 'authenticated'
}

export function setAuthenticated(): void {
  sessionStorage.setItem(AUTH_KEY, 'authenticated')
}

export function clearAuth(): void {
  sessionStorage.removeItem(AUTH_KEY)
}
