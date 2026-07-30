class CatalogPageResponseDto {
  constructor({
    items,
    categories,
    pagination,
    filters
  }) {
    this.items =
      items;

    this.categories =
      categories;

    this.pagination =
      pagination;

    this.filters =
      filters;
  }
}

module.exports =
  CatalogPageResponseDto;