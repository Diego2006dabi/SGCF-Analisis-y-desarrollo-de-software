"use strict";

const {
  getClientes,
  getClienteById
} = require("../services/cliente.service");

async function listClientes(req, res, next) {
  try {
    const clientes =
      await getClientes();

    return res.status(200).json({
      success: true,
      count: clientes.length,
      data: clientes
    });
  } catch (error) {
    return next(error);
  }
}

async function showCliente(req, res, next) {
  try {
    const cliente =
      await getClienteById(
        req.params.id
      );

    return res.status(200).json({
      success: true,
      data: cliente
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listClientes,
  showCliente
};