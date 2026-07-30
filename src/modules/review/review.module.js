const GetProductReviewsQuery =
  require(
    './application/queries/get-product-reviews/GetProductReviewsQuery'
  );

const GetProductReviewsHandler =
  require(
    './application/queries/get-product-reviews/GetProductReviewsHandler'
  );

const CreateProductReviewCommand =
  require(
    './application/commands/create-product-review/CreateProductReviewCommand'
  );

const CreateProductReviewHandler =
  require(
    './application/commands/create-product-review/CreateProductReviewHandler'
  );

const SqlReviewReadRepository =
  require(
    './infrastructure/persistence/repositories/SqlReviewReadRepository'
  );

const SqlReviewWriteRepository =
  require(
    './infrastructure/persistence/repositories/SqlReviewWriteRepository'
  );

const ReviewController =
  require(
    './presentation/http/review.controller'
  );

const createReviewRouter =
  require(
    './presentation/http/review.routes'
  );

function registerReviewModule(
  container
) {
  if (!container) {
    throw new TypeError(
      'registerReviewModule yêu cầu container.'
    );
  }

  const queryExecutor =
    container.resolve(
      'queryExecutor'
    );

  const transactionManager =
    container.resolve(
      'transactionManager'
    );

  const queryBus =
    container.resolve(
      'queryBus'
    );

  const commandBus =
    container.resolve(
      'commandBus'
    );

  const authenticate =
    container.resolve(
      'authenticate'
    );

  const reviewReadRepository =
    new SqlReviewReadRepository(
      queryExecutor
    );

  const reviewWriteRepository =
    new SqlReviewWriteRepository(
      queryExecutor,
      transactionManager
    );

  const getProductReviewsHandler =
    new GetProductReviewsHandler(
      reviewReadRepository
    );

  const createProductReviewHandler =
    new CreateProductReviewHandler(
      reviewReadRepository,
      reviewWriteRepository
    );

  queryBus.register(
    GetProductReviewsQuery.name,
    getProductReviewsHandler
  );

  commandBus.register(
    CreateProductReviewCommand.name,
    createProductReviewHandler
  );

  const reviewController =
    new ReviewController(
      queryBus,
      commandBus
    );

  const reviewRouter =
    createReviewRouter(
      reviewController,
      authenticate
    );

  container.register(
    'reviewReadRepository',
    reviewReadRepository
  );

  container.register(
    'reviewWriteRepository',
    reviewWriteRepository
  );

  container.register(
    'getProductReviewsHandler',
    getProductReviewsHandler
  );

  container.register(
    'createProductReviewHandler',
    createProductReviewHandler
  );

  container.register(
    'reviewController',
    reviewController
  );

  container.register(
    'reviewRouter',
    reviewRouter
  );

  return {
    reviewReadRepository,
    reviewWriteRepository,
    getProductReviewsHandler,
    createProductReviewHandler,
    reviewController,
    reviewRouter
  };
}

module.exports =
  registerReviewModule;