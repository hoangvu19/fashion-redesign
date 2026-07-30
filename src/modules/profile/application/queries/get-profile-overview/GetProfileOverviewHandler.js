const AuthenticationError = require(
  '../../../../../shared/domain/errors/AuthenticationError'
);

class GetProfileOverviewHandler {
  constructor(profileRepository) {
    if (!profileRepository) {
      throw new TypeError(
        'GetProfileOverviewHandler yêu cầu profileRepository.'
      );
    }

    this.profileRepository =
      profileRepository;
  }

  async handle(query) {
    const result =
      await this.profileRepository
        .findOverviewByUserId(
          query.userId
        );

    if (!result) {
      throw new AuthenticationError(
        'Tài khoản không còn tồn tại.'
      );
    }

    return result;
  }
}

module.exports =
  GetProfileOverviewHandler;