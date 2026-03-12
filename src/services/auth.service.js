const bcrypt = require('bcryptjs');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const { generateAccessToken } = require('./token.service');

const buildAuthPayload = (user) => ({
  accessToken: generateAccessToken(user),
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
    tenantId: user.tenantId,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  },
});

const registerUser = async ({ name, email, password, tenantId }) => {
  const normalizedEmail = email.toLowerCase();

  const existingUser = await User.unscoped().findOne({
    where: {
      email: normalizedEmail,
      tenantId,
    },
  });

  if (existingUser) {
    throw new AppError(409, 'A user with this email already exists for the provided tenant');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email: normalizedEmail,
    passwordHash,
    tenantId,
  });

  return buildAuthPayload(user);
};

const loginUser = async ({ email, password, tenantId }) => {
  const normalizedEmail = email.toLowerCase();

  const user = await User.unscoped().findOne({
    where: {
      email: normalizedEmail,
      tenantId,
    },
  });

  if (!user) {
    throw new AppError(401, 'Invalid credentials');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError(401, 'Invalid credentials');
  }

  return buildAuthPayload(user);
};

module.exports = {
  registerUser,
  loginUser,
};
