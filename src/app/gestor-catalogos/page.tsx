"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Search, Save, Edit2, Trash2, X, Plus, Package, Link as LinkIcon, AlertCircle } from 'lucide-react';

export default function GestorCatalogosPage() {
  const [activeTab, setActiveTab] = useState<'brutos' | 'estandarizados'>('brutos');
  
  // States for Brutos
  const [brutos, setBrutos] = useState<any[]>([]);
  const [searchBruto, setSearchBruto] = useState('');
  const [loadingBrutos, setLoadingBrutos] = useState(false);
  const [editingBruto, setEditingBruto] = useState<string | null>(null);
  const [editBrutoForm, setEditBrutoForm] = useState<any>({});

  // States for Estandarizados
  const [estandar, setEstandar] = useState<any[]>([]);
  const [searchEstandar, setSearchEstandar] = useState('');
  const [loadingEstandar, setLoadingEstandar] = useState(false);
  const [editingEstandar, setEditingEstandar] = useState<number | null>(null);
  const [editEstandarForm, setEditEstandarForm] = useState<any>({});

  const [notification, setNotification] = useState<{msg: string, type: 'success'|'error'} | null>(null);

  useEffect(() => {
    fetchBrutos();
    fetchEstandarizados();
  }, []);

  const fetchBrutos = async () => {
    setLoadingBrutos(true);
    try {
      const res = await fetch('/api/gestor-catalogos/brutos');
      const data = await res.json();
      if (data.insumos) setBrutos(data.insumos);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingBrutos(false);
    }
  };

  const fetchEstandarizados = async () => {
    setLoadingEstandar(true);
    try {
      const res = await fetch('/api/gestor-catalogos/estandarizados');
      const data = await res.json();
      if (data.insumos) setEstandar(data.insumos);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingEstandar(false);
    }
  };

  const showNotification = (msg: string, type: 'success' | 'error') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // --- HANDLERS BRUTOS ---
  const handleEditBruto = (insumo: any) => {
    setEditingBruto(insumo.numero);
    setEditBrutoForm({ ...insumo });
  };

  const handleSaveBruto = async () => {
    try {
      const res = await fetch('/api/gestor-catalogos/brutos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editBrutoForm)
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('Insumo bruto actualizado correctamente', 'success');
        setEditingBruto(null);
        fetchBrutos();
      } else {
        showNotification(data.error || 'Error al actualizar', 'error');
      }
    } catch (e: any) {
      showNotification(e.message, 'error');
    }
  };

  const handleDeleteBruto = async (numero: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este insumo del presupuesto? Podría estar siendo usado en APUs.')) return;
    try {
      const res = await fetch('/api/gestor-catalogos/brutos', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ numero })
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('Insumo eliminado correctamente', 'success');
        fetchBrutos();
      } else {
        showNotification(data.error || 'No se pudo eliminar el insumo', 'error');
      }
    } catch (e: any) {
      showNotification(e.message, 'error');
    }
  };

  // --- HANDLERS ESTANDARIZADOS ---
  const handleEditEstandar = (insumo: any) => {
    setEditingEstandar(insumo.id);
    setEditEstandarForm({ ...insumo });
  };

  const handleSaveEstandar = async () => {
    try {
      const res = await fetch('/api/gestor-catalogos/estandarizados', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editEstandarForm)
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('Insumo estandarizado actualizado correctamente', 'success');
        setEditingEstandar(null);
        fetchEstandarizados();
      } else {
        showNotification(data.error || 'Error al actualizar', 'error');
      }
    } catch (e: any) {
      showNotification(e.message, 'error');
    }
  };

  const handleDeleteEstandar = async (id: number, codigo_estandar: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este insumo estandarizado?')) return;
    try {
      const res = await fetch('/api/gestor-catalogos/estandarizados', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, codigo_estandar })
      });
      const data = await res.json();
      if (res.ok) {
        showNotification('Insumo eliminado correctamente', 'success');
        fetchEstandarizados();
      } else {
        showNotification(data.error || 'No se pudo eliminar', 'error');
      }
    } catch (e: any) {
      showNotification(e.message, 'error');
    }
  };

  // Filters
  const filteredBrutos = useMemo(() => {
    if (!searchBruto) return brutos.slice(0, 100); // Limit initial view
    return brutos.filter(b => 
      b.descripcion.toLowerCase().includes(searchBruto.toLowerCase()) || 
      b.numero.includes(searchBruto)
    ).slice(0, 100);
  }, [brutos, searchBruto]);

  const filteredEstandar = useMemo(() => {
    if (!searchEstandar) return estandar.slice(0, 100);
    return estandar.filter(e => 
      e.descripcion_estandar.toLowerCase().includes(searchEstandar.toLowerCase()) || 
      e.codigo_estandar.includes(searchEstandar)
    ).slice(0, 100);
  }, [estandar, searchEstandar]);


  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#F8FAFC]">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <Package className="text-indigo-600" size={32} />
            Gestor de Catálogos Global
          </h1>
          <p className="text-slate-500 mt-2 text-sm font-medium">Control maestro de insumos brutos y vinculados de la base de datos.</p>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6 gap-6">
        <button 
          onClick={() => setActiveTab('brutos')}
          className={`pb-3 px-2 font-semibold text-sm transition-colors border-b-2 ${activeTab === 'brutos' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Insumos del Presupuesto (Brutos)
        </button>
        <button 
          onClick={() => setActiveTab('estandarizados')}
          className={`pb-3 px-2 font-semibold text-sm transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'estandarizados' ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <LinkIcon size={14} /> Insumos Estandarizados (Vinculador)
        </button>
      </div>

      {notification && (
        <div className={`mb-4 p-4 rounded-lg flex items-center gap-3 text-sm font-semibold shadow-sm ${notification.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          <AlertCircle size={18} />
          {notification.msg}
        </div>
      )}

      {/* TAB CONTENT: BRUTOS */}
      {activeTab === 'brutos' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="relative w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Buscar por descripción o código..." 
                value={searchBruto}
                onChange={e => setSearchBruto(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
              />
            </div>
            <div className="text-xs text-slate-500 font-medium">Mostrando {filteredBrutos.length} insumos (Top 100)</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <th className="p-4 font-semibold w-32">CÓDIGO (NÚMERO)</th>
                  <th className="p-4 font-semibold">DESCRIPCIÓN</th>
                  <th className="p-4 font-semibold w-24 text-center">UNIDAD</th>
                  <th className="p-4 font-semibold w-32 text-right">CANTIDAD</th>
                  <th className="p-4 font-semibold w-32 text-right">COSTO (S/)</th>
                  <th className="p-4 font-semibold w-24 text-center">ACCIONES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingBrutos ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-400">Cargando insumos...</td></tr>
                ) : filteredBrutos.map(b => (
                  <tr key={b.numero} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-4 font-mono text-xs text-slate-600">{b.numero}</td>
                    
                    <td className="p-4">
                      {editingBruto === b.numero ? (
                        <input 
                          type="text" 
                          value={editBrutoForm.descripcion} 
                          onChange={e => setEditBrutoForm({...editBrutoForm, descripcion: e.target.value})}
                          className="w-full border border-indigo-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      ) : (
                        <span className="font-medium text-slate-800">{b.descripcion}</span>
                      )}
                    </td>

                    <td className="p-4 text-center">
                      {editingBruto === b.numero ? (
                        <input 
                          type="text" 
                          value={editBrutoForm.unidad} 
                          onChange={e => setEditBrutoForm({...editBrutoForm, unidad: e.target.value})}
                          className="w-full border border-indigo-300 rounded px-2 py-1 text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      ) : (
                        <span className="bg-slate-100 px-2 py-1 rounded text-xs font-semibold text-slate-600">{b.unidad}</span>
                      )}
                    </td>

                    <td className="p-4 text-right">
                      {editingBruto === b.numero ? (
                        <input 
                          type="number" 
                          value={editBrutoForm.cantidad_insumo_p} 
                          onChange={e => setEditBrutoForm({...editBrutoForm, cantidad_insumo_p: parseFloat(e.target.value)})}
                          className="w-full border border-indigo-300 rounded px-2 py-1 text-right focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      ) : (
                        <span className="font-mono text-slate-600">{Number(b.cantidad_insumo_p).toLocaleString()}</span>
                      )}
                    </td>

                    <td className="p-4 text-right">
                      {editingBruto === b.numero ? (
                        <input 
                          type="number" 
                          step="0.01"
                          value={editBrutoForm.costo_p} 
                          onChange={e => setEditBrutoForm({...editBrutoForm, costo_p: parseFloat(e.target.value)})}
                          className="w-full border border-indigo-300 rounded px-2 py-1 text-right focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      ) : (
                        <span className="font-mono text-slate-900 font-bold">{Number(b.costo_p).toFixed(2)}</span>
                      )}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {editingBruto === b.numero ? (
                          <>
                            <button onClick={handleSaveBruto} className="p-1.5 bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200 transition-colors" title="Guardar"><Save size={16}/></button>
                            <button onClick={() => setEditingBruto(null)} className="p-1.5 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 transition-colors" title="Cancelar"><X size={16}/></button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => handleEditBruto(b)} className="p-1.5 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100 transition-colors" title="Editar"><Edit2 size={16}/></button>
                            <button onClick={() => handleDeleteBruto(b.numero)} className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors" title="Eliminar"><Trash2 size={16}/></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ESTANDARIZADOS */}
      {activeTab === 'estandarizados' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="relative w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Buscar estandarizado..." 
                value={searchEstandar}
                onChange={e => setSearchEstandar(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all shadow-sm"
              />
            </div>
            <div className="text-xs text-slate-500 font-medium">Mostrando {filteredEstandar.length} insumos (Top 100)</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <th className="p-4 font-semibold w-40">CÓDIGO ESTÁNDAR</th>
                  <th className="p-4 font-semibold">DESCRIPCIÓN</th>
                  <th className="p-4 font-semibold w-24 text-center">UNIDAD</th>
                  <th className="p-4 font-semibold w-32 text-right">PRECIO (S/)</th>
                  <th className="p-4 font-semibold w-24 text-center">VÍNCULOS</th>
                  <th className="p-4 font-semibold w-24 text-center">ACCIONES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingEstandar ? (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-400">Cargando estandarizados...</td></tr>
                ) : filteredEstandar.map(e => (
                  <tr key={e.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-4 font-mono text-xs text-indigo-600">{e.codigo_estandar}</td>
                    
                    <td className="p-4">
                      {editingEstandar === e.id ? (
                        <input 
                          type="text" 
                          value={editEstandarForm.descripcion_estandar} 
                          onChange={ev => setEditEstandarForm({...editEstandarForm, descripcion_estandar: ev.target.value})}
                          className="w-full border border-indigo-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      ) : (
                        <span className="font-medium text-slate-800">{e.descripcion_estandar}</span>
                      )}
                    </td>

                    <td className="p-4 text-center">
                      {editingEstandar === e.id ? (
                        <input 
                          type="text" 
                          value={editEstandarForm.unidad_estandar} 
                          onChange={ev => setEditEstandarForm({...editEstandarForm, unidad_estandar: ev.target.value})}
                          className="w-full border border-indigo-300 rounded px-2 py-1 text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      ) : (
                        <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded text-xs font-semibold">{e.unidad_estandar}</span>
                      )}
                    </td>

                    <td className="p-4 text-right">
                      {editingEstandar === e.id ? (
                        <input 
                          type="number" 
                          step="0.01"
                          value={editEstandarForm.precio_ponderado_c} 
                          onChange={ev => setEditEstandarForm({...editEstandarForm, precio_ponderado_c: parseFloat(ev.target.value)})}
                          className="w-full border border-indigo-300 rounded px-2 py-1 text-right focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        />
                      ) : (
                        <span className="font-mono text-slate-900 font-bold">{Number(e.precio_ponderado_c).toFixed(2)}</span>
                      )}
                    </td>
                    
                    <td className="p-4 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${e.vinculaciones > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-400'}`}>
                        {e.vinculaciones}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {editingEstandar === e.id ? (
                          <>
                            <button onClick={handleSaveEstandar} className="p-1.5 bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200 transition-colors" title="Guardar"><Save size={16}/></button>
                            <button onClick={() => setEditingEstandar(null)} className="p-1.5 bg-slate-200 text-slate-700 rounded hover:bg-slate-300 transition-colors" title="Cancelar"><X size={16}/></button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => handleEditEstandar(e)} className="p-1.5 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100 transition-colors" title="Editar"><Edit2 size={16}/></button>
                            <button onClick={() => handleDeleteEstandar(e.id, e.codigo_estandar)} className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors" title="Eliminar"><Trash2 size={16}/></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
