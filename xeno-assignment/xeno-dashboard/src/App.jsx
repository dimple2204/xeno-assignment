
import { Routes, Route, Navigate } from 'react-router-dom'
import { useState } from 'react'
import Login from './pages/Login'
import Onboard from './pages/Onboard'
import Dashboard from './pages/Dashboard'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true) // Always authenticated
  const [tenantId, setTenantId] = useState('tenant-123') // Default tenant

  const handleLogin = (id) => {
    setTenantId(id || 'tenant-123')
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    setIsAuthenticated(true) // Keep authenticated even after logout
    setTenantId('tenant-123')
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/dashboard/tenant-123" />} />
      <Route path="/onboard" element={<Navigate to="/dashboard/tenant-123" />} />
      <Route 
        path="/dashboard/:tenantId" 
        element={<Dashboard tenantId={tenantId} onLogout={handleLogout} />}
      />
      <Route path="*" element={<Navigate to="/dashboard/tenant-123" />} />
    </Routes>
  )
}

export default App