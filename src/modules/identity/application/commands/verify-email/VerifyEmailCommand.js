const ValidationError =
  require(
    '../../../../../shared/domain/errors/ValidationError'
  );

class VerifyEmailCommand {
  constructor({
    email,
    otp
  } = {}) {
    this.email =
      String(email || '')
        .trim()
        .toLowerCase();

    this.otp =
      String(otp || '')
        .trim();

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/
        .test(this.email)
    ) {
      throw new ValidationError(
        'Email không hợp lệ.'
      );
    }

    if (
      !/^\d{6}$/.test(
        this.otp
      )
    ) {
      throw new ValidationError(
        'Mã OTP phải gồm đúng 6 chữ số.'
      );
    }
  }
}

module.exports =
  VerifyEmailCommand;