/** Resolve logo/QR path or data URL for jsPDF */
export async function resolveImageSrc(src: string): Promise<string> {
  if (!src) return ''
  if (src.startsWith('data:')) return src

  const url = src.startsWith('http') ? src : `${window.location.origin}${src.startsWith('/') ? '' : '/'}${src}`
  const res = await fetch(url)
  const blob = await res.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}
