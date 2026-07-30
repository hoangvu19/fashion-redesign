const ValidationError = require(
  '../../../../shared/domain/errors/ValidationError'
);

class PasswordPolicy {
  static assert(password) {
    const value =
      String(password || '');

    const violations = [];

    if (
      value.length < 8 ||
      value.length > 128
    ) {
      violations.push(
        'Mật khẩu phải có từ 8 đến 128 ký tự.'
      );
    }

    if (!/[a-z]/.test(value)) {
      violations.push(
        'Mật khẩu phải có ít nhất một chữ thường.'
      );
    }

    if (!/[A-Z]/.test(value)) {
      violations.push(
        'Mật khẩu phải có ít nhất một chữ hoa.'
      );
    }

    if (!/[0-9]/.test(value)) {
      violations.push(
        'Mật khẩu phải có ít nhất một chữ số.'
      );
    }

    if (
      !/[^A-Za-z0-9]/.test(value)
    ) {
      violations.push(
        'Mật khẩu phải có ít nhất một ký tự đặc biệt.'
      );
    }

    if (violations.length > 0) {
      throw new ValidationError(
        violations[0],
        {
          violations
        }
      );
    }

    return value;
  }
}

module.exports =
  PasswordPolicy;