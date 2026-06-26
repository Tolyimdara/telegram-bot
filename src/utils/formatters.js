function formatDate(date) {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }) + ' UTC';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatGroupAddedNotification(group) {
  return [
    '✅ <b>New Group Registered</b>',
    '',
    `<b>Group Name:</b>`,
    escapeHtml(group.groupTitle),
    '',
    `<b>Group ID:</b>`,
    `<code>${group.groupId}</code>`,
    '',
    `<b>Type:</b>`,
    escapeHtml(group.groupType),
    '',
    `<b>Added By:</b>`,
    escapeHtml(group.addedByUsername || 'unknown'),
    '',
    `<b>Date:</b>`,
    formatDate(group.addedAt),
  ].join('\n');
}

function formatGroupRemovedNotification(group) {
  return [
    '❌ <b>Bot Removed</b>',
    '',
    `<b>Group:</b>`,
    escapeHtml(group.groupTitle),
    '',
    `<b>Group ID:</b>`,
    `<code>${group.groupId}</code>`,
    '',
    `<b>Removed At:</b>`,
    formatDate(new Date()),
  ].join('\n');
}

module.exports = { formatDate, escapeHtml, formatGroupAddedNotification, formatGroupRemovedNotification };
