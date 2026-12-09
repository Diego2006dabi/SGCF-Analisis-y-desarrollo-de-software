"use strict";

const service = require("../services/portal.service");
const model = require("../models/portal.model");

async function resumen(req, res, next) {
  try {
    const data = await service.getResumenPortal(req.session.usuario.id_usuario);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

async function destinatarios(req, res, next) {
  try {
    const data = await service.getDestinatarios(req.session.usuario.id_usuario);
    res.json({ success: true, data });
  } catch (error) { next(error); }
}

async function transferencia(req, res, next) {
  try {
    const data = await service.transferir(req.session.usuario.id_usuario, req.body);
    res.status(201).json({ success: true, message: "Transferencia completada correctamente.", data });
  } catch (error) { next(error); }
}

async function crearSolicitud(req, res, next) {
  try {
    const data = await service.crearSolicitud(req.session.usuario.id_usuario, req.body);
    res.status(201).json({ success:true, message:"Solicitud registrada correctamente.", data });
  } catch (error) { next(error); }
}

async function solicitudDetalle(req,res,next){
  try{res.json({success:true,data:await service.getSolicitudDetalle(req.session.usuario.id_usuario,req.params.id)});}
  catch(error){next(error);}
}

async function pagarCredito(req,res,next){
  try{const data=await service.pagarCredito(req.session.usuario.id_usuario);res.status(201).json({success:true,message:"Cuota pagada correctamente.",data});}
  catch(error){next(error);}
}

async function soporte(req, res, next) {
  try {
    const data = await service.crearSoporte(req.session.usuario.id_usuario, req.body);
    res.status(201).json({ success: true, message: "Tu consulta fue enviada al equipo de soporte.", data });
  } catch (error) { next(error); }
}

async function supportConfig(req, res) {
  res.json({ success: true, data: { whatsapp: process.env.SGCF_SUPPORT_WHATSAPP || "" } });
}

async function adminResumen(req, res, next) {
  try { res.json({ success: true, data: await model.getAdminResumen() }); }
  catch (error) { next(error); }
}
async function adminClientes(req, res, next) {
  try { res.json({ success: true, data: await model.getAdminClientes() }); }
  catch (error) { next(error); }
}
async function adminUsuarios(req, res, next) {
  try { res.json({ success: true, data: await model.getAdminUsuarios() }); }
  catch (error) { next(error); }
}

async function adminMovimientos(req, res, next) {
  try { res.json({ success: true, data: await model.getAdminMovimientos() }); }
  catch (error) { next(error); }
}
async function adminSoportes(req, res, next) {
  try { res.json({ success: true, data: await model.getAdminSoportes() }); }
  catch (error) { next(error); }
}

async function adminClienteDetalle(req, res, next) {
  try { res.json({ success:true, data: await model.getAdminClienteDetalle(req.params.id) }); }
  catch(error){ next(error); }
}

async function adminUsuarioEstado(req, res, next) {
  try {
    if (Number(req.params.id) === Number(req.session.usuario.id_usuario) && Number(req.body.estado) !== 1) {
      const error = new Error("No puedes desactivar tu propio usuario administrador mientras tienes la sesión activa.");
      error.status = 400;
      throw error;
    }
    const data = await model.updateAdminUsuarioEstado(req.params.id, req.body.estado);
    res.json({ success: true, message: data.estado ? "Usuario activado." : "Usuario desactivado.", data });
  } catch (error) { next(error); }
}

module.exports = { resumen, destinatarios, transferencia, crearSolicitud, solicitudDetalle, pagarCredito, soporte, supportConfig, adminResumen, adminClientes, adminUsuarios, adminMovimientos, adminSoportes, adminUsuarioEstado, adminClienteDetalle };
