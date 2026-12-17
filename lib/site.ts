export const site = {
  name: 'THG Veículos',
  whatsapp: '5547996307166',
  phoneDisplay: '(47) 99630-7166',
  email: 'veiculosthg@gmail.com',
  address: 'Jaraguá do Sul',
  city: 'Santa Catarina — SC',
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
