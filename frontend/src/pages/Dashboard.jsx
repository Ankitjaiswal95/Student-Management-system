import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight, FiPlus, FiUserCheck, FiUserMinus, FiUsers, FiUserPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import StudentTable from '../components/StudentTable.jsx';
import { getErrorMessage, getStudentStats } from '../services/api.js';

const EnrollmentChart = lazy(() => import('../components/EnrollmentChart.jsx'));

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStudentStats()
      .then(setStats)
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="CAMPUS OVERVIEW"
        title="Good morning, Admin"
        description="Here’s what’s happening with your students today."
        actions={<Link className="button button--primary" to="/students/new"><FiPlus /> Add student</Link>}
      />
      {loading ? <LoadingState label="Loading your dashboard..." /> : stats && (
        <>
          <section className="stats-grid" aria-label="Student statistics">
            <StatCard label="Total students" value={stats.totalStudents} detail="All enrolled records" icon={FiUsers} tone="blue" />
            <StatCard label="Active students" value={stats.activeStudents} detail="Currently studying" icon={FiUserCheck} tone="green" />
            <StatCard label="Inactive students" value={stats.inactiveStudents} detail="Not currently active" icon={FiUserMinus} tone="orange" />
            <StatCard label="Recently added" value={stats.recentlyAdded} detail="Added in the last 30 days" icon={FiUserPlus} tone="purple" />
          </section>

          <section className="dashboard-grid">
            <article className="panel chart-panel">
              <div className="panel-heading">
                <div><h2>Enrollment overview</h2><p>New student enrollments over the last six months</p></div>
                <span className="chart-legend"><i /> Enrollments</span>
              </div>
              <div className="chart-wrap">
                <Suspense fallback={<LoadingState label="Loading enrollment chart..." />}>
                  <EnrollmentChart data={stats.enrollmentTrend} />
                </Suspense>
              </div>
            </article>
            <article className="panel quick-panel">
              <div className="panel-heading"><div><h2>Quick actions</h2><p>Common tasks, one click away</p></div></div>
              <Link className="quick-action" to="/students/new"><span className="quick-icon quick-icon--blue"><FiPlus /></span><span><strong>Add a student</strong><small>Create a new student record</small></span><FiArrowUpRight /></Link>
              <Link className="quick-action" to="/students"><span className="quick-icon quick-icon--purple"><FiUsers /></span><span><strong>Browse students</strong><small>Search and manage records</small></span><FiArrowUpRight /></Link>
              <div className="quick-note"><div className="quick-note-icon"><FiUserCheck /></div><div><strong>Stay up to date</strong><p>Student numbers refresh from your database each time you visit.</p></div></div>
            </article>
          </section>

          <section className="panel recent-panel">
            <div className="panel-heading panel-heading--row">
              <div><h2>Recently added students</h2><p>Your latest student records</p></div>
              <Link className="text-link" to="/students">View all students <FiArrowRight /></Link>
            </div>
            {stats.recentStudents.length
              ? <StudentTable students={stats.recentStudents} compact />
              : <EmptyState title="No student records yet" description="Add your first student to see their information here." actionLabel="Add a student" actionTo="/students/new" />}
          </section>
        </>
      )}
    </div>
  );
}
