// src/middleware/validate.middleware.js
const { validationResult } = require('express-validator');
const { errorResponse } = require('../utils/response');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => ({ field: e.path, message: e.msg }));
    return errorResponse(res, messages[0].message, 422, messages);
  }
  next();
};

module.exports = validate;
