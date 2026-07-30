const SqlNotificationRepository = require(
  './infrastructure/SqlNotificationRepository'
);
const NotificationController = require(
  './presentation/notification.controller'
);
const createNotificationRouter = require(
  './presentation/notification.routes'
);

module.exports = function registerNotificationModule(container) {
  const repository = new SqlNotificationRepository(
    container.resolve('queryExecutor')
  );
  const controller = new NotificationController(repository);
  const router = createNotificationRouter(
    controller,
    container.resolve('authenticate')
  );
  container.register('notificationRepository', repository);
  container.register('notificationController', controller);
  container.register('notificationRouter', router);
  return { repository, controller, router };
};
