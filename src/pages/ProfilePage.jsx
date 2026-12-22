import { useState } from 'react'
import { useAuth } from '../context/AuthContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { splitErrors } from '../api.js'

const labels = { first_name: 'Имя', last_name: 'Фамилия', email: 'Почта' }

function ProfilePage() {
  useDocumentTitle('Профиль')
  const { user, updateProfile } = useAuth()
  const [form, setForm] = useState({
    first_name: user.first_name, last_name: user.last_name, email: user.email,
  })
  const [errors, setErrors] = useState({})
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setPending(true)
    setSaved(false)
    setErrors({})
    try {
      await updateProfile(form)
      setSaved(true)
    } catch (error) {
      setErrors(splitErrors(error, {
        first_name: 'first_name', last_name: 'last_name', email: 'email',
      }))
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="checkout narrow" onSubmit={submit}>
      <h2>Профиль</h2>
      {Object.entries(labels).map(([field, label]) => (
        <label key={field}>
          {label}
          <input
            name={field}
            type={field === 'email' ? 'email' : 'text'}
            value={form[field]}
            onChange={(e) => {
              setForm({ ...form, [field]: e.target.value })
              setSaved(false)
            }}
          />
          {errors[field] && <span className="error">{errors[field]}</span>}
        </label>
      ))}
      {errors.general && <p className="error">{errors.general}</p>}
      {saved && <p className="success">Профиль сохранён</p>}
      <button type="submit" disabled={pending}>Сохранить</button>
    </form>
  )
}

export default ProfilePage
