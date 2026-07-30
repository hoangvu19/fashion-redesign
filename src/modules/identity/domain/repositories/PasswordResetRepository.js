class PasswordResetRepository {
  async createChallenge(
    _challenge,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.createChallenge() chưa được triển khai.`
    );
  }

  async findLatestActive(
    _email,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.findLatestActive() chưa được triển khai.`
    );
  }

  async recordFailure(
    _challengeId,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.recordFailure() chưa được triển khai.`
    );
  }

  async markExpired(
    _challengeId,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.markExpired() chưa được triển khai.`
    );
  }

  async markRevoked(
    _challengeId,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.markRevoked() chưa được triển khai.`
    );
  }

  async consume(
    _challengeId,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.consume() chưa được triển khai.`
    );
  }

  async revokeOtherActive(
    _userId,
    _exceptChallengeId,
    _context = {}
  ) {
    throw new Error(
      `${this.constructor.name}.revokeOtherActive() chưa được triển khai.`
    );
  }
}

module.exports =
  PasswordResetRepository;