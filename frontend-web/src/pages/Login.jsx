import { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Container, Card, Form, Button, Alert } from 'react-bootstrap'
import { loginCompany } from '../api/authApi'
import { AuthContext } from '../context/AuthContext'

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useContext(AuthContext)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await loginCompany(formData)
      login(response.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <Card className="card-dark p-4" style={{ maxWidth: 440, width: '100%' }}>
        <Card.Body>
          <h2 className="fw-bold text-center mb-1">Welcome back</h2>
          <p className="text-center mb-4" style={{ color: 'var(--text-secondary)' }}>
            Login to manage your internship programs
          </p>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email" name="email" placeholder="you@company.com"
                value={formData.email} onChange={handleChange} required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password" name="password" placeholder="••••••••"
                value={formData.password} onChange={handleChange} required
              />
            </Form.Group>

            {error && <Alert variant="danger">{error}</Alert>}

            <Button type="submit" className="btn-amber w-100" disabled={loading}>
              {loading ? 'Please wait...' : 'Login'}
            </Button>
          </Form>

          <p className="text-center mt-3" style={{ color: 'var(--text-secondary)' }}>
            Don't have an account? <Link to="/register">Register</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  )
}

export default Login