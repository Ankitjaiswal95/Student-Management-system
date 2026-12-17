import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCalendar, FiEdit2, FiMail, FiMapPin, FiPhone, FiTrash2, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { deleteStudent, getErrorMessage, getStudent } from '../services/api.js';
import { formatDate, initials } from '../utils/format.js';

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStudent(id)
      .then(setStudent)
      .catch((error) => {
        toast.error(getErrorMessage(error));
        navigate('/students');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  async function handleDelete() {
    if (!window.confirm(`Permanently delete ${student.fullName}'s record? This action cannot be undone.`)) return;
    try {
      await deleteStudent(student._id);
      toast.success('Student deleted successfully.');
      navigate('/students');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  if (loading) return <LoadingState label="Loading student profile..." />;
  if (!student) return null;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="STUDENT PROFILE"
        title={student.fullName}
        description={`Student ID: ${student.studentId}`}
        actions={<><Link className="button button--secondary" to="/students"><FiArrowLeft /> All students</Link><Link className="button button--primary" to={`/students/${id}/edit`}><FiEdit2 /> Edit profile</Link></>}
      />
      <section className="profile-hero panel">
        <div className="profile-avatar">{initials(student.fullName)}</div>
        <div className="profile-main"><div className="profile-name-row"><h2>{student.fullName}</h2><StatusBadge status={student.status} /></div><p>{student.course}</p><div className="profile-meta"><span><FiMail /> {student.email}</span><span><FiPhone /> {student.phone}</span></div></div>
        <button className="button button--danger-quiet" onClick={handleDelete}><FiTrash2 /> Delete record</button>
      </section>
      <div className="profile-grid">
        <section className="panel detail-panel">
          <div className="panel-heading"><div><h2>Personal information</h2><p>Student contact details</p></div></div>
          <div className="detail-list">
            <DetailItem icon={FiUser} label="Gender" value={student.gender} />
            <DetailItem icon={FiCalendar} label="Date of birth" value={formatDate(student.dateOfBirth)} />
            <DetailItem icon={FiMapPin} label="Address" value={student.address} />
          </div>
        </section>
        <section className="panel detail-panel">
          <div className="panel-heading"><div><h2>Academic information</h2><p>Enrollment and course details</p></div></div>
          <div className="detail-list">
            <DetailItem icon={FiUser} label="Student ID" value={student.studentId} />
            <DetailItem icon={FiCalendar} label="Course" value={student.course} />
            <DetailItem icon={FiMapPin} label="Department" value={student.department} />
            <DetailItem icon={FiCalendar} label="Year / semester" value={student.semester} />
            <DetailItem icon={FiCalendar} label="Enrollment date" value={formatDate(student.enrollmentDate)} />
            <DetailItem icon={FiCalendar} label="Record created" value={formatDate(student.createdAt)} />
          </div>
        </section>
      </div>
    </div>
  );
}

function DetailItem({ icon: Icon, label, value }) {
  return <div className="detail-item"><span className="detail-icon"><Icon /></span><div><small>{label}</small><strong>{value || '—'}</strong></div></div>;
}
