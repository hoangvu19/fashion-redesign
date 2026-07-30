const {
  getString,
  getNumber
} = require('./env');

const queueConfig =
  Object.freeze({
    prefix:
      getString(
        'QUEUE_PREFIX',
        'zanyshop'
      ),

    defaultAttempts:
      getNumber(
        'QUEUE_DEFAULT_ATTEMPTS',
        3
      ),

    backoffDelayMs:
      getNumber(
        'QUEUE_BACKOFF_DELAY_MS',
        5000
      )
  });

module.exports =
  queueConfig;
