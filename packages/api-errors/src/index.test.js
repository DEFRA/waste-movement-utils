import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import * as apiErrors from './index.js'

const NAMES = ['ERROR_TYPE', 'HTTP_STATUS', 'formatErrorToRFC9457Response']

const PACKAGE = 'packages/api-errors'

// Node loads a copy from outside the repository through `main`, as a service
// does, so the package cannot lean on a file or a dependency of the library
const namesInNode = () => {
  const copy = mkdtempSync(join(tmpdir(), 'api-errors-'))

  try {
    cpSync(PACKAGE, copy, { recursive: true })
    const { main } = JSON.parse(
      readFileSync(join(copy, 'package.json'), 'utf8')
    )

    return JSON.parse(
      execFileSync(
        process.execPath,
        [
          '--input-type=module',
          '--eval',
          'console.log(JSON.stringify(Object.keys(await import(process.argv[1]))))',
          pathToFileURL(join(copy, main)).href
        ],
        { encoding: 'utf8' }
      )
    )
  } finally {
    rmSync(copy, { recursive: true })
  }
}

describe('index', () => {
  // Node drops a name two modules export and Babel can keep it, so both are asked
  it('exports the API errors names, and no other', () => {
    expect(namesInNode()).toEqual(NAMES)
    expect(Object.keys(apiErrors).sort()).toEqual(NAMES)
  })
})
