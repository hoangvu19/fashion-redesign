const express = require('express');

function createCartRouter(
  cartController,
  authenticate
) {
  if (!cartController) {
    throw new TypeError(
      'createCartRouter yêu cầu cartController.'
    );
  }

  if (
    typeof authenticate !==
    'function'
  ) {
    throw new TypeError(
      'createCartRouter yêu cầu authenticate middleware.'
    );
  }

  const router =
    express.Router();

  router.get(
    '/',
    authenticate,
    cartController.getCurrentCart
  );

  router.post(
    '/items',
    authenticate,
    cartController.addCartItem
  );

  router.patch(
    '/items/:cartItemId',
    authenticate,
    cartController.updateCartItemQuantity
  );
  router.delete(
    '/items/:cartItemId',
    authenticate,
    cartController.removeCartItem
  );

  return router;
}

module.exports =
  createCartRouter;