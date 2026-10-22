import { useContext } from 'react'
import { Navigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext'

// login / register are pointless when already signed in
function PublicOnlyRoute({ children }) {
  const { isAuthenticated } = useContext(AuthContext)
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children
}

export default PublicOnlyRoute