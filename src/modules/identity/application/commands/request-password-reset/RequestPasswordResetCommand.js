const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

class RequestPasswordResetCommand {
  constructor({
    email
  } = {}) {
    const normalizedEmail =
      String(email || '')
        .trim()
        .toLowerCase();

    if (
      !normalizedEmail ||
      normalizedEmail.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(normalizedEmail)
    ) {
      throw new ValidationError(
        'Email không hợp lệ.'
      );
    }

    this.email =
      normalizedEmail;
  }
}

module.exports =
  RequestPasswordResetCommand;