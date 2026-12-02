"use strict";

const profileState = {
  clienteActivo: "miguel"
};

const SGCF_PERFILES_DEMO = {
  miguel: {
    correo: "miguel.lopez@demo.sgcf.com",
    telefono: "+57 300 555 4582",
    documento: "CC ••••••4582",
    ciudad: "Bogotá",
    direccion: "Dirección registrada",
    fechaRegistro: "12 mar 2025"
  },

  juliana: {
    correo: "juliana.perez@demo.sgcf.com",
    telefono: "+57 300 555 1204",
    documento: "CC ••••••1204",
    ciudad: "Bogotá",
    direccion: "Dirección registrada",
    fechaRegistro: "18 sep 2026"
  },

  julian: {
    correo: "julian.aguilera@demo.sgcf.com",
    telefono: "+57 300 555 7214",
    documento: "CC ••••••7214",
    ciudad: "Medellín",
    direccion: "Dirección registrada",
    fechaRegistro: "03 jun 2026"
  },

  juanjose: {
    correo: "juanjose.rojas@demo.sgcf.com",
    telefono: "+57 300 555 9031",
    documento: "CC ••••••9031",
    ciudad: "Bogotá",
    direccion: "Dirección registrada",
    fechaRegistro: "22 ago 2026"
  }
};

function loadProfileClient() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    profileState.clienteActivo =
      savedClient;
  }
}

function getProfileClient() {
  return SGCF_CLIENTES_DEMO[
    profileState.clienteActivo
  ];
}

function getProfileData() {
  return SGCF_PERFILES_DEMO[
    profileState.clienteActivo
  ];
}

function renderProfile() {
  const cliente =
    getProfileClient();

  const perfil =
    getProfileData();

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

  document.getElementById(
    "profileAvatar"
  ).textContent =
    cliente.iniciales;

  document.getElementById(
    "profileName"
  ).textContent =
    cliente.nombre;

  document.getElementById(
    "profileClientId"
  ).textContent =
    cliente.id;

  document.getElementById(
    "profileEmail"
  ).textContent =
    perfil.correo;

  document.getElementById(
    "profilePhone"
  ).textContent =
    perfil.telefono;

  document.getElementById(
    "profileDocument"
  ).textContent =
    perfil.documento;

  document.getElementById(
    "profileCity"
  ).textContent =
    perfil.ciudad;

  document.getElementById(
    "profileAddress"
  ).textContent =
    perfil.direccion;

  document.getElementById(
    "profileRegisterDate"
  ).textContent =
    perfil.fechaRegistro;
}

function setupProfileActions() {
  document.getElementById(
    "changePasswordButton"
  ).addEventListener(
    "click",
    () => {
      window.location.href =
        "../auth/restablecer-password.html";
    }
  );

  document.getElementById(
    "logoutButton"
  ).addEventListener(
    "click",
    () => {
      sessionStorage.clear();

      window.location.href =
        "../auth/login.html";
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadProfileClient();
    renderProfile();
    setupProfileActions();
  }
);