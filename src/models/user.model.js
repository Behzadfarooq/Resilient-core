const { randomUUID } = require('crypto');
const { withState, matchesWhere } = require('../data/store');

class UserRecord {
  constructor(record) {
    Object.assign(this, record);
  }

  toJSON() {
    const serialized = { ...this };

    delete serialized.passwordHash;

    return serialized;
  }
}

class UserModel {
  static unscoped() {
    return UserModel;
  }

  static async create(payload) {
    const now = new Date().toISOString();

    const user = {
      id: randomUUID(),
      name: payload.name,
      email: payload.email.toLowerCase(),
      passwordHash: payload.passwordHash,
      tenantId: payload.tenantId,
      createdAt: now,
      updatedAt: now,
    };

    return withState((state) => {
      state.users.push(user);

      return {
        persist: true,
        state,
        value: new UserRecord(user),
      };
    });
  }

  static async findOne(options = {}) {
    const where = options.where || {};

    return withState((state) => {
      const user = state.users.find((entry) => matchesWhere(entry, where));

      return user ? new UserRecord(user) : null;
    });
  }
}

module.exports = UserModel;
