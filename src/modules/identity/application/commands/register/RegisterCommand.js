const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

const PasswordPolicy = require(
  '../../../domain/policies/PasswordPolicy'
);

class RegisterCommand {
  constructor({
    fullName,
    email,
    phoneNumber,
    password,
    confirmPassword
  } = {}) {
    this.fullName =
      RegisterCommand.normalizeFullName(
        fullName
      );

    this.email =
      RegisterCommand.normalizeEmail(
        email
      );

    this.phoneNumber =
      RegisterCommand.normalizePhone(
        phoneNumber
      );

    this.password =
      PasswordPolicy.assert(
        password
      );

    if (
      this.password !==
      String(confirmPassword || '')
    ) {
      throw new ValidationError(
        'Xác nhận mật khẩu không khớp.'
      );
    }
  }

  static normalizeFullName(value) {
    const fullName =
      String(value || '')
        .trim()
        .replace(/\s+/g, ' ');

    if (
      fullName.length < 2 ||
      fullName.length > 100
    ) {
      throw new ValidationError(
        'Họ và tên phải có từ 2 đến 100 ký tự.'
      );
    }

    return fullName;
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

  static normalizePhone(value) {
    const phoneNumber =
      String(value || '')
        .trim()
        .replace(
          /[\s().-]/g,
          ''
        );

    if (
      !/^\+?[0-9]{9,15}$/
        .test(phoneNumber)
    ) {
      throw new ValidationError(
        'Số điện thoại phải có từ 9 đến 15 chữ số.'
      );
    }

    return phoneNumber;
  }
}

module.exports =
  RegisterCommand;