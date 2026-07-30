const NotFoundError = require(
  '../../../../../shared/domain/errors/NotFoundError'
);

class UpdateAddressHandler {
  constructor(
    addressRepository
  ) {
    if (!addressRepository) {
      throw new TypeError(
        'UpdateAddressHandler yêu cầu addressRepository.'
      );
    }

    this.addressRepository =
      addressRepository;
  }

  async handle(command) {
    const updatedAddress =
      await this.addressRepository
        .update({
          userId:
            command.userId,

          addressId:
            command.addressId,

          recipientName:
            command.recipientName,

          phoneNumber:
            command.phoneNumber,

          addressDetail:
            command.addressDetail,

          city:
            command.city
        });

    if (!updatedAddress) {
      throw new NotFoundError(
        'Không tìm thấy địa chỉ cần cập nhật.',
        'ADDRESS_NOT_FOUND'
      );
    }

    return updatedAddress;
  }
}

module.exports =
  UpdateAddressHandler;