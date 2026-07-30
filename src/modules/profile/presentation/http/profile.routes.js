const express = require('express');

function createProfileRouter(
  profileController,
  authenticate
) {
  if (!profileController) {
    throw new TypeError(
      'createProfileRouter yêu cầu profileController.'
    );
  }

  if (
    typeof authenticate !==
    'function'
  ) {
    throw new TypeError(
      'createProfileRouter yêu cầu authenticate middleware.'
    );
  }

  const router =
    express.Router();

  router.get(
    '/',
    authenticate,
    profileController.getProfile
  );

  router.patch(
    '/',
    authenticate,
    profileController.updateProfile
  );

  return router;
}

module.exports =
  createProfileRouter;