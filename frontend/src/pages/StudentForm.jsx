import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCheck, FiInfo } from 'react-icons/fi';
import toast from 'react-hot-toast';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { createStudent, getErrorMessage, getStudent, updateStudent } from '../services/api.js';

const currentDate = new Date();
const today = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;

const blankStudent = {
  fullName: '',
  email: '',
  phone: '',
  gender: '',
  dateOfBirth: '',
  course: '',
  department: '',
  semester: '',
  address: '',
  enrollmentDate: today,
  status: 'Active'
};

function dateInputValue(value) {
  return value ? String(value).slice(0, 10) : '';
}

export default function StudentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [form, setForm] = useState(blankStudent);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getStudent(id)
      .then((student) => {
        setForm({
          ...student,
          dateOfBirth: dateInputValue(student.dateOfBirth),
          enrollmentDate: dateInputValue(student.enrollmentDate)
        });
      })
      .catch((error) => {
        toast.error(getErrorMessage(error));
        navigate('/students');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    const payload = {
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      gender: form.gender,
      dateOfBirth: form.dateOfBirth,
      course: form.course,
      department: form.department,
      semester: form.semester,
      address: form.address,
      enrollmentDate: form.enrollmentDate,
      status: form.status
    };

    try {
      const student = editing ? await updateStudent(id, payload) : await createStudent(payload);
      toast.success(editing ? 'Student details updated.' : 'Student added successfully.');
      navigate(`/students/${student._id}`);
    } catch (error) {
      const fieldErrors = error.response?.data?.errors;
      if (fieldErrors && !Array.isArray(fieldErrors)) {
        setErrors(Object.fromEntries(Object.entries(fieldErrors).map(([field, messages]) => [
          field,
          Array.isArray(messages) ? messages[0] : messages
        ])));
      }
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading student details..." />;

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow={editing ? 'STUDENT RECORD' : 'NEW RECORD'}
        title={editing ? 'Edit student' : 'Add a student'}
        description={editing ? 'Update the information below. Changes are saved to your student database.' : 'Enter the student’s information to create a new record.'}
        actions={<Link className="button button--secondary" to={editing ? `/students/${id}` : '/students'}><FiArrowLeft /> Back</Link>}
      />
      <form className="panel student-form" onSubmit={handleSubmit}>
        {!editing && <div className="form-info"><FiInfo /><span>Student ID is generated automatically after the record is saved.</span></div>}
        {editing && form.studentId && <div className="form-record-id">Student ID <strong>{form.studentId}</strong></div>}
        <section className="form-section">
          <div className="form-section-heading"><span className="form-step">01</span><div><h2>Personal information</h2><p>Basic details to identify the student.</p></div></div>
          <div className="form-grid">
            <FormField label="Full name" name="fullName" value={form.fullName} onChange={handleChange} error={errors.fullName} placeholder="e.g. Alex Johnson" required />
            <FormField label="Email address" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} placeholder="alex@example.com" required />
            <FormField label="Phone number" name="phone" type="tel" value={form.phone} onChange={handleChange} error={errors.phone} placeholder="+1 (555) 000-0000" required />
            <FormField label="Date of birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} error={errors.dateOfBirth} required />
            <SelectField label="Gender" name="gender" value={form.gender} onChange={handleChange} error={errors.gender} required>
              <option value="">Select gender</option><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option>
            </SelectField>
            <div className="field field--wide"><label htmlFor="address">Address</label><textarea id="address" name="address" value={form.address} onChange={handleChange} placeholder="Street address, city, and postal code" rows="3" maxLength="500" required aria-invalid={Boolean(errors.address)} />{errors.address && <span className="field-error">{errors.address}</span>}</div>
          </div>
        </section>
        <section className="form-section">
          <div className="form-section-heading"><span className="form-step">02</span><div><h2>Academic information</h2><p>Course and enrollment details.</p></div></div>
          <div className="form-grid">
            <FormField label="Course" name="course" value={form.course} onChange={handleChange} error={errors.course} placeholder="e.g. Bachelor of Computer Science" required />
            <FormField label="Department" name="department" value={form.department} onChange={handleChange} error={errors.department} placeholder="e.g. School of Computing" required />
            <FormField label="Year / semester" name="semester" value={form.semester} onChange={handleChange} error={errors.semester} placeholder="e.g. Year 2, Semester 1" required />
            <FormField label="Enrollment date" name="enrollmentDate" type="date" value={form.enrollmentDate} onChange={handleChange} error={errors.enrollmentDate} required />
            <SelectField label="Student status" name="status" value={form.status} onChange={handleChange} error={errors.status} required>
              <option>Active</option><option>Inactive</option>
            </SelectField>
          </div>
        </section>
        <div className="form-footer">
          <Link className="button button--secondary" to={editing ? `/students/${id}` : '/students'}>Cancel</Link>
          <button className="button button--primary" type="submit" disabled={saving}>{saving ? <span className="button-spinner" /> : <FiCheck />}{saving ? 'Saving...' : editing ? 'Save changes' : 'Create student'}</button>
        </div>
      </form>
    </div>
  );
}

function FormField({ label, name, type = 'text', value, onChange, error, placeholder, required }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}{required && <span className="required-mark"> *</span>}</label>
      <input id={name} name={name} type={type} value={value ?? ''} onChange={onChange} placeholder={placeholder} required={required} maxLength={name === 'email' ? 254 : undefined} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} />
      {error && <span className="field-error" id={`${name}-error`}>{error}</span>}
    </div>
  );
}

function SelectField({ label, name, value, onChange, error, required, children }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}{required && <span className="required-mark"> *</span>}</label>
      <select id={name} name={name} value={value ?? ''} onChange={onChange} required={required} aria-invalid={Boolean(error)}>{children}</select>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
