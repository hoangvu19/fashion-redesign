const AuthenticationError = require(
  '../../../../../shared/domain/errors/AuthenticationError'
);

const ConflictError = require(
  '../../../../../shared/domain/errors/ConflictError'
);

class UpdateProfileHandler {
  constructor(profileRepository) {
    if (!profileRepository) {
      throw new TypeError(
        'UpdateProfileHandler yêu cầu profileRepository.'
      );
    }

    this.profileRepository =
      profileRepository;
  }

  async handle(command) {
    const {
      userId,
      changes
    } = command;

    if (
      Object.prototype
        .hasOwnProperty.call(
          changes,
          'phoneNumber'
        ) &&
      changes.phoneNumber
    ) {
      const phoneOwner =
        await this.profileRepository
          .findPhoneOwner(
            changes.phoneNumber,
            userId
          );

      if (phoneOwner) {
        throw new ConflictError(
          'Số điện thoại đã được một tài khoản khác sử dụng.',
          'PHONE_NUMBER_ALREADY_EXISTS'
        );
      }
    }

    const updated =
      await this.profileRepository
        .updateProfile(
          userId,
          changes
        );

    if (!updated) {
      throw new AuthenticationError(
        'Tài khoản không còn tồn tại.'
      );
    }

    const profile =
      await this.profileRepository
        .findOverviewByUserId(
          userId
        );

    if (!profile) {
      throw new AuthenticationError(
        'Không thể tải lại hồ sơ người dùng.'
      );
    }

    return profile;
  }
}

module.exports =
  UpdateProfileHandler;