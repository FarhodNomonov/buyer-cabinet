const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** Суммы хранятся в копейках целыми числами, чтобы не терять точность. */
export function formatMoney(kopecks: number): string {
  return rubles.format(kopecks / 100)
}

const pluralRules = new Intl.PluralRules('ru-RU')

export function plural(count: number, one: string, few: string, many: string): string {
  const rule = pluralRules.select(count)
  return rule === 'one' ? one : rule === 'few' ? few : many
}

/** «9 позиций», «1 позиция» */
export function positions(count: number): string {
  return `${count}\u00a0${plural(count, 'позиция', 'позиции', 'позиций')}`
}

/** «на 9 позиций», «на 1 позицию» */
export function forPositions(count: number): string {
  return `на\u00a0${count}\u00a0${plural(count, 'позицию', 'позиции', 'позиций')}`
}

/** «по 9 позициям», «по 1 позиции» */
export function acrossPositions(count: number): string {
  return `по\u00a0${count}\u00a0${plural(count, 'позиции', 'позициям', 'позициям')}`
}

/** Не даёт размеру оторваться от числа: «3 м», «3000 мм». */
export function keepUnits(name: string): string {
  return name.replace(/(\d) (мм|м)(?=[\s,]|$)/g, '$1\u00a0$2')
}

/** «2-3 рабочих дня» → «2–3 рабочих дня» */
export function formatEta(eta: string): string {
  return eta.replace(/(\d)-(\d)/g, '$1–$2')
}
