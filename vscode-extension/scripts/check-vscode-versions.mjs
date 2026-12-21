#!/usr/bin/env node
/**
 * Verifies that the VS Code API version the extension is compiled against matches the
 * minimum VS Code version it declares support for. All three must share the same major.minor:
 *
 *   1. engines.vscode          (package.json)  - the oldest VS Code we claim to support
 *   2. @types/vscode           (package.json)  - the declared range
 *   3. @types/vscode           (pnpm-lock.yaml) - the version that is actually installed
 *
 * `vsce package` only compares (1) and (2), so a caret range like ^1.125.0 can silently resolve
 * to a newer @types/vscode and let code use APIs that do not exist in the supported engine.
 *
 * Zero dependencies on purpose: this runs before `pnpm install` in CI.
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(
  readFileSync(resolve(packageDir, 'package.json'), 'utf8')
)
const errors = []

/** First x.y.z found in a semver range ("^1.125.0" -> 1.125.0). Returns null for "*", "latest", etc. */
function floor(range) {
  const m = /(\d+)\.(\d+)(?:\.(\d+))?/.exec(range ?? '')
  return m
    ? {
        major: Number(m[1]),
        minor: Number(m[2]),
        text: `${m[1]}.${m[2]}.${m[3] ?? 0}`
      }
    : null
}

/** Find pnpm-lock.yaml in this package's directory or any parent (workspace root). */
function findLockfile(dir) {
  for (let d = dir; ; d = dirname(d)) {
    const candidate = resolve(d, 'pnpm-lock.yaml')
    if (existsSync(candidate)) return candidate
    if (dirname(d) === d) return null
  }
}

/** Read the locked specifier/version of @types/vscode for this package's importer block. */
function readLockedTypes(lockfile) {
  const importer =
    relative(dirname(lockfile), packageDir).split(sep).join('/') || '.'
  const lines = readFileSync(lockfile, 'utf8').split(/\r?\n/)
  const start = lines.findIndex(l => l === `  ${importer}:`)
  if (start === -1) return null
  let end = lines.findIndex((l, i) => i > start && /^\S|^ {2}\S/.test(l))
  if (end === -1) end = lines.length
  const block = lines.slice(start, end)
  const at = block.findIndex(l => /^ {6}['"]?@types\/vscode['"]?:\s*$/.test(l))
  if (at === -1) return null
  const specifier = /specifier:\s*['"]?([^'"\s]+)/.exec(
    block[at + 1] ?? ''
  )?.[1]
  const version = /version:\s*['"]?([^'"\s(]+)/.exec(block[at + 2] ?? '')?.[1]
  return { specifier, version }
}

const engineRange = pkg.engines?.vscode
const typesRange =
  pkg.devDependencies?.['@types/vscode'] ?? pkg.dependencies?.['@types/vscode']
const engine = floor(engineRange)
const types = floor(typesRange)

if (!engine)
  errors.push(
    `engines.vscode is missing or has no version: ${JSON.stringify(engineRange)}`
  )
if (!types)
  errors.push(
    `@types/vscode is missing or has no version: ${JSON.stringify(typesRange)}`
  )

const same = (a, b) => a.major === b.major && a.minor === b.minor

if (engine && types && !same(engine, types)) {
  errors.push(
    `@types/vscode (${typesRange}) must match engines.vscode (${engineRange}) on major.minor. ` +
      `Change one so both are ${engine.major}.${engine.minor}.x.`
  )
}

const lockfile = findLockfile(packageDir)
let locked = null
if (!lockfile) {
  errors.push(
    'pnpm-lock.yaml not found, cannot verify the installed @types/vscode version.'
  )
} else {
  locked = readLockedTypes(lockfile)
  if (!locked?.version) {
    errors.push(
      `@types/vscode not found in the lockfile importer for "${relative(dirname(lockfile), packageDir)}".`
    )
  } else {
    const lockedFloor = floor(locked.version)
    if (engine && lockedFloor && !same(engine, lockedFloor)) {
      errors.push(
        `pnpm-lock.yaml resolves @types/vscode to ${locked.version}, but engines.vscode is ${engineRange}. ` +
          `Tighten the range (e.g. "~${engine.text}") and run "pnpm install --lockfile-only".`
      )
    }
    if (typesRange && locked.specifier && locked.specifier !== typesRange) {
      errors.push(
        `pnpm-lock.yaml is stale: it records @types/vscode as "${locked.specifier}" but package.json has "${typesRange}". ` +
          `Run "pnpm install --lockfile-only".`
      )
    }
  }
}

if (errors.length > 0) {
  for (const message of errors) {
    console.error(
      process.env.GITHUB_ACTIONS
        ? `::error title=VS Code version mismatch::${message}`
        : `✖ ${message}`
    )
  }
  process.exit(1)
}

console.log(
  `✔ engines.vscode ${engineRange}, @types/vscode ${typesRange} (locked ${locked.version}) are aligned on ${engine.major}.${engine.minor}.`
)
