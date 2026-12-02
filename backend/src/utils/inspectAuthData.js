"use strict";

require("dotenv").config();

const {
  pool
} = require("../config/database");

function detectarHash(passwordHash) {
  if (!passwordHash) {
    return {
      tiene_hash: false,
      parece_bcrypt: false,
      longitud: 0
    };
  }

  const hash =
    String(passwordHash);

  const pareceBcrypt =
    /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(
      hash
    );

  return {
    tiene_hash: true,
    parece_bcrypt:
      pareceBcrypt,
    longitud:
      hash.length
  };
}

async function run() {
  try {
    console.log(
      "\n============================================================"
    );

    console.log(
      "SGCF - VALIDACION DE USUARIOS Y AUTENTICACION"
    );

    console.log(
      "============================================================\n"
    );

    const [usuarios] =
      await pool.query(`
        SELECT
          id_usuario,
          numero_documento,
          tipo_documento,
          nombres,
          apellidos,
          correo,
          password_hash,
          estado,
          intentos_fallidos,
          bloqueado_hasta,
          ultimo_acceso
        FROM usuario
        ORDER BY id_usuario ASC
      `);

    if (
      usuarios.length === 0
    ) {
      console.log(
        "No existen usuarios registrados."
      );

      return;
    }

    const resultado = [];

    for (
      const usuario
      of usuarios
    ) {
      const [roles] =
        await pool.query(
          `
            SELECT
              r.id_rol,
              r.nombre,
              ur.estado AS estado_asignacion
            FROM usuario_rol ur

            INNER JOIN rol r
              ON r.id_rol =
                 ur.id_rol

            WHERE
              ur.id_usuario = ?

            ORDER BY
              r.nombre ASC
          `,
          [
            usuario.id_usuario
          ]
        );

      const hashInfo =
        detectarHash(
          usuario.password_hash
        );

      resultado.push({
        id_usuario:
          usuario.id_usuario,

        nombre:
          `${usuario.nombres} ${usuario.apellidos}`,

        correo:
          usuario.correo,

        estado:
          usuario.estado,

        roles:
          roles.length > 0
            ? roles
                .map(
                  (rol) =>
                    `${rol.nombre} (${rol.estado_asignacion === 1 ? "activo" : "inactivo"})`
                )
                .join(", ")
            : "SIN ROL",

        tiene_hash:
          hashInfo.tiene_hash,

        bcrypt_valido:
          hashInfo.parece_bcrypt,

        longitud_hash:
          hashInfo.longitud,

        intentos_fallidos:
          usuario.intentos_fallidos,

        bloqueado_hasta:
          usuario.bloqueado_hasta,

        ultimo_acceso:
          usuario.ultimo_acceso
      });
    }

    console.table(
      resultado
    );

    console.log(
      "\n============================================================"
    );

    console.log(
      "RESUMEN"
    );

    console.log(
      "============================================================"
    );

    const sinHash =
      resultado.filter(
        (usuario) =>
          !usuario.tiene_hash
      );

    const hashNoBcrypt =
      resultado.filter(
        (usuario) =>
          usuario.tiene_hash &&
          !usuario.bcrypt_valido
      );

    const sinRol =
      resultado.filter(
        (usuario) =>
          usuario.roles ===
          "SIN ROL"
      );

    console.log(
      `Usuarios encontrados: ${resultado.length}`
    );

    console.log(
      `Usuarios sin contraseña hash: ${sinHash.length}`
    );

    console.log(
      `Usuarios con hash que no parece BCrypt: ${hashNoBcrypt.length}`
    );

    console.log(
      `Usuarios sin rol: ${sinRol.length}`
    );

    console.log(
      "\nIMPORTANTE:"
    );

    console.log(
      "Este script no muestra las contraseñas ni los hashes completos."
    );

    console.log(
      "Solo valida si existe un hash y si su formato parece BCrypt."
    );

    console.log(
      "\n============================================================\n"
    );
  } catch (error) {
    console.error(
      "\nERROR AL VALIDAR AUTENTICACION:"
    );

    console.error(
      error.message
    );
  } finally {
    await pool.end();
  }
}

run();