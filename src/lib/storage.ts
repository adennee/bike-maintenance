import { supabase } from './supabase'

export const uploadPhoto = async (file: File, folder: string): Promise<string | null> => {
  const ext = file.name.split('.').pop()
  const fileName = `${folder}/${Date.now()}.${ext}`

  const { error } = await supabase.storage
    .from('photos')
    .upload(fileName, file, { upsert: true })

  if (error) {
    console.error('Upload error:', error)
    return null
  }

  const { data } = supabase.storage.from('photos').getPublicUrl(fileName)
  return data.publicUrl
}
