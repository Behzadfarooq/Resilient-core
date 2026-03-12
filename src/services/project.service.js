const { Project } = require('../models');
const AppError = require('../utils/AppError');

const buildOwnershipFilter = (user) => ({
  ownerId: user.id,
  tenantId: user.tenantId,
});

const createProject = async (payload, user) =>
  Project.create({
    title: payload.title,
    description: payload.description || null,
    status: payload.status || 'pending',
    ownerId: user.id,
    tenantId: user.tenantId,
  });

const listProjects = async (user, filters = {}) => {
  const where = buildOwnershipFilter(user);

  if (filters.status) {
    where.status = filters.status;
  }

  return Project.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
};

const getOwnedProjectById = async (projectId, user) => {
  const project = await Project.findOne({
    where: {
      id: projectId,
      ...buildOwnershipFilter(user),
    },
  });

  if (!project) {
    throw new AppError(404, 'Project not found');
  }

  return project;
};

const updateProject = async (projectId, payload, user) => {
  const project = await getOwnedProjectById(projectId, user);

  const updates = {};

  if (Object.prototype.hasOwnProperty.call(payload, 'title')) {
    updates.title = payload.title;
  }

  if (Object.prototype.hasOwnProperty.call(payload, 'description')) {
    updates.description = payload.description || null;
  }

  if (Object.prototype.hasOwnProperty.call(payload, 'status')) {
    updates.status = payload.status;
  }

  await project.update(updates);

  return project;
};

const deleteProject = async (projectId, user) => {
  const project = await getOwnedProjectById(projectId, user);

  await project.destroy();
};

module.exports = {
  createProject,
  listProjects,
  getOwnedProjectById,
  updateProject,
  deleteProject,
};
