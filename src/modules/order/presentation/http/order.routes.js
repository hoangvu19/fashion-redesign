const express = require('express');

function createOrderRouter(
  orderController,
  authenticate
) {
  if (
    !orderController ||
    typeof orderController
      .createOrder !==
      'function'
  ) {
    throw new TypeError(
      'createOrderRouter yêu cầu orderController hợp lệ.'
    );
  }

  if (
    typeof authenticate !==
    'function'
  ) {
    throw new TypeError(
      'createOrderRouter yêu cầu authenticate middleware.'
    );
  }

  const router =
    express.Router();

  router.get(
    '/',
    authenticate,
    orderController.listOrders
  );

  router.get(
    '/:orderId',
    authenticate,
    orderController.getOrderDetail
  );

  router.post(
    '/',
    authenticate,
    orderController.createOrder
  );

  return router;
}

module.exports =
  createOrderRouter;
