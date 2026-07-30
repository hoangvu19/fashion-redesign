const {
  getString
} = require('./env');

const loggerConfig =
  Object.freeze({
    level:
      getString(
        'LOG_LEVEL',
        'info'
      ),

    directory:
      getString(
        'LOG_DIRECTORY',
        'logs'
      ),

    maxFiles:
      getString(
        'LOG_MAX_FILES',
        '14d'
      ),

    maxSize:
      getString(
        'LOG_MAX_SIZE',
        '20m'
      )
  });

module.exports =
  loggerConfig;
