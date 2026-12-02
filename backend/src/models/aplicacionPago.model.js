"use strict";

const {
  pool
} = require("../config/database");

async function findAll() {
  const [rows] =
    await pool.query(`
      SELECT
        ap.id_aplicacion_pago,
        ap.id_pago,
        ap.id_cuota,
        ap.monto_aplicado,
        ap.fecha_aplicacion,
        ap.estado,
        ap.fecha_creacion,
        ap.fecha_actualizacion,

        p.id_contrato,
        p.monto_pago,
        p.fecha_pago,
        p.medio_pago,
        p.referencia_pago,
        p.estado_pago,

        cu.numero_cuota,
        cu.valor_cuota,
        cu.saldo_pendiente,
        cu.estado_cuota,
        cu.fecha_vencimiento,

        co.numero_contrato

      FROM aplicacion_pago ap

      INNER JOIN pago p
        ON p.id_pago =
           ap.id_pago

      INNER JOIN cuota cu
        ON cu.id_cuota =
           ap.id_cuota

      INNER JOIN contrato co
        ON co.id_contrato =
           p.id_contrato

      ORDER BY
        ap.id_aplicacion_pago DESC
    `);

  return rows;
}

async function findById(id) {
  const [rows] =
    await pool.query(
      `
        SELECT
          ap.*,

          p.id_contrato,
          p.monto_pago,
          p.fecha_pago,
          p.medio_pago,
          p.referencia_pago,
          p.estado_pago,

          cu.numero_cuota,
          cu.valor_cuota,
          cu.saldo_pendiente,
          cu.estado_cuota,
          cu.fecha_vencimiento,

          co.numero_contrato,

          sc.numero_solicitud,

          cl.nombres AS cliente_nombres,
          cl.apellidos AS cliente_apellidos

        FROM aplicacion_pago ap

        INNER JOIN pago p
          ON p.id_pago =
             ap.id_pago

        INNER JOIN cuota cu
          ON cu.id_cuota =
             ap.id_cuota

        INNER JOIN contrato co
          ON co.id_contrato =
             p.id_contrato

        INNER JOIN solicitud_credito sc
          ON sc.id_solicitud_credito =
             co.id_solicitud_credito

        INNER JOIN cliente cl
          ON cl.id_cliente =
             sc.id_cliente

        WHERE
          ap.id_aplicacion_pago = ?

        LIMIT 1
      `,
      [id]
    );

  return rows[0] || null;
}

