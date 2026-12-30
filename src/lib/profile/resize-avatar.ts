const SIZE = 256

/** 정사각형으로 가운데를 잘라 256x256으로 줄인 data URL. cms.api 본문 상한(200KB)을 넘지 않게 하려는 전처리다 */
export async function resizeAvatar(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas를 사용할 수 없습니다.')
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
  bitmap.close()
  // webp를 못 만드는 브라우저는 png로 돌아오므로 jpeg로 다시 시도한다
  const webp = canvas.toDataURL('image/webp', 0.85)
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.85)
}
