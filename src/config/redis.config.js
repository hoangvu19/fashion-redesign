const {
  getString,
  getNumber
} = require('./env');

const redisConfig =
  Object.freeze({
    host:
      getString(
        'REDIS_HOST',
        'localhost'
      ),

    port:
      getNumber(
        'REDIS_PORT',
        6379
      ),

    username:
      getString(
        'REDIS_USERNAME',
        ''
      ),

    password:
      getString(
        'REDIS_PASSWORD',
        ''
      ),

    database:
      getNumber(
        'REDIS_DATABASE',
        0
      ),

    keyPrefix:
      getString(
        'REDIS_KEY_PREFIX',
        'zanyshop'
      )
  });

module.exports =
  redisConfig;
