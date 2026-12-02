"use strict";

const portfolioState = {
  filtro: "todos",
  busqueda: "",
  creditoActivo: null
};

const portfolioCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatPortfolioCurrency(value) {
  return portfolioCurrencyFormatter.format(
    value
  );
}

function renderPortfolioIdentity() {
  const user =
    SGCF_ENTIDAD_DEMO.usuarioInterno;

  document.getElementById(
    "navbarUserName"
  ).textContent =
    user.nombre;

  document.getElementById(
    "navbarAvatar"
  ).textContent =
    user.iniciales;

  document.getElementById(
    "navbarUserRole"
  ).textContent =
    user.rol;

  document.getElementById(
    "sidebarUserName"
  ).textContent =
    user.nombre;

  document.getElementById(
    "sidebarAvatar"
  ).textContent =
    user.iniciales;

  document.getElementById(
    "sidebarUserRole"
  ).textContent =
    user.rol;
}

function getPortfolioStatusClass(status) {
  const classes = {
    AL_DIA: "badge-success",
    VENCIDO: "badge-danger",
    PARCIAL: "badge-warning"
  };

  return classes[status]
    || "badge-info";
}

function getFilteredPortfolio() {
  const search =
    portfolioState.busqueda
      .toLowerCase()
      .trim();

  return SGCF_CARTERA_DEMO.filter(
    (credit) => {
      const matchesSearch =
        !search
        || credit.creditoId
          .toLowerCase()
          .includes(search)
        || credit.cliente
          .toLowerCase()
          .includes(search)
        || credit.producto
          .toLowerCase()
          .includes(search);

      let matchesFilter = true;

      if (
        portfolioState.filtro
        === "al-dia"
      ) {
        matchesFilter =
          credit.estado === "AL_DIA";
      }

      if (
        portfolioState.filtro
        === "vencidos"
      ) {
        matchesFilter =
          credit.estado === "VENCIDO";
      }

      if (
        portfolioState.filtro
        === "con-mora"
      ) {
        matchesFilter =
          credit.diasMora > 0;
      }

      return (
        matchesSearch
        && matchesFilter
      );
    }
  );
}

function renderPortfolioSummary() {
  const credits =
    SGCF_CARTERA_DEMO;

  const totalBalance =
    credits.reduce(
      (sum, credit) =>
        sum + credit.saldoPendiente,
      0
    );

  const overdueBalance =
    credits.reduce(
      (sum, credit) =>
        sum + credit.saldoVencido,
      0
    );

  const overdueCount =
    credits.filter(
      (credit) =>
        credit.diasMora > 0
    ).length;

  const healthyCount =
    credits.filter(
      (credit) =>
        credit.estado === "AL_DIA"
    ).length;

  document.getElementById(
    "portfolioCredits"
  ).textContent =
    credits.length;

  document.getElementById(
    "portfolioBalance"
  ).textContent =
    formatPortfolioCurrency(
      totalBalance
    );

  document.getElementById(
    "portfolioOverdueBalance"
  ).textContent =
    formatPortfolioCurrency(
      overdueBalance
    );

  document.getElementById(
    "portfolioOverdueCount"
  ).textContent =
    `${overdueCount} créditos con mora`;

  document.getElementById(
    "portfolioHealthy"
  ).textContent =
    healthyCount;
}

function renderPortfolioTable() {
  const body =
    document.getElementById(
      "portfolioTableBody"
    );

  const credits =
    getFilteredPortfolio();

  document.getElementById(
    "portfolioResultCount"
  ).textContent =
    `${credits.length} créditos`;

  if (!credits.length) {
    body.innerHTML = `
      <tr>
        <td colspan="9">

          <div class="portfolio-empty">

            <h3>
              No se encontraron créditos
            </h3>

            <p
              class="text-secondary"
              style="margin-top: 6px;"
            >
              Ajusta los filtros o la búsqueda.
            </p>

          </div>

        </td>
      </tr>
    `;

    return;
  }

  body.innerHTML =
    credits
      .map(
        (credit) => {
          const client =
            SGCF_ENTIDAD_DEMO.clientes
              .find(
                (item) =>
                  item.id
                  === credit.clienteId
              );

          const initials =
            client
              ? client.iniciales
              : credit.cliente
                .split(" ")
                .slice(0, 2)
                .map(
                  (word) =>
                    word.charAt(0)
                )
                .join("");

          return `
            <tr>

              <td>
                <strong>
                  ${credit.creditoId}
                </strong>
              </td>

              <td>

                <div class="portfolio-client">

                  <div
                    class="portfolio-client__avatar"
                  >
                    ${initials}
                  </div>

                  <div>

                    <p class="portfolio-client__name">
                      ${credit.cliente}
                    </p>

                    <p class="portfolio-client__id">
                      ${credit.clienteId}
                    </p>

                  </div>

                </div>

              </td>

              <td>
                ${credit.producto}
              </td>

              <td>
                ${formatPortfolioCurrency(
                  credit.saldoPendiente
                )}
              </td>

              <td>
                ${formatPortfolioCurrency(
                  credit.valorCuota
                )}
              </td>

              <td>
                ${credit.proximaFecha}
              </td>

              <td>
                ${
                  credit.diasMora > 0
                    ? `
                      <span class="badge badge-danger">
                        ${credit.diasMora} días
                      </span>
                    `
                    : `
                      <span class="badge badge-success">
                        0 días
                      </span>
                    `
                }
              </td>

              <td>
                <span
                  class="
                    badge
                    ${getPortfolioStatusClass(
                      credit.estado
                    )}
                  "
                >
                  ${credit.estado}
                </span>
              </td>

              <td>
                <button
                  class="btn btn-light"
                  type="button"
                  data-credit-id="${credit.creditoId}"
                  style="
                    min-height: 34px;
                    padding: 0 12px;
                  "
                >
                  Ver detalle
                </button>
              </td>

            </tr>
          `;
        }
      )
      .join("");
}

