import { useCallback, useEffect, useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiPlus, FiSearch, FiSliders } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StudentTable from '../components/StudentTable.jsx';
import { deleteStudent, getErrorMessage, getStudentOptions, getStudents } from '../services/api.js';

export default function Students() {
  const [result, setResult] = useState({ data: [], pagination: { page: 1, pages: 0, total: 0 } });
  const [options, setOptions] = useState({ courses: [], departments: [] });
  const [filters, setFilters] = useState({ search: '', status: '', course: '', department: '', sort: '-createdAt' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getStudents({ ...filters, page, limit: 10 });
      setResult(response);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    const timer = window.setTimeout(loadStudents, filters.search ? 250 : 0);
    return () => window.clearTimeout(timer);
  }, [loadStudents, filters.search]);

  useEffect(() => {
    getStudentOptions().then(setOptions).catch((error) => toast.error(getErrorMessage(error)));
  }, []);

  function updateFilter(event) {
    setPage(1);
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleDelete(student) {
    if (!window.confirm(`Permanently delete ${student.fullName}'s record? This action cannot be undone.`)) return;
    try {
      await deleteStudent(student._id);
      toast.success('Student deleted successfully.');
      if (result.data.length === 1 && page > 1) setPage((current) => current - 1);
      else await loadStudents();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  const { pagination } = result;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="DIRECTORY"
        title="Students"
        description="Manage your student records, enrollment details, and status."
        actions={<Link className="button button--primary" to="/students/new"><FiPlus /> Add student</Link>}
      />
      <section className="panel directory-panel">
        <div className="directory-toolbar">
          <div className="search-field"><FiSearch /><input aria-label="Search students" name="search" value={filters.search} onChange={updateFilter} placeholder="Search name, email or student ID..." /></div>
          <div className="filter-controls">
            <label className="filter-select"><FiSliders /><span className="sr-only">Filter by status</span><select name="status" value={filters.status} onChange={updateFilter}><option value="">All statuses</option><option>Active</option><option>Inactive</option></select></label>
            <label className="filter-select"><span className="sr-only">Filter by course</span><select name="course" value={filters.course} onChange={updateFilter}><option value="">All courses</option>{options.courses.map((course) => <option key={course}>{course}</option>)}</select></label>
            <label className="filter-select"><span className="sr-only">Filter by department</span><select name="department" value={filters.department} onChange={updateFilter}><option value="">All departments</option>{options.departments.map((department) => <option key={department}>{department}</option>)}</select></label>
            <label className="filter-select filter-select--sort"><span className="sr-only">Sort students</span><select name="sort" value={filters.sort} onChange={updateFilter}><option value="-createdAt">Newest first</option><option value="createdAt">Oldest first</option><option value="fullName">Name A–Z</option><option value="-fullName">Name Z–A</option><option value="-enrollmentDate">Enrollment: newest</option><option value="enrollmentDate">Enrollment: oldest</option></select></label>
          </div>
        </div>
        <div className="table-meta"><span><strong>{pagination.total}</strong> {pagination.total === 1 ? 'student' : 'students'} found</span></div>
        {loading ? <LoadingState /> : result.data.length
          ? <StudentTable students={result.data} onDelete={handleDelete} />
          : <EmptyState title={filters.search || filters.status || filters.course || filters.department ? 'No matching students' : 'No students yet'} description={filters.search || filters.status || filters.course || filters.department ? 'Try adjusting your search or filters.' : 'Add a student to start building your directory.'} actionLabel={!filters.search && !filters.status && !filters.course && !filters.department ? 'Add a student' : undefined} actionTo="/students/new" />}
        {!loading && pagination.pages > 0 && (
          <div className="pagination">
            <span>Showing <strong>{(page - 1) * 10 + 1}–{Math.min(page * 10, pagination.total)}</strong> of <strong>{pagination.total}</strong></span>
            <div className="pagination-actions">
              <button className="pagination-button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} aria-label="Previous page"><FiChevronLeft /></button>
              <span>Page {page} of {pagination.pages}</span>
              <button className="pagination-button" disabled={page >= pagination.pages} onClick={() => setPage((current) => current + 1)} aria-label="Next page"><FiChevronRight /></button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
