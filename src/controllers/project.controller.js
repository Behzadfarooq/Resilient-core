const asyncHandler = require('../utils/asyncHandler');
const projectService = require('../services/project.service');

const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.body, req.user);

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: project,
  });
});

const listProjects = asyncHandler(async (req, res) => {
  const projects = await projectService.listProjects(req.user, req.query);

  res.status(200).json({
    success: true,
    message: 'Projects retrieved successfully',
    data: projects,
  });
});

const getProject = asyncHandler(async (req, res) => {
  const project = await projectService.getOwnedProjectById(req.params.projectId, req.user);

  res.status(200).json({
    success: true,
    message: 'Project retrieved successfully',
    data: project,
  });
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.projectId, req.body, req.user);

  res.status(200).json({
    success: true,
    message: 'Project updated successfully',
    data: project,
  });
});

const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.params.projectId, req.user);

  res.status(200).json({
    success: true,
    message: 'Project deleted successfully',
  });
});

module.exports = {
  createProject,
  listProjects,
  getProject,
  updateProject,
  deleteProject,
};
