export function paginateItems(items, page = 1, pageSize = 20) {
  const list = Array.isArray(items) ? items : []
  const total = list.length
  const safeSize = Math.max(1, Number(pageSize) || 20)
  const totalPages = Math.max(1, Math.ceil(total / safeSize))
  const safePage = Math.min(Math.max(1, Math.floor(Number(page) || 1)), totalPages)
  const startIndex = (safePage - 1) * safeSize
  const slice = list.slice(startIndex, startIndex + safeSize)
  return {
    page: safePage,
    pageSize: safeSize,
    total,
    totalPages,
    start: total ? startIndex + 1 : 0,
    end: startIndex + slice.length,
    slice,
  }
}

export function buildPageNumbers(page, totalPages) {
  const total = Math.max(1, Math.floor(Number(totalPages) || 1))
  const current = Math.min(Math.max(1, Math.floor(Number(page) || 1)), total)
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1)
  }
  const out = [1]
  let left = Math.max(2, current - 1)
  let right = Math.min(total - 1, current + 1)
  if (current <= 3) {
    left = 2
    right = 4
  } else if (current >= total - 2) {
    left = total - 3
    right = total - 1
  }
  if (left > 2) out.push('…')
  for (let p = left; p <= right; p += 1) out.push(p)
  if (right < total - 1) out.push('…')
  out.push(total)
  return out
}
