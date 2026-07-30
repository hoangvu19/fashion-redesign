const EmailVerificationRepository =
  require(
    '../../../domain/repositories/EmailVerificationRepository'
  );

const queries =
  require(
    '../queries/emailVerification.queries'
  );

class SqlEmailVerificationRepository
  extends EmailVerificationRepository {
  constructor(queryExecutor) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlEmailVerificationRepository yêu cầu queryExecutor.'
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
        row.purpose,

      otpHash:
        row.otpHash,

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
      await this.queryExecutor.first(
        queries.createChallenge,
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

    return this.mapChallenge(
      row
    );
  }

  async findLatestActive(
    email,
    context = {}
  ) {
    const row =
      await this.queryExecutor.first(
        queries.findLatestActive,
        {
          email
        },
        context
      );

    return this.mapChallenge(
      row
    );
  }

  async recordFailure(
    challengeId,
    context = {}
  ) {
    return this.queryExecutor.first(
      queries.recordFailure,
      {
        challengeId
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

  async updateStatus(
    challengeId,
    status,
    context = {}
  ) {
    return this.queryExecutor.first(
      queries.updateStatus,
      {
        challengeId,
        status
      },
      context
    );
  }

  async consume(
    challengeId,
    context = {}
  ) {
    return this.queryExecutor.first(
      queries.consume,
      {
        challengeId
      },
      context
    );
  }
}

module.exports =
  SqlEmailVerificationRepository;