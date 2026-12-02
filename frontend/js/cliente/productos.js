"use strict";

const productsState = {
  clienteActivo: "miguel",
  filtroActivo: "todos"
};

const productsCurrencyFormatter =
  new Intl.NumberFormat(
    "es-CO",
    {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }
  );

function formatProductCurrency(value) {
  return productsCurrencyFormatter.format(value);
}

function getProductsClient() {
  return SGCF_CLIENTES_DEMO[
    productsState.clienteActivo
  ];
}

function loadProductsClient() {
  const savedClient =
    sessionStorage.getItem(
      "sgcf-demo-client"
    );

  if (
    savedClient
    && SGCF_CLIENTES_DEMO[savedClient]
  ) {
    productsState.clienteActivo =
      savedClient;
  }
}

function renderProductsIdentity(cliente) {
  document.getElementById(
    "productsWelcomeName"
  ).textContent =
    cliente.primerNombre;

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

function getProductRoute(type) {
  const routes = {
    cuenta: "./cuenta.html",
    tarjeta: "./tarjeta.html",
    prestamo: "./prestamo.html"
  };

  return routes[type] || "#";
}

function renderAccountCard(cliente) {
  if (!cliente.cuenta.existe) {
    return "";
  }

  const cuenta = cliente.cuenta;

  return `
    <article
      class="product-card product-card--account fade-up"
      data-product-type="cuenta"
    >
      <div class="product-card__header">
        <div class="product-card__icon">
          ◫
        </div>

        <span class="badge badge-success">
          ${cuenta.estado}
        </span>
      </div>

      <h2 class="product-card__name">
        Cuenta de ahorros
      </h2>

      <p class="product-card__identifier">
        Cuenta •••• ${cuenta.numero}
      </p>

      <p class="product-card__value">
        ${formatProductCurrency(
          cuenta.saldoDisponible
        )}
      </p>

      <p class="product-card__value-label">
        Saldo disponible
      </p>

      <div class="product-card__footer">
        <span class="text-sm text-secondary">
          Total:
          ${formatProductCurrency(
            cuenta.saldoTotal
          )}
        </span>

        <button
          class="product-card__detail-button"
          type="button"
          data-product-route="${getProductRoute(
            "cuenta"
          )}"
        >
          Ver detalle
          <span>→</span>
        </button>
      </div>
    </article>
  `;
}

function renderCreditCard(cliente) {
  if (!cliente.tarjeta.existe) {
    return "";
  }

  const tarjeta = cliente.tarjeta;

  return `
    <article
      class="product-card product-card--card fade-up"
      data-product-type="tarjeta"
    >
      <div class="product-card__header">
        <div class="product-card__icon">
          ◈
        </div>

        <span
          class="badge"
          style="
            background:
              rgba(255,255,255,.13);
            color: #fff;
          "
        >
          ${tarjeta.estado}
        </span>
      </div>

      <h2 class="product-card__name">
        Tarjeta de crédito
      </h2>

      <p class="product-card__identifier">
        •••• ${tarjeta.numero}
      </p>

      <p class="product-card__value">
        ${formatProductCurrency(
          tarjeta.cupoDisponible
        )}
      </p>

      <p class="product-card__value-label">
        Cupo disponible
      </p>

      <div class="product-card__footer">
        <span
          style="
            font-size: .78rem;
            color:
              rgba(255,255,255,.64);
          "
        >
          Cupo:
          ${formatProductCurrency(
            tarjeta.cupoTotal
          )}
        </span>

        <button
          class="product-card__detail-button"
          type="button"
          data-product-route="${getProductRoute(
            "tarjeta"
          )}"
        >
          Ver tarjeta
          <span>→</span>
        </button>
      </div>
    </article>
  `;
}

function renderLoanCard(cliente) {
  if (!cliente.prestamo.existe) {
    return "";
  }

  const prestamo = cliente.prestamo;

  return `
    <article
      class="product-card product-card--loan fade-up"
      data-product-type="prestamo"
    >
      <div class="product-card__header">
        <div class="product-card__icon">
          $
        </div>

        <span class="badge badge-primary">
          ${prestamo.estado}
        </span>
      </div>

      <h2 class="product-card__name">
        ${prestamo.producto}
      </h2>

      <p class="product-card__identifier">
        Crédito ${prestamo.id}
      </p>

      <p class="product-card__value">
        ${formatProductCurrency(
          prestamo.saldoPendiente
        )}
      </p>

      <p class="product-card__value-label">
        Saldo pendiente
      </p>

      <div class="product-card__footer">
        <span class="text-sm text-secondary">
          ${prestamo.cuotasRestantes}
          cuotas restantes
        </span>

        <button
          class="product-card__detail-button"
          type="button"
          data-product-route="${getProductRoute(
            "prestamo"
          )}"
        >
          Ver préstamo
          <span>→</span>
        </button>
      </div>
    </article>
  `;
}

function renderProductsSummary(cliente) {
  const container =
    document.getElementById(
      "productsSummary"
    );

  const totalProductos =
    cliente.productos.length;

  const disponibleCuenta =
    cliente.cuenta.existe
      ? cliente.cuenta.saldoDisponible
      : 0;

  const cupoDisponible =
    cliente.tarjeta.existe
      ? cliente.tarjeta.cupoDisponible
      : 0;

  container.innerHTML = `
    <article class="products-summary__item">
      <p class="products-summary__label">
        Productos activos
      </p>

      <p class="products-summary__value">
        ${totalProductos}
      </p>
    </article>

    <article class="products-summary__item">
      <p class="products-summary__label">
        Saldo disponible
      </p>

      <p class="products-summary__value">
        ${formatProductCurrency(
          disponibleCuenta
        )}
      </p>
    </article>

    <article class="products-summary__item">
      <p class="products-summary__label">
        Cupo disponible
      </p>

      <p class="products-summary__value">
        ${formatProductCurrency(
          cupoDisponible
        )}
      </p>
    </article>
  `;
}

function getRenderedCards(cliente) {
  const cards = [
    {
      type: "cuenta",
      html: renderAccountCard(cliente)
    },
    {
      type: "tarjeta",
      html: renderCreditCard(cliente)
    },
    {
      type: "prestamo",
      html: renderLoanCard(cliente)
    }
  ];

  return cards.filter(
    (card) =>
      card.html
      && (
        productsState.filtroActivo
          === "todos"
        || productsState.filtroActivo
          === card.type
      )
  );
}

function renderProducts(cliente) {
  const grid =
    document.getElementById(
      "productsGrid"
    );

  const cards =
    getRenderedCards(cliente);

  if (!cards.length) {
    grid.innerHTML = `
      <article
        class="card product-empty fade-up"
      >
        <div class="product-empty__icon">
          ◇
        </div>

        <h2>
          No hay productos para mostrar
        </h2>

        <p>
          ${
            cliente.productos.length
              ? "No tienes productos dentro de esta categoría."
              : "Cuando tengas un producto financiero activo, aparecerá aquí."
          }
        </p>

        ${
          !cliente.productos.length
            ? `
              <a
                href="./solicitudes.html"
                class="btn btn-primary"
                style="margin-top: 22px;"
              >
                Solicitar un crédito
              </a>
            `
            : ""
        }
      </article>
    `;

    return;
  }

  grid.innerHTML =
    cards
      .map(
        (card, index) =>
          card.html.replace(
            "fade-up",
            `fade-up stagger-${index + 1}`
          )
      )
      .join("");
}

function renderProductsPage() {
  const cliente =
    getProductsClient();

  renderProductsIdentity(cliente);
  renderProductsSummary(cliente);
  renderProducts(cliente);
}

function setupFilters() {
  const buttons =
    document.querySelectorAll(
      "[data-product-filter]"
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

          productsState.filtroActivo =
            button.dataset.productFilter;

          renderProducts(
            getProductsClient()
          );
        }
      );
    }
  );
}

function setupProductNavigation() {
  const grid =
    document.getElementById(
      "productsGrid"
    );

  grid.addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-product-route]"
        );

      if (!button) {
        return;
      }

      window.location.href =
        button.dataset.productRoute;
    }
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    loadProductsClient();
    renderProductsPage();
    setupFilters();
    setupProductNavigation();
  }
);