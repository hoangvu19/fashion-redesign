const {
  getNumber
} = require('./env');

const cacheConfig =
  Object.freeze({
    homeTtlSeconds:
      getNumber(
        'CACHE_HOME_TTL_SECONDS',
        300
      ),

    productTtlSeconds:
      getNumber(
        'CACHE_PRODUCT_TTL_SECONDS',
        600
      ),

    categoryTtlSeconds:
      getNumber(
        'CACHE_CATEGORY_TTL_SECONDS',
        1800
      ),

    permissionTtlSeconds:
      getNumber(
        'CACHE_PERMISSION_TTL_SECONDS',
        300
      )
  });

module.exports =
  cacheConfig;
