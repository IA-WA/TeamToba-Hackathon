import { useState } from 'react'
import { LOGIN_TEXT } from '../constants/uiText'
import { loginUser } from '../services/authService'

export function LoginPage({ onLoginSuccess }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmittingLogin, setIsSubmittingLogin] = useState(false)

  async function handleSubmitLoginForm(event) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmittingLogin(true)

    try {
      const loginResponse = await loginUser({ identifier, password })

      if (!loginResponse.key) {
        setErrorMessage(LOGIN_TEXT.CREDENTIAL_ERROR)
        return
      }

      onLoginSuccess(loginResponse.key)
    } catch (error) {
      setErrorMessage(
        error.responseBody?.non_field_errors?.[0] ??
          error.responseBody?.detail ??
          LOGIN_TEXT.AUTH_ERROR,
      )
    } finally {
      setIsSubmittingLogin(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-copy">
          <p className="eyebrow">{LOGIN_TEXT.EYEBROW}</p>
          <h1 id="login-title">{LOGIN_TEXT.TITLE}</h1>
          <p>{LOGIN_TEXT.PRODUCT_DESCRIPTION}</p>
        </div>

        <form className="login-form" onSubmit={handleSubmitLoginForm}>
          <label>
            {LOGIN_TEXT.IDENTIFIER_LABEL}
            <input
              autoComplete="username"
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder={LOGIN_TEXT.IDENTIFIER_PLACEHOLDER}
              required
              value={identifier}
            />
          </label>
          <label>
            {LOGIN_TEXT.PASSWORD_LABEL}
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder={LOGIN_TEXT.PASSWORD_PLACEHOLDER}
              required
              type="password"
              value={password}
            />
          </label>
          <button type="submit" disabled={isSubmittingLogin}>
            {isSubmittingLogin
              ? LOGIN_TEXT.SIGNING_IN_BUTTON
              : LOGIN_TEXT.SIGN_IN_BUTTON}
          </button>
          {errorMessage && <p className="form-error">{errorMessage}</p>}
          <p className="form-note">{LOGIN_TEXT.FORM_NOTE}</p>
        </form>
      </section>
    </main>
  )
}
