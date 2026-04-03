import React, { useState, useEffect } from 'react'
import { fetchAll } from '../lib/supabase'
import { PageHeader, KPI, Badge } from '../components/UI'

export default function MovimientosPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [fBanco, setFBanco] = useState('all')
  const [fTipo, setFTipo] = useState('all')
  const [fMes, setFMes] = useState('all')

  useEffect(() => { fetchAll('movimientos', 'fecha').then(d => { setItems(d); setLoading(false) }) }, [])

  if (loading) return <div className="text-tx3 text-xs p-8">Cargando...</div>

  if (items.length === 0) return (
    <div>
      <PageHeader title="Movimientos" subtitle="Pendiente de cargar" />
      <div className="bg-s1 border border-brd rounded-lg p-8 text-center text-tx3 text-xs">
        Sin movimientos cargados. Ejecuta el SQL de insert de movimientos en Supabase.
      </div>
    </div>
  )

  const bancos = [...new Set(items.map(m => m.banco))]
  const tipos = [...new Set(items.map(m => m.tipo).filter(Boolean))]
  const meses = [...new Set(items.map(m => m.fecha?.slice(0, 7)).filter(Boolean))].sort()

  let filtered = items
  if (fBanco !== 'all') filtered = filtered.filter(m => m.banco === fBanco)
  if (fTipo !== 'all') filtered = filtered.filter(m => m.tipo === fTipo)
  if (fMes !== 'all') filtered = filtered.filter(m => m.fecha?.startsWith(fMes))

  const ingresos = filtered.filter(m => Number(m.importe) > 0).reduce((s, m) => s + Number(m.importe), 0)
  const gastos = filtered.filter(m => Number(m.importe) < 0).reduce((s, m) => s + Number(m.importe), 0)

  const tipoBadge = { gasto: 'danger', ingreso: 'success', transferencia: 'info', inversion: 'purple', ingreso_financiero: 'success', gasto_financiero: 'warning' }

  return (
    <div>
      <PageHeader title="Movimientos" subtitle={`${items.length} total · mostrando ${filtered.length}`} />

      <div className="flex gap-3 mb-4 flex-wrap">
        <KPI value={filtered.length} label="Movimientos" />
        <KPI value={`${Math.round(ingresos).toLocaleString('es')} €`} label="Entradas" color="text-tl" />
        <KPI value={`${Math.round(gastos).toLocaleString('es')} €`} label="Salidas" color="text-cr" />
        <KPI value={`${Math.round(ingresos + gastos).toLocaleString('es')} €`} label="Neto" color={ingresos + gastos >= 0 ? 'text-tl' : 'text-cr'} />
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-4 flex-wrap">
        <div>
          <div className="text-[8px] uppercase tracking-wider text-tx3 font-semibold mb-1">Banco</div>
          <div className="flex gap-1 flex-wrap">
            <button onClick={() => setFBanco('all')} className={`px-2 py-0.5 rounded text-[9px] transition ${fBanco === 'all' ? 'bg-ac/10 text-ac2 border border-ac/20' : 'bg-s2 text-tx3 border border-brd'}`}>Todos</button>
            {bancos.map(b => (
              <button key={b} onClick={() => setFBanco(b)} className={`px-2 py-0.5 rounded text-[9px] transition ${fBanco === b ? 'bg-ac/10 text-ac2 border border-ac/20' : 'bg-s2 text-tx3 border border-brd'}`}>{b}</button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-[8px] uppercase tracking-wider text-tx3 font-semibold mb-1">Tipo</div>
          <div className="flex gap-1 flex-wrap">
            <button onClick={() => setFTipo('all')} className={`px-2 py-0.5 rounded text-[9px] transition ${fTipo === 'all' ? 'bg-ac/10 text-ac2 border border-ac/20' : 'bg-s2 text-tx3 border border-brd'}`}>Todos</button>
            {tipos.map(t => (
              <button key={t} onClick={() => setFTipo(t)} className={`px-2 py-0.5 rounded text-[9px] transition ${fTipo === t ? 'bg-ac/10 text-ac2 border border-ac/20' : 'bg-s2 text-tx3 border border-brd'}`}>{t}</button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-[8px] uppercase tracking-wider text-tx3 font-semibold mb-1">Mes</div>
          <div className="flex gap-1 flex-wrap">
            <button onClick={() => setFMes('all')} className={`px-2 py-0.5 rounded text-[9px] transition ${fMes === 'all' ? 'bg-ac/10 text-ac2 border border-ac/20' : 'bg-s2 text-tx3 border border-brd'}`}>Todos</button>
            {meses.map(m => (
              <button key={m} onClick={() => setFMes(m)} className={`px-2 py-0.5 rounded text-[9px] transition ${fMes === m ? 'bg-ac/10 text-ac2 border border-ac/20' : 'bg-s2 text-tx3 border border-brd'}`}>{m}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-s1 border border-brd rounded-lg overflow-hidden">
        <div className="overflow-x-auto max-h-[65vh] overflow-y-auto">
          <table className="w-full" style={{ tableLayout: 'fixed' }}>
            <thead className="sticky top-0 bg-s1 z-10">
              <tr>
                <th style={{width:60}} className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-2 py-2 border-b border-brd">Banco</th>
                <th style={{width:72}} className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-2 py-2 border-b border-brd">Fecha</th>
                <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-2 py-2 border-b border-brd">Descripción</th>
                <th style={{width:70}} className="text-right text-[8px] uppercase tracking-wider text-tx3 font-semibold px-2 py-2 border-b border-brd">Importe</th>
                <th style={{width:70}} className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-2 py-2 border-b border-brd">Tipo</th>
                <th style={{width:100}} className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-2 py-2 border-b border-brd">Proveedor</th>
                <th style={{width:110}} className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-2 py-2 border-b border-brd">Categoría</th>
                <th style={{width:60}} className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-2 py-2 border-b border-brd">Persona</th>
              </tr>
            </thead>
            <tbody>
              {filtered.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 500).map(m => (
                <tr key={m.id} className="border-b border-brd/20 hover:bg-s2 transition">
                  <td className="px-2 py-1 text-[9px] text-tx3">{m.banco}</td>
                  <td className="px-2 py-1 text-[9px] font-mono text-tx3">{m.fecha}</td>
                  <td className="px-2 py-1 text-[10px] overflow-hidden text-ellipsis whitespace-nowrap" title={m.descripcion}>{m.descripcion}</td>
                  <td className={`px-2 py-1 text-[10px] font-mono text-right font-medium ${Number(m.importe) >= 0 ? 'text-tl' : 'text-cr'}`}>{Number(m.importe).toFixed(2)}</td>
                  <td className="px-2 py-1"><Badge variant={tipoBadge[m.tipo] || 'default'}>{m.tipo}</Badge></td>
                  <td className="px-2 py-1 text-[9px] text-am overflow-hidden text-ellipsis whitespace-nowrap">{m.proveedor || ''}</td>
                  <td className="px-2 py-1 text-[9px] text-tl overflow-hidden text-ellipsis whitespace-nowrap">{m.categoria || ''}</td>
                  <td className="px-2 py-1 text-[9px] text-tx3">{m.persona || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length > 500 && (
          <div className="text-center py-2 text-tx3 text-[9px] border-t border-brd">Mostrando 500 de {filtered.length}</div>
        )}
      </div>
    </div>
  )
}
