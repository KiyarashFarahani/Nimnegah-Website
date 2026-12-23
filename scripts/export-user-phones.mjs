#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { mkdir, realpath, rename, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const { values: options } = parseArgs({
  options: {
    date: { type: 'string' },
    template: { type: 'string', default: join(homedir(), 'Downloads', 'simple-send(1).xlsx') },
    output: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
})

if (options.help) {
  console.log('Usage: node scripts/export-user-phones.mjs [--date YYYY-MM-DD] [--template PATH] [--output PATH]')
  console.log('Default: yesterday on the backup server, template in Downloads, dated XLSX in Downloads.')
  process.exit(0)
}

// Read the gzip dump on the server and transfer only the requested phone field.
// PostgreSQL COPY escapes embedded tabs/newlines, so splitting raw lines is safe.
const remoteScript = String.raw`
import datetime
import glob
import gzip
import json
import os
import re
import sys

day = sys.argv[1]
if day == 'yesterday':
    day = (datetime.date.today() - datetime.timedelta(days=1)).isoformat()
day = datetime.date.fromisoformat(day).isoformat()
backups = sorted(glob.glob('/var/backups/nimnegah/nimnegah_' + day.replace('-', '') + '_*.sql.gz'))
if not backups:
    sys.exit('No database backup found for ' + day)

backup = backups[-1]
rows = []
columns = None
finished = False
with gzip.open(backup, 'rt', encoding='utf-8') as dump:
    for line in dump:
        line = line.rstrip('\n')
        if columns is None:
            match = re.fullmatch(r'COPY public\.users \((.+)\) FROM stdin;', line)
            if match:
                columns = match.group(1).split(', ')
                phone_index = columns.index('phone')
                date_index = columns.index('created_at')
                id_index = columns.index('id')
            continue
        if line == r'\.':
            finished = True
            break
        fields = line.split('\t')
        if len(fields) != len(columns):
            sys.exit('Malformed users row in database backup')
        rows.append((fields[date_index], int(fields[id_index]), fields[phone_index]))
    # Read to EOF to validate the gzip checksum before exporting.
    for line in dump:
        pass
if not finished:
    sys.exit('Could not read a complete public.users COPY section')

rows.sort(reverse=True)
print(json.dumps({'date': day, 'backup': os.path.basename(backup), 'phones': [row[2] for row in rows]}))
`

async function main() {
  const date = options.date ?? 'yesterday'
  if (date !== 'yesterday' && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Use --date YYYY-MM-DD')
  }

  const require = createRequire(import.meta.url)
  const runtime = join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node')
  const artifactPath = require.resolve('@oai/artifact-tool', { paths: [runtime, dirname(import.meta.filename)] })
  const { FileBlob, SpreadsheetFile } = await import(pathToFileURL(artifactPath).href)
  const template = await realpath(options.template)
  const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(template))
  const sheet = workbook.worksheets.getItem('Sheet1')
  if (sheet.getRange('A1').values[0][0] !== 'Mobile') {
    throw new Error('Expected the Mobile header in Sheet1!A1')
  }

  let response
  try {
    response = execFileSync('ssh', [
      '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15',
      'root@nimnegahacademy.ir', 'python3', '-', date,
    ], { input: remoteScript, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, stdio: ['pipe', 'pipe', 'inherit'] })
  } catch {
    throw new Error('Could not extract users from the requested SSH backup')
  }

  const { date: backupDate, backup, phones } = JSON.parse(response)
  const mobiles = new Set()
  let invalid = 0
  for (const phone of phones) {
    const match = /^(?:\+98|0098|98|0)?(9\d{9})$/.exec(phone.trim())
    if (match) mobiles.add(Number(match[1]))
    else invalid++
  }
  if (invalid > 0) throw new Error(`${invalid} user phone(s) do not match Iranian mobile format. Export stopped.`)
  const numbers = [...mobiles]
  if (numbers.length > 1_048_575) throw new Error('Too many numbers for a single Excel worksheet')

  const output = resolve(options.output ?? join(homedir(), 'Downloads', `nimnegah-users-${backupDate}.xlsx`))
  if (output === template || await realpath(output).catch(() => null) === template) {
    throw new Error('Choose an output path different from the template')
  }

  const sampleRows = sheet.getUsedRange(true).rowCount
  if (sampleRows > 1) sheet.getRange(`A2:A${sampleRows}`).clear({ applyTo: 'contents' })
  if (numbers.length) {
    const range = sheet.getRangeByIndexes(1, 0, numbers.length, 1)
    range.values = numbers.map(number => [number])
    range.setNumberFormat('0')
  }
  workbook.recalculate()

  // Verify the saved workbook before publishing it, without logging phone numbers.
  process.umask(0o077)
  await mkdir(dirname(output), { recursive: true })
  const temporary = `${output}.${process.pid}.tmp.xlsx`
  try {
    const file = await SpreadsheetFile.exportXlsx(workbook)
    await file.save(temporary)
    const saved = await SpreadsheetFile.importXlsx(await FileBlob.load(temporary))
    const values = saved.worksheets.getItem('Sheet1').getUsedRange(true).values
    if (values[0][0] !== 'Mobile' || values.length !== numbers.length + 1 ||
        numbers.some((number, index) => values[index + 1][0] !== number) ||
        values.some(row => row.slice(1).some(value => value != null && value !== ''))) {
      throw new Error('Saved workbook verification failed')
    }
    await rename(temporary, output)
  } finally {
    await rm(temporary, { force: true })
    await rm(`${temporary}.inspect.ndjson`, { force: true })
  }

  console.log(`Backup: ${backup}`)
  console.log(`Users: ${phones.length}; exported: ${numbers.length}; duplicates removed: ${phones.length - numbers.length}`)
  console.log(`Output: ${output}`)
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
