const NotFoundError = require(
  '../../../../../shared/domain/errors/NotFoundError'
);

class DeleteAddressHandler {
  constructor(
    addressRepository
  ) {
    if (!addressRepository) {
      throw new TypeError(
        'DeleteAddressHandler yêu cầu addressRepository.'
      );
    }

    if (
      typeof addressRepository.softDelete !==
      'function'
    ) {
      throw new TypeError(
        'addressRepository phải triển khai softDelete().'
      );
    }

    this.addressRepository =
      addressRepository;
  }

  async handle(command) {
    if (!command) {
      throw new TypeError(
        'DeleteAddressHandler yêu cầu command.'
      );
    }

    const result =
      await this.addressRepository
        .softDelete({
          userId:
            command.userId,

          addressId:
            command.addressId
        });

    if (!result) {
      throw new NotFoundError(
        'Không tìm thấy địa chỉ cần xóa.',
        'ADDRESS_NOT_FOUND'
      );
    }

    return result;
  }
}

module.exports =
  DeleteAddressHandler;