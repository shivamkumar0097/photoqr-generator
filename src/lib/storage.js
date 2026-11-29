import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isCloud = Boolean(supabaseUrl && supabaseKey)
const supabase = isCloud ? createClient(supabaseUrl, supabaseKey) : null
const BUCKET = 'event-media'

const DB_NAME = 'photosqr'
const STORE = 'media'

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: 'key' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function dbPut(record) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(record)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function dbAll() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function uploadMedia(eventId, file) {
  if (!/^image\/|^video\//.test(file.type)) {
    throw new Error('Only images and videos are allowed.')
  }
  if (file.size > 50 * 1024 * 1024) {
    throw new Error('Files must be smaller than 50 MB.')
  }
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const safeEvent = String(eventId).replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40) || 'event'
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}-${safe}`
  const path = `events/${safeEvent}/${name}`
  if (supabase) {
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      contentType: file.type,
      upsert: false,
    })
    if (error) throw error
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
    return { name, url: data.publicUrl, type: file.type, local: false }
  }
  await dbPut({ key: path, eventId, name, blob: file, type: file.type })
  return { name, url: URL.createObjectURL(file), type: file.type, local: true }
}

export async function listMedia(eventId) {
  if (supabase) {
    const safeEvent = String(eventId).replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40) || 'event'
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .list(`events/${safeEvent}`, { limit: 1000, sortBy: { column: 'name', order: 'asc' } })
    if (error) throw error
    return (data || []).map((item) => {
      const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(`events/${safeEvent}/${item.name}`)
      return {
        name: item.name.replace(/^\d+-[a-z0-9]+-/, ''),
        url: urlData.publicUrl,
        type: item.metadata?.mimetype || 'image/jpeg',
        local: false,
      }
    })
  }
  const records = await dbAll()
  return records
    .filter((record) => record.eventId === eventId)
    .map((record) => ({
      name: record.name,
      url: URL.createObjectURL(record.blob),
      type: record.type,
      local: true,
    }))
}

export async function getBlob(item) {
  return await fetch(item.url).then((response) => response.blob())
}
