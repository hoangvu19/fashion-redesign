const crypto = require('node:crypto');

class OtpService {
  constructor({
    otpLength = 6,
    pepper
  } = {}) {
    const parsedLength =
      Number(otpLength);

    if (
      !Number.isInteger(parsedLength) ||
      parsedLength !== 6
    ) {
      throw new TypeError(
        'OTP hiện tại phải có đúng 6 chữ số.'
      );
    }

    if (
      !pepper ||
      String(pepper).length < 32
    ) {
      throw new TypeError(
        'OTP pepper phải có ít nhất 32 ký tự.'
      );
    }

    this.otpLength =
      parsedLength;

    this.pepper =
      String(pepper);
  }

  generate() {
    const maximum =
      10 ** this.otpLength;

    return crypto
      .randomInt(0, maximum)
      .toString()
      .padStart(
        this.otpLength,
        '0'
      );
  }

  hash({
    email,
    otp
  }) {
    const normalizedEmail =
      String(email || '')
        .trim()
        .toLowerCase();

    return crypto
      .createHmac(
        'sha256',
        this.pepper
      )
      .update(
        `${normalizedEmail}:${String(otp || '')}`,
        'utf8'
      )
      .digest('hex');
  }

  verify({
    email,
    otp,
    expectedHash
  }) {
    const actualHash =
      this.hash({
        email,
        otp
      });

    const actualBuffer =
      Buffer.from(
        actualHash,
        'hex'
      );

    const expectedBuffer =
      Buffer.from(
        String(expectedHash || ''),
        'hex'
      );

    if (
      actualBuffer.length === 0 ||
      actualBuffer.length !==
        expectedBuffer.length
    ) {
      return false;
    }

    return crypto.timingSafeEqual(
      actualBuffer,
      expectedBuffer
    );
  }
}

module.exports =
  OtpService;