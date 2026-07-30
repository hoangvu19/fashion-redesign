const express =
  require('express');

function createAuthRouter(
  authController,
  authenticate
) {
  const router =
    express.Router();

  router.post(
    '/register',
    authController.register
  );

  router.post(
    '/verify-email',
    authController.verifyEmail
  );

  router.post(
    '/login',
    authController.login
  );

  router.post(
    '/forgot-password',
    authController
      .requestPasswordReset
  );

  router.post(
    '/reset-password',
    authController.resetPassword
  );

  router.get(
    '/me',
    authenticate,
    authController.getCurrentUser
  );

  return router;
}

module.exports =
  createAuthRouter;