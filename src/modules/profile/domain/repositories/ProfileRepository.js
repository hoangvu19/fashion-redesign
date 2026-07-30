class ProfileRepository {
  async findOverviewByUserId(_userId) {
    throw new Error(
      `${this.constructor.name}.findOverviewByUserId() chưa được triển khai.`
    );
  }

  async findPhoneOwner(
    _phoneNumber,
    _excludedUserId
  ) {
    throw new Error(
      `${this.constructor.name}.findPhoneOwner() chưa được triển khai.`
    );
  }

  async updateProfile(
    _userId,
    _changes
  ) {
    throw new Error(
      `${this.constructor.name}.updateProfile() chưa được triển khai.`
    );
  }
}

module.exports =
  ProfileRepository;