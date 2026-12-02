"use strict";

const transferState = {
  clienteActivo: "miguel",
  destinatarioId: "",
  monto: 0,
  concepto: "",
  estado: "form"
};

const transferCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatTransferCurrency(value) {
  return transferCurrencyFormatter.format(value);
}

function loadTransferClient() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    transferState.clienteActivo =
      savedClient;
  }
}

function getTransferClient() {
  return SGCF_CLIENTES_DEMO[
    transferState.clienteActivo
  ];
}

function renderTransferIdentity(cliente) {
  document.getElementById(
    "navbarUserName"
  ).textContent = cliente.nombre;

  document.getElementById(
    "navbarAvatar"
  ).textContent = cliente.iniciales;

  document.getElementById(
    "sidebarUserName"
  ).textContent = cliente.nombre;

  document.getElementById(
    "sidebarAvatar"
  ).textContent = cliente.iniciales;
}

function getAvailableRecipients() {
  return Object.entries(
    SGCF_CLIENTES_DEMO
  )
    .filter(
      ([key, cliente]) =>
        key !== transferState.clienteActivo
        && cliente.cuenta
        && cliente.cuenta.existe
    )
    .map(
      ([key, cliente]) => ({
        key,
        ...cliente
      })
    );
}

function renderRecipients() {
  const select =
    document.getElementById(
      "recipientSelect"
    );

  const list =
    document.getElementById(
      "recipientList"
    );

  const recipients =
    getAvailableRecipients();

  select.innerHTML = `
    <option value="">
      Selecciona un destinatario
    </option>

    ${recipients
      .map(
        (cliente) => `
          <option value="${cliente.key}">
            ${cliente.nombre}
          </option>
        `
      )
      .join("")}
  `;

  list.innerHTML =
    recipients
      .map(
        (cliente) => `
          <button
            type="button"
            class="transfer-recipient"
            data-recipient="${cliente.key}"
          >
            <div
              class="transfer-recipient__avatar"
            >
              ${cliente.iniciales}
            </div>

            <div>
              <p
                class="transfer-recipient__name"
              >
                ${cliente.nombre}
              </p>

              <p
                class="transfer-recipient__meta"
              >
                Cuenta •••• ${cliente.cuenta.numero}
              </p>
            </div>
          </button>
        `
      )
      .join("");
}

function renderBalance(cliente) {
  const value =
    document.getElementById(
      "availableBalance"
    );

  value.textContent =
    cliente.cuenta.existe
      ? formatTransferCurrency(
          cliente.cuenta.saldoDisponible
        )
      : formatTransferCurrency(0);
}

function showTransferError(message) {
  const element =
    document.getElementById(
      "transferError"
    );

  element.textContent = message;
  element.classList.add("is-visible");
}

function hideTransferError() {
  const element =
    document.getElementById(
      "transferError"
    );

  element.textContent = "";
  element.classList.remove(
    "is-visible"
  );
}

function validateTransfer() {
  hideTransferError();

  const cliente =
    getTransferClient();

  if (!cliente.cuenta.existe) {
    showTransferError(
      "Necesitas una cuenta activa para realizar transferencias."
    );

    return false;
  }

  if (!transferState.destinatarioId) {
    showTransferError(
      "Selecciona un destinatario."
    );

    return false;
  }

  if (
    !transferState.monto
    || transferState.monto <= 0
  ) {
    showTransferError(
      "Ingresa un monto válido."
    );

    return false;
  }

  if (
    transferState.monto
    > cliente.cuenta.saldoDisponible
  ) {
    showTransferError(
      "No tienes saldo disponible suficiente para realizar esta transferencia."
    );

    return false;
  }

  return true;
}

function renderConfirmation() {
  const cliente =
    getTransferClient();

  const destinatario =
    SGCF_CLIENTES_DEMO[
      transferState.destinatarioId
    ];

  const formSection =
    document.getElementById(
      "transferFormSection"
    );

  const confirmSection =
    document.getElementById(
      "transferConfirmSection"
    );

  formSection.classList.add("hidden");
  confirmSection.classList.remove(
    "hidden"
  );

  document.getElementById(
    "confirmOrigin"
  ).textContent =
    `Cuenta •••• ${cliente.cuenta.numero}`;

  document.getElementById(
    "confirmRecipient"
  ).textContent =
    destinatario.nombre;

  document.getElementById(
    "confirmAmount"
  ).textContent =
    formatTransferCurrency(
      transferState.monto
    );

  document.getElementById(
    "confirmConcept"
  ).textContent =
    transferState.concepto
    || "Sin concepto";
}

function generateReference() {
  const datePart =
    new Date()
      .toISOString()
      .slice(0, 10)
      .replaceAll("-", "");

  const randomPart =
    Math.floor(
      1000 + Math.random() * 9000
    );

  return `TRX-${datePart}-${randomPart}`;
}

function shouldGoToReview(cliente) {
  return (
    cliente.tipoPerfil
      === "cliente-riesgo-demo"
    && transferState.monto
      >= 8000000
  );
}

