const { Pool } = require('pg');
const ExcelJS = require('exceljs');

const colors = {
  headerBg: 'FFE6B3',      // Naranja claro
  vinculadoOk: 'D4EDDA',   // Verde claro
  sinVincular: 'F8D7DA',   // Rojo claro
  alternado1: 'F8F9FA',    // Gris muy claro
  alternado2: 'FFFFFF',    // Blanco
  border: '000000'
};

function addBorder(cell) {
  cell.border = {
    top: { style: 'thin', color: { argb: '000000' } },
    bottom: { style: 'thin', color: { argb: '000000' } },
    left: { style: 'thin', color: { argb: '000000' } },
    right: { style: 'thin', color: { argb: '000000' } }
  };
}

async function run() {
  const pool = new Pool({
    connectionString: "postgresql://postgres.ndcqypwtkiayagkykdrx:Jo.9839514500gc@aws-1-us-west-1.pooler.supabase.com:6543/postgres",
    
  });
  
  let client;
  try {
    client = await pool.connect();
    
    const workbook = new ExcelJS.Workbook();
    const ws5 = workbook.addWorksheet('5. Resumen Completo');
    ws5.columns = [
      { header: 'Código Insumo', key: 'codigo_insumo', width: 14 },
      { header: 'Descripción Insumo', key: 'descripcion_insumo', width: 30 },
      { header: 'Unidad', key: 'unidad', width: 10 },
      { header: 'Cant d', key: 'cantidad_insumo', width: 10 },
      { header: 'Precio', key: 'precio_insumo', width: 12 },
      { header: 'ID Compra', key: 'compra_id', width: 10 },
      { header: 'Año', key: 'anio', width: 8 },
      { header: 'Tipo', key: 'tipo_compra', width: 10 },
      { header: 'N° Documento', key: 'num_compra', width: 14 },
      { header: 'Detalle Compra', key: 'detalle_compra', width: 28 },
      { header: 'Unidad', key: 'unidad_compra', width: 10 },
      { header: 'Cant ad', key: 'cantidad_compra', width: 10 },
      { header: 'Precio', key: 'precio_compra', width: 12 },
      { header: 'Total Presupuestado', key: 'total_presupuestado', width: 16 },
      { header: 'Total Adquirido', key: 'total_adquirido', width: 14 },
      { header: 'P.U. Ponderado', key: 'pu_ponderado', width: 14 },
      { header: 'Precio Total Adquirido', key: 'precio_total_adquirido', width: 18 }
    ];

    const resumenQuery = await client.query(`
      SELECT
        i.codigo_estandar as codigo_insumo, i.descripcion_estandar as descripcion_insumo, i.unidad_estandar as unidad,
        COALESCE((
          SELECT SUM(CAST(p.cantidad_insumo_p AS numeric) * a.factor_conversion)
          FROM agrupacion_insumos_c a
          JOIN insumos_p p ON a.numero_insumo_original = p.numero
          WHERE a.codigo_estandar_fk = i.id
        ), 0) as cantidad_insumo, 
        i.precio_ponderado_c as precio_insumo,
        c.id as compra_id, c.anio, c.tipo_compra, c.num_compra,
        c.detalle as detalle_compra,
        COALESCE(c.unidad_und, c.unidad) as unidad_compra,
        COALESCE(c.cantidad_und, c.cantidad_c) as cantidad_compra,
        COALESCE(c.precio_und, c.precio_unit_c) as precio_compra,
        SUM(COALESCE(c.cantidad_und, c.cantidad_c)) OVER (PARTITION BY i.codigo_estandar) as total_adquirido,
        SUM(COALESCE(c.cantidad_und, c.cantidad_c) * COALESCE(c.precio_und, c.precio_unit_c)) OVER (PARTITION BY i.codigo_estandar) as total_valor_adquirido,
        COUNT(c.id) OVER (PARTITION BY i.codigo_estandar) as num_compras,
        (COALESCE((
          SELECT SUM(CAST(p.cantidad_insumo_p AS numeric) * a.factor_conversion)
          FROM agrupacion_insumos_c a
          JOIN insumos_p p ON a.numero_insumo_original = p.numero
          WHERE a.codigo_estandar_fk = i.id
        ), 0) * COUNT(c.id) OVER (PARTITION BY i.codigo_estandar)) as total_presupuestado
      FROM insumos_estandarizados_c i
      LEFT JOIN mapeo_vinculacion m ON i.codigo_estandar = m.codigo_insumo
      LEFT JOIN compras_c c ON m.compra_id = c.id
      ORDER BY i.codigo_estandar, i.descripcion_estandar, c.anio DESC, c.num_compra
    `);

    let currentInsumo5 = '';
    let rowNum5 = 2;
    let useAlternado5 = false;
    let startRowInsumo5 = 2;

    resumenQuery.rows.forEach((row, idx) => {
      if (row.codigo_insumo !== currentInsumo5 && idx > 0) {
        if (startRowInsumo5 < rowNum5 - 1) {
          ws5.mergeCells("N" + startRowInsumo5 + ":N" + (rowNum5 - 1));
          ws5.mergeCells("O" + startRowInsumo5 + ":O" + (rowNum5 - 1));
          ws5.mergeCells("P" + startRowInsumo5 + ":P" + (rowNum5 - 1));
          ws5.mergeCells("Q" + startRowInsumo5 + ":Q" + (rowNum5 - 1));
        }
        startRowInsumo5 = rowNum5;
        currentInsumo5 = row.codigo_insumo;
        useAlternado5 = !useAlternado5;
      } else if (currentInsumo5 === '') {
        currentInsumo5 = row.codigo_insumo;
      }

      const wsRow = ws5.getRow(rowNum5);

      const totalAdquirido = Number(row.total_adquirido) || 0;
      const totalValorAdquirido = Number(row.total_valor_adquirido) || 0;
      const puPonderado = totalAdquirido > 0 ? totalValorAdquirido / totalAdquirido : 0;

      wsRow.values = {
        codigo_insumo: row.codigo_insumo,
        descripcion_insumo: row.descripcion_insumo,
        unidad: row.unidad || '',
        cantidad_insumo: Number(row.cantidad_insumo) || 0,
        precio_insumo: Number(row.precio_insumo) || 0,
        compra_id: row.compra_id || '',
        anio: row.anio || '',
        tipo_compra: row.tipo_compra || '',
        num_compra: row.num_compra || '',
        detalle_compra: row.detalle_compra || '',
        unidad_compra: row.unidad_compra || '',
        cantidad_compra: Number(row.cantidad_compra) || 0,
        precio_compra: Number(row.precio_compra) || 0,
        total_presupuestado: Number(row.cantidad_insumo) || 0,
        total_adquirido: totalAdquirido,
        pu_ponderado: puPonderado,
        precio_total_adquirido: totalValorAdquirido
      };

      const bgColor = useAlternado5 ? 'FFF0F4F8' : 'FFFFFFFF';
      Array.from({ length: 17 }).forEach((_, colIdx) => {
        const cell = wsRow.getCell(colIdx + 1);
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgColor } };
        cell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
        addBorder(cell);

        if ([4, 5, 12, 13, 14, 15, 16, 17].includes(colIdx + 1)) {
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
          cell.numFmt = '#,##0.0000';
        }
        if ([14, 15, 16, 17].includes(colIdx + 1)) {
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        }
      });
      rowNum5++;
    });

    if (startRowInsumo5 < rowNum5 - 1) {
      ws5.mergeCells("N" + startRowInsumo5 + ":N" + (rowNum5 - 1));
      ws5.mergeCells("O" + startRowInsumo5 + ":O" + (rowNum5 - 1));
      ws5.mergeCells("P" + startRowInsumo5 + ":P" + (rowNum5 - 1));
      ws5.mergeCells("Q" + startRowInsumo5 + ":Q" + (rowNum5 - 1));
    }

    await workbook.xlsx.writeFile('C:/Users/Legion/.gemini/antigravity/brain/bac672db-ee22-4159-8503-451f44075339/scratch/test.xlsx');
    console.log("Export successful");
  } catch(e) {
    console.error(e);
  } finally {
    if (client) client.release();
    pool.end();
  }
}
run();
