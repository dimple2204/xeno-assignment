import { useState } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import "../styles/Onboard.css"

const Onboard = ({ onTenantCreated }) => {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [tenantId, setTenantId] = useState("")
  const [tenantName, setTenantName] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password || !tenantId || !tenantName) {
      setError("All fields are required for onboarding.")
      return
    }
    try {
      // Register the user
      const res = await axios.post("/api/auth/register", {
        email,
        password,
        tenantId,
        tenantName,
      })

      setSuccess(`Onboarding successful! User ID: ${res.data.userId}`)
      
      // Automatically login after registration
      try {
        const loginRes = await axios.post("/api/auth/login", { email, password })
        const { token } = loginRes.data
        
        if (token) {
          localStorage.setItem('token', token)
          onTenantCreated?.(tenantId)
          navigate(`/dashboard/${tenantId}`)
        }
      } catch (loginErr) {
        // If auto-login fails, just show success and let user login manually
        console.warn('Auto-login failed:', loginErr)
        setSuccess(`Registration successful! Please login with your credentials.`)
      }
    } catch (err) {
      setError("Failed to onboard: " + (err.response?.data?.message || err.message))
    }
  }

  return (
    <div className="onboard-container">
      <h2>Tenant Onboarding</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email (e.g. test@example.com)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password (e.g. StrongPass123)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Tenant ID (e.g. tenant-123)"
          value={tenantId}
          onChange={(e) => setTenantId(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Tenant Name (e.g. Test Company)"
          value={tenantName}
          onChange={(e) => setTenantName(e.target.value)}
          required
        />
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
        <button type="submit">Onboard</button>
      </form>
      <p>
        Already onboarded? <a href="/login">Login here</a>
      </p>
    </div>
  )
}

export default Onboard
