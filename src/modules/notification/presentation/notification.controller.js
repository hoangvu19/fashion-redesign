const ValidationError = require(
  '../../../shared/domain/errors/ValidationError'
);

function positiveInteger(value, field, fallback, maximum = null) {
  const number = Number(value ?? fallback);
  if (
    !Number.isSafeInteger(number) ||
    number <= 0 ||
    (maximum && number > maximum)
  ) {
    throw new ValidationError(`${field} không hợp lệ.`);
  }
  return number;
}

class NotificationController {
  constructor(repository) {
    this.repository = repository;
    this.list = this.list.bind(this);
    this.markRead = this.markRead.bind(this);
    this.markUnread = this.markUnread.bind(this);
    this.readAll = this.readAll.bind(this);
  }

  async list(request, response, next) {
    try {
      const result = await this.repository.list({
        userId: request.user.id,
        page: positiveInteger(request.query.page, 'page', 1),
        pageSize: positiveInteger(request.query.pageSize, 'pageSize', 20, 50)
      });
      return response.status(200).json({ success: true, data: result });
    } catch (error) {
      return next(error);
    }
  }

  async setRead(request, response, next, isRead) {
    try {
      const result = await this.repository.setRead({
        userId: positiveInteger(request.user.id, 'userId'),
        notificationId: positiveInteger(
          request.params.notificationId,
          'notificationId'
        ),
        isRead
      });
      return response.status(200).json({ success: true, data: result });
    } catch (error) {
      return next(error);
    }
  }

  markRead(request, response, next) {
    return this.setRead(request, response, next, true);
  }

  markUnread(request, response, next) {
    return this.setRead(request, response, next, false);
  }

  async readAll(request, response, next) {
    try {
      const result = await this.repository.readAll(
        positiveInteger(request.user.id, 'userId')
      );
      return response.status(200).json({ success: true, data: result });
    } catch (error) {
      return next(error);
    }
  }
}

module.exports = NotificationController;
