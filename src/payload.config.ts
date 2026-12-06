import path from 'path'
import { buildConfig, type Config } from 'payload'
import { buildFigmaConfig } from '@payloadcms/figma'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { Users } from './collections/Users'
import { Categories } from './collections/Categories'
import { Books } from './collections/Books'
import { Reviews } from './collections/Reviews'
import { Orders } from './collections/Orders'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Figma Make injects its own backend (database, secret, storage). Outside Make
// (e.g. running locally in VS Code) buildFigmaConfig() cannot resolve an
// environment ID, so we fall back to a plain Payload config backed by SQLite (or Postgres when DATABASE_URL is a postgres:// URL).
const isFigma = process.env.FIGMA === '1' || Boolean(process.env.FIGMA_EID)

const baseConfig: Config = {
  admin: {
    user: Admins.slug,
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { 'en': adminLanguage },
  },
  collections: [
    Admins,
    Users,
    Categories,
    Books,
    Reviews,
    Orders,
    Media,
    Folders,
    Tags,
  ],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress:
          process.env.SMTP_FROM?.match(/<([^>]+)>/)?.[1] ||
          process.env.SMTP_FROM ||
          'hello@storybound.local',
        defaultFromName: 'Storybound Books',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        },
      })
    : undefined,
  plugins: [mcpPlugin({})],
  onInit: async (payload) => {
    const email = process.env.INITIAL_ADMIN_EMAIL
    const password = process.env.INITIAL_ADMIN_PASSWORD
    if (!email || !password || password.length < 8) return

    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email.trim().toLowerCase() } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.totalDocs > 0) return

    await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        name: process.env.INITIAL_ADMIN_NAME || 'Store Administrator',
        email: email.trim().toLowerCase(),
        password,
        role: 'admin',
        emailVerified: true,
      },
    })
  },
}

async function getConfig() {
  if (isFigma) {
    return buildFigmaConfig({ ...baseConfig, figma: {} } as Parameters<typeof buildFigmaConfig>[0])
  }

  const secret = process.env.PAYLOAD_SECRET
  if (!secret) {
    throw new Error(
      'PAYLOAD_SECRET is not set. Copy .env.example to .env and set a long random value.',
    )
  }

  // Database: a postgres:// DATABASE_URL (e.g. Supabase) uses Postgres, anything else uses local SQLite.
  // Adapters are loaded lazily so Figma Make never needs these packages.
  const databaseURL = process.env.DATABASE_URL || 'file:./storybound.db'
  const usePostgres = /^postgres(ql)?:\/\//i.test(databaseURL)

  let db: Config['db']
  if (usePostgres) {
    const { postgresAdapter } = await import('@payloadcms/db-postgres')
    const isLocalHost = /@(localhost|127\.0\.0\.1)/i.test(databaseURL)
    db = postgresAdapter({
      pool: {
        connectionString: databaseURL,
        max: Number(process.env.DATABASE_POOL_MAX || 5),
        // Supabase's pooler uses its own certificate chain.
        ssl: isLocalHost ? undefined : { rejectUnauthorized: false },
      },
    })
  } else {
    const { sqliteAdapter } = await import('@payloadcms/db-sqlite')
    db = sqliteAdapter({ client: { url: databaseURL } })
  }

  // Media: when the S3_* variables are set (Supabase Storage is S3-compatible), uploads go to
  // that bucket. Otherwise they stay on local disk, which only works on your own computer.
  // Payload 4 registers storage adapters under the top-level `storage` key, not `plugins`.
  const storage: NonNullable<Config['storage']> = []
  const s3Ready = [
    'S3_BUCKET',
    'S3_ENDPOINT',
    'S3_REGION',
    'S3_ACCESS_KEY_ID',
    'S3_SECRET_ACCESS_KEY',
  ].every((key) => Boolean(process.env[key]))
  if (s3Ready) {
    const { s3Storage } = await import('@payloadcms/storage-s3')
    storage.push(
      s3Storage({
        collections: { media: true },
        bucket: process.env.S3_BUCKET as string,
        config: {
          endpoint: process.env.S3_ENDPOINT,
          region: process.env.S3_REGION,
          forcePathStyle: true,
          credentials: {
            accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
            secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
          },
        },
      }),
    )
  }

  return buildConfig({
    ...baseConfig,
    secret,
    editor: lexicalEditor(),
    ...(storage.length ? { storage } : {}),
    db,
  })
}

export default getConfig()
