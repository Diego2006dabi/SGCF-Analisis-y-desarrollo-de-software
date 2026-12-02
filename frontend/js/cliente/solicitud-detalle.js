"use strict";

const requestDetailState = {
  clienteActivo: "juliana",
  solicitudId: "SOL-0001"
};

const requestDetailCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatDetailCurrency(value) {
  return requestDetailCurrencyFormatter.format(value);
}

function loadRequestDetailState() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  const savedRequest =
    sessionStorage.getItem(
      "sgcf-request-id"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    requestDetailState.clienteActivo =
      savedClient;
  }

  if (savedRequest) {
    requestDetailState.solicitudId =
      savedRequest;
  }
}

function getDetailClient() {
  return SGCF_CLIENTES_DEMO[
    requestDetailState.clienteActivo
  ];
}

function getRequestData(cliente) {
  if (
    cliente.solicitudActiva
    && cliente.solicitudActiva.id
      === requestDetailState.solicitudId
  ) {
    return {
      ...cliente.solicitudActiva,
      fecha: "18 sep 2026",
      plazo: "24 meses",
      destino: "Libre inversión"
    };
  }

  return {
    id: requestDetailState.solicitudId,
    producto: "Crédito personal",
    monto: 15000000,
    estado: "Aprobada",
    progreso: 100,
    fecha: "10 mar 2025",
    plazo: "24 meses",
    destino: "Libre inversión"
  };
}

function renderDetailIdentity(cliente) {
  document.getElementById(
    "navbarUserName"
  ).textContent =
    cliente.nombre;

  document.getElementById(
    "navbarAvatar"
  ).textContent =
    cliente.iniciales;

  document.getElementById(
    "sidebarUserName"
  ).textContent =
    cliente.nombre;

  document.getElementById(
    "sidebarAvatar"
  ).textContent =
    cliente.iniciales;
}

function renderRequestDetail() {
  const cliente =
    getDetailClient();

  const request =
    getRequestData(cliente);

  renderDetailIdentity(cliente);

  document.getElementById(
    "requestDetailId"
  ).textContent =
    request.id;

  document.getElementById(
    "requestDetailTitle"
  ).textContent =
    request.producto;

  document.getElementById(
    "requestDetailAmount"
  ).textContent =
    formatDetailCurrency(
      request.monto
    );

  document.getElementById(
    "requestDetailStatus"
  ).textContent =
    request.estado;

  document.getElementById(
    "requestDetailDate"
  ).textContent =
    request.fecha;

  document.getElementById(
    "requestDetailTerm"
  ).textContent =
    request.plazo;

  document.getElementById(
    "requestDetailPurpose"
  ).textContent =
    request.destino;
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadRequestDetailState();
    renderRequestDetail();
  }
);