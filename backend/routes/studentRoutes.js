import { Router } from 'express';
import {
  createStudent,
  deleteStudent,
  getStudent,
  getStudentOptions,
  getStudentStats,
  listStudents,
  updateStudent,
  validateStudentId
} from '../controllers/studentController.js';
import { validate } from '../middleware/validate.js';
import { studentSchema } from '../validation/studentSchema.js';

const router = Router();

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

router.get('/options', asyncRoute(getStudentOptions));
router.get('/stats', asyncRoute(getStudentStats));
router.get('/', asyncRoute(listStudents));
router.post('/', validate(studentSchema), asyncRoute(createStudent));
router.get('/:id', validateStudentId, asyncRoute(getStudent));
router.put('/:id', validateStudentId, validate(studentSchema), asyncRoute(updateStudent));
router.delete('/:id', validateStudentId, asyncRoute(deleteStudent));

export default router;
