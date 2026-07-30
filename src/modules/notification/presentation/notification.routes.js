const express = require('express');

module.exports = function createNotificationRouter(controller, authenticate) {
  const router = express.Router();
  router.use(authenticate);
  router.get('/', controller.list);
  router.patch('/read-all', controller.readAll);
  router.patch('/:notificationId/read', controller.markRead);
  router.patch('/:notificationId/unread', controller.markUnread);
  return router;
};
