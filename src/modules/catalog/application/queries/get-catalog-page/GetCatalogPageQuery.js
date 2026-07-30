class GetCatalogPageQuery {
  constructor({
    page = 1,
    pageSize = 20,
    category = '',
    segment = '',
    search = '',
    sort = 'newest'
  } = {}) {
    const parsedPage =
      Number.parseInt(
        String(page),
        10
      );

    const parsedPageSize =
      Number.parseInt(
        String(pageSize),
        10
      );

    this.page =
      Number.isInteger(parsedPage) &&
      parsedPage > 0
        ? parsedPage
        : 1;

    this.pageSize =
      Number.isInteger(
        parsedPageSize
      ) &&
      parsedPageSize > 0
        ? Math.min(
            parsedPageSize,
            100
          )
        : 20;

    this.category =
      String(category || '')
        .trim()
        .slice(0, 255);

    this.segment =
      String(segment || '')
        .trim()
        .toLowerCase()
        .slice(0, 50);

    this.search =
      String(search || '')
        .trim()
        .slice(0, 100);

    const allowedSorts =
      new Set([
        'newest',
        'price_asc',
        'price_desc',
        'best_seller',
        'rating'
      ]);

    const normalizedSort =
      String(sort || '')
        .trim()
        .toLowerCase()
        .replaceAll('-', '_');

    this.sort =
      allowedSorts.has(
        normalizedSort
      )
        ? normalizedSort
        : 'newest';

    this.offset =
      (
        this.page - 1
      ) * this.pageSize;

    Object.freeze(this);
  }
}

module.exports =
  GetCatalogPageQuery;