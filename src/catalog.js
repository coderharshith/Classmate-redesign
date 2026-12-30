import entries from './data/products.json'
/** @type {import('./data/product').Product[]} */
const products = entries
export { products }
export const books = products.filter((p) => p.family)
export const categories = ['School', 'Pulse', 'Practical', 'Creative']
export const colours = { School: '#ffb52d', Pulse: '#9765f8', Practical: '#1ab28a', Creative: '#f56973' }
export const item = (id) => products.find((p) => p.id === id)
export const title = (p) => (p.family ? p.name + ' · ' + p.coverTheme : p.name)
export const clean = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
export function matches(p, q) {
  const fields = clean(
    [
      p.name,
      p.category,
      p.brand,
      p.coverTheme,
      p.rulingType,
      p.pageCount,
      p.bindingType,
      p.coverType,
      p.coverMaterial,
      p.description,
      p.sku,
      p.widthMm,
      p.heightMm,
      p.id,
      p.family ? 'notebook' : '',
    ].join(' '),
  )
  return clean(q)
    .split(/\s+/)
    .every((s) => fields.includes(s))
}
export const company = 'https://itcportal.com/itc-businesses/fmcg/education-and-stationery.html'
export const store = 'https://www.classmateshop.com/'
export const ratio = (p) => p.heightMm / p.widthMm
export const depth = (p) =>
  p.family === 'spiral'
    ? 0.086
    : p.family === 'practical' || p.family === 'hardcover'
      ? 0.061
      : p.pageCount < 80
        ? 0.032
        : 0.046
export const fmt = (p) => p.widthMm + ' × ' + p.heightMm + ' mm'
export const pathFor = (p) => '/products/' + p.id
export const isBook = (p) => !!p.family
