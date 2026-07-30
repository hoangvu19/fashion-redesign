function toNumber(
  value,
  fallback = 0
) {
  const number =
    Number(value);

  return Number.isFinite(number)
    ? number
    : fallback;
}

function presentProduct(row) {
  const price =
    toNumber(row.price);

  return {
    id:
      String(row.id),

    name:
      row.name,

    segment:
      row.segment,

    description:
      row.description || null,

    imageUrl:
      row.imageUrl || null,

    price,

    originalPrice:
      toNumber(
        row.originalPrice,
        price
      ),

    discountPercent:
      toNumber(
        row.discountPercent
      ),

    sold:
      toNumber(row.sold),

    rating:
      toNumber(row.rating),

    reviewCount:
      toNumber(
        row.reviewCount
      ),

    category: {
      id:
        String(row.categoryId),

      name:
        row.categoryName,

      slug:
        row.categorySlug
    },

    vendor: {
      id:
        String(row.vendorId),

      name:
        row.vendorName,

      slug:
        row.vendorSlug,

      city:
        row.vendorCity || null,

      rating:
        toNumber(
          row.vendorRating
        ),

      logoUrl:
        row.vendorLogoUrl || null
    },

    brand:
      null,

    createdAt:
      row.createdAt || null
  };
}

function presentHomePage(result) {
  return {
    success: true,

    data: {
      banners:
        result.banners.map(
          banner => ({
            id:
              String(banner.id),

            title:
              banner.title || null,

            imageUrl:
              banner.imageUrl,

            mobileImageUrl:
              banner.mobileImageUrl ||
              banner.imageUrl,

            altText:
              banner.altText ||
              banner.title ||
              'Banner ZanyShop',

            redirectUrl:
              banner.redirectUrl || null,

            sortOrder:
              toNumber(
                banner.sortOrder
              )
          })
        ),

      categories:
        result.categories.map(
          category => ({
            id:
              String(category.id),

            parentId:
              category.parentId === null
                ? null
                : String(
                    category.parentId
                  ),

            name:
              category.name,

            slug:
              category.slug,

            accentColor:
              category.accentColor ||
              null,

            imageUrl:
              category.imageUrl ||
              null,

            displayOrder:
              toNumber(
                category.displayOrder
              )
          })
        ),

      sections: {
        recommendedProducts:
          result.sections
            .recommendedProducts
            .map(presentProduct),

        newestProducts:
          result.sections
            .newestProducts
            .map(presentProduct),

        bestSellerProducts:
          result.sections
            .bestSellerProducts
            .map(presentProduct),

        saleProducts:
          result.sections
            .saleProducts
            .map(presentProduct),

        trendingProducts:
          result.sections
            .trendingProducts
            .map(presentProduct)
      },

      featuredVendors:
        result.featuredVendors.map(
          vendor => ({
            id:
              String(vendor.id),

            name:
              vendor.name,

            slug:
              vendor.slug,

            city:
              vendor.city || null,

            rating:
              toNumber(
                vendor.rating
              ),

            logoUrl:
              vendor.logoUrl || null,

            activeProductCount:
              toNumber(
                vendor.activeProductCount
              ),

            productCount:
              toNumber(
                vendor.activeProductCount
              ),

            totalSold:
              toNumber(
                vendor.totalSold
              )
          })
        )
    }
  };
}

module.exports = {
  presentHomePage
};