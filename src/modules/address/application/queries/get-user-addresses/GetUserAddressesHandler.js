class GetUserAddressesHandler {
  constructor(
    addressRepository
  ) {
    if (!addressRepository) {
      throw new TypeError(
        'GetUserAddressesHandler yêu cầu addressRepository.'
      );
    }

    this.addressRepository =
      addressRepository;
  }

  async handle(query) {
    return this.addressRepository
      .findActiveByUserId(
        query.userId
      );
  }
}

module.exports =
  GetUserAddressesHandler;