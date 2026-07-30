const GetCheckoutSummaryQuery = require(
  '../../application/queries/get-checkout-summary/GetCheckoutSummaryQuery'
);

const {
  presentCheckoutSummary
} = require(
  './checkout.presenter'
);

class CheckoutController {
  constructor(queryBus) {
    if (
      !queryBus ||
      typeof queryBus.execute !==
        'function'
    ) {
      throw new TypeError(
        'CheckoutController yêu cầu queryBus.'
      );
    }

    this.queryBus =
      queryBus;

    this.getSummary =
      this.getSummary.bind(this);
  }

  async getSummary(
    request,
    response,
    next
  ) {
    try {
      const query =
        new GetCheckoutSummaryQuery({
          userId:
            request.user.id
        });

      const result =
        await this.queryBus.execute(
          query
        );

      return response
        .status(200)
        .json({
          success: true,

          data:
            presentCheckoutSummary(
              result
            )
        });
    }
    catch (error) {
      return next(error);
    }
  }
}

module.exports =
  CheckoutController;