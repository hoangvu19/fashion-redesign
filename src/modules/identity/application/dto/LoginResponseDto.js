class LoginResponseDto {
  constructor({
    accessToken,
    user
  } = {}) {
    this.accessToken =
      accessToken;

    this.tokenType =
      'Bearer';

    this.user = {
      id:
        String(user.id),

      email:
        user.email,

      fullName:
        user.fullName,

      phoneNumber:
        user.phoneNumber ||
        null,

      avatarUrl:
        user.avatarUrl ||
        null,

      status:
        user.status
    };
  }
}

module.exports =
  LoginResponseDto;
