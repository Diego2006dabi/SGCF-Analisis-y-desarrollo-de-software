"use strict";

const productoCreditoModel =
  require("../models/productoCredito.model");

async function getProductosCredito() {
  return productoCreditoModel.findAll();
}

module.exports = {
  getProductosCredito
};