function setupPortfolioSearch() {
  const input =
    document.getElementById(
      "portfolioSearchInput"
    );

  input.addEventListener(
    "input",
    () => {
      portfolioState.busqueda =
        input.value;

      renderPortfolioTable();
    }
  );
}

function setupPortfolioFilters() {
  const buttons =
    document.querySelectorAll(
      "[data-portfolio-filter]"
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

          button.classList.add(
            "is-active"
          );

          portfolioState.filtro =
            button.dataset.portfolioFilter;

          renderPortfolioTable();
        }
      );
    }
  );
}

function getCreditById(id) {
  return SGCF_CARTERA_DEMO.find(
    (credit) =>
      credit.creditoId === id
  ) || null;
}

function renderPortfolioPayments(
  credit
) {
  const container =
    document.getElementById(
      "portfolioPayments"
    );

  if (!credit.pagos.length) {
    container.innerHTML = `
      <div class="portfolio-empty">
        No hay pagos registrados todavía.
      </div>
    `;

    return;
  }

  container.innerHTML =
    credit.pagos
      .map(
        (payment) => `
          <article class="portfolio-list__item">

            <div>

              <p class="portfolio-list__title">
                ${payment.id}
              </p>

              <p class="portfolio-list__meta">
                ${payment.fecha}
                ·
                ${payment.estado}
              </p>

            </div>

            <p class="portfolio-list__amount">
              ${formatPortfolioCurrency(
                payment.monto
              )}
            </p>

          </article>
        `
      )
      .join("");
}

function renderPortfolioInstallments(
  credit
) {
  const container =
    document.getElementById(
      "portfolioInstallments"
    );

  container.innerHTML =
    credit.cuotas
      .map(
        (installment) => `
          <article class="portfolio-list__item">

            <div>

              <p class="portfolio-list__title">
                Cuota ${installment.numero}
              </p>

              <p class="portfolio-list__meta">
                ${installment.fecha}
              </p>

            </div>

            <div style="text-align: right;">

              <p class="portfolio-list__amount">
                ${formatPortfolioCurrency(
                  installment.valor
                )}
              </p>

              <span
                class="
                  badge
                  ${
                    installment.estado
                      === "VENCIDA"
                      ? "badge-danger"
                      : installment.estado
                        === "PAGADA"
                        ? "badge-success"
                        : "badge-warning"
                  }
                "
                style="margin-top: 5px;"
              >
                ${installment.estado}
              </span>

            </div>

          </article>
        `
      )
      .join("");
}

function renderDelinquency(
  credit
) {
  const container =
    document.getElementById(
      "portfolioDelinquency"
    );

  if (credit.diasMora === 0) {
    container.className =
      "portfolio-delinquency portfolio-delinquency--healthy";

    container.innerHTML = `
      <h3 class="portfolio-delinquency__title">
        Crédito al día
      </h3>

      <p class="portfolio-delinquency__description">
        No existen cuotas vencidas ni saldo
        vencido registrado.
      </p>
    `;

    return;
  }

  container.className =
    "portfolio-delinquency";

  container.innerHTML = `
    <h3 class="portfolio-delinquency__title">
      Crédito con mora
    </h3>

    <p class="portfolio-delinquency__description">
      El crédito presenta
      ${credit.diasMora}
      días de mora y un saldo vencido de
      ${formatPortfolioCurrency(
        credit.saldoVencido
      )}.
    </p>
  `;
}

