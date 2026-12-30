export const FORM_PATH_PREFIX = '/f/'

/** 도메인 없는 공개 경로 — 목록·빌더처럼 주소를 보여 주기만 하는 곳에서 쓴다 */
export const formPublicPath = (slug: string) => `${FORM_PATH_PREFIX}${slug}`

/** 복사·QR용 전체 주소. 브라우저 전용이며 서버에서는 경로만 돌려준다 */
export const formShareUrl = (slug: string) =>
  typeof window === 'undefined' ? formPublicPath(slug) : `${window.location.origin}${formPublicPath(slug)}`
