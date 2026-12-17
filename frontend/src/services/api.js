import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' }
});

export function getStudents(params = {}) {
  return api.get('/students', { params }).then((response) => response.data);
}

export function getStudent(id) {
  return api.get(`/students/${id}`).then((response) => response.data.data);
}

export function getStudentStats() {
  return api.get('/students/stats').then((response) => response.data.data);
}

export function getStudentOptions() {
  return api.get('/students/options').then((response) => response.data.data);
}

export function createStudent(student) {
  return api.post('/students', student).then((response) => response.data.data);
}

export function updateStudent(id, student) {
  return api.put(`/students/${id}`, student).then((response) => response.data.data);
}

export function deleteStudent(id) {
  return api.delete(`/students/${id}`);
}

export function getErrorMessage(error) {
  return error.response?.data?.message || 'Something went wrong. Please try again.';
}
