import { API_BASE_URL } from '../constants/appConstants'
import { fetchJson } from './httpService'

export async function loginUser({ identifier, password }) {
  const trimmedIdentifier = identifier.trim()
  const loginPayload = trimmedIdentifier.includes('@')
    ? { email: trimmedIdentifier, password }
    : { username: trimmedIdentifier, password }

  return fetchJson(`${API_BASE_URL}/api/auth/login/`, {
    body: JSON.stringify(loginPayload),
    headers: {
      'Content-Type': 'application/json',
    },
    method: 'POST',
  })
}
