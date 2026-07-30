class CurrentUserResponseDto {
  constructor(user = {}) {
    this.id =
      String(user.id);

    this.email =
      user.email;

    this.fullName =
      user.fullName;

    this.phoneNumber =
      user.phoneNumber ||
      null;

    this.avatarUrl =
      user.avatarUrl ||
      null;

    this.status =
      user.status;

    this.joinedAt =
      user.joinedAt ||
      null;

    this.createdAt =
      user.createdAt ||
      null;

    this.updatedAt =
      user.updatedAt ||
      null;
  }
}

module.exports =
  CurrentUserResponseDto;
