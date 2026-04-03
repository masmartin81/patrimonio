import React, { useState, useEffect } from 'react'
import { fetchAll } from '../lib/supabase'
import { PageHeader, EntityCard, KPI } from '../components/UI'

export default function ContratosInvPage() {
  const [contratos, setContratos] = useState([])
  const [posiciones, setPosiciones] = useState([])
  const [depositos, setDepositos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [c, p, d] = await Promise.all([
        fetchAll('contratos_inversion'),
        fetchAll('posiciones_inversion'),
        fetchAll('depositos'),
      ])
      setContratos(c); setPosiciones(p); setDepositos(d); setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="text-tx3 text-xs p-8">Cargando...</div>

  const abiertas = posiciones.filter(p => p.estado === 'abierta')

  return (
    <div>
      <PageHeader title="Inversiones" subtitle={`${contratos.length} contratos · ${abiertas.length} posiciones abiertas · ${depositos.length} depósitos`} />

      <div className="flex gap-3 mb-6">
        <KPI value={contratos.length} label="Contratos custodia" color="text-ac2" />
        <KPI value={abiertas.length} label="Posiciones abiertas" color="text-tl" />
        <KPI value={depositos.length} label="Depósitos" color="text-am" />
      </div>

      <h3 className="text-[10px] uppercase tracking-wider text-tx3 font-semibold mb-2">Contratos de Custodia / Broker</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        {contratos.map(c => (
          <EntityCard key={c.id} title={c.entidad}
            badge={c.tipo.replace(/_/g, ' ')} badgeColor="bg-ac/10 text-ac2"
            rows={[
              { label: 'Código', value: c.codigo },
              { label: 'Cuenta efectivo', value: c.cuenta_efectivo || '—' },
              { label: 'Titular', value: c.titular },
              ...(c.comision_custodia ? [{ label: 'Custodia', value: c.comision_custodia }] : []),
              ...(c.comision_mantenimiento ? [{ label: 'Mantenimiento', value: c.comision_mantenimiento }] : []),
              ...(c.comision_compraventa ? [{ label: 'Compraventa', value: c.comision_compraventa }] : []),
            ]}
          />
        ))}
      </div>

      {abiertas.length > 0 && (
        <>
          <h3 className="text-[10px] uppercase tracking-wider text-tx3 font-semibold mb-2">Posiciones Abiertas</h3>
          <div className="bg-s1 border border-brd rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Instrumento</th>
                  <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Tipo</th>
                  <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Broker</th>
                  <th className="text-right text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Cantidad</th>
                  <th className="text-right text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">P. Compra</th>
                  <th className="text-right text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Importe</th>
                  <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Cartera</th>
                </tr>
              </thead>
              <tbody>
                {abiertas.map(p => (
                  <tr key={p.id} className="border-b border-brd/30 hover:bg-s2">
                    <td className="px-3 py-1.5 text-[10px]">{p.instrumento}</td>
                    <td className="px-3 py-1.5 text-[10px] text-tx3">{p.tipo_instrumento}</td>
                    <td className="px-3 py-1.5 text-[10px] text-tx3">{p.contrato_codigo}</td>
                    <td className="px-3 py-1.5 text-[10px] text-right font-mono">{p.cantidad}</td>
                    <td className="px-3 py-1.5 text-[10px] text-right font-mono">{Number(p.precio_compra).toFixed(4)}</td>
                    <td className="px-3 py-1.5 text-[10px] text-right font-mono text-cr">{Number(p.importe_compra).toFixed(2)} €</td>
                    <td className="px-3 py-1.5 text-[10px] text-ac2">{p.cartera || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {depositos.length > 0 && (
        <>
          <h3 className="text-[10px] uppercase tracking-wider text-tx3 font-semibold mb-2 mt-6">Depósitos a Plazo</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {depositos.map(d => (
              <EntityCard key={d.id} title={d.nombre || d.codigo}
                badge={d.activo ? 'Activo' : 'Vencido'} badgeColor={d.activo ? 'bg-am/10 text-am' : 'bg-s3 text-tx3'}
                rows={[
                  { label: 'Entidad', value: d.entidad },
                  ...(d.operador ? [{ label: 'Operador', value: d.operador }] : []),
                  { label: 'Interés', value: (Number(d.tipo_interes) * 100).toFixed(2) + '%', className: 'text-tl font-semibold' },
                  ...(d.saldo_actual ? [{ label: 'Saldo', value: Number(d.saldo_actual).toLocaleString('es') + ' €' }] : []),
                  ...(d.fecha_vencimiento ? [{ label: 'Vencimiento', value: d.fecha_vencimiento }] : [{ label: 'Vencimiento', value: 'Sin vencimiento' }]),
                ]}
              />
            ))}
          </div>
        </>
      )}

      {contratos.length === 0 && depositos.length === 0 && (
        <div className="text-tx3 text-xs bg-s1 border border-brd rounded-lg p-8 text-center">Sin contratos de inversión ni depósitos</div>
      )}
    </div>
  )
}
