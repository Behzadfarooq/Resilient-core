const { User } = require('../models');
const { verifyAccessToken } = require('../services/token.service');
const AppError = require('../utils/AppError');

const authenticate = async (req, res, next) => {
  try {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'Missing or invalid Authorization header');
    }

    const token = authorizationHeader.slice(7).trim();
    const payload = verifyAccessToken(token);

    const user = await User.findOne({
      where: {
        id: payload.sub,
        tenantId: payload.tenantId,
      },
    });

    if (!user) {
      throw new AppError(401, 'Authenticated user no longer exists');
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      tenantId: user.tenantId,
    };

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  authenticate,
};
