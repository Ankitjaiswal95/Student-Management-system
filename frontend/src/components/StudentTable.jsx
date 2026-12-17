import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiEdit2, FiTrash2 } from 'react-icons/fi';
import StatusBadge from './StatusBadge.jsx';
import { formatDate, initials } from '../utils/format.js';

export default function StudentTable({ students, onDelete, compact = false }) {
  return (
    <div className="table-scroll">
      <table className="students-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Student ID</th>
            <th>Course &amp; department</th>
            {!compact && <th>Enrollment date</th>}
            <th>Status</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student._id}>
              <td>
                <Link className="student-cell" to={`/students/${student._id}`}>
                  <span className="avatar student-avatar">{initials(student.fullName)}</span>
                  <span><strong>{student.fullName}</strong><small>{student.email}</small></span>
                </Link>
              </td>
              <td className="id-cell">{student.studentId}</td>
              <td><span className="course-cell"><strong>{student.course}</strong><small>{student.department}</small></span></td>
              {!compact && <td className="date-cell">{formatDate(student.enrollmentDate)}</td>}
              <td><StatusBadge status={student.status} /></td>
              <td>
                <div className="table-actions">
                  <Link className="table-action" title="View profile" aria-label={`View ${student.fullName}`} to={`/students/${student._id}`}><FiArrowUpRight /></Link>
                  <Link className="table-action" title="Edit student" aria-label={`Edit ${student.fullName}`} to={`/students/${student._id}/edit`}><FiEdit2 /></Link>
                  {onDelete && <button className="table-action table-action--danger" title="Delete student" aria-label={`Delete ${student.fullName}`} onClick={() => onDelete(student)}><FiTrash2 /></button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
