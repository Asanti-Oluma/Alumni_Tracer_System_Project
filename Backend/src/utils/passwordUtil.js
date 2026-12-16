const bcrypt = require("bcrypt");
const crypto = require("crypto");

function generateTempPassword(length = 10) {
  return crypto.randomBytes(length).toString("base64url").slice(0, length);
}

function hashPassword(plainPassword){
    return bcrypt.hash(plainPassword, 10)
}

module.exports = {generateTempPassword, hashPassword};