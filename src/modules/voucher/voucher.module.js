const SqlVoucherRepository = require('./infrastructure/SqlVoucherRepository');
const VoucherController = require('./presentation/voucher.controller');
const createVoucherRouter = require('./presentation/voucher.routes');

module.exports = function registerVoucherModule(container) {
  const repository = new SqlVoucherRepository(
    container.resolve('queryExecutor')
  );
  const controller = new VoucherController(repository);
  const router = createVoucherRouter(
    controller,
    container.resolve('authenticate')
  );
  container.register('voucherRepository', repository);
  container.register('voucherController', controller);
  container.register('voucherRouter', router);
  return { repository, controller, router };
};
