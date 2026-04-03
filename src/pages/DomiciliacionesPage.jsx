import React, { useState, useEffect } from 'react'
import { fetchAll, insertRow, updateRow, deleteRow } from '../lib/supabase'
import { PageHeader, KPI, DataTable, Badge, Modal, Field, Input, Select, Toggle } from '../components/UI'

export default function DomiciliacionesPage() {
  const [items, setItems] = useState([])
  const [cuentas, setCuentas] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({})
  const [editId, setEditId] = useState(null)
  const [groupBy, setGroupBy] = useState('tipo')

  async function load() {
    setLoading(true)
    const [d, c] = await Promise.all([fetchAll('domiciliaciones'), fetchAll('cuentas')])
    setItems(d); setCuentas(c); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const empty = { concepto:'', proveedor:'', tipo:'domiciliacion', cuenta_cargo:'', tarjeta_cargo:'', periodicidad:'mensual', dia_cobro_estimado:null, importe_estimado:0, categoria:'', persona:'', inmueble:'', vehiculo:'', activa:true, notas:'' }
  const openNew = () => { setForm({...empty}); setEditId(null); setModal(true) }
  const openEdit = (d) => { setForm({...d}); setEditId(d.id); setModal(true) }
  async function save() {
    try {
      if (editId) await updateRow('domiciliaciones', editId, form)
      else await insertRow('domiciliaciones', form)
      setModal(false); load()
    } catch(e) { alert(e.message) }
  }
  async function remove(id) {
    if (!confirm('¿Eliminar?')) return
    await deleteRow('domiciliaciones', id); load()
  }

  if (loading) return <div className="text-tx3 text-xs p-8">Cargando...</div>

  const activas = items.filter(d => d.activa)
  const mensuales = activas.filter(d => d.periodicidad === 'mensual')
  const costeMes = mensuales.reduce((s, d) => s + Number(d.importe_estimado || 0), 0)
  const costeAnual = activas.reduce((s, d) => {
    const imp = Number(d.importe_estimado || 0)
    const mult = { mensual: 12, bimensual: 6, trimestral: 4, semestral: 2, anual: 1 }[d.periodicidad] || 12
    return s + imp * mult
  }, 0)

  const groups = {}
  items.forEach(d => {
    const key = groupBy === 'tipo' ? d.tipo : groupBy === 'persona' ? (d.persona || 'Sin persona') : groupBy === 'cuenta' ? (d.cuenta_cargo || d.tarjeta_cargo || 'Sin cuenta') : d.categoria || 'Sin categoría'
    if (!groups[key]) groups[key] = []
    groups[key].push(d)
  })

  return (
    <div>
      <PageHeader title="Domiciliaciones y Suscripciones" subtitle={`${items.length} registros · ${activas.length} activos`} onAdd={openNew} />

      <div className="flex gap-3 mb-4 flex-wrap">
        <KPI value={activas.length} label="Activas" color="text-tl" />
        <KPI value={`${Math.round(costeMes).toLocaleString('es')} €`} label="Coste mensual" color="text-cr" />
        <KPI value={`${Math.round(costeAnual).toLocaleString('es')} €`} label="Coste anual estimado" color="text-am" />
      </div>

      <div className="flex gap-1 mb-4">
        {['tipo', 'persona', 'cuenta', 'categoria'].map(g => (
          <button key={g} onClick={() => setGroupBy(g)} className={`px-2.5 py-1 rounded text-[9px] font-medium transition capitalize ${groupBy === g ? 'bg-ac/10 text-ac2 border border-ac/20' : 'bg-s2 text-tx3 border border-brd'}`}>
            {g}
          </button>
        ))}
      </div>

      {Object.entries(groups).sort().map(([group, grpItems]) => {
        const grpTotal = grpItems.reduce((s, d) => s + Number(d.importe_estimado || 0), 0)
        return (
          <div key={group} className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[10px] uppercase tracking-wider text-tx3 font-semibold capitalize">{group} ({grpItems.length})</h3>
              <span className="text-[10px] font-mono text-cr">{grpTotal.toFixed(2)} €</span>
            </div>
            <div className="bg-s1 border border-brd rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Concepto</th>
                    <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Proveedor</th>
                    <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Periodicidad</th>
                    <th className="text-right text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Importe</th>
                    <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Cuenta</th>
                    <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Categoría</th>
                    <th className="text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd">Persona</th>
                    <th className="text-[8px] px-2 py-2 border-b border-brd"></th>
                  </tr>
                </thead>
                <tbody>
                  {grpItems.map(d => (
                    <tr key={d.id} className="border-b border-brd/30 hover:bg-s2 group">
                      <td className="px-3 py-1.5 text-[10px] font-medium">{d.concepto}</td>
                      <td className="px-3 py-1.5 text-[10px] text-am">{d.proveedor || ''}</td>
                      <td className="px-3 py-1.5 text-[10px] font-mono text-tx3">{d.periodicidad}</td>
                      <td className="px-3 py-1.5 text-[10px] font-mono text-cr text-right">{Number(d.importe_estimado || 0).toFixed(2)}</td>
                      <td className="px-3 py-1.5 text-[10px] font-mono text-tx3">{d.cuenta_cargo || d.tarjeta_cargo || ''}</td>
                      <td className="px-3 py-1.5 text-[9px] text-tl">{d.categoria || ''}</td>
                      <td className="px-3 py-1.5 text-[9px] text-tx3">{d.persona || ''}</td>
                      <td className="px-2 py-1.5">
                        <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition">
                          <button onClick={() => openEdit(d)} className="text-tx3 hover:text-ac text-[8px]">✎</button>
                          <button onClick={() => remove(d.id)} className="text-tx3 hover:text-cr text-[8px]">✕</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Editar Domiciliación' : 'Nueva Domiciliación'} wide>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Concepto"><Input value={form.concepto} onChange={v => setForm({...form, concepto: v})} /></Field>
          <Field label="Proveedor"><Input value={form.proveedor} onChange={v => setForm({...form, proveedor: v})} /></Field>
          <Field label="Tipo"><Select value={form.tipo} onChange={v => setForm({...form, tipo: v})} options={['domiciliacion','suscripcion','recibo','cuota']} /></Field>
          <Field label="Cuenta cargo"><Select value={form.cuenta_cargo} onChange={v => setForm({...form, cuenta_cargo: v})} options={cuentas.map(c => ({value: c.codigo, label: c.codigo + ' (' + c.banco + ')'}))} /></Field>
          <Field label="Tarjeta cargo"><Input value={form.tarjeta_cargo} onChange={v => setForm({...form, tarjeta_cargo: v})} placeholder="4174...9031" /></Field>
          <Field label="Periodicidad"><Select value={form.periodicidad} onChange={v => setForm({...form, periodicidad: v})} options={['mensual','bimensual','trimestral','semestral','anual']} /></Field>
          <Field label="Día cobro"><Input type="number" value={form.dia_cobro_estimado} onChange={v => setForm({...form, dia_cobro_estimado: v ? parseInt(v) : null})} /></Field>
          <Field label="Importe estimado"><Input type="number" step="0.01" value={form.importe_estimado} onChange={v => setForm({...form, importe_estimado: parseFloat(v) || 0})} /></Field>
          <Field label="Categoría"><Input value={form.categoria} onChange={v => setForm({...form, categoria: v})} /></Field>
          <Field label="Persona"><Select value={form.persona} onChange={v => setForm({...form, persona: v})} options={['M','V','V+M','Familia SS','OLI','DIEGO','PITUS','Hogar','Vehículo']} /></Field>
          <Field label="Inmueble"><Input value={form.inmueble} onChange={v => setForm({...form, inmueble: v})} placeholder="Zamenhof" /></Field>
          <Field label="Vehículo"><Input value={form.vehiculo} onChange={v => setForm({...form, vehiculo: v})} placeholder="Toyota" /></Field>
          <Field label="" className="col-span-3"><Toggle value={form.activa} onChange={v => setForm({...form, activa: v})} label="Activa" /></Field>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button onClick={() => setModal(false)} className="px-3 py-1.5 rounded-md bg-s2 text-tx3 text-xs border border-brd">Cancelar</button>
          <button onClick={save} className="px-3 py-1.5 rounded-md bg-ac text-white text-xs font-semibold">Guardar</button>
        </div>
      </Modal>
    </div>
  )
}
