import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://mxctxfjzajpjleyqwoyj.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14Y3R4Zmp6YWpwamxleXF3b3lqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUxNTU5ODgsImV4cCI6MjA5MDczMTk4OH0.0oyPyWZtwzNVPJtFnMBM2jsiGDcpLTx_7wI9p-3HGEw'

export const supabase = createClient(supabaseUrl, supabaseKey)

// Generic CRUD helpers
export async function fetchAll(table, order = 'id') {
  const { data, error } = await supabase.from(table).select('*').order(order)
  if (error) throw error
  return data || []
}

export async function fetchOne(table, id) {
  const { data, error } = await supabase.from(table).select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function insertRow(table, row) {
  const { data, error } = await supabase.from(table).insert(row).select().single()
  if (error) throw error
  return data
}

export async function updateRow(table, id, updates) {
  const { data, error } = await supabase.from(table).update(updates).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteRow(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
}

export async function fetchWhere(table, column, value, order = 'id') {
  const { data, error } = await supabase.from(table).select('*').eq(column, value).order(order)
  if (error) throw error
  return data || []
}
