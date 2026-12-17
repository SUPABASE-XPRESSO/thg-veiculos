import { mkdir, writeFile } from 'node:fs/promises'
import { createCms } from 'v0-cms'
import config from '../v0-cms.config.ts'

const cms = createCms({ config })
const blog = await cms.getEntries('blog')

await mkdir(new URL('../lib/generated/', import.meta.url), { recursive: true })
await writeFile(
  new URL('../lib/generated/cms-data.json', import.meta.url),
  `${JSON.stringify({ blog }, null, 2)}\n`,
)

console.log(`cms-data.json: ${blog.length} posts`)
