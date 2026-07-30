class AddressRepository {
  async findActiveByUserId(
    _userId
  ) {
    throw new Error(
      `${this.constructor.name}.findActiveByUserId() chưa được triển khai.`
    );
  }

  async create(
    _input
  ) {
    throw new Error(
      `${this.constructor.name}.create() chưa được triển khai.`
    );
  }

  async update(
    _input
  ) {
    throw new Error(
      `${this.constructor.name}.update() chưa được triển khai.`
    );
  }

  async setDefault(
    _input
  ) {
    throw new Error(
      `${this.constructor.name}.setDefault() chưa được triển khai.`
    );
  }

  async softDelete(
    _input
  ) {
    throw new Error(
      `${this.constructor.name}.softDelete() chưa được triển khai.`
    );
  }
  async findActiveByIdForUser(
    _input
  ) {
    throw new Error(
      `${this.constructor.name}.findActiveByIdForUser() chưa được triển khai.`
    );
  }}

module.exports =
  AddressRepository;