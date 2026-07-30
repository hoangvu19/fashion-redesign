const {
  getNumber
} = require('./env');

const rateLimitConfig =
  Object.freeze({
    windowMs:
      getNumber(
        'RATE_LIMIT_WINDOW_MS',
        900000
      ),

    maxRequests:
      getNumber(
        'RATE_LIMIT_MAX_REQUESTS',
        100
      )
  });

module.exports =
  rateLimitConfig;
