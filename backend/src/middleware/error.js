"use strict";

function notFound(req, res) {
  return res.status(404).json({
    success: false,
    message: "El recurso solicitado no existe.",
    path: req.originalUrl
  });
}

function errorHandler(error, _req, res, _next) {
  const status = Number(error.status || 500);

  if (status >= 500) {
    console.error(error);
  }

  return res.status(status).json({
    success: false,
    message: error.message || "Ocurrió un error inesperado.",
    code: error.code || "SERVER_ERROR"
  });
}

module.exports = {
  notFound,
  errorHandler
};
