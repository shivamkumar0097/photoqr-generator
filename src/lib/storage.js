import { initializeApp } from '@firebase/app'
import { getStorage, ref, uploadBytes, getDownloadURL, listAll } from '@firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isCloud = Object.values(firebaseConfig).every(Boolean)
const app = isCloud ? initializeApp(firebaseConfig) : null
const storage = app ? getStorage(app) : null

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
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}-${safe}`
  if (storage) {
    const item = ref(storage, `events/${eventId}/${name}`)
    await uploadBytes(item, file, { contentType: file.type })
    return { name, url: await getDownloadURL(item), type: file.type, local: false }
  }
  await dbPut({ key: `${eventId}/${name}`, eventId, name, blob: file, type: file.type })
  return { name, url: URL.createObjectURL(file), type: file.type, local: true }
}

export async function listMedia(eventId) {
  if (storage) {
    const folder = ref(storage, `events/${eventId}`)
    const result = await listAll(folder)
    return Promise.all(
      result.items.map(async (item) => ({
        name: item.name,
        url: await getDownloadURL(item),
        type: /\.(mp4|webm|mov|m4v)$/i.test(item.name) ? 'video' : 'image',
        local: false,
      })),
    )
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
  if (item.local) {
    return await fetch(item.url).then((response) => response.blob())
  }
  return await fetch(item.url).then((response) => response.blob())
}
