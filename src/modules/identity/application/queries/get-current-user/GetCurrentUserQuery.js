const ValidationError =
  require(
    '../../../../../shared/domain/errors/ValidationError'
  );

class GetCurrentUserQuery {
  constructor({
    userId
  } = {}) {
    const parsedUserId =
      Number(userId);

    if (
      !Number.isSafeInteger(
        parsedUserId
      ) ||
      parsedUserId <= 0
    ) {
      throw new ValidationError(
        'User ID không hợp lệ.'
      );
    }

    this.userId =
      parsedUserId;
  }
}

module.exports =
  GetCurrentUserQuery;
