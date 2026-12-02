"use strict";

const auditState = {
  filtro: "todos",
  busqueda: "",
  registroActivo: null
};

function renderAuditIdentity() {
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

function getAuditResultClass(
  result
) {
  const classes = {
    EXITOSO: "badge-success",
    EN_REVISION: "badge-warning",
    PENDIENTE: "badge-warning",
    RECHAZADO: "badge-danger",
    ERROR: "badge-danger"
  };

  return classes[result]
    || "badge-info";
}

function getAuditUserInitials(
  name
) {
  return name
    .split(" ")
    .slice(0, 2)
    .map(
      (word) =>
        word.charAt(0)
    )
    .join("");
}

function getFilteredAuditRecords() {
  const search =
    auditState.busqueda
      .toLowerCase()
      .trim();

  return SGCF_AUDITORIA_DEMO.filter(
    (record) => {
      const matchesSearch =
        !search
        || record.id
          .toLowerCase()
          .includes(search)
        || record.usuario
          .toLowerCase()
          .includes(search)
        || record.modulo
          .toLowerCase()
          .includes(search)
        || record.accion
          .toLowerCase()
          .includes(search)
        || record.entidadId
          .toLowerCase()
          .includes(search);

      let matchesFilter = true;

      if (
        auditState.filtro
        === "entidad"
      ) {
        matchesFilter =
          record.origen
          === "Portal Entidad";
      }

      if (
        auditState.filtro
        === "cliente"
      ) {
        matchesFilter =
          record.origen
          === "Portal Cliente";
      }

      if (
        auditState.filtro
        === "exitosos"
      ) {
        matchesFilter =
          record.resultado
          === "EXITOSO";
      }

      if (
        auditState.filtro
        === "revision"
      ) {
        matchesFilter =
          record.resultado
            === "EN_REVISION"
          || record.resultado
            === "PENDIENTE";
      }

      return (
        matchesSearch
        && matchesFilter
      );
    }
  );
}

function renderAuditSummary() {
  const records =
    SGCF_AUDITORIA_DEMO;

  const entityRecords =
    records.filter(
      (record) =>
        record.origen
        === "Portal Entidad"
    ).length;

  const clientRecords =
    records.filter(
      (record) =>
        record.origen
        === "Portal Cliente"
    ).length;

  const reviewRecords =
    records.filter(
      (record) =>
        record.resultado
          === "EN_REVISION"
        || record.resultado
          === "PENDIENTE"
    ).length;

  document.getElementById(
    "auditTotal"
  ).textContent =
    records.length;

  document.getElementById(
    "auditEntity"
  ).textContent =
    entityRecords;

  document.getElementById(
    "auditClient"
  ).textContent =
    clientRecords;

  document.getElementById(
    "auditReview"
  ).textContent =
    reviewRecords;
}

function renderAuditTable() {
  const records =
    getFilteredAuditRecords();

  const body =
    document.getElementById(
      "auditTableBody"
    );

  document.getElementById(
    "auditResultCount"
  ).textContent =
    `${records.length} registros`;

  if (!records.length) {
    body.innerHTML = `
      <tr>
        <td colspan="9">

          <div class="audit-empty">

            <h3>
              No se encontraron registros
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
    records
      .map(
        (record) => `
          <tr>

            <td>
              <strong>
                ${record.id}
              </strong>
            </td>

            <td>

              <div class="audit-user">

                <div
                  class="audit-user__avatar"
                >
                  ${getAuditUserInitials(
                    record.usuario
                  )}
                </div>

                <div>

                  <p class="audit-user__name">
                    ${record.usuario}
                  </p>

                  <p class="audit-user__role">
                    ${record.rol}
                  </p>

                </div>

              </div>

            </td>

            <td>
              ${record.modulo}
            </td>

            <td>
              ${record.accion}
            </td>

            <td>
              ${record.entidad}
            </td>

            <td>
              ${record.entidadId}
            </td>

            <td>
              <span
                class="
                  badge
                  ${getAuditResultClass(
                    record.resultado
                  )}
                "
              >
                ${record.resultado}
              </span>
            </td>

            <td>
              ${record.fecha}
              ·
              ${record.hora}
            </td>

            <td>

              <button
                class="btn btn-light"
                type="button"
                data-audit-id="${record.id}"
                style="
                  min-height: 34px;
                  padding: 0 12px;
                "
              >
                Ver detalle
              </button>

            </td>

          </tr>
        `
      )
      .join("");
}

function setupAuditSearch() {
  const input =
    document.getElementById(
      "auditSearchInput"
    );

  input.addEventListener(
    "input",
    () => {
      auditState.busqueda =
        input.value;

      renderAuditTable();
    }
  );
}

function setupAuditFilters() {
  const buttons =
    document.querySelectorAll(
      "[data-audit-filter]"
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

          auditState.filtro =
            button.dataset.auditFilter;

          renderAuditTable();
        }
      );
    }
  );
}

function getAuditRecordById(id) {
  return SGCF_AUDITORIA_DEMO.find(
    (record) =>
      record.id === id
  ) || null;
}

function openAuditDetail(
  record
) {
  auditState.registroActivo =
    record;

  document.getElementById(
    "auditDetailId"
  ).textContent =
    record.id;

  document.getElementById(
    "auditDetailTitle"
  ).textContent =
    record.accion
      .replaceAll("_", " ");

  document.getElementById(
    "auditDetailDescription"
  ).textContent =
    record.descripcion;

  const result =
    document.getElementById(
      "auditDetailResult"
    );

  result.textContent =
    record.resultado;

  result.className =
    `badge ${getAuditResultClass(
      record.resultado
    )}`;

  document.getElementById(
    "auditDetailData"
  ).innerHTML = `
    <div class="audit-detail__row">

      <span class="audit-detail__label">
        Usuario
      </span>

      <strong class="audit-detail__value">
        ${record.usuario}
      </strong>

    </div>

    <div class="audit-detail__row">

      <span class="audit-detail__label">
        Rol
      </span>

      <strong class="audit-detail__value">
        ${record.rol}
      </strong>

    </div>

    <div class="audit-detail__row">

      <span class="audit-detail__label">
        Módulo
      </span>

      <strong class="audit-detail__value">
        ${record.modulo}
      </strong>

    </div>

    <div class="audit-detail__row">

      <span class="audit-detail__label">
        Entidad
      </span>

      <strong class="audit-detail__value">
        ${record.entidad}
      </strong>

    </div>

    <div class="audit-detail__row">

      <span class="audit-detail__label">
        Identificador
      </span>

      <strong class="audit-detail__value">
        ${record.entidadId}
      </strong>

    </div>

    <div class="audit-detail__row">

      <span class="audit-detail__label">
        Fecha y hora
      </span>

      <strong class="audit-detail__value">
        ${record.fecha}
        ·
        ${record.hora}
      </strong>

    </div>

    <div class="audit-detail__row">

      <span class="audit-detail__label">
        Origen
      </span>

      <strong class="audit-detail__value">
        ${record.origen}
      </strong>

    </div>

    <div class="audit-detail__row">

      <span class="audit-detail__label">
        Cliente asociado
      </span>

      <strong class="audit-detail__value">
        ${record.detalle.cliente}
      </strong>

    </div>

    <div class="audit-detail__row">

      <span class="audit-detail__label">
        Referencia
      </span>

      <strong class="audit-detail__value">
        ${record.detalle.referencia}
      </strong>

    </div>
  `;

  document.getElementById(
    "auditDetailChanges"
  ).textContent =
    record.detalle.cambios;

  document.getElementById(
    "auditDetail"
  ).classList.add(
    "is-visible"
  );

  document.getElementById(
    "auditDetailOverlay"
  ).classList.add(
    "is-visible"
  );
}

function closeAuditDetail() {
  document.getElementById(
    "auditDetail"
  ).classList.remove(
    "is-visible"
  );

  document.getElementById(
    "auditDetailOverlay"
  ).classList.remove(
    "is-visible"
  );

  auditState.registroActivo =
    null;
}

function setupAuditDetail() {
  document.getElementById(
    "auditTableBody"
  ).addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-audit-id]"
        );

      if (!button) {
        return;
      }

      const record =
        getAuditRecordById(
          button.dataset.auditId
        );

      if (record) {
        openAuditDetail(
          record
        );
      }
    }
  );

  document.getElementById(
    "closeAuditDetail"
  ).addEventListener(
    "click",
    closeAuditDetail
  );

  document.getElementById(
    "auditDetailOverlay"
  ).addEventListener(
    "click",
    closeAuditDetail
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    renderAuditIdentity();
    renderAuditSummary();
    renderAuditTable();

    setupAuditSearch();
    setupAuditFilters();
    setupAuditDetail();
  }
);