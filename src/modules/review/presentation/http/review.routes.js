const express = require('express');

function createReviewRouter(
  reviewController,
  authenticate
) {
  if (!reviewController) {
    throw new TypeError(
      'createReviewRouter yêu cầu reviewController.'
    );
  }

  if (
    typeof authenticate !==
    'function'
  ) {
    throw new TypeError(
      'createReviewRouter yêu cầu authenticate middleware.'
    );
  }

  const router =
    express.Router();

  router.get(
    '/:productId/reviews',
    reviewController
      .getProductReviews
  );

  router.post(
    '/:productId/reviews',
    authenticate,
    reviewController
      .createProductReview
  );

  return router;
}

module.exports =
  createReviewRouter;