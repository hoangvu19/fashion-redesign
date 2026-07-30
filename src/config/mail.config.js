const {
  getString,
  getRequiredString,
  getNumber,
  getBoolean
} = require('./env');

const mailConfig = Object.freeze({
  driver:
    getString(
      'MAIL_DRIVER',
      'smtp'
    )
      .trim()
      .toLowerCase(),

  provider:
    getString(
      'MAIL_PROVIDER',
      'gmail'
    )
      .trim()
      .toLowerCase(),

  smtp: Object.freeze({
    host:
      getRequiredString(
        'MAIL_HOST'
      ),

    port:
      getNumber(
        'MAIL_PORT',
        587
      ),

    secure:
      getBoolean(
        'MAIL_SECURE',
        false
      ),

    requireTLS:
      getBoolean(
        'MAIL_REQUIRE_TLS',
        true
      ),

    username:
      getRequiredString(
        'MAIL_USERNAME'
      ),

    password:
      getRequiredString(
        'MAIL_PASSWORD'
      ),

    connectionTimeout:
      getNumber(
        'MAIL_CONNECTION_TIMEOUT_MS',
        10000
      ),

    greetingTimeout:
      getNumber(
        'MAIL_GREETING_TIMEOUT_MS',
        10000
      ),

    socketTimeout:
      getNumber(
        'MAIL_SOCKET_TIMEOUT_MS',
        20000
      )
  }),

  from: Object.freeze({
    name:
      getString(
        'MAIL_FROM_NAME',
        'ZanyShop'
      ),

    address:
      getRequiredString(
        'MAIL_FROM_ADDRESS'
      )
  }),

  verification: Object.freeze({
    otpLength:
      getNumber(
        'EMAIL_VERIFICATION_OTP_LENGTH',
        6
      ),

    expiresMinutes:
      getNumber(
        'EMAIL_VERIFICATION_OTP_EXPIRES_MINUTES',
        10
      ),

    resendSeconds:
      getNumber(
        'EMAIL_VERIFICATION_RESEND_SECONDS',
        60
      ),

    maxAttempts:
      getNumber(
        'EMAIL_VERIFICATION_MAX_ATTEMPTS',
        5
      ),

    maxResendsPerDay:
      getNumber(
        'EMAIL_VERIFICATION_MAX_RESENDS_PER_DAY',
        5
      )
  })
});

module.exports =
  mailConfig;