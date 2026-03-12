const fs = require('fs/promises');
const path = require('path');
const env = require('../config/env');

const DEFAULT_STATE = {
  users: [],
  projects: [],
};

const storagePath = path.isAbsolute(env.dbStorage)
  ? env.dbStorage
  : path.resolve(process.cwd(), env.dbStorage);

let operationQueue = Promise.resolve();

const clone = (value) => JSON.parse(JSON.stringify(value));

const normalizeState = (value) => ({
  users: Array.isArray(value?.users) ? value.users : [],
  projects: Array.isArray(value?.projects) ? value.projects : [],
});

const ensureStore = async () => {
  await fs.mkdir(path.dirname(storagePath), { recursive: true });

  try {
    await fs.access(storagePath);
  } catch (error) {
    await fs.writeFile(storagePath, JSON.stringify(DEFAULT_STATE, null, 2));
  }
};

const readState = async () => {
  await ensureStore();

  const rawContent = await fs.readFile(storagePath, 'utf8');

  if (!rawContent.trim()) {
    return clone(DEFAULT_STATE);
  }

  const parsedContent = JSON.parse(rawContent);

  return normalizeState(parsedContent);
};

const writeState = async (state) => {
  await fs.writeFile(storagePath, JSON.stringify(normalizeState(state), null, 2));
};

const runExclusive = (operation) => {
  const task = operationQueue.then(operation, operation);

  operationQueue = task.catch(() => {});

  return task;
};

const withState = (operation) =>
  runExclusive(async () => {
    const state = await readState();
    const result = await operation(state);

    if (result && typeof result === 'object' && result.persist) {
      await writeState(result.state);
      return result.value;
    }

    return result;
  });

const matchesWhere = (record, where = {}) =>
  Object.entries(where).every(([field, expectedValue]) => record[field] === expectedValue);

module.exports = {
  ensureStore,
  withState,
  matchesWhere,
  storagePath,
};
