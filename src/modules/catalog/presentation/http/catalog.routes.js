const express = require('express');

function createCatalogRouter(
  catalogController
) {
  if (!catalogController) {
    throw new TypeError(
      'createCatalogRouter yêu cầu catalogController.'
    );
  }

  const router =
    express.Router();

  router.get(
    '/',
    catalogController.getCatalogPage
  );

  router.get(
    '/products',
    catalogController.getCatalogPage
  );

  router.get(
    '/products/:productId',
    catalogController.getProductDetail
  );

  router.get(
    '/:productId',
    catalogController.getProductDetail
  );

  return router;
}

module.exports =
  createCatalogRouter;