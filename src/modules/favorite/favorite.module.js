const SqlFavoriteRepository = require('./infrastructure/SqlFavoriteRepository');
const FavoriteController = require('./presentation/favorite.controller');
const createFavoriteRouter = require('./presentation/favorite.routes');

module.exports = function registerFavoriteModule(container) {
  const repository = new SqlFavoriteRepository(
    container.resolve('queryExecutor'),
    container.resolve('transactionManager')
  );
  const controller = new FavoriteController(repository);
  const router = createFavoriteRouter(
    controller,
    container.resolve('authenticate')
  );
  container.register('favoriteRepository', repository);
  container.register('favoriteController', controller);
  container.register('favoriteRouter', router);
  return { repository, controller, router };
};
