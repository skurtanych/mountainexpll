import { useState } from 'react'
import { ArrowRight, UserRound } from 'lucide-react'
import styles from './LoginForm.module.css'
import { classNames } from '../classNames'

export default function LoginForm({ t, notice, noticeType, onClearNotice, onSubmit }) {
  const [mode, setMode] = useState('login')
  const isRegister = mode === 'register'
  const isError =
    noticeType === 'error' ||
    notice === t.emailError ||
    notice === t.emailExistsError ||
    notice === t.authUnavailable

  function switchMode(nextMode) {
    if (nextMode === mode) return
    setMode(nextMode)
    onClearNotice?.()
  }

  return (
    <form className={classNames(styles, 'login-form')} onSubmit={onSubmit}>
      <input type="hidden" name="mode" value={mode} />
      <div className={classNames(styles, 'login-form__symbol')}>
        <UserRound size={23} />
      </div>
      <div className={classNames(styles, 'login-form__tabs')} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={!isRegister}
          className={classNames(styles, 'login-form__tab', !isRegister && 'is-active')}
          onClick={() => switchMode('login')}
        >
          {t.signIn}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isRegister}
          className={classNames(styles, 'login-form__tab', isRegister && 'is-active')}
          onClick={() => switchMode('register')}
        >
          {t.signUp}
        </button>
      </div>
      <h1>{isRegister ? t.registerTitle : t.loginTitle}</h1>
      <p>{isRegister ? t.registerSubtitle : t.loginSubtitle}</p>
      {notice && (
        <div
          className={classNames(styles, 'notice', isError && 'notice--error')}
          role={isError ? 'alert' : 'status'}
        >
          {notice}
        </div>
      )}
      {isRegister && (
        <>
          <label htmlFor="name">{t.name}</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Traveler"
            required
          />
        </>
      )}
      <label htmlFor="email">{t.email}</label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="name@example.com"
        required
      />
      <label htmlFor="password">{t.password}</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete={isRegister ? 'new-password' : 'current-password'}
        minLength="6"
        placeholder="••••••••"
        required
      />
      <button
        className={classNames(styles, 'button', 'button--lime', 'login-form__submit')}
        type="submit"
      >
        {isRegister ? t.signUp : t.signIn}
        <ArrowRight size={17} />
      </button>
    </form>
  )
}
