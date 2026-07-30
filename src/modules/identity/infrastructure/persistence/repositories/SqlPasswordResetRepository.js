const PasswordResetRepository = require(
  '../../../domain/repositories/PasswordResetRepository'
);

const createChallengeQuery = require(
  '../queries/createPasswordResetChallenge.query'
);

const findLatestChallengeQuery = require(
  '../queries/findLatestPasswordResetChallenge.query'
);

const recordFailureQuery = require(
  '../queries/recordPasswordResetFailure.query'
);

const updateStatusQuery = require(
  '../queries/updatePasswordResetStatus.query'
);

const consumeChallengeQuery = require(
  '../queries/consumePasswordResetChallenge.query'
);

const revokeOtherChallengesQuery = require(
  '../queries/revokeOtherPasswordResetChallenges.query'
);

class SqlPasswordResetRepository
  extends PasswordResetRepository {
  constructor(queryExecutor) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlPasswordResetRepository yêu cầu queryExecutor.'
      );
    }

    this.queryExecutor =
      queryExecutor;
  }

  mapChallenge(row) {
    if (!row) {
      return null;
    }

    return {
      id:
        Number(row.id),

      userId:
        Number(row.userId),

      email:
        row.email,

      purpose:
        row.purpose ||
        'PASSWORD_RESET',

      otpHash:
        row.otpHash || null,

      status:
        row.status,

      attemptCount:
        Number(
          row.attemptCount || 0
        ),

      maxAttempts:
        Number(
          row.maxAttempts || 0
        ),

      expiresAt:
        row.expiresAt,

      verifiedAt:
        row.verifiedAt || null,

      consumedAt:
        row.consumedAt || null,

      createdAt:
        row.createdAt || null,

      updatedAt:
        row.updatedAt || null
    };
  }

  async createChallenge(
    challenge,
    context = {}
  ) {
    const row =
      await this.queryExecutor
        .first(
          createChallengeQuery,
          {
            userId:
              challenge.userId,

            email:
              challenge.email,

            otpHash:
              challenge.otpHash,

            maxAttempts:
              challenge.maxAttempts,

            expiresAt:
              challenge.expiresAt
          },
          context
        );

    return this.mapChallenge(row);
  }

  async findLatestActive(
    email,
    context = {}
  ) {
    const row =
      await this.queryExecutor
        .first(
          findLatestChallengeQuery,
          {
            email
          },
          context
        );

    return this.mapChallenge(row);
  }

  async recordFailure(
    challengeId,
    context = {}
  ) {
    const row =
      await this.queryExecutor
        .first(
          recordFailureQuery,
          {
            challengeId
          },
          context
        );

    return this.mapChallenge(row);
  }

  async updateStatus(
    challengeId,
    status,
    context = {}
  ) {
    return this.queryExecutor
      .first(
        updateStatusQuery,
        {
          challengeId,
          status
        },
        context
      );
  }

  async markExpired(
    challengeId,
    context = {}
  ) {
    return this.updateStatus(
      challengeId,
      'EXPIRED',
      context
    );
  }

  async markRevoked(
    challengeId,
    context = {}
  ) {
    return this.updateStatus(
      challengeId,
      'REVOKED',
      context
    );
  }

  async consume(
    challengeId,
    context = {}
  ) {
    return this.queryExecutor
      .first(
        consumeChallengeQuery,
        {
          challengeId
        },
        context
      );
  }

  async revokeOtherActive(
    userId,
    exceptChallengeId,
    context = {}
  ) {
    return this.queryExecutor
      .execute(
        revokeOtherChallengesQuery,
        {
          userId,
          exceptChallengeId
        },
        context
      );
  }
}

module.exports =
  SqlPasswordResetRepository;