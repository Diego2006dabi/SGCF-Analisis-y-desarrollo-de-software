"use strict";

const {
  getProductosCredito
} = require(
  "../services/productoCredito.service"
);

async function listProductosCredito(
  req,
  res,
  next
) {
  try {
    const productos =
      await getProductosCredito();

    return res.status(200).json({
      success: true,
      count: productos.length,
      data: productos
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listProductosCredito
};