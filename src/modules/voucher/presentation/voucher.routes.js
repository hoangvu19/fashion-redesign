const express = require('express');

module.exports = function createVoucherRouter(controller, authenticate) {
  const router = express.Router();
  router.get('/', authenticate, controller.list);
  return router;
};
