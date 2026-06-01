const crypto = require("crypto");

/**
 * Hash a plain-text password using SHA-256.
 * @param {string} password 
 * @returns {string} Hashed password
 */
function hashPassword(password) {
  if (!password) return "";
  return crypto.createHash("sha256").update(password).digest("hex");
}

/**
 * Verify a password against a hash.
 * @param {string} password 
 * @param {string} hash 
 * @returns {boolean} True if password matches the hash
 */
function verifyPassword(password, hash) {
  if (!password || !hash) return false;
  return hashPassword(password) === hash;
}

module.exports = {
  hashPassword,
  verifyPassword
};
