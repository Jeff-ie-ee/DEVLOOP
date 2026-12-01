
import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/useAuth'
type AuthMode = 'login' | 'register'

function AuthPage() {
  const {
    login,
    register,
    error,
    clearError,
  } = useAuth()

  const [mode, setMode] = useState<AuthMode>('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode)
    setNotice(null)
    setFormError(null)
    clearError()
    setPassword('')
    setConfirmPassword('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setNotice(null)
    setFormError(null)
    clearError()
    setSubmitting(true)

    try {
      if (mode === 'register') {
        if (password !== confirmPassword) {
          setFormError('Passwords do not match.')
          return
        }

        await register({
          username: username.trim(),
          email: email.trim(),
          password,
        })

        setIdentifier(username.trim())
        setPassword('')
        setConfirmPassword('')
        setNotice(
          'Account created successfully. Please log in.'
        )
        setMode('login')
      } else {
        await login(identifier.trim(), password)
      }
    } catch {
      // The authentication context provides the error message.
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20'

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-widest text-white">
            DEVLOOP
          </h1>

          <p className="mt-2 text-xs tracking-[0.2em] text-indigo-400">
            LEARN. RESEARCH. BUILD. EVOLVE.
          </p>
        </div>

        {/* Authentication card */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-2xl sm:p-9">

          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
              Developer Engineering Platform
            </p>

            <h2 className="mt-3 text-2xl font-semibold text-white">
              {mode === 'login'
                ? 'Welcome back'
                : 'Create your account'}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              {mode === 'login'
                ? 'Sign in to continue to your developer workspace.'
                : 'Register to start using the DEVLOOP platform.'}
            </p>
          </div>

          {/* Success message */}
          {notice && (
            <div
              role="status"
              className="mb-5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300"
            >
              {notice}
            </div>
          )}

          {/* Error messages */}
          {(formError || error) && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
            >
              {formError || error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {mode === 'register' ? (
              <>
                {/* Username */}
                <div>
                  <label
                    htmlFor="username"
                    className="text-sm font-medium text-slate-300"
                  >
                    Username
                  </label>

                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(event) =>
                      setUsername(event.target.value)
                    }
                    placeholder="Choose a username"
                    minLength={3}
                    maxLength={50}
                    pattern="[A-Za-z0-9_.-]+"
                    autoComplete="username"
                    required
                    className={inputClass}
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="text-sm font-medium text-slate-300"
                  >
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    placeholder="you@example.com"
                    maxLength={255}
                    autoComplete="email"
                    required
                    className={inputClass}
                  />
                </div>
              </>
            ) : (
              /* Login identifier */
              <div>
                <label
                  htmlFor="identifier"
                  className="text-sm font-medium text-slate-300"
                >
                  Username or Email
                </label>

                <input
                  id="identifier"
                  type="text"
                  value={identifier}
                  onChange={(event) =>
                    setIdentifier(event.target.value)
                  }
                  placeholder="Enter username or email"
                  minLength={3}
                  autoComplete="username"
                  required
                  className={inputClass}
                />
              </div>
            )}

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-300"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder={
                  mode === 'register'
                    ? 'Minimum 12 characters'
                    : 'Enter your password'
                }
                minLength={mode === 'register' ? 12 : 1}
                maxLength={128}
                autoComplete={
                  mode === 'login'
                    ? 'current-password'
                    : 'new-password'
                }
                required
                className={inputClass}
              />
            </div>

            {/* Confirm password */}
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="text-sm font-medium text-slate-300"
                >
                  Confirm Password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Re-enter your password"
                  minLength={12}
                  maxLength={128}
                  autoComplete="new-password"
                  required
                  className={inputClass}
                />
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-indigo-500 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          {/* Mode switch */}
          <div className="mt-7 border-t border-slate-800 pt-6 text-center">
            <p className="text-sm text-slate-400">
              {mode === 'login'
                ? "Don't have an account?"
                : 'Already have an account?'}
            </p>

            <button
              type="button"
              onClick={() =>
                changeMode(
                  mode === 'login' ? 'register' : 'login'
                )
              }
              className="mt-2 text-sm font-semibold text-indigo-400 transition hover:text-indigo-300"
            >
              {mode === 'login'
                ? 'Create an account'
                : 'Sign in instead'}
            </button>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-600">
          DEVLOOP · Developer Engineering & Intelligence Platform
        </p>
      </div>
    </main>
  )
}

export default AuthPage
