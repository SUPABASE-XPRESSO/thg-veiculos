import { z } from 'zod'
import { defaultSchema, defineCollection, defineConfig, fields } from 'v0-cms/config'

export default defineConfig({
  collections: {
    veiculos: defineCollection({
      label: 'Veículos',
      titleField: 'title',
      schema: z.object({
        title: z.string().min(1),
        marca: z.string().min(1),
        ano: z.string().min(4),
        km: z.number().int().nonnegative(),
        preco: z.number().positive(),
        categoria: z.enum(['SUV', 'Sedã', 'Hatch', 'Picape']),
        cambio: z.enum(['Automático', 'Manual']),
        combustivel: z.enum(['Flex', 'Gasolina', 'Diesel', 'Híbrido', 'Elétrico']),
        cor: z.string().min(1),
        imagem: fields.image(),
        destaque: z.boolean().default(false),
        status: z.enum(['disponivel', 'reservado', 'vendido', 'rascunho']).default('disponivel'),
      }),
    }),
    blog: defineCollection({
      label: 'Blog',
      schema: defaultSchema,
    }),
  },
})
