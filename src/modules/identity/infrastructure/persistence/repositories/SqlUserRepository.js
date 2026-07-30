const UserRepository =
  require(
    '../../../domain/repositories/UserRepository'
  );

const findUserByEmailQuery =
  require(
    '../queries/findUserByEmail.query'
  );

const findUserByPhoneQuery =
  require(
    '../queries/findUserByPhone.query'
  );

const createUserQuery =
  require(
    '../queries/createUser.query'
  );

const markUserEmailVerifiedQuery =
  require(
    '../queries/markUserEmailVerified.query'
  );

const updateUserPasswordQuery =
  require(
    '../queries/updateUserPassword.query'
  );

class SqlUserRepository
  extends UserRepository {
  constructor(queryExecutor) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlUserRepository yêu cầu queryExecutor.'
      );
    }

    this.queryExecutor =
      queryExecutor;
  }

  mapUser(row) {
    if (!row) {
      return null;
    }

    return {
      id:
        Number(row.id),

      email:
        row.email,

      passwordHash:
        row.passwordHash || null,

      fullName:
        row.fullName,

      phoneNumber:
        row.phoneNumber || null,

      avatarUrl:
        row.avatarUrl || null,

      status:
        row.status,

      emailVerifiedAt:
        row.emailVerifiedAt || null,

      joinedAt:
        row.joinedAt || null,

      createdAt:
        row.createdAt || null,

      updatedAt:
        row.updatedAt || null,

      isDeleted:
        Boolean(row.isDeleted)
    };
  }

  async findByEmail(
    email,
    context = {}
  ) {
    const row =
      await this.queryExecutor.first(
        findUserByEmailQuery,
        {
          email
        },
        context
      );

    return this.mapUser(row);
  }

  async findByPhone(
    phoneNumber,
    context = {}
  ) {
    const row =
      await this.queryExecutor.first(
        findUserByPhoneQuery,
        {
          phoneNumber
        },
        context
      );

    return this.mapUser(row);
  }

  async create(
    user,
    context = {}
  ) {
    const row =
      await this.queryExecutor.first(
        createUserQuery,
        {
          email:
            user.email,

          passwordHash:
            user.passwordHash,

          fullName:
            user.fullName,

          phoneNumber:
            user.phoneNumber,

          status:
            user.status || 'ACTIVE'
        },
        context
      );

    return this.mapUser(row);
  }

  async markEmailVerified(
    userId,
    context = {}
  ) {
    const row =
      await this.queryExecutor.first(
        markUserEmailVerifiedQuery,
        {
          userId
        },
        context
      );

    return this.mapUser(row);
  }

  async updatePassword(
    userId,
    passwordHash,
    context = {}
  ) {
    const row =
      await this.queryExecutor.first(
        updateUserPasswordQuery,
        {
          userId,
          passwordHash
        },
        context
      );

    return this.mapUser(row);
  }
}

module.exports =
  SqlUserRepository;