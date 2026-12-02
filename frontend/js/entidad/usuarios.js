"use strict";

const usersState = {
  filtro: "todos",
  busqueda: "",
  usuarioActivo: null
};

function renderUsersIdentity() {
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

function getUserStatusClass(status) {
  const classes = {
    ACTIVO: "badge-success",
    SUSPENDIDO: "badge-warning",
    INACTIVO: "badge-danger"
  };

  return classes[status]
    || "badge-info";
}

function getUsersData() {
  return SGCF_USUARIOS_DEMO.map(
    (user) => {
      const saved =
        sessionStorage.getItem(
          `sgcf-internal-user-${user.id}`
        );

      if (!saved) {
        return user;
      }

      try {
        return {
          ...user,
          ...JSON.parse(saved)
        };
      } catch (error) {
        console.error(
          `No fue posible recuperar ${user.id}.`,
          error
        );

        return user;
      }
    }
  );
}

function getFilteredUsers() {
  const search =
    usersState.busqueda
      .toLowerCase()
      .trim();

  return getUsersData().filter(
    (user) => {
      const matchesSearch =
        !search
        || user.id
          .toLowerCase()
          .includes(search)
        || user.nombre
          .toLowerCase()
          .includes(search)
        || user.correo
          .toLowerCase()
          .includes(search)
        || user.rol
          .toLowerCase()
          .includes(search)
        || user.area
          .toLowerCase()
          .includes(search);

      let matchesFilter = true;

      if (
        usersState.filtro
        === "activos"
      ) {
        matchesFilter =
          user.estado === "ACTIVO";
      }

      if (
        usersState.filtro
        === "suspendidos"
      ) {
        matchesFilter =
          user.estado === "SUSPENDIDO";
      }

      if (
        usersState.filtro
        === "inactivos"
      ) {
        matchesFilter =
          user.estado === "INACTIVO";
      }

      if (
        usersState.filtro
        === "administradores"
      ) {
        matchesFilter =
          user.rol === "Administrador";
      }

      return (
        matchesSearch
        && matchesFilter
      );
    }
  );
}

function renderUsersSummary() {
  const users =
    getUsersData();

  const active =
    users.filter(
      (user) =>
        user.estado === "ACTIVO"
    ).length;

  const suspended =
    users.filter(
      (user) =>
        user.estado === "SUSPENDIDO"
    ).length;

  const activeSessions =
    users.reduce(
      (total, user) =>
        total + user.sesionesActivas,
      0
    );

  document.getElementById(
    "usersTotal"
  ).textContent =
    users.length;

  document.getElementById(
    "usersActive"
  ).textContent =
    active;

  document.getElementById(
    "usersSuspended"
  ).textContent =
    suspended;

  document.getElementById(
    "usersSessions"
  ).textContent =
    activeSessions;
}

function renderUsersTable() {
  const users =
    getFilteredUsers();

  const body =
    document.getElementById(
      "usersTableBody"
    );

  document.getElementById(
    "usersResultCount"
  ).textContent =
    `${users.length} usuarios`;

  if (!users.length) {
    body.innerHTML = `
      <tr>

        <td colspan="8">

          <div class="users-empty">

            <h3>
              No se encontraron usuarios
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
    users
      .map(
        (user) => `
          <tr>

            <td>

              <div class="users-user">

                <div class="users-user__avatar">
                  ${user.iniciales}
                </div>

                <div>

                  <p class="users-user__name">
                    ${user.nombre}
                  </p>

                  <p class="users-user__email">
                    ${user.correo}
                  </p>

                </div>

              </div>

            </td>

            <td>
              ${user.id}
            </td>

            <td>
              ${user.rol}
            </td>

            <td>
              ${user.area}
            </td>

            <td>

              <span
                class="
                  badge
                  ${getUserStatusClass(
                    user.estado
                  )}
                "
              >
                ${user.estado}
              </span>

            </td>

            <td>
              ${user.ultimoAcceso}
            </td>

            <td>
              ${user.sesionesActivas}
            </td>

            <td>

              <button
                class="btn btn-light"
                type="button"
                data-user-id="${user.id}"
                style="
                  min-height: 34px;
                  padding: 0 12px;
                "
              >
                Administrar
              </button>

            </td>

          </tr>
        `
      )
      .join("");
}

function setupUsersSearch() {
  const input =
    document.getElementById(
      "usersSearchInput"
    );

  input.addEventListener(
    "input",
    () => {
      usersState.busqueda =
        input.value;

      renderUsersTable();
    }
  );
}

function setupUsersFilters() {
  const buttons =
    document.querySelectorAll(
      "[data-user-filter]"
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

          usersState.filtro =
            button.dataset.userFilter;

          renderUsersTable();
        }
      );
    }
  );
}

function getUserById(id) {
  return getUsersData().find(
    (user) =>
      user.id === id
  ) || null;
}

function showUsersFeedback(
  type,
  message
) {
  const feedback =
    document.getElementById(
      "usersFeedback"
    );

  feedback.className =
    `users-feedback users-feedback--${type} is-visible`;

  feedback.textContent =
    message;
}

function renderUserPermissions(user) {
  const container =
    document.getElementById(
      "userDetailPermissions"
    );

  container.innerHTML =
    user.permisos
      .map(
        (permission) => `
          <span class="user-permission">
            ${permission}
          </span>
        `
      )
      .join("");
}

function renderUserActivity(user) {
  const container =
    document.getElementById(
      "userDetailActivity"
    );

  if (!user.actividad.length) {
    container.innerHTML = `
      <p class="text-secondary text-sm">
        No hay actividad reciente.
      </p>
    `;

    return;
  }

  container.innerHTML =
    user.actividad
      .map(
        (activity) => `
          <article class="user-activity__item">

            <div
              class="flex justify-between items-center gap-3"
            >

              <p class="user-activity__title">
                ${activity.accion}
              </p>

              <span
                class="
                  badge
                  ${
                    activity.resultado
                      === "EXITOSO"
                      ? "badge-success"
                      : "badge-warning"
                  }
                "
              >
                ${activity.resultado}
              </span>

            </div>

            <p class="user-activity__meta">
              ${activity.fecha}
            </p>

          </article>
        `
      )
      .join("");
}

function updateUserActionButton(user) {
  const button =
    document.getElementById(
      "toggleUserStatusButton"
    );

  if (
    user.id === "USR-INT-001"
  ) {
    button.textContent =
      "Administrador principal";

    button.disabled =
      true;

    return;
  }

  button.disabled =
    false;

  if (
    user.estado === "ACTIVO"
  ) {
    button.textContent =
      "Suspender usuario";

    return;
  }

  button.textContent =
    "Reactivar usuario";
}

function openUserDetail(user) {
  usersState.usuarioActivo =
    user;

  document.getElementById(
    "userDetailAvatar"
  ).textContent =
    user.iniciales;

  document.getElementById(
    "userDetailId"
  ).textContent =
    user.id;

  document.getElementById(
    "userDetailName"
  ).textContent =
    user.nombre;

  const status =
    document.getElementById(
      "userDetailStatus"
    );

  status.textContent =
    user.estado;

  status.className =
    `badge ${getUserStatusClass(
      user.estado
    )}`;

  document.getElementById(
    "userDetailData"
  ).innerHTML = `
    <div class="user-detail__row">

      <span class="user-detail__label">
        Correo
      </span>

      <strong class="user-detail__value">
        ${user.correo}
      </strong>

    </div>

    <div class="user-detail__row">

      <span class="user-detail__label">
        Teléfono
      </span>

      <strong class="user-detail__value">
        ${user.telefono}
      </strong>

    </div>

    <div class="user-detail__row">

      <span class="user-detail__label">
        Rol
      </span>

      <strong class="user-detail__value">
        ${user.rol}
      </strong>

    </div>

    <div class="user-detail__row">

      <span class="user-detail__label">
        Área
      </span>

      <strong class="user-detail__value">
        ${user.area}
      </strong>

    </div>

    <div class="user-detail__row">

      <span class="user-detail__label">
        Fecha de creación
      </span>

      <strong class="user-detail__value">
        ${user.fechaCreacion}
      </strong>

    </div>

    <div class="user-detail__row">

      <span class="user-detail__label">
        Último acceso
      </span>

      <strong class="user-detail__value">
        ${user.ultimoAcceso}
      </strong>

    </div>

    <div class="user-detail__row">

      <span class="user-detail__label">
        Sesiones activas
      </span>

      <strong class="user-detail__value">
        ${user.sesionesActivas}
      </strong>

    </div>
  `;

  renderUserPermissions(
    user
  );

  renderUserActivity(
    user
  );

  updateUserActionButton(
    user
  );

  document.getElementById(
    "usersFeedback"
  ).className =
    "users-feedback";

  document.getElementById(
    "userDetail"
  ).classList.add(
    "is-visible"
  );

  document.getElementById(
    "userDetailOverlay"
  ).classList.add(
    "is-visible"
  );
}

function closeUserDetail() {
  document.getElementById(
    "userDetail"
  ).classList.remove(
    "is-visible"
  );

  document.getElementById(
    "userDetailOverlay"
  ).classList.remove(
    "is-visible"
  );

  usersState.usuarioActivo =
    null;
}

function saveInternalUser(user) {
  sessionStorage.setItem(
    `sgcf-internal-user-${user.id}`,
    JSON.stringify(user)
  );
}

function toggleUserStatus() {
  const user =
    usersState.usuarioActivo;

  if (!user) {
    return;
  }

  if (
    user.id === "USR-INT-001"
  ) {
    showUsersFeedback(
      "error",
      "El administrador principal no puede suspenderse desde esta pantalla demo."
    );

    return;
  }

  if (
    user.estado === "ACTIVO"
  ) {
    user.estado =
      "SUSPENDIDO";

    user.sesionesActivas =
      0;

    user.actividad.unshift({
      fecha: "02 oct 2026 · 14:19",
      accion: "Usuario suspendido",
      resultado: "EXITOSO"
    });

    showUsersFeedback(
      "success",
      `${user.nombre} fue suspendido correctamente.`
    );
  } else {
    user.estado =
      "ACTIVO";

    user.actividad.unshift({
      fecha: "02 oct 2026 · 14:19",
      accion: "Usuario reactivado",
      resultado: "EXITOSO"
    });

    showUsersFeedback(
      "success",
      `${user.nombre} fue reactivado correctamente.`
    );
  }

  saveInternalUser(
    user
  );

  renderUsersSummary();
  renderUsersTable();

  const refreshed =
    getUserById(
      user.id
    );

  if (refreshed) {
    usersState.usuarioActivo =
      refreshed;

    document.getElementById(
      "userDetailStatus"
    ).textContent =
      refreshed.estado;

    document.getElementById(
      "userDetailStatus"
    ).className =
      `badge ${getUserStatusClass(
        refreshed.estado
      )}`;

    renderUserActivity(
      refreshed
    );

    updateUserActionButton(
      refreshed
    );
  }
}

function setupUserDetail() {
  document.getElementById(
    "usersTableBody"
  ).addEventListener(
    "click",
    (event) => {
      const button =
        event.target.closest(
          "[data-user-id]"
        );

      if (!button) {
        return;
      }

      const user =
        getUserById(
          button.dataset.userId
        );

      if (user) {
        openUserDetail(
          user
        );
      }
    }
  );

  document.getElementById(
    "closeUserDetail"
  ).addEventListener(
    "click",
    closeUserDetail
  );

  document.getElementById(
    "userDetailOverlay"
  ).addEventListener(
    "click",
    closeUserDetail
  );

  document.getElementById(
    "toggleUserStatusButton"
  ).addEventListener(
    "click",
    toggleUserStatus
  );
}

document.addEventListener(
  "DOMContentLoaded",
  () => {
    renderUsersIdentity();
    renderUsersSummary();
    renderUsersTable();

    setupUsersSearch();
    setupUsersFilters();
    setupUserDetail();
  }
);