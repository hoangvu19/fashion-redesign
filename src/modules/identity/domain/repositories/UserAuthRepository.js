class UserAuthRepository {
  async findByEmail(_email) {
    throw new Error(
      `${this.constructor.name}.findByEmail() chưa được triển khai.`
    );
  }

  async findById(_userId) {
    throw new Error(
      `${this.constructor.name}.findById() chưa được triển khai.`
    );
  }
}

module.exports =
  UserAuthRepository;
