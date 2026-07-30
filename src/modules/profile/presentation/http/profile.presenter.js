const tierLabels = {
  BRONZE: 'Đồng',
  SILVER: 'Bạc',
  GOLD: 'Vàng',
  DIAMOND: 'Kim cương'
};

const genderLabels = {
  MALE: 'Nam',
  FEMALE: 'Nữ',
  OTHER: 'Khác'
};

function toNumber(value) {
  const parsed =
    Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

function toIsoDateTime(value) {
  if (!value) {
    return null;
  }

  const parsed =
    new Date(value);

  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {
    return null;
  }

  return parsed.toISOString();
}

function toDateOnly(value) {
  if (!value) {
    return null;
  }

  if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}/
      .test(value)
  ) {
    return value.slice(0, 10);
  }

  const parsed =
    new Date(value);

  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {
    return null;
  }

  return parsed
    .toISOString()
    .slice(0, 10);
}

function presentProfileOverview(result) {
  const profile =
    result.profile;

  const addresses =
    Array.isArray(result.addresses)
      ? result.addresses
      : [];

  const recentOrders =
    Array.isArray(result.recentOrders)
      ? result.recentOrders
      : [];

  const tierCode =
    profile.membershipTierCode ||
    'BRONZE';

  const genderCode =
    profile.gender ||
    null;

  const presentedAddresses =
    addresses.map(
      (address) => ({
        id:
          String(address.id),

        recipientName:
          address.recipientName,

        phoneNumber:
          address.phoneNumber,

        addressDetail:
          address.addressDetail,

        city:
          address.city,

        isDefault:
          Boolean(
            address.isDefault
          )
      })
    );

  const defaultAddress =
    presentedAddresses.find(
      (address) =>
        address.isDefault
    ) ??
    presentedAddresses[0] ??
    null;

  return {
    id:
      String(profile.id),

    fullName:
      profile.fullName,

    email:
      profile.email,

    phoneNumber:
      profile.phoneNumber ||
      null,

    avatarUrl:
      profile.avatarUrl ||
      null,

    status:
      profile.status,

    gender:
      genderCode,

    genderLabel:
      genderCode
        ? genderLabels[genderCode] ??
          genderCode
        : null,

    birthdate:
      toDateOnly(
        profile.birthdate
      ),

    joinedAt:
      toIsoDateTime(
        profile.joinedAt
      ),

    city:
      defaultAddress?.city ??
      null,

    membership: {
      tierCode,

      tierName:
        tierLabels[tierCode] ??
        tierCode,

      minimumPoints:
        toNumber(
          profile.membershipMinimumPoints
        ),

      discountRate:
        toNumber(
          profile.membershipDiscountRate
        ),

      currentPoints:
        toNumber(
          profile.currentPoints
        ),

      accumulatedPoints:
        toNumber(
          profile.accumulatedPoints
        )
    },

    stats: {
      orderCount:
        toNumber(
          profile.orderCount
        ),

      totalSpent:
        toNumber(
          profile.totalSpent
        ),

      voucherCount:
        toNumber(
          profile.voucherCount
        ),

      favoriteCount:
        toNumber(
          profile.favoriteCount
        )
    },

    addresses:
      presentedAddresses,

    recentOrders:
      recentOrders.map(
        (order) => ({
          id:
            String(order.id),

          title:
            order.title,

          imageUrl:
            order.imageUrl ||
            null,

          status:
            order.status ||
            null,

          paymentStatus:
            order.paymentStatus ||
            null,

          total:
            toNumber(
              order.total
            ),

          createdAt:
            toIsoDateTime(
              order.createdAt
            )
        })
      )
  };
}

module.exports = {
  presentProfileOverview
};