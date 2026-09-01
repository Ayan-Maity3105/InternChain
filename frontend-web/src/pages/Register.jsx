import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Container, Card, Form, Button, Alert } from 'react-bootstrap'
import { registerCompany } from '../api/authApi'

function Register() {
  const [formData, setFormData] = useState({
    companyName: '', email: '', password: '', industry: '', companySize: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await registerCompany(formData)
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <Card className="card-dark p-4" style={{ maxWidth: 440, width: '100%' }}>
        <Card.Body>
          <h2 className="fw-bold text-center mb-1">Create your account</h2>
          <p className="text-center mb-4" style={{ color: 'var(--text-secondary)' }}>
            Register your company to start managing internships
          </p>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Company Name</Form.Label>
              <Form.Control
                type="text" name="companyName" placeholder="Acme Corp"
                value={formData.companyName} onChange={handleChange} required
              />
            </Form.Group>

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

            <Form.Group className="mb-3">
              <Form.Label>Industry</Form.Label>
              <Form.Control
                type="text" name="industry" placeholder="e.g. IT, Finance, Healthcare"
                value={formData.industry} onChange={handleChange} required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Company Size</Form.Label>
              <Form.Select name="companySize" value={formData.companySize} onChange={handleChange} required>
                <option value="">Select Company Size</option>
                <option value="STARTUP">Startup</option>
                <option value="SME">SME</option>
                <option value="ENTERPRISE">Enterprise</option>
              </Form.Select>
            </Form.Group>

            {error && <Alert variant="danger">{error}</Alert>}

            <Button type="submit" className="btn-amber w-100" disabled={loading}>
              {loading ? 'Please wait...' : 'Register'}
            </Button>
          </Form>

          <p className="text-center mt-3" style={{ color: 'var(--text-secondary)' }}>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  )
}

export default Register