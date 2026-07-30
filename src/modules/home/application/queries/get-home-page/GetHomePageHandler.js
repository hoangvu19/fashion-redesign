class GetHomePageHandler {
  constructor(homeReadRepository) {
    if (!homeReadRepository) {
      throw new TypeError(
        'GetHomePageHandler yêu cầu homeReadRepository.'
      );
    }

    this.homeReadRepository =
      homeReadRepository;
  }

  async handle(query) {
    const {
      sectionLimit,
      categoryLimit,
      vendorLimit
    } = query;

    const [
      banners,
      categories,
      newestProducts,
      bestSellerProducts,
      saleProducts,
      trendingProducts,
      featuredVendors
    ] = await Promise.all([
      this.homeReadRepository
        .findActiveBanners(),

      this.homeReadRepository
        .findCategories(
          categoryLimit
        ),

      this.homeReadRepository
        .findNewestProducts(
          sectionLimit
        ),

      this.homeReadRepository
        .findBestSellerProducts(
          sectionLimit
        ),

      this.homeReadRepository
        .findSaleProducts(
          sectionLimit
        ),

      this.homeReadRepository
        .findTrendingProducts(
          sectionLimit
        ),

      this.homeReadRepository
        .findFeaturedVendors(
          vendorLimit
        )
    ]);

    return {
      banners,
      categories,

      sections: {
        recommendedProducts:
          trendingProducts.slice(
            0,
            sectionLimit
          ),

        newestProducts:
          newestProducts.slice(
            0,
            sectionLimit
          ),

        bestSellerProducts:
          bestSellerProducts.slice(
            0,
            sectionLimit
          ),

        saleProducts:
          saleProducts.slice(
            0,
            sectionLimit
          ),

        trendingProducts:
          trendingProducts.slice(
            0,
            sectionLimit
          )
      },

      featuredVendors:
        featuredVendors.slice(
          0,
          vendorLimit
        )
    };
  }
}

module.exports =
  GetHomePageHandler;