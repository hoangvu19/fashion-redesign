const express = require('express');

module.exports = function createFavoriteRouter(controller, authenticate) {
  const router = express.Router();
  router.use(authenticate);
  router.get('/', controller.list);
  router.post('/:productId', controller.add);
  router.delete('/:productId', controller.remove);
  return router;
};
