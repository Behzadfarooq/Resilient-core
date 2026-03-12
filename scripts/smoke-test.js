const fs = require('fs');
const path = require('path');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
process.env.PORT = process.env.PORT || '3001';
process.env.DB_STORAGE = process.env.DB_STORAGE || 'data/smoke-test.json';

const app = require('../src/app');
const { initDatabase } = require('../src/models');

const port = Number(process.env.PORT);
const baseUrl = `http://127.0.0.1:${port}`;

const request = async (pathname, options = {}) => {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  return fetch(`${baseUrl}${pathname}`, {
    ...options,
    headers,
  });
};

const readResponsePayload = async (response) => {
  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch (error) {
    return text;
  }
};

const expectStatus = async (response, expectedStatus, label) => {
  const payload = await readResponsePayload(response);

  if (response.status !== expectedStatus) {
    const details = typeof payload === 'string' ? payload : JSON.stringify(payload);
    throw new Error(`${label} failed with status ${response.status}: ${details}`);
  }

  return payload;
};

const cleanupStore = () => {
  const storeFile = path.resolve(process.cwd(), process.env.DB_STORAGE);

  if (fs.existsSync(storeFile)) {
    fs.rmSync(storeFile, { force: true });
  }

  const storeDir = path.dirname(storeFile);

  if (fs.existsSync(storeDir) && fs.readdirSync(storeDir).length === 0) {
    fs.rmdirSync(storeDir);
  }
};

const startServer = () =>
  new Promise((resolve) => {
    const server = app.listen(port, () => resolve(server));
  });

const main = async () => {
  await initDatabase();

  const server = await startServer();

  try {
    let response = await request('/health');
    await expectStatus(response, 200, 'Health check');

    response = await request('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Behzad Farooq',
        email: 'behzad@example.com',
        password: 'Str0ngP@ssword!',
        tenantId: 'company-001',
      }),
    });
    const registerPayload = await expectStatus(response, 201, 'Owner registration');
    const ownerToken = registerPayload.data.accessToken;

    response = await request('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'behzad@example.com',
        password: 'Str0ngP@ssword!',
        tenantId: 'company-001',
      }),
    });
    await expectStatus(response, 200, 'Owner login');

    response = await request('/api/v1/projects', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        title: 'Invalid Project',
        status: 'broken',
      }),
    });
    await expectStatus(response, 422, 'Project validation');

    response = await request('/api/v1/projects', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        title: 'Launch API',
        description: 'Deliver the resilient project management API',
        status: 'in_progress',
      }),
    });
    const createPayload = await expectStatus(response, 201, 'Project creation');
    const projectId = createPayload.data.id;

    response = await request(`/api/v1/projects/${projectId}`, {
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
    });
    await expectStatus(response, 200, 'Project retrieval');

    response = await request(`/api/v1/projects/${projectId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        status: 'completed',
      }),
    });
    const updatePayload = await expectStatus(response, 200, 'Project update');

    if (updatePayload.data.status !== 'completed') {
      throw new Error(`Project update returned unexpected status: ${JSON.stringify(updatePayload)}`);
    }

    response = await request('/api/v1/projects?status=completed', {
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
    });
    const listPayload = await expectStatus(response, 200, 'Project list');

    if (!Array.isArray(listPayload.data) || listPayload.data.length !== 1) {
      throw new Error(`Project list returned unexpected payload: ${JSON.stringify(listPayload)}`);
    }

    response = await request('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Mallory Stone',
        email: 'mallory@example.com',
        password: 'Str0ngP@ssword!',
        tenantId: 'company-001',
      }),
    });
    const otherUserPayload = await expectStatus(response, 201, 'Second user registration');
    const otherUserToken = otherUserPayload.data.accessToken;

    response = await request(`/api/v1/projects/${projectId}`, {
      headers: {
        Authorization: `Bearer ${otherUserToken}`,
      },
    });
    await expectStatus(response, 404, 'Ownership enforcement');

    response = await request(`/api/v1/projects/${projectId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
    });
    await expectStatus(response, 200, 'Project deletion');

    response = await request(`/api/v1/projects/${projectId}`, {
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
    });
    await expectStatus(response, 404, 'Deleted project lookup');

    console.log('Smoke test passed: auth, validation, CRUD, filtering, and ownership enforcement all succeeded');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    cleanupStore();
  }
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
