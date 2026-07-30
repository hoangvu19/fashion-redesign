const bcrypt = require('bcrypt');

class PasswordHasher {
  constructor(rounds = 12) {
    const parsedRounds =
      Number(rounds);

    if (
      !Number.isInteger(parsedRounds) ||
      parsedRounds < 10 ||
      parsedRounds > 15
    ) {
      throw new TypeError(
        'Số vòng bcrypt phải nằm trong khoảng 10 đến 15.'
      );
    }

    this.rounds =
      parsedRounds;
  }

  async hash(password) {
    return bcrypt.hash(
      String(password),
      this.rounds
    );
  }

  async compare(
    password,
    passwordHash
  ) {
    return bcrypt.compare(
      String(password),
      String(passwordHash)
    );
  }
}

module.exports =
  PasswordHasher;