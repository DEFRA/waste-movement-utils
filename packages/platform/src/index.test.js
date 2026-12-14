import { execFileSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import * as platform from './index.js'

const NAMES = [
  'AUDIT_LOGGER_TYPE',
  'ERROR_TYPE',
  'HTTP_STATUS',
  'METRIC_NAMES',
  'backoffOptions',
  'basicAuth',
  'createTestMongoDb',
  'formatErrorToRFC9457Response',
  'getEnvVars',
  'isValidMetricName',
  'logOpenSearchMetrics'
]

const PACKAGE = 'packages/platform'

// Node loads a copy from outside the repository through `main`, as a service
// does, so the package cannot lean on a file or a dependency of the library.
// The copy can reach the dependencies its manifest declares, and no other
const namesInNode = () => {
  const copy = mkdtempSync(join(tmpdir(), 'platform-'))

  try {
    cpSync(PACKAGE, copy, { recursive: true })
    const { main, dependencies = {} } = JSON.parse(
      readFileSync(join(copy, 'package.json'), 'utf8')
    )

    Object.keys(dependencies).forEach((name) => {
      const link = join(copy, 'node_modules', name)
      mkdirSync(dirname(link), { recursive: true })
      symlinkSync(resolve('node_modules', name), link)
    })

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
  it('exports the platform names, and no other', () => {
    expect(namesInNode()).toEqual(NAMES)
    expect(Object.keys(platform).sort()).toEqual(NAMES)
  })
})
