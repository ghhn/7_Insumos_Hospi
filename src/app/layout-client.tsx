'use client';

import Link from 'next/link';

export default function LayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="layout-wrapper">
      <aside className="sidebar">
        <div className="sidebar-header" title="Proyecto Rado">
          <h2>🏗️</h2>
        </div>
        <nav className="sidebar-nav">
          <Link href="/" style={{ backgroundColor: 'rgba(220, 53, 69, 0.25)', borderColor: 'rgba(220, 53, 69, 0.5)' }}>
            <span className="nav-icon">📊</span>
            <span className="nav-label">Dashboard</span>
          </Link>
          <Link href="/editor-partidas" style={{ backgroundColor: 'rgba(220, 53, 69, 0.25)', borderColor: 'rgba(220, 53, 69, 0.5)' }}>
            <span className="nav-icon">📝</span>
            <span className="nav-label">Editor Partidas</span>
          </Link>
          <Link href="/editor-maestro" style={{ backgroundColor: 'rgba(220, 53, 69, 0.25)', borderColor: 'rgba(220, 53, 69, 0.5)' }}>
            <span className="nav-icon">🛠️</span>
            <span className="nav-label">Editor Maestro</span>
          </Link>
          <Link href="/control-insumos" style={{ backgroundColor: 'rgba(220, 53, 69, 0.25)', borderColor: 'rgba(220, 53, 69, 0.5)' }}>
            <span className="nav-icon">⚙️</span>
            <span className="nav-label">Control Insumos</span>
          </Link>
          <Link href="/gestor-catalogos" style={{ backgroundColor: 'rgba(220, 53, 69, 0.25)', borderColor: 'rgba(220, 53, 69, 0.5)' }}>
            <span className="nav-icon">📦</span>
            <span className="nav-label">Gestor Catálogos</span>
          </Link>
          <Link href="/estandarizador">
            <span className="nav-icon">🔗</span>
            <span className="nav-label">Estandarizador</span>
          </Link>
          <Link href="/vinculador">
            <span className="nav-icon">🔗</span>
            <span className="nav-label">Vinculador</span>
          </Link>
          <Link href="/ajuste-manual">
            <span className="nav-icon">⚙️</span>
            <span className="nav-label">Ajuste Manual</span>
          </Link>
        </nav>
        <div className="sidebar-info">
          💡 <strong>Proyecto:</strong> 7_Insumos_rado<br/><br/>
          👤 <strong>Usuario:</strong> Equipo Presupuestos OFI
        </div>
      </aside>

      <div className="main-content">
        {children}
      </div>
    </div>
  );
}
