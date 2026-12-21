// Runs the same ESLint config Super-Linter uses (.github/linters/eslint.config.mjs)
// against the same kinds of files, so failures show up locally instead of in CI.
//
// The toolchain lives in .github/linters (outside the pnpm workspace) because the
// config imports its plugins relative to its own location.
//
// Usage: node scripts/lint-eslint.mjs [--fix] [files...]
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const linters = path.join(root, '.github', 'linters')
const eslintBin = path.join(
  linters,
  'node_modules',
  'eslint',
  'bin',
  'eslint.js'
)
const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'

const run = (cmd, args) =>
  spawnSync(cmd, args, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  })

if (!existsSync(eslintBin)) {
  console.log('Installing the ESLint toolchain into .github/linters ...')
  const install = run(pnpm, [
    'install',
    '--dir',
    linters,
    '--ignore-workspace',
    '--lockfile=false'
  ])
  if (install.status !== 0) process.exit(install.status ?? 1)
}

const args = process.argv.slice(2)
const fix = args.includes('--fix')
let files = args.filter(a => a !== '--fix')

if (files.length === 0) {
  // Tracked files only (matches Super-Linter honouring .gitignore), minus its exclusions.
  const excluded =
    /^(\.devcontainer|\.github\/linters|docs|\.vscode)\/|(^|\/)CHANGELOG\.md$|\.pdn$/
  files = execFileSync(
    'git',
    ['ls-files', '*.ts', '*.tsx', '*.json', '*.jsonc', '*.json5'],
    {
      cwd: root,
      encoding: 'utf8'
    }
  )
    .split('\n')
    .filter(f => f && !excluded.test(f))
}

const result = spawnSync(
  process.execPath,
  [
    eslintBin,
    '--config',
    path.join(linters, 'eslint.config.mjs'),
    '--no-warn-ignored',
    ...(fix ? ['--fix'] : []),
    ...files
  ],
  { cwd: root, stdio: 'inherit' }
)
process.exit(result.status ?? 1)
