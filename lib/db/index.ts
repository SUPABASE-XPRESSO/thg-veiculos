import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

function createDb() {
  // HTTP driver: stateless per query, so it works on Vercel and Cloudflare Workers alike.
  return drizzle({ client: neon(process.env.DATABASE_URL!), schema })
}

let instance: ReturnType<typeof createDb> | undefined

// Created on first use: on Cloudflare Workers, env vars are only populated per request.
export const db = new Proxy({} as ReturnType<typeof createDb>, {
  get(_, prop) {
    instance ??= createDb()
    const value = Reflect.get(instance, prop, instance)
    return typeof value === 'function' ? value.bind(instance) : value
  },
  has(_, prop) {
    instance ??= createDb()
    return prop in instance
  },
})
