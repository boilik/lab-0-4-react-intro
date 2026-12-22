import { splitErrors } from '../api.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.js'

const initialForm = { username: '', email: '', password: '', password2: '' }

function RegisterPage() {
  useDocumentTitle('Регистрация')
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (user !== null && !isSubmitting) {
    return <Navigate to="/" replace />
  }

  function handleChange(e) {
    setErrors((prev) => ({ ...prev, [e.target.name]: '', general: '' }))
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.password !== form.password2) {
      setErrors({ password2: 'Пароли не совпадают' })
      return
    }
    setIsSubmitting(true)
    setErrors({})
    try {
      await register({ username: form.username, email: form.email, password: form.password })
      navigate(location.state?.from ?? '/', { replace: true })
    } catch (error) {
      setErrors(splitErrors(error, {
        username: 'username', email: 'email', password: 'password',
      }))
      setIsSubmitting(false)
    }
  }

  return (
    <form className="checkout narrow" onSubmit={handleSubmit}>
      <h2>Регистрация</h2>
      <label>
        Имя пользователя
        <input
          name="username"
          autoComplete="username"
          value={form.username}
          onChange={handleChange}
          required
        />
      </label>
      {errors.username && <p className="error">{errors.username}</p>}
      <label>
        Электронная почта
        <input name="email" type="email" value={form.email} onChange={handleChange} />
      </label>
      {errors.email && <p className="error">{errors.email}</p>}
      <label>
        Пароль
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          required
        />
      </label>
      {errors.password && <p className="error">{errors.password}</p>}
      <label>
        Пароль ещё раз
        <input
          name="password2"
          type="password"
          autoComplete="new-password"
          value={form.password2}
          onChange={handleChange}
          required
        />
      </label>
      {errors.password2 && <p className="error">{errors.password2}</p>}
      {errors.general && <p className="error">{errors.general}</p>}
      <div className="cart-actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Регистрируем…' : 'Зарегистрироваться'}
        </button>
      </div>
      <p>
        Уже есть учётная запись?{' '}
        <Link to="/login" state={location.state}>
          Войти
        </Link>
      </p>
    </form>
  )
}

export default RegisterPage
