// Compose the existing, admitted Source host for this isolated Development
// benchmark. No other consumer loads this file. Only model validation is
// replaced. Every control, receipt and dispatch step stays byte-identical.
import { createHash } from 'node:crypto'

const acceptedHostSha256='e57a729d392924ca0f9a739535338db15ca1b199996b0cf797670a04cf770337'
const originalImport="from './model-execution.mjs'"
export function composeX016SourceHost(bytes){
 if(typeof bytes!=='string'||createHash('sha256').update(bytes).digest('hex')!==acceptedHostSha256
   ||bytes.split(originalImport).length!==2)throw new TypeError('Exact accepted Source host required for X016')
 return bytes.replace(originalImport,"from './model-execution-x016.mjs'")
}
