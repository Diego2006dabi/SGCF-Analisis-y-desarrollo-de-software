"use strict";

const clienteModel =
  require("../models/cliente.model");

async function getClientes() {
  return clienteModel.findAll();
}

async function getClienteById(id) {
  const cliente =
    await clienteModel.findById(id);

  if (!cliente) {
    const error =
      new Error("Cliente no encontrado.");

    error.status = 404;

    throw error;
  }

  return cliente;
}

module.exports = {
  getClientes,
  getClienteById
};