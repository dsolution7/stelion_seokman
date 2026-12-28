import { SITE_URL } from '@/lib/site-config'

// 공유 링크·QR은 SITE_URL 기준으로 만든다 (로컬 주소가 퍼지지 않게)
export const FORM_PATH_PREFIX = '/f/'
export const formPublicUrl = (slug: string) => `${SITE_URL}${FORM_PATH_PREFIX}${slug}`
