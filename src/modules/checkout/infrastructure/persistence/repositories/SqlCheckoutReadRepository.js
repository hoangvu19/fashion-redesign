const sql = require('mssql');

const CheckoutReadRepository = require(
  '../../../domain/repositories/CheckoutReadRepository'
);

const {
  findCheckoutCartItemsByUserIdQuery,
  findCheckoutDefaultAddressByUserIdQuery,
  buildFindCheckoutInventoryByVariantIdsQuery
} = require(
  '../queries/checkout.queries'
);

class SqlCheckoutReadRepository
  extends CheckoutReadRepository {
  constructor(queryExecutor) {
    super();

    if (!queryExecutor) {
      throw new TypeError(
        'SqlCheckoutReadRepository yêu cầu queryExecutor.'
      );
    }

    if (
      typeof queryExecutor.many !==
        'function' ||
      typeof queryExecutor.first !==
        'function'
    ) {
      throw new TypeError(
        'queryExecutor không hợp lệ.'
      );
    }

    this.queryExecutor =
      queryExecutor;
  }

  createUserIdParameter(userId) {
    return {
      value:
        userId,

      type:
        sql.BigInt
    };
  }

  createVariantIdParameter(
    variantId
  ) {
    return {
      value:
        variantId,

      type:
        sql.VarChar(100)
    };
  }

  normalizeVariantIds(
    variantIds
  ) {
    if (!Array.isArray(variantIds)) {
      throw new TypeError(
        'variantIds phải là một mảng.'
      );
    }

    const normalizedVariantIds = [];

    const seenVariantIds =
      new Set();

    for (
      const variantId
      of variantIds
    ) {
      if (
        typeof variantId !==
        'string'
      ) {
        throw new TypeError(
          'Mỗi variantId phải là chuỗi.'
        );
      }

      const normalized =
        variantId.trim();

      if (
        normalized.length === 0 ||
        normalized.length > 100
      ) {
        throw new TypeError(
          'variantId phải có từ 1 đến 100 ký tự.'
        );
      }

      if (
        seenVariantIds.has(
          normalized
        )
      ) {
        continue;
      }

      seenVariantIds.add(
        normalized
      );

      normalizedVariantIds.push(
        normalized
      );
    }

    return normalizedVariantIds;
  }

  async findCartItemsByUserId(
    userId
  ) {
    return this.queryExecutor.many(
      findCheckoutCartItemsByUserIdQuery,
      {
        userId:
          this.createUserIdParameter(
            userId
          )
      }
    );
  }

  async findDefaultAddressByUserId(
    userId
  ) {
    const address =
      await this.queryExecutor.first(
        findCheckoutDefaultAddressByUserIdQuery,
        {
          userId:
            this.createUserIdParameter(
              userId
            )
        }
      );

    return address ?? null;
  }

  async findInventoryByVariantIds(
    variantIds
  ) {
    const normalizedVariantIds =
      this.normalizeVariantIds(
        variantIds
      );

    if (
      normalizedVariantIds.length ===
      0
    ) {
      return [];
    }

    const parameterNames = [];

    const parameters = {};

    for (
      let index = 0;
      index <
        normalizedVariantIds.length;
      index += 1
    ) {
      const parameterName =
        `variantId${index}`;

      parameterNames.push(
        parameterName
      );

      parameters[parameterName] =
        this.createVariantIdParameter(
          normalizedVariantIds[index]
        );
    }

    const query =
      buildFindCheckoutInventoryByVariantIdsQuery(
        parameterNames
      );

    return this.queryExecutor.many(
      query,
      parameters
    );
  }
}

module.exports =
  SqlCheckoutReadRepository;