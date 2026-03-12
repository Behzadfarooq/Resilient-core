const { ensureStore } = require('../data/store');
const User = require('./user.model');
const Project = require('./project.model');

const initDatabase = async () => {
  await ensureStore();
};

module.exports = {
  User,
  Project,
  initDatabase,
};
