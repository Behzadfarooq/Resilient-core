const { Router } = require('express');
const projectController = require('../controllers/project.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validateRequest } = require('../middleware/validation.middleware');
const {
  projectIdValidation,
  createProjectValidation,
  updateProjectValidation,
  listProjectsValidation,
} = require('../validators/project.validator');

const router = Router();

router.use(authenticate);

router.get('/', listProjectsValidation, validateRequest, projectController.listProjects);
router.post('/', createProjectValidation, validateRequest, projectController.createProject);
router.get('/:projectId', projectIdValidation, validateRequest, projectController.getProject);
router.patch('/:projectId', updateProjectValidation, validateRequest, projectController.updateProject);
router.delete('/:projectId', projectIdValidation, validateRequest, projectController.deleteProject);

module.exports = router;
