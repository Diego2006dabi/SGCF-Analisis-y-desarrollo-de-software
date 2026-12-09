"use strict";

class AppError extends Error {
  constructor(message, status = 500, code = "APP_ERROR") {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
  }
}

function asyncHandler(handler) {
  return function wrapped(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function ok(res, data = null, message = "OK", status = 200) {
  return res.status(status).json({
    success: true,
    message,
    data
  });
}

module.exports = {
  AppError,
  asyncHandler,
  ok
};
