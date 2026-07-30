const {
  getString,
  getNumber
} = require('./env');

const appConfig =
  Object.freeze({
    name:
      getString(
        'APP_NAME',
        'ZanyShop'
      ),

    environment:
      getString(
        'NODE_ENV',
        'development'
      ),

    host:
      getString(
        'APP_HOST',
        'localhost'
      ),

    port:
      getNumber(
        'APP_PORT',
        5000
      ),

    apiPrefix:
      getString(
        'API_PREFIX',
        '/api/v1'
      ),

    timezone:
      getString(
        'APP_TIMEZONE',
        'Asia/Ho_Chi_Minh'
      ),

    frontendUrl:
      getString(
        'FRONTEND_URL',
        'http://localhost:5173'
      )
  });

module.exports =
  appConfig;
