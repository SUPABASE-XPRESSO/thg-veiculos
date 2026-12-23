import { APIError, betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { admin } from 'better-auth/plugins'
import { db } from '@/lib/db'
import * as schema from '@/lib/db/schema'
import { staffAccessControl, staffRoles } from '@/lib/auth-roles'

export const ADMIN_EMAILS = ['veiculosthg@gmail.com', 'vendas@thgveiculos.site']

export function isAdminEmail(email: string | null | undefined) {
  return !!email && ADMIN_EMAILS.includes(email.trim().toLowerCase())
}

function createAuth() {
  const ipAddressHeaders =
    process.env.BETTER_AUTH_IP_ADDRESS_HEADERS?.split(',')
      .map((header) => header.trim())
      .filter(Boolean) ?? ['x-forwarded-for']

  return betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (newUser) => {
          if (isAdminEmail(newUser.email)) {
            throw new APIError('FORBIDDEN', { message: 'Esta conta já possui acesso reservado.' })
          }
          return { data: newUser }
        },
      },
    },
  },
  plugins: [
    admin({
      ac: staffAccessControl,
      roles: staffRoles,
      defaultRole: 'user',
    }),
  ],
  trustedOrigins: [
    ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean) ?? []),
    ...(process.env.NODE_ENV === 'development'
      ? [
          'http://localhost:3000',
          'https://site-para-thg-veiculos-b25960791b8bb359.v0.build',
          ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
          ...(process.env.V0_DEV_APP_URL ? [process.env.V0_DEV_APP_URL] : []),
          ...(process.env.V0_BUILD_URL ? [process.env.V0_BUILD_URL] : []),
          ...(process.env.V0_SANDBOX_URL ? [process.env.V0_SANDBOX_URL] : []),
        ]
      : []),
    ...(process.env.NODE_ENV === 'production'
      ? [
          'https://thgveiculos.site',
          'https://www.thgveiculos.site',
          ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
          ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
          ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
            : []),
        ]
      : []),
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  advanced: {
    ipAddress: {
      ipAddressHeaders,
    },
    ...(process.env.NODE_ENV === 'development'
      ? {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, login succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        }
      : {}),
  },
  })
}

let instance: ReturnType<typeof createAuth> | undefined

// Created on first use: on Cloudflare Workers, env vars are only populated per request.
export const auth = new Proxy({} as ReturnType<typeof createAuth>, {
  get(_, prop) {
    instance ??= createAuth()
    const value = Reflect.get(instance, prop, instance)
    return typeof value === 'function' ? value.bind(instance) : value
  },
  has(_, prop) {
    instance ??= createAuth()
    return prop in instance
  },
})
