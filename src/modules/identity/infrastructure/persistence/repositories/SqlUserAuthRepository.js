const UserAuthRepository =
  require(
    '../../../domain/repositories/UserAuthRepository'
  );

const findUserByEmailQuery =
  require(
    '../queries/findUserByEmail.query'
  );

const findUserByIdQuery =
  require(
    '../queries/findUserById.query'
  );

class SqlUserAuthRepository
  extends UserAuthRepository {
  constructor(queryExecutor) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlUserAuthRepository yêu cầu queryExecutor.'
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

  async findByEmail(email) {
    const row =
      await this.queryExecutor.first(
        findUserByEmailQuery,
        {
          email
        }
      );

    return this.mapUser(row);
  }

  async findById(userId) {
    const row =
      await this.queryExecutor.first(
        findUserByIdQuery,
        {
          userId
        }
      );

    return this.mapUser(row);
  }
}

module.exports =
  SqlUserAuthRepository;