const dotenv =
  require('dotenv');

let loaded =
  false;

function loadEnvironment() {
  if (loaded) {
    return;
  }

  dotenv.config({
    quiet: true
  });

  loaded =
    true;
}

loadEnvironment();

function getString(
  name,
  defaultValue = undefined
) {
  const value =
    process.env[name];

  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ''
  ) {
    return defaultValue;
  }

  return String(value).trim();
}

function getRequiredString(name) {
  const value =
    getString(name);

  if (!value) {
    throw new Error(
      `Thiếu biến môi trường bắt buộc: ${name}`
    );
  }

  return value;
}

function getNumber(
  name,
  defaultValue = undefined
) {
  const raw =
    process.env[name];

  if (
    raw === undefined ||
    raw === null ||
    String(raw).trim() === ''
  ) {
    return defaultValue;
  }

  const value =
    Number(raw);

  if (!Number.isFinite(value)) {
    throw new Error(
      `Biến môi trường ${name} phải là số.`
    );
  }

  return value;
}

function getBoolean(
  name,
  defaultValue = false
) {
  const raw =
    process.env[name];

  if (raw === undefined) {
    return defaultValue;
  }

  const normalized =
    String(raw)
      .trim()
      .toLowerCase();

  if (
    [
      'true',
      '1',
      'yes',
      'on'
    ].includes(normalized)
  ) {
    return true;
  }

  if (
    [
      'false',
      '0',
      'no',
      'off'
    ].includes(normalized)
  ) {
    return false;
  }

  throw new Error(
    `Biến môi trường ${name} phải là true hoặc false.`
  );
}

function getList(
  name,
  defaultValue = []
) {
  const raw =
    getString(name);

  if (!raw) {
    return defaultValue;
  }

  return raw
    .split(',')
    .map(
      item =>
        item.trim()
    )
    .filter(Boolean);
}

module.exports = {
  loadEnvironment,
  getString,
  getRequiredString,
  getNumber,
  getBoolean,
  getList
};
