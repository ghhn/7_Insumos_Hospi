const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres.ndcqypwtkiayagkykdrx:Jo.9839514500gc@aws-1-us-west-1.pooler.supabase.com:6543/postgres'
});

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    console.log('Buscando insumos estandarizados sin hijos...');
    const result = await client.query(`
      SELECT id, codigo_estandar FROM insumos_estandarizados_c
      WHERE id NOT IN (SELECT DISTINCT codigo_estandar_fk FROM agrupacion_insumos_c WHERE codigo_estandar_fk IS NOT NULL)
    `);
    
    console.log(`Se encontraron ${result.rows.length} insumos estandarizados huérfanos.`);
    
    for (let row of result.rows) {
      console.log(`- Limpiando vínculos para ${row.codigo_estandar}...`);
      await client.query('DELETE FROM mapeo_vinculacion WHERE codigo_insumo = $1', [row.codigo_estandar]);
      
      console.log(`- Eliminando insumo estandarizado ${row.codigo_estandar}...`);
      await client.query('DELETE FROM insumos_estandarizados_c WHERE id = $1', [row.id]);
    }
    
    await client.query('COMMIT');
    console.log('Limpieza completada con éxito.');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error durante la limpieza:', error);
  } finally {
    client.release();
    pool.end();
  }
}

main();