function executeTransfer() {
  const cliente =
    getTransferClient();

  const destinatario =
    SGCF_CLIENTES_DEMO[
      transferState.destinatarioId
    ];

  const reference =
    generateReference();

  const inReview =
    shouldGoToReview(cliente);

  const resultSection =
    document.getElementById(
      "transferResultSection"
    );

  const confirmSection =
    document.getElementById(
      "transferConfirmSection"
    );

  confirmSection.classList.add(
    "hidden"
  );

  resultSection.classList.remove(
    "hidden"
  );

  const resultBox =
    document.getElementById(
      "transferResult"
    );

  if (inReview) {
    resultBox.className =
      "transfer-status transfer-status--review is-visible";

    resultBox.innerHTML = `
      <div class="transfer-status__icon">
        !
      </div>

      <h2 class="transfer-status__title">
        Transferencia en validación
      </h2>

      <p class="transfer-status__description">
        La operación fue recibida correctamente
        y requiere una validación adicional antes
        de completarse.
      </p>

      <p class="transfer-status__amount">
        ${formatTransferCurrency(
          transferState.monto
        )}
      </p>

      <p class="transfer-status__reference">
        Referencia ${reference}
      </p>

      <a
        href="./inicio.html"
        class="btn btn-primary"
        style="margin-top: 24px;"
      >
        Volver al inicio
      </a>
    `;

    return;
  }

  cliente.cuenta.saldoDisponible -=
    transferState.monto;

  cliente.cuenta.saldoTotal -=
    transferState.monto;

  destinatario.cuenta.saldoDisponible +=
    transferState.monto;

  destinatario.cuenta.saldoTotal +=
    transferState.monto;

  cliente.movimientos.unshift({
    id: reference,
    descripcion:
      `Transferencia enviada a ${destinatario.nombre}`,
    fecha: "01 oct 2026",
    estado: "Completada",
    tipoEstado: "success",
    monto: transferState.monto,
    tipo: "salida"
  });

  destinatario.movimientos.unshift({
    id: reference,
    descripcion:
      `Transferencia recibida de ${cliente.nombre}`,
    fecha: "01 oct 2026",
    estado: "Completada",
    tipoEstado: "success",
    monto: transferState.monto,
    tipo: "entrada"
  });

  resultBox.className =
    "transfer-status is-visible";

  resultBox.innerHTML = `
    <div class="transfer-status__icon">
      ✓
    </div>

    <h2 class="transfer-status__title">
      Transferencia realizada
    </h2>

    <p class="transfer-status__description">
      Enviaste dinero correctamente a
      ${destinatario.nombre}.
    </p>

    <p class="transfer-status__amount">
      ${formatTransferCurrency(
        transferState.monto
      )}
    </p>

    <p class="transfer-status__reference">
      Referencia ${reference}
    </p>

    <a
      href="./inicio.html"
      class="btn btn-primary"
      style="margin-top: 24px;"
    >
      Volver al inicio
    </a>
  `;
}

function setupTransferForm() {
  const form =
    document.getElementById(
      "transferForm"
    );

  const recipientSelect =
    document.getElementById(
      "recipientSelect"
    );

  const amountInput =
    document.getElementById(
      "amountInput"
    );

  const conceptInput =
    document.getElementById(
      "conceptInput"
    );

  form.addEventListener(
    "submit",
    (event) => {
      event.preventDefault();

      transferState.destinatarioId =
        recipientSelect.value;

      transferState.monto =
        Number(
          amountInput.value
        );

      transferState.concepto =
        conceptInput.value.trim();

      if (!validateTransfer()) {
        return;
      }

      renderConfirmation();
    }
  );
}

function setupRecipientButtons() {
  const list =
    document.getElementById(
      "recipientList"
    );

  const select =
    document.getElementById(
      "recipientSelect"
    );

  list.addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-recipient]"
        );

      if (!button) {
        return;
      }

      select.value =
        button.dataset.recipient;

      select.focus();
    }
  );
}

function setupConfirmationActions() {
  const backButton =
    document.getElementById(
      "backTransferButton"
    );

  const confirmButton =
    document.getElementById(
      "confirmTransferButton"
    );

  backButton.addEventListener(
    "click",
    () => {
      document
        .getElementById(
          "transferConfirmSection"
        )
        .classList.add("hidden");

      document
        .getElementById(
          "transferFormSection"
        )
        .classList.remove("hidden");
    }
  );

  confirmButton.addEventListener(
    "click",
    executeTransfer
  );
}

function renderTransferHistory(cliente) {
  const container =
    document.getElementById(
      "transferHistory"
    );

  const transfers =
    cliente.movimientos
      .filter(
        (movimiento) =>
          movimiento.descripcion
            .toLowerCase()
            .includes(
              "transferencia"
            )
      )
      .slice(0, 4);

  if (!transfers.length) {
    container.innerHTML = `
      <div class="dashboard-empty">
        <div
          class="dashboard-empty__icon"
        >
          ⇄
        </div>

        <h3>
          Sin transferencias recientes
        </h3>

        <p>
          Tus transferencias aparecerán aquí.
        </p>
      </div>
    `;

    return;
  }

  container.innerHTML =
    transfers
      .map(
        (transfer) => `
          <div
            class="transfer-history__item"
          >
            <div
              class="transfer-history__icon"
            >
              ${
                transfer.tipo === "entrada"
                  ? "↓"
                  : "↑"
              }
            </div>

            <div>
              <p
                class="transfer-history__name"
              >
                ${transfer.descripcion}
              </p>

              <p
                class="transfer-history__meta"
              >
                ${transfer.fecha}
                ·
                ${transfer.estado}
              </p>
            </div>

            <p
              class="transfer-history__amount"
            >
              ${
                transfer.tipo === "entrada"
                  ? "+"
                  : "-"
              }${formatTransferCurrency(
                transfer.monto
              )}
            </p>
          </div>
        `
      )
      .join("");
}

function renderTransferPage() {
  const cliente =
    getTransferClient();

  renderTransferIdentity(cliente);
  renderRecipients();
  renderBalance(cliente);
  renderTransferHistory(cliente);
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadTransferClient();
    renderTransferPage();
    setupTransferForm();
    setupRecipientButtons();
    setupConfirmationActions();
  }
);