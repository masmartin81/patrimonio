import React, { useState } from 'react'
import { X, Plus, Pencil, Trash2, ChevronRight } from 'lucide-react'

// Page header with title, subtitle, and action button
export function PageHeader({ title, subtitle, onAdd, addLabel = 'Nuevo' }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        {subtitle && <p className="text-[10px] font-mono text-tx3">{subtitle}</p>}
      </div>
      {onAdd && (
        <button onClick={onAdd} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-ac text-white text-xs font-semibold hover:bg-ac/80 transition">
          <Plus size={14} /> {addLabel}
        </button>
      )}
    </div>
  )
}

// KPI card
export function KPI({ value, label, color = 'text-tx' }) {
  return (
    <div className="bg-s1 border border-brd rounded-lg p-3 min-w-[100px]">
      <div className={`text-xl font-bold font-mono ${color}`}>{value}</div>
      <div className="text-[8px] text-tx3 uppercase tracking-wide mt-0.5">{label}</div>
    </div>
  )
}

// Entity card (for cuentas, tarjetas, etc.)
export function EntityCard({ title, badge, badgeColor = 'bg-tl/10 text-tl', rows, onClick, onEdit, onDelete }) {
  return (
    <div
      className="bg-s1 border border-brd rounded-lg p-3.5 hover:border-ac/50 transition cursor-pointer group"
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-[13px] font-semibold">{title}</h3>
        <div className="flex items-center gap-1">
          {badge && <span className={`text-[8px] px-1.5 py-0.5 rounded font-semibold uppercase ${badgeColor}`}>{badge}</span>}
          {onClick && <ChevronRight size={12} className="text-tx3 opacity-0 group-hover:opacity-100 transition" />}
        </div>
      </div>
      <div className="space-y-1">
        {rows.map((r, i) => (
          <div key={i} className="flex justify-between text-[10px]">
            <span className="text-tx3">{r.label}</span>
            <span className={`font-mono text-[9px] ${r.className || 'text-tx2'}`}>{r.value}</span>
          </div>
        ))}
      </div>
      {(onEdit || onDelete) && (
        <div className="flex gap-1 mt-2 pt-2 border-t border-brd opacity-0 group-hover:opacity-100 transition">
          {onEdit && (
            <button onClick={e => { e.stopPropagation(); onEdit() }} className="text-tx3 hover:text-ac text-[9px] flex items-center gap-1">
              <Pencil size={10} /> Editar
            </button>
          )}
          {onDelete && (
            <button onClick={e => { e.stopPropagation(); onDelete() }} className="text-tx3 hover:text-cr text-[9px] flex items-center gap-1 ml-auto">
              <Trash2 size={10} /> Eliminar
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// Modal dialog
export function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className={`bg-s1 border border-brd rounded-xl p-5 max-h-[85vh] overflow-y-auto ${wide ? 'w-[700px]' : 'w-[480px]'}`} onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold">{title}</h3>
          <button onClick={onClose} className="text-tx3 hover:text-tx"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

// Form field
export function Field({ label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-[9px] uppercase tracking-wide text-tx3 font-semibold mb-1">{label}</label>
      {children}
    </div>
  )
}

// Input
export function Input({ value, onChange, type = 'text', placeholder, ...props }) {
  return (
    <input
      type={type}
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full bg-s2 border border-brd rounded-md px-2.5 py-1.5 text-xs text-tx focus:border-ac focus:outline-none transition"
      {...props}
    />
  )
}

// Select
export function Select({ value, onChange, options, placeholder = 'Seleccionar...' }) {
  return (
    <select
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-s2 border border-brd rounded-md px-2.5 py-1.5 text-xs text-tx focus:border-ac focus:outline-none transition"
    >
      <option value="">{placeholder}</option>
      {options.map(o => (
        <option key={typeof o === 'string' ? o : o.value} value={typeof o === 'string' ? o : o.value}>
          {typeof o === 'string' ? o : o.label}
        </option>
      ))}
    </select>
  )
}

// Toggle
export function Toggle({ value, onChange, label }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <div
        onClick={() => onChange(!value)}
        className={`w-8 h-4 rounded-full transition relative ${value ? 'bg-ac' : 'bg-s3'}`}
      >
        <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition ${value ? 'left-4' : 'left-0.5'}`} />
      </div>
      <span className="text-[10px] text-tx2">{label}</span>
    </label>
  )
}

// Data table
export function DataTable({ columns, data, onRowClick }) {
  return (
    <div className="bg-s1 border border-brd rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              {columns.map(c => (
                <th key={c.key} className={`text-left text-[8px] uppercase tracking-wider text-tx3 font-semibold px-3 py-2 border-b border-brd ${c.align === 'right' ? 'text-right' : ''}`}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr
                key={row.id || i}
                className={`border-b border-brd/30 hover:bg-s2 transition ${onRowClick ? 'cursor-pointer' : ''}`}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {columns.map(c => (
                  <td key={c.key} className={`px-3 py-1.5 text-[10px] ${c.align === 'right' ? 'text-right' : ''} ${c.mono ? 'font-mono text-[9px]' : ''} ${c.className || 'text-tx2'}`}>
                    {c.render ? c.render(row[c.key], row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="text-center py-8 text-tx3 text-xs">Sin datos</div>
      )}
    </div>
  )
}

// Badge component
export function Badge({ children, variant = 'default' }) {
  const styles = {
    default: 'bg-s3 text-tx3',
    success: 'bg-tl/10 text-tl',
    danger: 'bg-cr/10 text-cr',
    warning: 'bg-am/10 text-am',
    info: 'bg-sk/10 text-sk',
    purple: 'bg-ac/10 text-ac2',
  }
  return (
    <span className={`inline-block text-[8px] px-1.5 py-0.5 rounded font-semibold uppercase ${styles[variant]}`}>
      {children}
    </span>
  )
}
