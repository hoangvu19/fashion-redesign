function presentAddress(
  address
) {
  return {
    id:
      String(address.id),

    userId:
      String(address.userId),

    recipientName:
      address.recipientName ||
      '',

    phoneNumber:
      address.phoneNumber ||
      '',

    addressDetail:
      address.addressDetail ||
      '',

    city:
      address.city ||
      '',

    isDefault:
      Boolean(
        address.isDefault
      )
  };
}

function presentAddressList(
  addresses
) {
  const items =
    Array.isArray(addresses)
      ? addresses.map(
          presentAddress
        )
      : [];

  return {
    items,

    count:
      items.length
  };
}

function presentDeleteAddressResult(
  result
) {
  return {
    deletedAddressId:
      String(
        result.deletedAddressId
      ),

    replacementDefaultAddress:
      result.replacementDefaultAddress
        ? presentAddress(
            result
              .replacementDefaultAddress
          )
        : null
  };
}

module.exports = {
  presentAddress,
  presentAddressList,
  presentDeleteAddressResult
};