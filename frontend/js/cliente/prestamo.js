"use strict";

const loanState = {
  clienteActivo: "miguel",
  tabActivo: "cuotas"
};

const loanCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatLoanCurrency(value) {
  return loanCurrencyFormatter.format(value);
}

function loadLoanClient() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    loanState.clienteActivo =
      savedClient;
  }
}

function getLoanClient() {
  return SGCF_CLIENTES_DEMO[
    loanState.clienteActivo
  ];
}

function renderLoanIdentity(cliente) {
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

function renderNoLoan(cliente) {
  document.getElementById(
    "loanContent"
  ).innerHTML = `
    <section class="card loan-empty fade-up">

      <div
        class="dashboard-empty__icon"
        style="
          width: 72px;
          height: 72px;
          font-size: 1.5rem;
        "
      >
        $
      </div>

      <h1>
        No tienes préstamos activos
      </h1>

      <p
        class="text-secondary"
        style="
          margin-top: 8px;
          max-width: 440px;
        "
      >
        ${cliente.primerNombre}, cuando tengas
        un crédito desembolsado podrás consultar
        aquí tus cuotas, pagos y saldo pendiente.
      </p>

      <a
        href="./solicitudes.html"
        class="btn btn-primary"
        style="margin-top: 22px;"
      >
        Ver solicitudes
      </a>

    </section>
  `;
}

function renderLoanData(cliente) {
  const prestamo =
    cliente.prestamo;

  document.getElementById(
    "loanTitle"
  ).textContent =
    prestamo.producto;

  document.getElementById(
    "loanBalance"
  ).textContent =
    formatLoanCurrency(
      prestamo.saldoPendiente
    );

  document.getElementById(
    "loanOriginalAmount"
  ).textContent =
    formatLoanCurrency(
      prestamo.montoOriginal
    );

  document.getElementById(
    "loanRate"
  ).textContent =
    `${prestamo.tasa}%`;

  document.getElementById(
    "loanTerm"
  ).textContent =
    `${prestamo.plazo} meses`;

  document.getElementById(
    "loanRemaining"
  ).textContent =
    `${prestamo.cuotasRestantes}`;

  document.getElementById(
    "loanNextAmount"
  ).textContent =
    formatLoanCurrency(
      prestamo.proximaCuota
    );

  document.getElementById(
    "loanNextDate"
  ).textContent =
    prestamo.proximaFecha;

  const paidPercent =
    Math.round(
      (
        (
          prestamo.montoOriginal
          - prestamo.saldoPendiente
        )
        / prestamo.montoOriginal
      )
      * 100
    );

  document.getElementById(
    "loanProgressBar"
  ).style.width =
    `${paidPercent}%`;

  document.getElementById(
    "loanProgressText"
  ).textContent =
    `${paidPercent}% del capital amortizado`;
}

function renderLoanInstallments(cliente) {
  document.getElementById(
    "loanInstallmentsBody"
  ).innerHTML =
    cliente.prestamo.cuotas
      .map(
        (cuota) => `
          <tr>
            <td>
              ${cuota.numero}
            </td>

            <td>
              ${cuota.fecha}
            </td>

            <td>
              ${formatLoanCurrency(
                cuota.capital
              )}
            </td>

            <td>
              ${formatLoanCurrency(
                cuota.interes
              )}
            </td>

            <td>
              <strong>
                ${formatLoanCurrency(
                  cuota.total
                )}
              </strong>
            </td>

            <td>
              <span class="badge badge-warning">
                ${cuota.estado}
              </span>
            </td>
          </tr>
        `
      )
      .join("");
}

function renderLoanPayments(cliente) {
  document.getElementById(
    "loanPaymentsBody"
  ).innerHTML =
    cliente.prestamo.pagos
      .map(
        (pago) => `
          <tr>
            <td>
              ${pago.id}
            </td>

            <td>
              ${pago.fecha}
            </td>

            <td>
              <strong>
                ${formatLoanCurrency(
                  pago.monto
                )}
              </strong>
            </td>

            <td>
              <span class="badge badge-success">
                ${pago.estado}
              </span>
            </td>
          </tr>
        `
      )
      .join("");
}

function setupLoanTabs() {
  const buttons =
    document.querySelectorAll(
      "[data-loan-tab]"
    );

  const panels =
    document.querySelectorAll(
      "[data-loan-panel]"
    );

  buttons.forEach(
    (button) => {
      button.addEventListener(
        "click",
        () => {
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

          document.querySelector(
            `[data-loan-panel="${button.dataset.loanTab}"]`
          ).classList.add(
            "is-active"
          );
        }
      );
    }
  );
}

function setupLoanPayment() {
  document.getElementById(
    "payLoanButton"
  ).addEventListener(
    "click",
    () => {
      const cliente =
        getLoanClient();

      if (!cliente.cuenta.existe) {
        alert(
          "Necesitas una cuenta activa para pagar la cuota."
        );

        return;
      }

      if (
        cliente.cuenta.saldoDisponible
        < cliente.prestamo.proximaCuota
      ) {
        alert(
          "No tienes saldo suficiente para pagar la próxima cuota."
        );

        return;
      }

      alert(
        "El flujo de aplicación de pago será conectado al backend y a las tablas pago, cuota y aplicacion_pago."
      );
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadLoanClient();

    const cliente =
      getLoanClient();

    renderLoanIdentity(cliente);

    if (!cliente.prestamo.existe) {
      renderNoLoan(cliente);

      return;
    }

    renderLoanData(cliente);
    renderLoanInstallments(cliente);
    renderLoanPayments(cliente);

    setupLoanTabs();
    setupLoanPayment();
  }
);