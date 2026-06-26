const TELEGRAM_GROUP_ID_REGEX = /^-?\d+$/;

/**
 * Telegram group/supergroup/channel ids are always negative integers
 * (supergroups/channels start with -100). Plain positive ids are users.
 */
function isValidGroupId(value) {
  if (value === null || value === undefined) return false;
  const str = String(value).trim();
  return TELEGRAM_GROUP_ID_REGEX.test(str) && Number(str) < 0;
}

function isNonEmptyString(value, maxLength = 4096) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

function toBigIntOrNull(value) {
  try {
    if (value === null || value === undefined) return null;
    return BigInt(value);
  } catch {
    return null;
  }
}

module.exports = { isValidGroupId, isNonEmptyString, toBigIntOrNull };
