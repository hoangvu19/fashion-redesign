const {
  getList,
  getBoolean
} = require('./env');

const corsConfig =
  Object.freeze({
    allowedHosts:
      getList(
        'CORS_ALLOWED_HOSTS',
        [
          'localhost',
          '127.0.0.1'
        ]
      ),

    allowedProtocols:
      getList(
        'CORS_ALLOWED_PROTOCOLS',
        [
          'http',
          'https'
        ]
      ),

    allowAnyLocalhostPort:
      getBoolean(
        'CORS_ALLOW_ANY_LOCALHOST_PORT',
        true
      ),

    allowedOrigins:
      getList(
        'CORS_ALLOWED_ORIGINS',
        []
      ),

    credentials:
      getBoolean(
        'CORS_ALLOW_CREDENTIALS',
        true
      )
  });

module.exports =
  corsConfig;
