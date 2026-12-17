import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppLayout from './components/AppLayout.jsx';
import LoadingState from './components/LoadingState.jsx';

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const StudentDetails = lazy(() => import('./pages/StudentDetails.jsx'));
const StudentForm = lazy(() => import('./pages/StudentForm.jsx'));
const Students = lazy(() => import('./pages/Students.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

export default function App() {
  return (
    <>
      <Suspense fallback={<LoadingState label="Loading page..." />}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="students/new" element={<StudentForm />} />
            <Route path="students/:id" element={<StudentDetails />} />
            <Route path="students/:id/edit" element={<StudentForm />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
      <Toaster
        position="top-right"
        toastOptions={{ duration: 3500, style: { borderRadius: '12px', fontSize: '14px' } }}
      />
    </>
  );
}