async function findByPagoId(
  pagoId
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          ap.*,

          cu.numero_cuota,
          cu.valor_cuota,
          cu.saldo_pendiente,
          cu.estado_cuota

        FROM aplicacion_pago ap

        INNER JOIN cuota cu
          ON cu.id_cuota =
             ap.id_cuota

        WHERE
          ap.id_pago = ?

        ORDER BY
          ap.id_aplicacion_pago ASC
      `,
      [pagoId]
    );

  return rows;
}

async function findByCuotaId(
  cuotaId
) {
  const [rows] =
    await pool.query(
      `
        SELECT
          ap.*,

          p.monto_pago,
          p.fecha_pago,
          p.medio_pago,
          p.referencia_pago,
          p.estado_pago

        FROM aplicacion_pago ap

        INNER JOIN pago p
          ON p.id_pago =
             ap.id_pago

        WHERE
          ap.id_cuota = ?

        ORDER BY
          ap.fecha_aplicacion ASC,
          ap.id_aplicacion_pago ASC
      `,
      [cuotaId]
    );

  return rows;
}

async function createTransactional(
  data
) {
  const connection =
    await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [pagos] =
      await connection.query(
        `
          SELECT
            id_pago,
            id_contrato,
            monto_pago,
            estado_pago,
            estado
          FROM pago
          WHERE id_pago = ?
          LIMIT 1
          FOR UPDATE
        `,
        [data.id_pago]
      );

    if (pagos.length === 0) {
      const error =
        new Error(
          "El pago no existe."
        );

      error.status = 404;

      throw error;
    }

    const pago =
      pagos[0];

    if (
      Number(pago.estado) !== 1
    ) {
      const error =
        new Error(
          "El pago no se encuentra activo."
        );

      error.status = 400;

      throw error;
    }

    const [cuotas] =
      await connection.query(
        `
          SELECT
            id_cuota,
            id_contrato,
            numero_cuota,
            valor_cuota,
            saldo_pendiente,
            estado_cuota,
            estado
          FROM cuota
          WHERE id_cuota = ?
          LIMIT 1
          FOR UPDATE
        `,
        [data.id_cuota]
      );

    if (cuotas.length === 0) {
      const error =
        new Error(
          "La cuota no existe."
        );

      error.status = 404;

      throw error;
    }

    const cuota =
      cuotas[0];

    if (
      Number(cuota.estado) !== 1
    ) {
      const error =
        new Error(
          "La cuota no se encuentra activa."
        );

      error.status = 400;

      throw error;
    }

    if (
      Number(pago.id_contrato) !==
      Number(cuota.id_contrato)
    ) {
      const error =
        new Error(
          "El pago y la cuota pertenecen a contratos diferentes."
        );

      error.status = 400;

      throw error;
    }

    const [duplicados] =
      await connection.query(
        `
          SELECT
            id_aplicacion_pago
          FROM aplicacion_pago
          WHERE id_pago = ?
            AND id_cuota = ?
          LIMIT 1
        `,
        [
          data.id_pago,
          data.id_cuota
        ]
      );

    if (
      duplicados.length > 0
    ) {
      const error =
        new Error(
          "Este pago ya fue aplicado a esta cuota."
        );

      error.status = 409;

      throw error;
    }

    const [totalAplicadoRows] =
      await connection.query(
        `
          SELECT
            COALESCE(
              SUM(monto_aplicado),
              0
            ) AS total_aplicado
          FROM aplicacion_pago
          WHERE id_pago = ?
            AND estado = 1
        `,
        [data.id_pago]
      );

    const totalAplicado =
      Number(
        totalAplicadoRows[0]
          .total_aplicado
      );

    const montoPago =
      Number(
        pago.monto_pago
      );

    const saldoPago =
      montoPago -
      totalAplicado;

    const montoAplicado =
      Number(
        data.monto_aplicado
      );

    if (
      !Number.isFinite(
        montoAplicado
      ) ||
      montoAplicado <= 0
    ) {
      const error =
        new Error(
          "El monto aplicado debe ser mayor que cero."
        );

      error.status = 400;

      throw error;
    }

    if (
      montoAplicado >
      saldoPago
    ) {
      const error =
        new Error(
          "El monto aplicado supera el saldo disponible del pago."
        );

      error.status = 400;

      throw error;
    }

    const saldoCuota =
      Number(
        cuota.saldo_pendiente
      );

    if (
      saldoCuota <= 0
    ) {
      const error =
        new Error(
          "La cuota ya se encuentra pagada."
        );

      error.status = 400;

      throw error;
    }

    if (
      montoAplicado >
      saldoCuota
    ) {
      const error =
        new Error(
          "El monto aplicado supera el saldo pendiente de la cuota."
        );

      error.status = 400;

      throw error;
    }

    const [result] =
      await connection.query(
        `
          INSERT INTO aplicacion_pago (
            id_pago,
            id_cuota,
            monto_aplicado,
            fecha_aplicacion,
            estado
          )
          VALUES (?, ?, ?, NOW(), 1)
        `,
        [
          data.id_pago,
          data.id_cuota,
          montoAplicado
        ]
      );

    const nuevoSaldoCuota =
      Math.max(
        0,
        saldoCuota -
        montoAplicado
      );

    if (
      nuevoSaldoCuota === 0
    ) {
      await connection.query(
        `
          UPDATE cuota
          SET
            saldo_pendiente = 0,
            estado_cuota = 'pagada',
            fecha_pago = NOW()
          WHERE id_cuota = ?
        `,
        [data.id_cuota]
      );
    } else {
      await connection.query(
        `
          UPDATE cuota
          SET
            saldo_pendiente = ?,
            estado_cuota = 'parcial',
            fecha_pago = NULL
          WHERE id_cuota = ?
        `,
        [
          nuevoSaldoCuota,
          data.id_cuota
        ]
      );
    }

    const nuevoTotalAplicado =
      totalAplicado +
      montoAplicado;

    if (
      nuevoTotalAplicado >=
      montoPago
    ) {
      await connection.query(
        `
          UPDATE pago
          SET
            estado_pago = 'aplicado'
          WHERE id_pago = ?
        `,
        [data.id_pago]
      );
    } else {
      await connection.query(
        `
          UPDATE pago
          SET
            estado_pago = 'parcial'
          WHERE id_pago = ?
        `,
        [data.id_pago]
      );
    }

    await connection.commit();

    return result.insertId;
  } catch (error) {
    await connection.rollback();

    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  findAll,
  findById,
  findByPagoId,
  findByCuotaId,
  createTransactional
};