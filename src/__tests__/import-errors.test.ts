import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createTestClient, type TestContext } from './helpers.js'

describe('las importaciones no filtran el contenido del archivo', () => {
  let ctx: TestContext
  let dir: string
  let file: string

  beforeEach(async () => {
    ctx = await createTestClient()
    dir = await mkdtemp(join(tmpdir(), 'atm-import-'))
    file = join(dir, 'secret.txt')
    await writeFile(file, 'TOPSECRET=abc')
  })

  afterEach(async () => {
    await ctx.cleanup()
    await rm(dir, { recursive: true, force: true })
  })

  it.each([
    'import_collection',
    'import_environment',
    'import_postman_collection',
    'import_postman_environment',
  ])('%s', async (tool) => {
    const result = await ctx.client.callTool({ name: tool, arguments: { file } })
    const text = JSON.stringify(result.content)
    expect(result.isError).toBe(true)
    expect(text).toContain('no es un JSON válido')
    expect(text).not.toMatch(/TOPS|abc/)
  })
})
