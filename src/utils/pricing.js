export const FREE_DELIVERY_FROM = 10_000

export function validPromo(code) {
  return code.trim().toUpperCase() === 'STUDENT10'
}

export function getDiscount(total, code) {
  return validPromo(code) ? Math.round(total * 0.1) : 0
}
