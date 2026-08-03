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
    
    // Simplificamos: traemos todos, el front puede filtrar
    const result = await client.query(`
      SELECT numero, descripcion, unidad, cantidad_insumo_p, costo_p, total_p
      FROM insumos_p
      ORDER BY numero ASC
    `);
    
    return NextResponse.json({ insumos: result.rows });
  } catch (error: any) {
    console.error('Error fetching insumos_p:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}

export async function PUT(request: Request) {
  let client;
  try {
    const { numero, descripcion, unidad, costo_p, cantidad_insumo_p } = await request.json();
    if (!numero) return NextResponse.json({ error: 'Falta numero' }, { status: 400 });

    client = await pool.connect();
    const result = await client.query(`
      UPDATE insumos_p
      SET 
        descripcion = COALESCE($1, descripcion),
        unidad = COALESCE($2, unidad),
        costo_p = COALESCE($3, costo_p),
        cantidad_insumo_p = COALESCE($4, cantidad_insumo_p)
      WHERE numero = $5
      RETURNING *
    `, [descripcion, unidad, costo_p, cantidad_insumo_p, numero]);

    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (error: any) {
    console.error('Error updating insumos_p:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}

export async function DELETE(request: Request) {
  let client;
  try {
    const { numero } = await request.json();
    if (!numero) return NextResponse.json({ error: 'Falta numero' }, { status: 400 });

    client = await pool.connect();
    
    await client.query(`DELETE FROM insumos_p WHERE numero = $1`, [numero]);
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting insumos_p:', error);
    if (error.code === '23503') {
      return NextResponse.json({ error: 'No se puede eliminar. El insumo está en uso en otra tabla.' }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    if (client) client.release();
  }
}
