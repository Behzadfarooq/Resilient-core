const env = require('./config/env');
const app = require('./app');
const { initDatabase } = require('./models');

const startServer = async () => {
  try {
    await initDatabase();

    app.listen(env.port, () => {
      console.log(`Server running on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
};

startServer();
