const {
  getString,
  getNumber,
  getList
} = require('./env');

const storageConfig =
  Object.freeze({
    provider:
      getString(
        'STORAGE_PROVIDER',
        'local'
      ),

    localPath:
      getString(
        'STORAGE_LOCAL_PATH',
        'storage/uploads'
      ),

    maxUploadSizeMb:
      getNumber(
        'MAX_UPLOAD_SIZE_MB',
        5
      ),

    allowedMimeTypes:
      getList(
        'ALLOWED_UPLOAD_MIME_TYPES',
        [
          'image/jpeg',
          'image/png',
          'image/webp'
        ]
      )
  });

module.exports =
  storageConfig;
