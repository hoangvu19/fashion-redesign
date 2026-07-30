const express = require('express');

function createHomeRouter(
  homeController
) {
  if (!homeController) {
    throw new TypeError(
      'createHomeRouter yêu cầu homeController.'
    );
  }

  const router =
    express.Router();

  router.get(
    '/',
    homeController.getHomePage
  );

  return router;
}

module.exports =
  createHomeRouter;