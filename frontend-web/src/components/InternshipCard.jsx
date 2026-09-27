import { Card, Badge } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { Users, CheckSquare, Clock } from 'lucide-react'

function InternshipCard({ internship, internCount = 0, taskCount = 0, pendingCount = 0 }) {
  const navigate = useNavigate()
  const statusColor = { OPEN: 'warning', ACTIVE: 'primary', COMPLETED: 'success' }

  return (
    <Card
      className="card-dark card-interactive h-100"
      style={{ cursor: 'pointer' }}
      onClick={() => navigate(`/dashboard/internships/${internship.id}`)}
    >
      <Card.Body>
        <div className="d-flex justify-content-between align-items-start mb-2">
          <Card.Title style={{ fontSize: 'var(--text-lg)' }}>{internship.title}</Card.Title>
          <Badge bg={statusColor[internship.status] || 'secondary'}>{internship.status}</Badge>
        </div>
        <Card.Text style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          {internship.description || 'No description provided.'}
        </Card.Text>

        {/* Stats row */}
        <div
          className="d-flex justify-content-between text-center py-2 my-3"
          style={{ borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="flex-fill">
            <Users size={14} color="var(--blue-bell)" />
            <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-primary)' }}>{internCount}</div>
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Interns</div>
          </div>
          <div className="flex-fill" style={{ borderLeft: '1px solid var(--border-subtle)', borderRight: '1px solid var(--border-subtle)' }}>
            <CheckSquare size={14} color="var(--radioactive-grass)" />
            <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-primary)' }}>{taskCount}</div>
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Tasks</div>
          </div>
          <div className="flex-fill">
            <Clock size={14} color="var(--amber-flame)" />
            <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-primary)' }}>{pendingCount}</div>
            <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Pending</div>
          </div>
        </div>

        <div className="d-flex justify-content-between" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
          <span>{internship.domain}</span>
          <span>{internship.startDate} → {internship.endDate}</span>
        </div>
      </Card.Body>
    </Card>
  )
}

export default InternshipCard