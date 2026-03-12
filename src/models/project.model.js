const { randomUUID } = require('crypto');
const { withState, matchesWhere } = require('../data/store');
const { PROJECT_STATUSES } = require('../constants/project-status');
const AppError = require('../utils/AppError');

const sortProjects = (projects, order = []) => {
  const [firstSort] = order;

  if (!firstSort) {
    return projects;
  }

  const [field, direction = 'ASC'] = firstSort;
  const normalizedDirection = direction.toUpperCase();

  return projects.sort((left, right) => {
    if (left[field] === right[field]) {
      return 0;
    }

    if (normalizedDirection === 'DESC') {
      return left[field] < right[field] ? 1 : -1;
    }

    return left[field] > right[field] ? 1 : -1;
  });
};

class ProjectRecord {
  constructor(record) {
    Object.assign(this, record);
  }

  async update(updates) {
    const updatedProject = await ProjectModel.updateById(this.id, updates);

    if (!updatedProject) {
      return this;
    }

    Object.assign(this, { ...updatedProject });

    return this;
  }

  async destroy() {
    await ProjectModel.destroyById(this.id);
  }

  toJSON() {
    return { ...this };
  }
}

class ProjectModel {
  static async create(payload) {
    const now = new Date().toISOString();
    const status = payload.status || 'pending';

    if (!PROJECT_STATUSES.includes(status)) {
      throw new AppError(422, 'Invalid project status');
    }

    const project = {
      id: randomUUID(),
      title: payload.title,
      description: payload.description || null,
      status,
      ownerId: payload.ownerId,
      tenantId: payload.tenantId,
      createdAt: now,
      updatedAt: now,
    };

    return withState((state) => {
      state.projects.push(project);

      return {
        persist: true,
        state,
        value: new ProjectRecord(project),
      };
    });
  }

  static async findAll(options = {}) {
    const where = options.where || {};
    const order = options.order || [];

    return withState((state) => {
      const projects = state.projects.filter((entry) => matchesWhere(entry, where));
      const sortedProjects = sortProjects([...projects], order);

      return sortedProjects.map((entry) => new ProjectRecord(entry));
    });
  }

  static async findOne(options = {}) {
    const where = options.where || {};

    return withState((state) => {
      const project = state.projects.find((entry) => matchesWhere(entry, where));

      return project ? new ProjectRecord(project) : null;
    });
  }

  static async updateById(projectId, updates) {
    return withState((state) => {
      const index = state.projects.findIndex((entry) => entry.id === projectId);

      if (index === -1) {
        return null;
      }

      const currentProject = state.projects[index];
      const nextStatus = updates.status || currentProject.status;

      if (!PROJECT_STATUSES.includes(nextStatus)) {
        throw new AppError(422, 'Invalid project status');
      }

      const updatedProject = {
        ...currentProject,
        ...updates,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      };

      state.projects[index] = updatedProject;

      return {
        persist: true,
        state,
        value: new ProjectRecord(updatedProject),
      };
    });
  }

  static async destroyById(projectId) {
    return withState((state) => {
      const index = state.projects.findIndex((entry) => entry.id === projectId);

      if (index === -1) {
        return false;
      }

      state.projects.splice(index, 1);

      return {
        persist: true,
        state,
        value: true,
      };
    });
  }
}

module.exports = ProjectModel;
