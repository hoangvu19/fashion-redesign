const ValidationError =
  require(
    '../../../../../shared/domain/errors/ValidationError'
  );

class LoginCommand {
  constructor({
    email,
    password
  } = {}) {
    this.email =
      LoginCommand.normalizeEmail(
        email
      );

    this.password =
      LoginCommand.normalizePassword(
        password
      );
  }

  static normalizeEmail(value) {
    const email =
      String(value || '')
        .trim()
        .toLowerCase();

    if (
      !email ||
      email.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(email)
    ) {
      throw new ValidationError(
        'Email không hợp lệ.'
      );
    }

    return email;
  }

  static normalizePassword(value) {
    const password =
      String(value || '');

    if (
      password.length < 6 ||
      password.length > 128
    ) {
      throw new ValidationError(
        'Mật khẩu phải có từ 6 đến 128 ký tự.'
      );
    }

    return password;
  }
}

module.exports =
  LoginCommand;
