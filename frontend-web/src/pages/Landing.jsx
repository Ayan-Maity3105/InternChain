import { useNavigate } from 'react-router-dom'
import { Container, Row, Col, Button, Card } from 'react-bootstrap'
import Navbar from '../components/Navbar'

function Landing() {
  const navigate = useNavigate()

  const features = [
    { icon: '📋', title: 'Task Tracking', description: 'Assign, monitor, and manage intern tasks in real time with clear status visibility.' },
    { icon: '🤖', title: 'AI Performance Reports', description: 'Auto-generated, structured performance analytics for every intern, powered by AI.' },
    { icon: '🔗', title: 'Blockchain Certificates', description: 'Tamper-proof certificates issued and verifiable on-chain — no fake credentials.' },
    { icon: '💬', title: 'Mentor Feedback', description: 'Structured feedback loop between mentors and interns, tracked throughout the internship.' }
  ]

  const steps = [
    { number: 1, title: 'Company Registers', description: 'Sign up and set up your organization profile in minutes.' },
    { number: 2, title: 'Interns Onboarded', description: 'Add interns, assign tasks, and track their progress in real time.' },
    { number: 3, title: 'Certificates Issued & Verified', description: 'Issue tamper-proof certificates, verifiable on-chain, instantly.' }
  ]

  return (
    <div>
      <Navbar />

      {/* Hero */}
      <Container className="text-center py-5 my-5">
        <Row className="justify-content-center">
          <Col lg={8}>
            <h1 className="display-4 fw-bold mb-4">
              Internships, <span style={{ color: 'var(--blue-bell)' }}>Verified</span> on Blockchain
            </h1>
            <p className="lead" style={{ color: 'var(--text-secondary)' }}>
              Manage your internship lifecycle end-to-end — onboarding, task tracking,
              AI-powered performance reports, and tamper-proof certificate verification.
            </p>
            <div className="d-flex gap-3 justify-content-center mt-4">
              <Button className="btn-amber" size="lg" onClick={() => navigate('/register')}>Get Started</Button>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Features */}
      <Container id="features" className="py-5">
        <h2 className="text-center fw-bold mb-5">Everything you need, in one place</h2>
        <Row className="g-4">
          {features.map((f, i) => (
            <Col key={i} md={6} lg={3}>
              <Card className="card-dark h-100 p-3">
                <Card.Body>
                  <div className="fs-2 mb-3">{f.icon}</div>
                  <Card.Title>{f.title}</Card.Title>
                  <Card.Text style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                    {f.description}
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* How It Works */}
      <Container id="how-it-works" className="py-5">
        <h2 className="text-center fw-bold mb-5">How It Works</h2>
        <Row className="g-4 justify-content-center text-center">
          {steps.map((s) => (
            <Col key={s.number} md={4}>
              <div
                className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{ width: 48, height: 48, backgroundColor: 'var(--blue-bell)', color: 'var(--ink-black)', fontWeight: 700 }}
              >
                {s.number}
              </div>
              <h5>{s.title}</h5>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{s.description}</p>
            </Col>
          ))}
        </Row>
      </Container>

      {/* Footer */}
      <footer className="border-top py-4" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <Container className="d-flex justify-content-between flex-wrap gap-3">
          <div className="d-flex align-items-center gap-2">
            <img src="/logo.png" alt="InternChain" width="28" height="28" />
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>InternChain</span>
          </div>
          <div className="d-flex gap-4">
            <a href="#features" className="text-decoration-none" style={{ color: 'var(--text-secondary)' }}>Features</a>
            <a href="#how-it-works" className="text-decoration-none" style={{ color: 'var(--text-secondary)' }}>How It Works</a>
            </div>
        </Container>
      </footer>
    </div>
  )
}

export default Landing