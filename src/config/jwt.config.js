const {
  getRequiredString,
  getString
} = require('./env');

const jwtConfig = {
  issuer:
    getString(
      'JWT_ISSUER',
      'zanyshop-api'
    ),

  audience:
    getString(
      'JWT_AUDIENCE',
      'zanyshop-client'
    ),

  access: {
    secret:
      getRequiredString(
        'JWT_ACCESS_SECRET'
      ),

    expiresIn:
      getString(
        'JWT_ACCESS_EXPIRES_IN',
        '15m'
      )
  },

  refresh: {
    secret:
      getRequiredString(
        'JWT_REFRESH_SECRET'
      ),

    expiresIn:
      getString(
        'JWT_REFRESH_EXPIRES_IN',
        '7d'
      )
  }
};

module.exports =
  jwtConfig;
