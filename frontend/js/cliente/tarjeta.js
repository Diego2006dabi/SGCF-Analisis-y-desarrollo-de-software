"use strict";

const cardState = {
  clienteActivo: "miguel"
};

const cardCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatCardCurrency(value) {
  return cardCurrencyFormatter.format(value);
}

function loadCardClient() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    cardState.clienteActivo =
      savedClient;
  }
}

function getCardClient() {
  return SGCF_CLIENTES_DEMO[
    cardState.clienteActivo
  ];
}

function renderCardIdentity(cliente) {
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

function renderEmptyCard(cliente) {
  document.getElementById(
    "cardContent"
  ).innerHTML = `
    <section class="card card-empty fade-up">

      <div class="card-empty__icon">
        ◈
      </div>

      <h1>
        No tienes una tarjeta de crédito
      </h1>

      <p
        class="text-secondary"
        style="
          max-width: 460px;
          margin-top: 8px;
        "
      >
        ${cliente.primerNombre}, cuando tengas
        una tarjeta activa podrás consultar
        aquí tu cupo, movimientos y pagos.
      </p>

      <a
        href="./productos.html"
        class="btn btn-primary"
        style="margin-top: 22px;"
      >
        Volver a productos
      </a>

    </section>
  `;
}

function renderCardData(cliente) {
  const tarjeta =
    cliente.tarjeta;

  document.getElementById(
    "creditCardNumber"
  ).textContent =
    `•••• •••• •••• ${tarjeta.numero}`;

  document.getElementById(
    "creditCardHolder"
  ).textContent =
    cliente.nombre.toUpperCase();

  document.getElementById(
    "creditAvailable"
  ).textContent =
    formatCardCurrency(
      tarjeta.cupoDisponible
    );

  document.getElementById(
    "creditTotal"
  ).textContent =
    formatCardCurrency(
      tarjeta.cupoTotal
    );

  document.getElementById(
    "creditUsed"
  ).textContent =
    formatCardCurrency(
      tarjeta.cupoUtilizado
    );

  document.getElementById(
    "creditMinimumPayment"
  ).textContent =
    formatCardCurrency(
      tarjeta.pagoMinimo
    );

  document.getElementById(
    "creditTotalPayment"
  ).textContent =
    formatCardCurrency(
      tarjeta.pagoTotal
    );

  document.getElementById(
    "creditCutDate"
  ).textContent =
    tarjeta.fechaCorte;

  document.getElementById(
    "creditPaymentDate"
  ).textContent =
    tarjeta.fechaPago;

  const utilization =
    Math.round(
      (
        tarjeta.cupoUtilizado
        / tarjeta.cupoTotal
      ) * 100
    );

  document.getElementById(
    "creditUtilizationBar"
  ).style.width =
    `${utilization}%`;

  document.getElementById(
    "creditUtilizationText"
  ).textContent =
    `${utilization}% utilizado`;
}

function renderCardMovements(cliente) {
  const container =
    document.getElementById(
      "creditMovements"
    );

  container.innerHTML =
    cliente.tarjeta.movimientos
      .map(
        (movimiento) => `
          <article class="credit-movement">

            <div class="credit-movement__icon">
              $
            </div>

            <div>

              <h3 class="credit-movement__name">
                ${movimiento.comercio}
              </h3>

              <p class="credit-movement__meta">
                ${movimiento.categoria}
                ·
                ${movimiento.fecha}
                ·
                ${movimiento.estado}
              </p>

            </div>

            <p class="credit-movement__amount">
              -${formatCardCurrency(
                movimiento.monto
              )}
            </p>

          </article>
        `
      )
      .join("");
}

function setupCardActions() {
  document.getElementById(
    "payCardButton"
  ).addEventListener(
    "click",
    () => {
      const cliente =
        getCardClient();

      if (!cliente.cuenta.existe) {
        alert(
          "Necesitas una cuenta activa para pagar la tarjeta."
        );

        return;
      }

      alert(
        "El flujo de pago será conectado al backend en la etapa de integración."
      );
    }
  );

  document.getElementById(
    "simulatePurchaseButton"
  ).addEventListener(
    "click",
    () => {
      alert(
        "La simulación de compras se conectará al flujo transaccional del SGCF."
      );
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadCardClient();

    const cliente =
      getCardClient();

    renderCardIdentity(cliente);

    if (!cliente.tarjeta.existe) {
      renderEmptyCard(cliente);

      return;
    }

    renderCardData(cliente);
    renderCardMovements(cliente);
    setupCardActions();
  }
);