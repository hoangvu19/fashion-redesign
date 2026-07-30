const {
  getString,
  getNumber
} = require('./env');

const backupConfig =
  Object.freeze({
    directory:
      getString(
        'BACKUP_DIRECTORY',
        'database/backups'
      ),

    retentionDays:
      getNumber(
        'BACKUP_RETENTION_DAYS',
        30
      ),

    timezone:
      getString(
        'BACKUP_TIMEZONE',
        'Asia/Ho_Chi_Minh'
      ),

    fullCron:
      getString(
        'BACKUP_FULL_CRON',
        '0 0 * * *'
      ),

    verifyCron:
      getString(
        'BACKUP_VERIFY_CRON',
        '30 0 * * *'
      )
  });

module.exports =
  backupConfig;
