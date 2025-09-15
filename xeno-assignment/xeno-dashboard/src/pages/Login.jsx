import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import '../styles/Login.css'

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await axios.post('/api/auth/login', { email, password }, {
        headers: { 'Content-Type': 'application/json' }
      })
      const { token, tenantId } = response.data
      if (token) {
        localStorage.setItem('token', token)
        onLogin(tenantId)
        navigate(`/dashboard/${tenantId}`)
      } else {
        throw new Error('No token received from server')
      }
    } catch (err) {
      setError('Login failed: ' + (err.response?.data || err.message || 'Invalid credentials'))
    }
  }

  return (
    <div className="login-container">
      <h2>Login to Xeno Insights</h2>
      <form onSubmit={handleSubmit}>
        <input 
          type="email" 
          placeholder="Email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          required 
        />
        <input 
          type="password" 
          placeholder="Password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          required 
        />
        {error && <p className="error">{error}</p>}
        <button type="submit">Login</button>
      </form>
      <p>Don't have a tenant? <a href="/onboard">Onboard here</a></p>
    </div>
  )
}

export default Login