// Utility methods for generating random but predictable-format test data.
function randomString(prefix = 'user') {
  const token = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${token}`;
}

function randomEmail() {
  return `${randomString('qa')}@example.test`;
}

module.exports = {
  randomString,
  randomEmail
};
