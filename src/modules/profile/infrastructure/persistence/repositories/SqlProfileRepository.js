const sql = require('mssql');

const ProfileRepository = require(
  '../../../domain/repositories/ProfileRepository'
);

const ConflictError = require(
  '../../../../../shared/domain/errors/ConflictError'
);

const {
  findProfileOverviewQuery,
  findProfileAddressesQuery,
  findRecentProfileOrdersQuery,
  findPhoneOwnerQuery,
  updateAccountProfileQuery,
  ensureUserProfileQuery,
  updateProfileDetailsQuery
} = require(
  '../queries/profile.queries'
);

function hasOwn(
  value,
  propertyName
) {
  return Object.prototype
    .hasOwnProperty.call(
      value,
      propertyName
    );
}

function getSqlErrorNumber(error) {
  return Number(
    error?.number ??
    error?.originalError?.info?.number ??
    error?.precedingErrors?.[0]?.number ??
    0
  );
}

class SqlProfileRepository
  extends ProfileRepository {
  constructor(
    queryExecutor,
    transactionManager
  ) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlProfileRepository yêu cầu queryExecutor.'
      );
    }

    if (!transactionManager) {
      throw new TypeError(
        'SqlProfileRepository yêu cầu transactionManager.'
      );
    }

    this.queryExecutor =
      queryExecutor;

    this.transactionManager =
      transactionManager;
  }

  createUserIdParameter(userId) {
    return {
      value:
        userId,

      type:
        sql.BigInt
    };
  }

  async findOverviewByUserId(userId) {
    const parameters = {
      userId:
        this.createUserIdParameter(
          userId
        )
    };

    const [
      profile,
      addresses,
      recentOrders
    ] = await Promise.all([
      this.queryExecutor.first(
        findProfileOverviewQuery,
        parameters
      ),

      this.queryExecutor.many(
        findProfileAddressesQuery,
        parameters
      ),

      this.queryExecutor.many(
        findRecentProfileOrdersQuery,
        parameters
      )
    ]);

    if (!profile) {
      return null;
    }

    return {
      profile,
      addresses,
      recentOrders
    };
  }

  async findPhoneOwner(
    phoneNumber,
    excludedUserId
  ) {
    if (!phoneNumber) {
      return null;
    }

    const row =
      await this.queryExecutor.first(
        findPhoneOwnerQuery,
        {
          phoneNumber: {
            value:
              phoneNumber,

            type:
              sql.VarChar(20)
          },

          excludedUserId:
            this.createUserIdParameter(
              excludedUserId
            )
        }
      );

    if (!row) {
      return null;
    }

    return {
      id:
        Number(row.id)
    };
  }

  async updateProfile(
    userId,
    changes
  ) {
    try {
      return await this.transactionManager
        .run(
          async (transaction) => {
            const hasFullName =
              hasOwn(
                changes,
                'fullName'
              );

            const hasPhoneNumber =
              hasOwn(
                changes,
                'phoneNumber'
              );

            const hasAvatarUrl =
              hasOwn(
                changes,
                'avatarUrl'
              );

            const hasGender =
              hasOwn(
                changes,
                'gender'
              );

            const hasBirthdate =
              hasOwn(
                changes,
                'birthdate'
              );

            const commonParameters = {
              userId:
                this.createUserIdParameter(
                  userId
                )
            };

            const accountResult =
              await this.queryExecutor.first(
                updateAccountProfileQuery,
                {
                  ...commonParameters,

                  hasFullName: {
                    value:
                      hasFullName,

                    type:
                      sql.Bit
                  },

                  fullName: {
                    value:
                      hasFullName
                        ? changes.fullName
                        : null,

                    type:
                      sql.NVarChar(255)
                  },

                  hasPhoneNumber: {
                    value:
                      hasPhoneNumber,

                    type:
                      sql.Bit
                  },

                  phoneNumber: {
                    value:
                      hasPhoneNumber
                        ? changes.phoneNumber
                        : null,

                    type:
                      sql.VarChar(20)
                  },

                  hasAvatarUrl: {
                    value:
                      hasAvatarUrl,

                    type:
                      sql.Bit
                  },

                  avatarUrl: {
                    value:
                      hasAvatarUrl
                        ? changes.avatarUrl
                        : null,

                    type:
                      sql.VarChar(500)
                  }
                },
                {
                  transaction
                }
              );

            if (
              Number(
                accountResult?.affectedRows ??
                0
              ) === 0
            ) {
              return false;
            }

            await this.queryExecutor.execute(
              ensureUserProfileQuery,
              commonParameters,
              {
                transaction
              }
            );

            await this.queryExecutor.execute(
              updateProfileDetailsQuery,
              {
                ...commonParameters,

                hasGender: {
                  value:
                    hasGender,

                  type:
                    sql.Bit
                },

                gender: {
                  value:
                    hasGender
                      ? changes.gender
                      : null,

                  type:
                    sql.VarChar(20)
                },

                hasBirthdate: {
                  value:
                    hasBirthdate,

                  type:
                    sql.Bit
                },

                birthdate: {
                  value:
                    hasBirthdate
                      ? changes.birthdate
                      : null,

                  type:
                    sql.Date
                }
              },
              {
                transaction
              }
            );

            return true;
          }
        );
    }
    catch (error) {
      const sqlErrorNumber =
        getSqlErrorNumber(error);

      if (
        sqlErrorNumber === 2601 ||
        sqlErrorNumber === 2627
      ) {
        throw new ConflictError(
          'Số điện thoại đã được một tài khoản khác sử dụng.',
          'PHONE_NUMBER_ALREADY_EXISTS'
        );
      }

      throw error;
    }
  }
}

module.exports =
  SqlProfileRepository;