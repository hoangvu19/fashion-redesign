const GetHomePageQuery = require(
  '../../application/queries/get-home-page/GetHomePageQuery'
);

const {
  presentHomePage
} = require(
  './home.presenter'
);

class HomeController {
  constructor(queryBus) {
    if (!queryBus) {
      throw new TypeError(
        'HomeController yêu cầu queryBus.'
      );
    }

    this.queryBus =
      queryBus;

    this.getHomePage =
      this.getHomePage.bind(this);
  }

  async getHomePage(
    request,
    response,
    next
  ) {
    try {
      const query =
        new GetHomePageQuery({
          limit:
            request.query.limit,

          sectionLimit:
            request.query.sectionLimit,

          categoryLimit:
            request.query.categoryLimit,

          vendorLimit:
            request.query.vendorLimit
        });

      const result =
        await this.queryBus.execute(
          query
        );

      return response
        .status(200)
        .json(
          presentHomePage(result)
        );
    }
    catch (error) {
      return next(error);
    }
  }
}

module.exports =
  HomeController;