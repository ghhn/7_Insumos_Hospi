import { NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

export async function GET(request: Request) {
  let client;
  try {
    client = await pool.connect();
    
    const result = await client.query(`
      SELECT 
        e.id, 
        e.codigo_estandar, 
        e.descripcion_estandar, 
        e.unidad_estandar, 
        e.precio_ponderado_c,
        (SELECT COUNT(*) FROM mapeo_vinculacion m WHERE m.codigo_insumo = e.codigo_estandar) as vinculaciones
      FROM insumos_estandarizados_c e
      ORDER BY e.id DESC
    `);
    
    return NextResponse.json({ insumos: result.rows });
  } catch (error: any) {
    console.error('Error fetching estandarizados:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}

export async function PUT(request: Request) {
  let client;
  try {
    const { id, descripcion_estandar, unidad_estandar, precio_ponderado_c } = await request.json();
    if (!id) return NextResponse.json({ error: 'Falta id' }, { status: 400 });

    client = await pool.connect();
    const result = await client.query(`
      UPDATE insumos_estandarizados_c
      SET 
        descripcion_estandar = COALESCE($1, descripcion_estandar),
        unidad_estandar = COALESCE($2, unidad_estandar),
        precio_ponderado_c = COALESCE($3, precio_ponderado_c)
      WHERE id = $4
      RETURNING *
    `, [descripcion_estandar, unidad_estandar, precio_ponderado_c, id]);

    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (error: any) {
    console.error('Error updating estandarizados:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}

export async function DELETE(request: Request) {
  let client;
  try {
    const { id, codigo_estandar } = await request.json();
    if (!id || !codigo_estandar) return NextResponse.json({ error: 'Falta id o codigo_estandar' }, { status: 400 });

    client = await pool.connect();
    
    await client.query(`DELETE FROM insumos_estandarizados_c WHERE id = $1`, [id]);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting estandarizados:', error);
    if (error.code === '23503') {
      return NextResponse.json({ error: 'No se puede eliminar. El insumo está en uso en otra tabla.' }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}
