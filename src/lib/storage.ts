import { apiFetch } from './api'

export const uploadPhoto = async (file: File): Promise<string> => {
  if (!file.size || file.size > 20 * 1024 * 1024) {
    throw new Error('Choose a photo up to 20 MB.')
  }
  const result: { url: string } = await apiFetch('/api/photos', {
    method: 'POST',
    headers: { 'Content-Type': file.type },
    body: file,
  })
  return result.url
}
