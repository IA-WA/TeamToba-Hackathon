import { useState } from 'react'
import {
  AUTH_TOKEN_STORAGE_KEY,
  DASHBOARD_VIEW_IDS,
} from '../constants/appConstants'

export function useAuthToken({ resetDashboardView }) {
  const [authToken, setAuthToken] = useState(() =>
    localStorage.getItem(AUTH_TOKEN_STORAGE_KEY),
  )

  function handleLoginSuccess(token) {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token)
    setAuthToken(token)
  }

  function handleSignOut() {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
    setAuthToken(null)
    resetDashboardView(DASHBOARD_VIEW_IDS.OVERVIEW)
  }

  return {
    authToken,
    handleLoginSuccess,
    handleSignOut,
  }
}
