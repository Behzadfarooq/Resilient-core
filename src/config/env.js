const dotenv = require('dotenv');

dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  dbStorage: process.env.DB_STORAGE || 'data/app-data.json',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  jwtIssuer: process.env.JWT_ISSUER || 'resilient-ciore',
  jwtAudience: process.env.JWT_AUDIENCE || 'project-management-api',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

if (!env.jwtSecret) {
  throw new Error('JWT_SECRET is required');
}

module.exports = env;
