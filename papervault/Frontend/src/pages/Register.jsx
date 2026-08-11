import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Mail, Lock, User, MapPin, Loader } from 'lucide-react'
import './Auth.css'

export default function Register() {
  const { register } = useAuth()
  const nav          = useNavigate()

  const [form, setForm] = useState({
    username:  '',
    email:     '',
    password:  '',
    password2: '',
    city:      '',
  })
  const [loading, setLoading] = useState(false)
  const [errors,  setErrors]  = useState({})

  const handleChange = (e) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }))
    setErrors(p => ({ ...p, [e.target.name]: null }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErrors({})

    try {
      await register(form)
      nav('/dashboard')
    } catch (err) {
      // Django validation errors handle karo
      if (typeof err === 'object') setErrors(err)
      else setErrors({ non_field: 'Kuch masla hua — dobara try karo.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">
          <span className="logo-paper">Paper</span>
          <span className="logo-vault">Vault</span>
        </div>

        <h1 className="auth-title">Account banao</h1>
        <p className="auth-sub">PaperVault pe apna safar shuru karo</p>

        {errors.non_field && <div className="auth-error">{errors.non_field}</div>}

        <form onSubmit={handleSubmit} className="auth-form">

          <div className="auth-field">
            <label>Username</label>
            <div className="auth-input-wrap">
              <User size={15} className="auth-input-icon" />
              <input
                type="text"
                name="username"
                placeholder="ahmed123"
                value={form.username}
                onChange={handleChange}
                required
                autoFocus
              />
            </div>
            {errors.username && <p className="field-error">{errors.username[0]}</p>}
          </div>

          <div className="auth-field">
            <label>Email</label>
            <div className="auth-input-wrap">
              <Mail size={15} className="auth-input-icon" />
              <input
                type="email"
                name="email"
                placeholder="ahmed@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            {errors.email && <p className="field-error">{errors.email[0]}</p>}
          </div>

          <div className="auth-field">
            <label>City</label>
            <div className="auth-input-wrap">
              <MapPin size={15} className="auth-input-icon" />
              <input
                type="text"
                name="city"
                placeholder="Islamabad"
                value={form.city}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="auth-field">
            <label>Password</label>
            <div className="auth-input-wrap">
              <Lock size={15} className="auth-input-icon" />
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            {errors.password && <p className="field-error">{errors.password[0]}</p>}
          </div>

          <div className="auth-field">
            <label>Confirm Password</label>
            <div className="auth-input-wrap">
              <Lock size={15} className="auth-input-icon" />
              <input
                type="password"
                name="password2"
                placeholder="••••••••"
                value={form.password2}
                onChange={handleChange}
                required
              />
            </div>
            {errors.password2 && <p className="field-error">{errors.password2[0]}</p>}
          </div>

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading
              ? <><Loader size={15} className="spin" /> Creating account...</>
              : 'Register'
            }
          </button>
        </form>

        <p className="auth-switch">
          Pehle se account hai? <Link to="/login">Login karo</Link>
        </p>

      </div>
    </div>
  )
}