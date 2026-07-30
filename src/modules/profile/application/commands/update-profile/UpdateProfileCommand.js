const ValidationError = require(
  '../../../../../shared/domain/errors/ValidationError'
);

function hasOwn(
  value,
  propertyName
) {
  return Object.prototype
    .hasOwnProperty.call(
      value,
      propertyName
    );
}

function normalizePhoneNumber(value) {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ''
  ) {
    return null;
  }

  const normalized =
    String(value)
      .trim()
      .replace(
        /[\s.\-()]/g,
        ''
      );

  if (
    !/^\+?[0-9]{9,15}$/
      .test(normalized)
  ) {
    throw new ValidationError(
      'Số điện thoại phải gồm từ 9 đến 15 chữ số.'
    );
  }

  return normalized;
}

function normalizeGender(value) {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ''
  ) {
    return null;
  }

  const normalized =
    String(value)
      .trim()
      .toUpperCase();

  const genderMap = {
    MALE: 'MALE',
    NAM: 'MALE',

    FEMALE: 'FEMALE',
    NU: 'FEMALE',
    'NỮ': 'FEMALE',

    OTHER: 'OTHER',
    KHAC: 'OTHER',
    'KHÁC': 'OTHER'
  };

  const result =
    genderMap[normalized];

  if (!result) {
    throw new ValidationError(
      'Giới tính chỉ chấp nhận MALE, FEMALE hoặc OTHER.'
    );
  }

  return result;
}

function normalizeBirthdate(value) {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ''
  ) {
    return null;
  }

  const normalized =
    String(value).trim();

  if (
    !/^\d{4}-\d{2}-\d{2}$/
      .test(normalized)
  ) {
    throw new ValidationError(
      'Ngày sinh phải có định dạng YYYY-MM-DD.'
    );
  }

  const parsed =
    new Date(
      `${normalized}T00:00:00.000Z`
    );

  if (
    Number.isNaN(
      parsed.getTime()
    ) ||
    parsed
      .toISOString()
      .slice(0, 10) !==
      normalized
  ) {
    throw new ValidationError(
      'Ngày sinh không hợp lệ.'
    );
  }

  const today =
    new Date();

  const todayString =
    today
      .toISOString()
      .slice(0, 10);

  if (normalized > todayString) {
    throw new ValidationError(
      'Ngày sinh không được nằm trong tương lai.'
    );
  }

  if (normalized < '1900-01-01') {
    throw new ValidationError(
      'Ngày sinh phải từ năm 1900 trở đi.'
    );
  }

  return normalized;
}

function normalizeAvatarUrl(value) {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ''
  ) {
    return null;
  }

  const normalized =
    String(value).trim();

  if (normalized.length > 500) {
    throw new ValidationError(
      'Đường dẫn ảnh đại diện không được vượt quá 500 ký tự.'
    );
  }

  if (normalized.startsWith('/')) {
    return normalized;
  }

  try {
    const parsed =
      new URL(normalized);

    if (
      ![
        'http:',
        'https:'
      ].includes(parsed.protocol)
    ) {
      throw new Error(
        'Unsupported protocol'
      );
    }
  }
  catch {
    throw new ValidationError(
      'Đường dẫn ảnh đại diện không hợp lệ.'
    );
  }

  return normalized;
}

class UpdateProfileCommand {
  constructor(input = {}) {
    const parsedUserId =
      Number(input.userId);

    if (
      !Number.isSafeInteger(parsedUserId) ||
      parsedUserId <= 0
    ) {
      throw new ValidationError(
        'User ID không hợp lệ.'
      );
    }

    const changes = {};

    if (
      hasOwn(
        input,
        'fullName'
      )
    ) {
      const fullName =
        String(
          input.fullName ?? ''
        ).trim();

      if (
        fullName.length < 2 ||
        fullName.length > 255
      ) {
        throw new ValidationError(
          'Họ tên phải có từ 2 đến 255 ký tự.'
        );
      }

      changes.fullName =
        fullName;
    }

    if (
      hasOwn(
        input,
        'phoneNumber'
      )
    ) {
      changes.phoneNumber =
        normalizePhoneNumber(
          input.phoneNumber
        );
    }

    if (
      hasOwn(
        input,
        'avatarUrl'
      )
    ) {
      changes.avatarUrl =
        normalizeAvatarUrl(
          input.avatarUrl
        );
    }

    if (
      hasOwn(
        input,
        'gender'
      )
    ) {
      changes.gender =
        normalizeGender(
          input.gender
        );
    }

    if (
      hasOwn(
        input,
        'birthdate'
      )
    ) {
      changes.birthdate =
        normalizeBirthdate(
          input.birthdate
        );
    }

    if (
      Object.keys(changes).length === 0
    ) {
      throw new ValidationError(
        'Không có thông tin hồ sơ nào cần cập nhật.'
      );
    }

    this.userId =
      parsedUserId;

    this.changes =
      Object.freeze(changes);
  }
}

module.exports =
  UpdateProfileCommand;