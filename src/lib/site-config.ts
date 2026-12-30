// 메타데이터(OG·canonical)에만 쓰는 배포 주소. 폼 공유 링크·QR은 접속한 주소(window.location.origin)를 따른다
// (lib/forms/url.ts). 그래서 로컬에서 만든 링크는 로컬 주소를 담는다 — 실서버에서 공유할 것
// TODO: 원본 GospelFix 값이다. Vercel 실도메인이 정해지면 교체한다
export const SITE_URL = 'https://gospelfix.com'
