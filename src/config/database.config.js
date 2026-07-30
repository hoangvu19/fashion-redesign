const {
  getString,
  getRequiredString,
  getNumber,
  getBoolean
} = require('./env');

const instanceName =
  getString(
    'DB_INSTANCE',
    ''
  );

const databaseConfig = {
  server:
    getRequiredString(
      'DB_SERVER'
    ),

  database:
    getRequiredString(
      'DB_DATABASE'
    ),

  user:
    getRequiredString(
      'DB_USERNAME'
    ),

  password:
    getRequiredString(
      'DB_PASSWORD'
    ),

  connectionTimeout:
    getNumber(
      'DB_CONNECTION_TIMEOUT_MS',
      15000
    ),

  requestTimeout:
    getNumber(
      'DB_REQUEST_TIMEOUT_MS',
      30000
    ),

  pool: {
    min:
      getNumber(
        'DB_POOL_MIN',
        0
      ),

    max:
      getNumber(
        'DB_POOL_MAX',
        20
      ),

    idleTimeoutMillis:
      getNumber(
        'DB_POOL_IDLE_TIMEOUT_MS',
        30000
      )
  },

  options: {
    encrypt:
      getBoolean(
        'DB_ENCRYPT',
        false
      ),

    trustServerCertificate:
      getBoolean(
        'DB_TRUST_SERVER_CERTIFICATE',
        true
      ),

    enableArithAbort:
      true
  }
};

if (instanceName) {
  databaseConfig
    .options
    .instanceName =
      instanceName;
}
else {
  databaseConfig.port =
    getNumber(
      'DB_PORT',
      1433
    );
}

module.exports =
  databaseConfig;
