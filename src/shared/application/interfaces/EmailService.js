class EmailService {
  async verifyConnection() {
    throw new Error(
      `${this.constructor.name}.verifyConnection() chưa được triển khai.`
    );
  }

  async send(_message) {
    throw new Error(
      `${this.constructor.name}.send() chưa được triển khai.`
    );
  }

  async sendVerificationOtp(
    _data
  ) {
    throw new Error(
      `${this.constructor.name}.sendVerificationOtp() chưa được triển khai.`
    );
  }

  async sendPasswordResetOtp(
    _data
  ) {
    throw new Error(
      `${this.constructor.name}.sendPasswordResetOtp() chưa được triển khai.`
    );
  }
}

module.exports =
  EmailService;