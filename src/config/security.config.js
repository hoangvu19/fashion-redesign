const {
  getString,
  getNumber
} = require('./env');

function getRequiredEither(
  primaryName,
  fallbackName
) {
  const value =
    getString(
      primaryName,
      getString(
        fallbackName,
        ''
      )
    );

  if (!value) {
    throw new Error(
      `Thiếu biến môi trường ${primaryName} ` +
      `hoặc ${fallbackName}.`
    );
  }

  if (value.length < 32) {
    throw new Error(
      `${primaryName} phải có ít nhất 32 ký tự.`
    );
  }

  return value;
}

function getInteger(
  name,
  defaultValue,
  minimum,
  maximum
) {
  const value =
    getNumber(
      name,
      defaultValue
    );

  if (
    !Number.isInteger(value) ||
    value < minimum ||
    value > maximum
  ) {
    throw new Error(
      `${name} phải là số nguyên từ ` +
      `${minimum} đến ${maximum}.`
    );
  }

  return value;
}

const securityConfig =
  Object.freeze({
    passwordHashRounds:
      getInteger(
        'PASSWORD_HASH_ROUNDS',
        getNumber(
          'BCRYPT_ROUNDS',
          12
        ),
        10,
        15
      ),

    emailVerification:
      Object.freeze({
        otpLength:
          getInteger(
            'EMAIL_VERIFICATION_OTP_LENGTH',
            6,
            6,
            6
          ),

        expiresMinutes:
          getInteger(
            'EMAIL_VERIFICATION_OTP_EXPIRES_MINUTES',
            10,
            1,
            60
          ),

        resendSeconds:
          getInteger(
            'EMAIL_VERIFICATION_RESEND_SECONDS',
            60,
            30,
            3600
          ),

        maxAttempts:
          getInteger(
            'EMAIL_VERIFICATION_MAX_ATTEMPTS',
            5,
            1,
            10
          ),

        maxResendsPerDay:
          getInteger(
            'EMAIL_VERIFICATION_MAX_RESENDS_PER_DAY',
            5,
            1,
            20
          ),

        pepper:
          getRequiredEither(
            'EMAIL_VERIFICATION_OTP_PEPPER',
            'OTP_HASH_PEPPER'
          )
      }),

    passwordReset:
      Object.freeze({
        otpLength:
          getInteger(
            'PASSWORD_RESET_OTP_LENGTH',
            6,
            6,
            6
          ),

        expiresMinutes:
          getInteger(
            'PASSWORD_RESET_OTP_EXPIRES_MINUTES',
            10,
            1,
            60
          ),

        maxAttempts:
          getInteger(
            'PASSWORD_RESET_OTP_MAX_ATTEMPTS',
            getNumber(
              'PASSWORD_RESET_MAX_ATTEMPTS',
              5
            ),
            1,
            10
          ),

        pepper:
          getRequiredEither(
            'PASSWORD_RESET_OTP_PEPPER',
            'OTP_HASH_PEPPER'
          )
      })
  });

module.exports =
  securityConfig;