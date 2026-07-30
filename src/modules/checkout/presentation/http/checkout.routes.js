const express = require('express');

function createCheckoutRouter(
  checkoutController,
  authenticate
) {
  if (!checkoutController) {
    throw new TypeError(
      'createCheckoutRouter yêu cầu checkoutController.'
    );
  }

  if (
    typeof checkoutController
      .getSummary !==
    'function'
  ) {
    throw new TypeError(
      'checkoutController thiếu method getSummary().'
    );
  }

  if (
    typeof authenticate !==
    'function'
  ) {
    throw new TypeError(
      'createCheckoutRouter yêu cầu authenticate middleware.'
    );
  }

  const router =
    express.Router();

  router.get(
    '/summary',
    authenticate,
    checkoutController.getSummary
  );

  return router;
}

module.exports =
  createCheckoutRouter;