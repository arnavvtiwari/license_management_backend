const crypto = require('crypto')

const keyGenerator = () => {
  return crypto
    .randomBytes(8)
    .toString("hex")
    .toUpperCase()
    .match(/.{1,4}/g)
    .join("-");
};

module.exports={
    keyGenerator
}
