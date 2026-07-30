const sql = require('mssql');
const NotFoundError = require(
  '../../../shared/domain/errors/NotFoundError'
);

const listSql = `
SELECT
  notification.id_notification AS id,
  notification.title_notification AS title,
  notification.body_notification AS body,
  notification.notification_type AS type,
  notification.id_reference AS referenceId,
  notification.created_at AS createdAt,
  CAST(ISNULL(user_notification.is_read, 0) AS BIT) AS isRead,
  user_notification.read_at AS readAt,
  COUNT_BIG(*) OVER() AS totalCount,
  SUM(CASE WHEN ISNULL(user_notification.is_read, 0) = 0 THEN 1 ELSE 0 END)
    OVER() AS unreadCount
FROM dbo.user_notifications AS user_notification
INNER JOIN dbo.notifications AS notification
  ON notification.id_notification = user_notification.id_notification
WHERE user_notification.id_user = @userId
ORDER BY notification.created_at DESC, notification.id_notification DESC
OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY;
`;

const markSql = `
UPDATE user_notification
SET
  is_read = @isRead,
  read_at = CASE WHEN @isRead = 1 THEN GETDATE() ELSE NULL END
OUTPUT inserted.id_notification AS notificationId,
  CAST(inserted.is_read AS BIT) AS isRead,
  inserted.read_at AS readAt
FROM dbo.user_notifications AS user_notification
WHERE user_notification.id_user = @userId
  AND user_notification.id_notification = @notificationId;
`;

const readAllSql = `
UPDATE dbo.user_notifications
SET is_read = 1, read_at = GETDATE()
OUTPUT inserted.id_notification AS notificationId
WHERE id_user = @userId
  AND ISNULL(is_read, 0) = 0;
`;

class SqlNotificationRepository {
  constructor(queryExecutor) {
    this.queryExecutor = queryExecutor;
  }

  userParameter(userId) {
    return { value: userId, type: sql.BigInt };
  }

  async list({ userId, page, pageSize }) {
    const rows = await this.queryExecutor.many(listSql, {
      userId: this.userParameter(userId),
      offset: { value: (page - 1) * pageSize, type: sql.Int },
      pageSize: { value: pageSize, type: sql.Int }
    });
    return {
      items: rows.map(({ totalCount, unreadCount, ...item }) => item),
      unreadCount: Number(rows[0]?.unreadCount || 0),
      pagination: {
        page,
        pageSize,
        total: Number(rows[0]?.totalCount || 0)
      }
    };
  }

  async setRead({ userId, notificationId, isRead }) {
    const result = await this.queryExecutor.first(markSql, {
      userId: this.userParameter(userId),
      notificationId: { value: notificationId, type: sql.BigInt },
      isRead: { value: isRead, type: sql.Bit }
    });
    if (!result) {
      throw new NotFoundError(
        'Không tìm thấy thông báo.',
        'NOTIFICATION_NOT_FOUND'
      );
    }
    return result;
  }

  async readAll(userId) {
    const rows = await this.queryExecutor.many(readAllSql, {
      userId: this.userParameter(userId)
    });
    return { updatedCount: rows.length };
  }
}

module.exports = SqlNotificationRepository;
