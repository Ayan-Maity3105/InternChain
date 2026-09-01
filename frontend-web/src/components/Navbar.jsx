import { Navbar as BsNavbar, Nav, Container, Button } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()

  return (
    <BsNavbar expand="lg" sticky="top" style={{ backgroundColor: 'var(--ink-black)' }} variant="dark">
      <Container>
        <BsNavbar.Brand href="/" className="d-flex align-items-center gap-2">
          <img src="/logo.png" alt="InternChain" width="70" height="46" />
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '20px' }}>
            InternChain
          </span>
        </BsNavbar.Brand>
        <BsNavbar.Toggle aria-controls="main-navbar" />
        <BsNavbar.Collapse id="main-navbar" className="justify-content-between">
          <Nav className="mx-auto">
            <Nav.Link href="#features">Features</Nav.Link>
            <Nav.Link href="#how-it-works">How It Works</Nav.Link>
          </Nav>
          <div className="d-flex gap-2">
            <Button variant="outline-primary" onClick={() => navigate('/login')}>Login</Button>
            <Button className="btn-amber" onClick={() => navigate('/register')}>Register</Button>
          </div>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  )
}

export default Navbar