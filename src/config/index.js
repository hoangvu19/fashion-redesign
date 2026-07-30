const app =
  require('./app.config');

const database =
  require('./database.config');

const redis =
  require('./redis.config');

const queue =
  require('./queue.config');

const jwt =
  require('./jwt.config');

const cors =
  require('./cors.config');

const rateLimit =
  require('./rate-limit.config');

const cache =
  require('./cache.config');

const storage =
  require('./storage.config');

const backup =
  require('./backup.config');

const logger =
  require('./logger.config');

const mail =
  require('./mail.config');

const security =
  require('./security.config');

module.exports =
  Object.freeze({
    app,
    database,
    redis,
    queue,
    jwt,
    cors,
    rateLimit,
    cache,
    storage,
    backup,
    logger,
    mail,
    security
  });