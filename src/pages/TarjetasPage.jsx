import React, { useState, useEffect } from 'react'
import { fetchAll, insertRow, updateRow, deleteRow } from '../lib/supabase'
import { PageHeader, EntityCard, Modal, Field, Input, Select, Toggle } from '../components/UI'

export default function TarjetasPage() {
  const [items, setItems] = useState([])
  const [cuentas, setCuentas] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({})
  const [editId, setEditId] = useState(null)

  async function load() {
    setLoading(true)
    const [t, c] = await Promise.all([fetchAll('tarjetas'), fetchAll('cuentas')])
    setItems(t); setCuentas(c); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const empty = { codigo:'', banco:'', tipo:'credito', nombre:'', cuenta_cargo:'', titular:'MAS', limite_credito:null, dia_liquidacion:null, activa:true, notas:'' }
  const openNew = () => { setForm({...empty}); setEditId(null); setModal(true) }
  const openEdit = (t) => { setForm({...t}); setEditId(t.id); setModal(true) }

  async function save() {
    try {
      if (editId) await updateRow('tarjetas', editId, form)
      else await insertRow('tarjetas', form)
      setModal(false); load()
    } catch(e) { alert(e.message) }
  }

  if (loading) return <div className="text-tx3 text-xs p-8">Cargando...</div>

  return (
    <div>
      <PageHeader title="Tarjetas" subtitle={`${items.length} tarjetas`} onAdd={openNew} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map(t => (
          <EntityCard key={t.id} title={t.nombre||t.codigo}
            badge={t.tipo} badgeColor={t.tipo==='credito'?'bg-ac/10 text-ac2':t.tipo==='debito'?'bg-sk/10 text-sk':'bg-am/10 text-am'}
            onEdit={() => openEdit(t)} onDelete={() => deleteRow('tarjetas',t.id).then(load)}
            rows={[
              {label:'Código',value:t.codigo},{label:'Banco',value:t.banco},{label:'Titular',value:t.titular},
              ...(t.cuenta_cargo?[{label:'Cuenta cargo',value:t.cuenta_cargo}]:[]),
              ...(t.limite_credito?[{label:'Límite',value:Number(t.limite_credito).toLocaleString('es')+' €',className:'text-tl font-semibold'}]:[]),
              ...(t.dia_liquidacion?[{label:'Día liq.',value:t.dia_liquidacion}]:[]),
            ]}
          />
        ))}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title={editId?'Editar Tarjeta':'Nueva Tarjeta'}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Código"><Input value={form.codigo} onChange={v=>setForm({...form,codigo:v})} /></Field>
          <Field label="Banco"><Input value={form.banco} onChange={v=>setForm({...form,banco:v})} /></Field>
          <Field label="Tipo"><Select value={form.tipo} onChange={v=>setForm({...form,tipo:v})} options={['credito','debito','monedero']} /></Field>
          <Field label="Nombre"><Input value={form.nombre} onChange={v=>setForm({...form,nombre:v})} /></Field>
          <Field label="Cuenta cargo"><Select value={form.cuenta_cargo} onChange={v=>setForm({...form,cuenta_cargo:v})} options={cuentas.map(c=>({value:c.codigo,label:c.codigo+' ('+c.banco+')'}))} /></Field>
          <Field label="Titular"><Input value={form.titular} onChange={v=>setForm({...form,titular:v})} /></Field>
          <Field label="Límite crédito"><Input type="number" value={form.limite_credito} onChange={v=>setForm({...form,limite_credito:v?parseFloat(v):null})} /></Field>
          <Field label="Día liquidación"><Input type="number" value={form.dia_liquidacion} onChange={v=>setForm({...form,dia_liquidacion:v?parseInt(v):null})} /></Field>
          <Field label="Notas" className="col-span-2"><Input value={form.notas} onChange={v=>setForm({...form,notas:v})} /></Field>
          <Toggle value={form.activa} onChange={v=>setForm({...form,activa:v})} label="Activa" />
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button onClick={()=>setModal(false)} className="px-3 py-1.5 rounded-md bg-s2 text-tx3 text-xs border border-brd">Cancelar</button>
          <button onClick={save} className="px-3 py-1.5 rounded-md bg-ac text-white text-xs font-semibold">Guardar</button>
        </div>
      </Modal>
    </div>
  )
}
