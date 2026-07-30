const CatalogPageResponseDto =
  require(
    '../dto/CatalogPageResponseDto'
  );

const ProductDetailResponseDto =
  require(
    '../dto/ProductDetailResponseDto'
  );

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

function calculateDiscount(
  price,
  originalPrice
) {
  if (
    originalPrice <= 0 ||
    originalPrice <= price
  ) {
    return 0;
  }

  return Number(
    (
      (
        originalPrice - price
      ) * 100 /
      originalPrice
    ).toFixed(2)
  );
}

class CatalogPageDtoMapper {
  static toCategory(row) {
    return {
      id:
        String(row.id),

      parentId:
        row.parentId === null
          ? null
          : String(row.parentId),

      name:
        row.name,

      slug:
        row.slug,

      accentColor:
        row.accentColor || null,

      productCount:
        toNumber(
          row.productCount
        )
    };
  }

  static toProductSummary(row) {
    const price =
      toNumber(row.price);

    const originalPrice =
      toNumber(
        row.originalPrice,
        price
      );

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

      originalPrice,

      discountPercent:
        calculateDiscount(
          price,
          originalPrice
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
          row.vendorLogoUrl ||
          null
      },

      brand:
        row.brandId === null ||
        row.brandId === undefined
          ? null
          : {
              id:
                String(row.brandId),

              name:
                row.brandName,

              slug:
                row.brandSlug,

              logoUrl:
                row.brandLogoUrl ||
                null
            },

      createdAt:
        row.createdAt || null
    };
  }

  static toCatalogPage({
    rows,
    categories,
    total,
    query
  }) {
    const normalizedTotal =
      toNumber(total);

    return new CatalogPageResponseDto({
      items:
        rows.map(
          row =>
            this.toProductSummary(
              row
            )
        ),

      categories:
        categories.map(
          row =>
            this.toCategory(row)
        ),

      pagination: {
        page:
          query.page,

        pageSize:
          query.pageSize,

        totalItems:
          normalizedTotal,

        totalPages:
          normalizedTotal === 0
            ? 0
            : Math.ceil(
                normalizedTotal /
                query.pageSize
              ),

        hasPreviousPage:
          query.page > 1,

        hasNextPage:
          (
            query.page *
            query.pageSize
          ) < normalizedTotal
      },

      filters: {
        category:
          query.category || null,

        segment:
          query.segment || null,

        search:
          query.search || null,

        sort:
          query.sort
      }
    });
  }

  static toProductDetail({
    product,
    images,
    variants
  }) {
    const summary =
      this.toProductSummary(
        product
      );

    const mappedImages =
      images.map(
        image => ({
          id:
            String(image.id),

          url:
            image.url,

          sortOrder:
            toNumber(
              image.sortOrder
            )
        })
      );

    if (
      mappedImages.length === 0 &&
      summary.imageUrl
    ) {
      mappedImages.push({
        id:
          `main-${summary.id}`,

        url:
          summary.imageUrl,

        sortOrder:
          0
      });
    }

    return new ProductDetailResponseDto({
      ...summary,

      images:
        mappedImages,

      variants:
        variants.map(
          variant => {
            const price =
              toNumber(
                variant.price
              );

            const originalPrice =
              toNumber(
                variant.originalPrice,
                price
              );

            return {
              id:
                String(variant.id),

              label:
                variant.label,

              sku:
                variant.sku,

              price,

              originalPrice,

              discountPercent:
                calculateDiscount(
                  price,
                  originalPrice
                ),

              sold:
                toNumber(
                  variant.sold
                )
            };
          }
        )
    });
  }
}

module.exports =
  CatalogPageDtoMapper;