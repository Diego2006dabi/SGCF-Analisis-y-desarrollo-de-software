"use strict";

const accountState = {
  clienteActivo: "miguel",
  tabActivo: "movimientos"
};

const accountCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatAccountCurrency(value) {
  return accountCurrencyFormatter.format(value);
}

function loadAccountClient() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    accountState.clienteActivo =
      savedClient;
  }
}

function getAccountClient() {
  return SGCF_CLIENTES_DEMO[
    accountState.clienteActivo
  ];
}

function renderAccountIdentity(cliente) {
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

function renderNoAccount(cliente) {
  const content =
    document.getElementById(
      "accountContent"
    );

  content.innerHTML = `
    <section class="card account-empty fade-up">

      <div class="account-empty__icon">
        ◫
      </div>

      <h1>
        Aún no tienes una cuenta activa
      </h1>

      <p>
        ${cliente.primerNombre}, cuando tengas
        una cuenta de ahorros disponible,
        podrás consultar aquí tu saldo,
        movimientos, bolsillos y operaciones.
      </p>

      <a
        href="./solicitudes.html"
        class="btn btn-primary"
        style="margin-top: 24px;"
      >
        Ver solicitudes
      </a>

    </section>
  `;
}

function renderAccountHero(cliente) {
  const cuenta =
    cliente.cuenta;

  document.getElementById(
    "accountNumber"
  ).textContent =
    `Cuenta •••• ${cuenta.numero}`;

  document.getElementById(
    "accountBalance"
  ).textContent =
    formatAccountCurrency(
      cuenta.saldoDisponible
    );

  document.getElementById(
    "accountStatus"
  ).textContent =
    cuenta.estado;
}

function renderAccountSummary(cliente) {
  const cuenta =
    cliente.cuenta;

  const container =
    document.getElementById(
      "accountSummary"
    );

  container.innerHTML = `
    <article class="account-summary__card">
      <p class="account-summary__label">
        Saldo total
      </p>

      <p class="account-summary__value">
        ${formatAccountCurrency(
          cuenta.saldoTotal
        )}
      </p>
    </article>

    <article class="account-summary__card">
      <p class="account-summary__label">
        Saldo en bolsillos
      </p>

      <p class="account-summary__value">
        ${formatAccountCurrency(
          cuenta.saldoBolsillos
        )}
      </p>
    </article>

    <article class="account-summary__card">
      <p class="account-summary__label">
        Bolsillos activos
      </p>

      <p class="account-summary__value">
        ${cuenta.bolsillos.length}
      </p>
    </article>
  `;
}

function renderAccountMovements(cliente) {
  const container =
    document.getElementById(
      "accountMovements"
    );

  if (!cliente.movimientos.length) {
    container.innerHTML = `
      <div class="dashboard-empty">

        <div
          class="dashboard-empty__icon"
        >
          ◫
        </div>

        <h3>
          Sin movimientos
        </h3>

        <p>
          Tus operaciones aparecerán
          aquí cuando empieces a usar
          la cuenta.
        </p>

      </div>
    `;

    return;
  }

  container.innerHTML =
    cliente.movimientos
      .map(
        (movimiento) => {
          const isIncome =
            movimiento.tipo
            === "entrada";

          const sign =
            isIncome
              ? "+"
              : "-";

          return `
            <article
              class="
                account-movement
                ${
                  isIncome
                    ? "account-movement--income"
                    : ""
                }
              "
            >

              <div
                class="account-movement__icon"
              >
                ${
                  isIncome
                    ? "↓"
                    : "↑"
                }
              </div>

              <div>

                <h3
                  class="account-movement__title"
                >
                  ${movimiento.descripcion}
                </h3>

                <p
                  class="account-movement__meta"
                >
                  ${movimiento.fecha}
                  ·
                  ${movimiento.estado}
                </p>

              </div>

              <div
                class="
                  account-movement__amount
                  ${
                    isIncome
                      ? "account-movement__amount--income"
                      : ""
                  }
                "
              >
                ${sign}${formatAccountCurrency(
                  movimiento.monto
                )}
              </div>

            </article>
          `;
        }
      )
      .join("");
}

function renderPockets(cliente) {
  const container =
    document.getElementById(
      "pocketsGrid"
    );

  const bolsillos =
    cliente.cuenta.bolsillos;

  if (!bolsillos.length) {
    container.innerHTML = `
      <article
        class="card product-empty"
      >
        <div class="product-empty__icon">
          ◇
        </div>

        <h2>
          Aún no tienes bolsillos
        </h2>

        <p>
          Puedes crear bolsillos para separar
          parte de tu saldo por objetivos.
        </p>

        <button
          class="btn btn-secondary"
          type="button"
          style="margin-top: 20px;"
        >
          + Crear bolsillo
        </button>
      </article>
    `;

    return;
  }

  container.innerHTML =
    bolsillos
      .map(
        (bolsillo, index) => {
          const progreso =
            bolsillo.meta > 0
              ? Math.min(
                  Math.round(
                    (
                      bolsillo.saldo
                      / bolsillo.meta
                    )
                    * 100
                  ),
                  100
                )
              : 0;

          return `
            <article
              class="
                pocket-card
                fade-up
                stagger-${Math.min(
                  index + 1,
                  6
                )}
              "
            >

              <h3 class="pocket-card__name">
                ${bolsillo.nombre}
              </h3>

              <p class="pocket-card__balance">
                ${formatAccountCurrency(
                  bolsillo.saldo
                )}
              </p>

              <p class="pocket-card__meta">
                Meta:
                ${formatAccountCurrency(
                  bolsillo.meta
                )}
              </p>

              <div class="pocket-card__progress">

                <div class="pocket-card__track">

                  <div
                    class="pocket-card__bar"
                    style="
                      width: ${progreso}%;
                    "
                  ></div>

                </div>

                <p
                  class="pocket-card__meta"
                  style="margin-top: 8px;"
                >
                  ${progreso}% alcanzado
                </p>

              </div>

            </article>
          `;
        }
      )
      .join("");
}

function renderAccountDetails(cliente) {
  const cuenta =
    cliente.cuenta;

  const container =
    document.getElementById(
      "accountDetails"
    );

  container.innerHTML = `
    <article class="account-detail">
      <p class="account-detail__label">
        Tipo de producto
      </p>

      <p class="account-detail__value">
        ${cuenta.tipo}
      </p>
    </article>

    <article class="account-detail">
      <p class="account-detail__label">
        Número de cuenta
      </p>

      <p class="account-detail__value">
        •••• ${cuenta.numero}
      </p>
    </article>

    <article class="account-detail">
      <p class="account-detail__label">
        Estado
      </p>

      <p class="account-detail__value">
        ${cuenta.estado}
      </p>
    </article>

    <article class="account-detail">
      <p class="account-detail__label">
        Fecha de apertura
      </p>

      <p class="account-detail__value">
        ${cuenta.fechaApertura}
      </p>
    </article>
  `;
}

function setupAccountTabs() {
  const buttons =
    document.querySelectorAll(
      "[data-account-tab]"
    );

  const panels =
    document.querySelectorAll(
      "[data-account-panel]"
    );

  buttons.forEach(
    (button) => {
      button.addEventListener(
        "click",
        () => {
          accountState.tabActivo =
            button.dataset.accountTab;

          buttons.forEach(
            (item) =>
              item.classList.remove(
                "is-active"
              )
          );

          panels.forEach(
            (panel) =>
              panel.classList.remove(
                "is-active"
              )
          );

          button.classList.add(
            "is-active"
          );

          const panel =
            document.querySelector(
              `[data-account-panel="${accountState.tabActivo}"]`
            );

          if (panel) {
            panel.classList.add(
              "is-active"
            );
          }
        }
      );
    }
  );
}

function setupAccountActions() {
  const transferButton =
    document.getElementById(
      "accountTransferButton"
    );

  const productsButton =
    document.getElementById(
      "backToProductsButton"
    );

  if (transferButton) {
    transferButton.addEventListener(
      "click",
      () => {
        window.location.href =
          "./transferencias.html";
      }
    );
  }

  if (productsButton) {
    productsButton.addEventListener(
      "click",
      () => {
        window.location.href =
          "./productos.html";
      }
    );
  }
}

function renderAccountPage() {
  const cliente =
    getAccountClient();

  renderAccountIdentity(cliente);

  if (!cliente.cuenta.existe) {
    renderNoAccount(cliente);

    return;
  }

  renderAccountHero(cliente);
  renderAccountSummary(cliente);
  renderAccountMovements(cliente);
  renderPockets(cliente);
  renderAccountDetails(cliente);

  setupAccountTabs();
  setupAccountActions();
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadAccountClient();
    renderAccountPage();
  }
);