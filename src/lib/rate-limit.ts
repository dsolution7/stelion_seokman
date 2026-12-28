// 서버 프로세스 메모리에 두는 고정 창(fixed window) 제한. 인스턴스마다 따로 세므로
// 여러 대로 늘리거나 서버리스로 배포하면 느슨해진다. 그때는 cms.api 쪽 제한으로 옮긴다.
const hits = new Map<string, { count: number; resetAt: number }>()

/** 허용되면 true. key마다 windowMs 동안 limit번까지 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  // 만료된 항목이 쌓이지 않게 가끔 정리한다
  if (hits.size > 10_000) hits.forEach((v, k) => v.resetAt <= now && hits.delete(k))

  const entry = hits.get(key)
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  entry.count += 1
  return entry.count <= limit
}
