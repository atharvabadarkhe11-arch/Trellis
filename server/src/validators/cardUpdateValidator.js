const { validateCreateCardPayload } = require("./boardValidator");

function validateUpdateCardPayload(payload) {
  return validateCreateCardPayload(payload);
}

module.exports = {
  validateUpdateCardPayload
};
