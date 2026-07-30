const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

const PasswordPolicy = require(
  '../../../domain/policies/PasswordPolicy'
);

class ResetPasswordCommand {
  constructor({
    email,
    otp,
    newPassword,
    confirmPassword
  } = {}) {
    this.email =
      ResetPasswordCommand
        .normalizeEmail(
          email
        );

    this.otp =
      String(otp || '')
        .trim();

    if (
      !/^\d{6}$/.test(
        this.otp
      )
    ) {
      throw new ValidationError(
        'Mã OTP phải gồm đúng 6 chữ số.'
      );
    }

    this.newPassword =
      PasswordPolicy.assert(
        newPassword
      );

    if (
      this.newPassword !==
      String(confirmPassword || '')
    ) {
      throw new ValidationError(
        'Xác nhận mật khẩu mới không khớp.'
      );
    }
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
}

module.exports =
  ResetPasswordCommand;