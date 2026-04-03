import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchAll, insertRow, updateRow, deleteRow } from '../lib/supabase'
import { PageHeader, EntityCard, Modal, Field, Input, Select, Toggle, KPI } from '../components/UI'

const TIPOS = ['corriente', 'remunerada', 'ahorro', 'inversion']
const BANCOS = ['ING', 'BBVA', 'CaixaBank', 'Openbank', 'Pibank', 'Renta 4', 'Trade Republic', 'CKV', 'Deutsche', 'CR Granada']

const empty = { codigo: '', banco: '', tipo: 'corriente', nombre: '', iban: '', titular1: 'MAS', titular2: '', apoderado1: '', apoderado2: '', interes_actual: 0, comisiones: '', notas: '', activa: true }

export default function CuentasPage() {
  const [cuentas, setCuentas] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ ...empty })
  const [editId, setEditId] = useState(null)
  const [groupBy, setGroupBy] = useState('tipo')
  const navigate = useNavigate()

  async function load() {
    setLoading(true)
    setCuentas(await fetchAll('cuentas'))
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openNew() { setForm({ ...empty }); setEditId(null); setModal(true) }
  function openEdit(c) { setForm({ ...c }); setEditId(c.id); setModal(true) }

  async function save() {
    try {
      if (editId) await updateRow('cuentas', editId, form)
      else await insertRow('cuentas', form)
      setModal(false)
      load()
    } catch (e) { alert('Error: ' + e.message) }
  }

  async function remove(id) {
    if (!confirm('¿Eliminar esta cuenta?')) return
    try { await deleteRow('cuentas', id); load() }
    catch (e) { alert('Error: ' + e.message) }
  }

  const activas = cuentas.filter(c => c.activa)
  const conInteres = activas.filter(c => Number(c.interes_actual) > 0)

  // Group
  const groups = {}
  cuentas.forEach(c => {
    const key = groupBy === 'tipo' ? c.tipo : groupBy === 'banco' ? c.banco : c.activa ? 'Activas' : 'Canceladas'
    if (!groups[key]) groups[key] = []
    groups[key].push(c)
  })

  const badgeColor = (tipo) => ({
    corriente: 'bg-sk/10 text-sk',
    remunerada: 'bg-am/10 text-am',
    ahorro: 'bg-am/10 text-am',
    inversion: 'bg-ac/10 text-ac2',
    tarjeta_credito: 'bg-ac/10 text-ac2',
  }[tipo] || 'bg-s3 text-tx3')

  if (loading) return <div className="text-tx3 text-xs p-8">Cargando...</div>

  return (
    <div>
      <PageHeader title="Cuentas Bancarias" subtitle={`${activas.length} activas · ${conInteres.length} con interés`} onAdd={openNew} />

      <div className="flex gap-2 mb-4">
        <KPI value={cuentas.length} label="Total" />
        <KPI value={activas.length} label="Activas" color="text-tl" />
        <KPI value={conInteres.length} label="Con interés" color="text-am" />
      </div>

      <div className="flex gap-1 mb-4">
        {['tipo', 'banco', 'estado'].map(g => (
          <button key={g} onClick={() => setGroupBy(g)} className={`px-2.5 py-1 rounded text-[9px] font-medium transition ${groupBy === g ? 'bg-ac/10 text-ac2 border border-ac/20' : 'bg-s2 text-tx3 border border-brd'}`}>
            Agrupar por {g}
          </button>
        ))}
      </div>

      {Object.entries(groups).map(([group, items]) => (
        <div key={group} className="mb-5">
          <h3 className="text-[10px] uppercase tracking-wider text-tx3 font-semibold mb-2 capitalize">{group} ({items.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {items.map(c => (
              <EntityCard
                key={c.id}
                title={c.nombre || c.codigo}
                badge={c.activa ? c.tipo : 'Cancelada'}
                badgeColor={c.activa ? badgeColor(c.tipo) : 'bg-cr/10 text-cr'}
                onClick={() => navigate(`/cuentas/${c.id}`)}
                onEdit={() => openEdit(c)}
                onDelete={() => remove(c.id)}
                rows={[
                  { label: 'Código', value: c.codigo },
                  { label: 'Banco', value: c.banco },
                  { label: 'Titular', value: c.titular1 + (c.titular2 ? ' + ' + c.titular2 : '') },
                  ...(Number(c.interes_actual) > 0 ? [{ label: 'Interés', value: (Number(c.interes_actual) * 100).toFixed(2) + '%', className: 'text-tl font-semibold' }] : []),
                  ...(c.comisiones ? [{ label: 'Comisiones', value: c.comisiones }] : []),
                ]}
              />
            ))}
          </div>
        </div>
      ))}

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? 'Editar Cuenta' : 'Nueva Cuenta'}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Código"><Input value={form.codigo} onChange={v => setForm({ ...form, codigo: v })} placeholder="...399148" /></Field>
          <Field label="Banco"><Select value={form.banco} onChange={v => setForm({ ...form, banco: v })} options={BANCOS} /></Field>
          <Field label="Tipo"><Select value={form.tipo} onChange={v => setForm({ ...form, tipo: v })} options={TIPOS} /></Field>
          <Field label="Nombre"><Input value={form.nombre} onChange={v => setForm({ ...form, nombre: v })} placeholder="Cuenta Corriente ING" /></Field>
          <Field label="IBAN" className="col-span-2"><Input value={form.iban} onChange={v => setForm({ ...form, iban: v })} placeholder="ES30 1465 0100..." /></Field>
          <Field label="Titular 1"><Input value={form.titular1} onChange={v => setForm({ ...form, titular1: v })} /></Field>
          <Field label="Titular 2"><Input value={form.titular2} onChange={v => setForm({ ...form, titular2: v })} /></Field>
          <Field label="Apoderado 1"><Input value={form.apoderado1} onChange={v => setForm({ ...form, apoderado1: v })} /></Field>
          <Field label="Apoderado 2"><Input value={form.apoderado2} onChange={v => setForm({ ...form, apoderado2: v })} /></Field>
          <Field label="Interés actual"><Input type="number" step="0.0001" value={form.interes_actual} onChange={v => setForm({ ...form, interes_actual: parseFloat(v) || 0 })} /></Field>
          <Field label="Comisiones"><Input value={form.comisiones} onChange={v => setForm({ ...form, comisiones: v })} /></Field>
          <Field label="Notas" className="col-span-2"><Input value={form.notas} onChange={v => setForm({ ...form, notas: v })} /></Field>
          <Field label=""><Toggle value={form.activa} onChange={v => setForm({ ...form, activa: v })} label="Activa" /></Field>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button onClick={() => setModal(false)} className="px-3 py-1.5 rounded-md bg-s2 text-tx3 text-xs border border-brd">Cancelar</button>
          <button onClick={save} className="px-3 py-1.5 rounded-md bg-ac text-white text-xs font-semibold">Guardar</button>
        </div>
      </Modal>
    </div>
  )
}
