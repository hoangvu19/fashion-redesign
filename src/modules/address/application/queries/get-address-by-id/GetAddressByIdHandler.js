const NotFoundError = require(
  '../../../../../shared/domain/errors/NotFoundError'
);

class GetAddressByIdHandler {
  constructor(
    addressRepository
  ) {
    if (!addressRepository) {
      throw new TypeError(
        'GetAddressByIdHandler yêu cầu addressRepository.'
      );
    }

    if (
      typeof addressRepository.findActiveByIdForUser !==
      'function'
    ) {
      throw new TypeError(
        'addressRepository phải triển khai findActiveByIdForUser().'
      );
    }

    this.addressRepository =
      addressRepository;
  }

  async handle(query) {
    if (!query) {
      throw new TypeError(
        'GetAddressByIdHandler yêu cầu query.'
      );
    }

    const address =
      await this.addressRepository
        .findActiveByIdForUser({
          userId:
            query.userId,

          addressId:
            query.addressId
        });

    if (!address) {
      throw new NotFoundError(
        'Không tìm thấy địa chỉ.',
        'ADDRESS_NOT_FOUND'
      );
    }

    return address;
  }
}

module.exports =
  GetAddressByIdHandler;