function openPortfolioDetail(
  credit
) {
  portfolioState.creditoActivo =
    credit;

  const detail =
    document.getElementById(
      "portfolioDetail"
    );

  const overlay =
    document.getElementById(
      "portfolioDetailOverlay"
    );

  document.getElementById(
    "portfolioDetailId"
  ).textContent =
    credit.creditoId;

  document.getElementById(
    "portfolioDetailTitle"
  ).textContent =
    credit.producto;

  document.getElementById(
    "portfolioDetailClient"
  ).textContent =
    `${credit.cliente} · ${credit.clienteId}`;

  document.getElementById(
    "portfolioDetailBalance"
  ).textContent =
    formatPortfolioCurrency(
      credit.saldoPendiente
    );

  const status =
    document.getElementById(
      "portfolioDetailStatus"
    );

  status.textContent =
    credit.estado;

  status.className =
    `badge ${getPortfolioStatusClass(
      credit.estado
    )}`;

  document.getElementById(
    "portfolioDetailData"
  ).innerHTML = `
    <article class="portfolio-detail__item">

      <p class="portfolio-detail__item-label">
        Monto original
      </p>

      <p class="portfolio-detail__item-value">
        ${formatPortfolioCurrency(
          credit.montoOriginal
        )}
      </p>

    </article>

    <article class="portfolio-detail__item">

      <p class="portfolio-detail__item-label">
        Próxima cuota
      </p>

      <p class="portfolio-detail__item-value">
        ${formatPortfolioCurrency(
          credit.valorCuota
        )}
      </p>

    </article>

    <article class="portfolio-detail__item">

      <p class="portfolio-detail__item-label">
        Próxima fecha
      </p>

      <p class="portfolio-detail__item-value">
        ${credit.proximaFecha}
      </p>

    </article>

    <article class="portfolio-detail__item">

      <p class="portfolio-detail__item-label">
        Tasa
      </p>

      <p class="portfolio-detail__item-value">
        ${credit.tasa}%
      </p>

    </article>

    <article class="portfolio-detail__item">

      <p class="portfolio-detail__item-label">
        Plazo
      </p>

      <p class="portfolio-detail__item-value">
        ${credit.plazo} meses
      </p>

    </article>

    <article class="portfolio-detail__item">

      <p class="portfolio-detail__item-label">
        Cuotas pendientes
      </p>

      <p class="portfolio-detail__item-value">
        ${credit.cuotasPendientes}
      </p>

    </article>

    <article class="portfolio-detail__item">

      <p class="portfolio-detail__item-label">
        Días de mora
      </p>

      <p class="portfolio-detail__item-value">
        ${credit.diasMora}
      </p>

    </article>

    <article class="portfolio-detail__item">

      <p class="portfolio-detail__item-label">
        Responsable
      </p>

      <p class="portfolio-detail__item-value">
        ${credit.responsable}
      </p>

    </article>
  `;

  renderPortfolioPayments(
    credit
  );

  renderPortfolioInstallments(
    credit
  );

  renderDelinquency(
    credit
  );

  detail.classList.add(
    "is-visible"
  );

  overlay.classList.add(
    "is-visible"
  );
}

function closePortfolioDetail() {
  document.getElementById(
    "portfolioDetail"
  ).classList.remove(
    "is-visible"
  );

  document.getElementById(
    "portfolioDetailOverlay"
  ).classList.remove(
    "is-visible"
  );

  portfolioState.creditoActivo =
    null;
}

function setupPortfolioDetail() {
  document.getElementById(
    "portfolioTableBody"
  ).addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-credit-id]"
        );

      if (!button) {
        return;
      }

      const credit =
        getCreditById(
          button.dataset.creditId
        );

      if (credit) {
        openPortfolioDetail(
          credit
        );
      }
    }
  );

  document.getElementById(
    "closePortfolioDetail"
  ).addEventListener(
    "click",
    closePortfolioDetail
  );

  document.getElementById(
    "portfolioDetailOverlay"
  ).addEventListener(
    "click",
    closePortfolioDetail
  );
}

function setupPortfolioTabs() {
  const buttons =
    document.querySelectorAll(
      "[data-portfolio-tab]"
    );

  const panels =
    document.querySelectorAll(
      "[data-portfolio-panel]"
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
            `[data-portfolio-panel="${button.dataset.portfolioTab}"]`
          ).classList.add(
            "is-active"
          );
        }
      );
    }
  );
}

function setupPortfolioNavigation() {
  document.getElementById(
    "portfolioClientButton"
  ).addEventListener(
    "click",
    () => {
      const credit =
        portfolioState.creditoActivo;

      if (!credit) {
        return;
      }

      sessionStorage.setItem(
        "sgcf-entity-client-id",
        credit.clienteId
      );

      window.location.href =
        "./cliente-detalle.html";
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    renderPortfolioIdentity();
    renderPortfolioSummary();
    renderPortfolioTable();

    setupPortfolioSearch();
    setupPortfolioFilters();
    setupPortfolioDetail();
    setupPortfolioTabs();
    setupPortfolioNavigation();
  }
);