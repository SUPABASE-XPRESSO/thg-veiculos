export const site = {
  name: 'THG Veículos',
  whatsapp: '5511999999999',
  phoneDisplay: '(11) 99999-9999',
  email: 'contato@thgveiculos.com.br',
  address: 'Av. Exemplo, 1000 — Centro',
  city: 'São Paulo — SP',
  hours: ['Seg a Sex: 9h às 18h', 'Sábado: 9h às 14h'],
  instagram: 'https://instagram.com/thgveiculos',
}

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`
}

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})
const integer = new Intl.NumberFormat('pt-BR')

export const formatPrice = (value: number) => currency.format(value)
export const formatKm = (value: number) => `${integer.format(value)} km`
