const jwt = require('jsonwebtoken');
const env = require('../config/env');

const generateAccessToken = (user) =>
  jwt.sign(
    {
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn,
      issuer: env.jwtIssuer,
      audience: env.jwtAudience,
    }
  );

const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtSecret, {
    issuer: env.jwtIssuer,
    audience: env.jwtAudience,
  });

module.exports = {
  generateAccessToken,
  verifyAccessToken,
};
