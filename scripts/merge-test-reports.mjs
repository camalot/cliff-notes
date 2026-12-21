#!/usr/bin/env node
/**
 * Merges the per-package test output into the two files CI tooling reads from the repo root:
 *
 *   coverage/lcov.info  every package's lcov, with `SF:` paths made relative to the repo root
 *                       (otherwise `src/index.ts` from different packages would collide)
 *   coverage/junit.xml  every package's JUnit results combined into one <testsuites>
 *
 * Inputs, written by `pnpm run test:coverage`:
 *   {apps,packages,tests}/<name>/coverage/lcov.info
 *   reports/<name>-junit.xml
 *
 * No dependencies on purpose; it only needs Node.
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync
} from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'coverage')
const toPosix = p => p.split('\\').join('/')

// ── lcov ────────────────────────────────────────────────────────────────────
const lcov = []
for (const group of ['apps', 'packages', 'tests']) {
  const groupDir = join(root, group)
  if (!existsSync(groupDir)) continue
  for (const name of readdirSync(groupDir)) {
    const packageDir = join(groupDir, name)
    const file = join(packageDir, 'coverage', 'lcov.info')
    if (!existsSync(file)) continue
    const text = readFileSync(file, 'utf8').replace(
      /^SF:(.*?)\r?$/gm,
      (_, path) => {
        const absolute = isAbsolute(path) ? path : resolve(packageDir, path)
        return `SF:${toPosix(relative(root, absolute))}`
      }
    )
    lcov.push(text.trim())
  }
}

// ── junit ───────────────────────────────────────────────────────────────────
const suites = []
const totals = { tests: 0, failures: 0, errors: 0, time: 0 }
const reportsDir = join(root, 'reports')
const junitFiles = existsSync(reportsDir)
  ? readdirSync(reportsDir).filter(n => n.endsWith('-junit.xml'))
  : []
for (const name of junitFiles) {
  const xml = readFileSync(join(reportsDir, name), 'utf8')
  const open = /<testsuites\b([^>]*)>/.exec(xml)
  const end = xml.lastIndexOf('</testsuites>')
  if (!open || end === -1) continue
  const attr = key =>
    Number(new RegExp(`\\b${key}="([^"]*)"`).exec(open[1])?.[1] ?? 0)
  for (const key of Object.keys(totals)) totals[key] += attr(key)
  suites.push(xml.slice(open.index + open[0].length, end).trim())
}

if (lcov.length === 0 || suites.length === 0) {
  console.error(
    `Nothing to merge (lcov files: ${lcov.length}, junit files: ${suites.length}). ` +
      'Run "pnpm run test:coverage" first.'
  )
  process.exit(1)
}

mkdirSync(outDir, { recursive: true })
writeFileSync(join(outDir, 'lcov.info'), `${lcov.join('\n')}\n`)
writeFileSync(
  join(outDir, 'junit.xml'),
  '<?xml version="1.0" encoding="UTF-8" ?>\n' +
    `<testsuites name="cliff-notes" tests="${totals.tests}" failures="${totals.failures}" ` +
    `errors="${totals.errors}" time="${totals.time}">\n${suites.join('\n')}\n</testsuites>\n`
)
console.log(
  `Merged ${lcov.length} lcov file(s) into coverage/lcov.info and ${suites.length} junit file(s) ` +
    `(${totals.tests} tests) into coverage/junit.xml`
)
