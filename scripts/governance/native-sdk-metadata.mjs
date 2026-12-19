// Runtime technical fingerprints, not an admission record. This module is used
// only in the credential-free candidate test process, never by the trusted
// materializer or private-package fetcher. Historical metadata is never edited.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import path from 'node:path'
import {pathToFileURL} from 'node:url'

export async function nativeSdkMetadata(root, previous) {
  const sdk=path.join(root,'packages/platform-contracts')
  const packages=['','current-fresh-report','readonly-miss-report','root-atomic-claim']
  const exports=new Map(), packageVersion=JSON.parse(readFileSync(path.join(sdk,'package.json'))).version
  for(const name of packages) {
    const directory=path.join(sdk,name)
    const manifest=JSON.parse(readFileSync(path.join(directory,'package.json')))
    for(const [subpath,conditions] of Object.entries(manifest.exports??{})) {
      const target=typeof conditions==='string'?conditions:conditions.import
      assert(typeof target==='string'&&target.startsWith('./'),'SDK export must resolve to its own package')
      const file=path.resolve(directory,target)
      assert(file.startsWith(directory+path.sep),'SDK export crosses package boundary')
      exports.set(manifest.name+(subpath==='.'?'':subpath.slice(1)),file)
    }
  }
  // Optional SDK packages import the core by its package name. Resolve these
  // from the real candidate tree, not an installed copy or a frozen record.
  const rootUrl=pathToFileURL(sdk+path.sep).href
  const hook=registerHooks({resolve(specifier,context,nextResolve) {
    if(context.parentURL?.startsWith(rootUrl)&&exports.has(specifier))return {url:pathToFileURL(exports.get(specifier)).href,format:'module',shortCircuit:true}
    return nextResolve(specifier,context)
  }})
  try {
    const sources=[...new Set(exports.values())].map(file=>({file,text:readFileSync(file,'utf8')}))
    const metadata=structuredClone(previous)
    metadata.platformVersion=packageVersion
    const find=async name=>{
      const candidates=sources.filter(x=>new RegExp(`\\b${name}\\b`).test(x.text))
      for(const {file} of candidates) {
        const module=await import(pathToFileURL(file).href)
        if(typeof module[name]==='function')return module[name]
      }
      throw Error('SDK digest function missing: '+name)
    }
    for(const field of ['sdkDigests','optionalPackageDigests'])for(const name of Object.keys(metadata[field])) {
      const value=await (await find(name))()
      assert(/^[a-f0-9]{64}$/.test(value),'invalid technical SDK digest '+name)
      metadata[field][name]=value
    }
    const operation=await import(pathToFileURL(exports.get('@profitia/platform-contracts/operation-context')).href)
    metadata.defaultRootImplementation=operation.OPERATION_CONTRACT.implementation
    for(const [key,contract] of Object.entries({organisationBootstrap:'ORGANISATION_BOOTSTRAP_ROOT_CONTRACT',recurring:'RECURRING_ROOT_CONTRACT',knowledge:'KNOWLEDGE_ROOT_CONTRACT',organisationLifecycle:'ORGANISATION_LIFECYCLE_ROOT_CONTRACT',benchmarkRequest:'BENCHMARK_QUOTA_ROOT_CONTRACT'}))
      if(Object.hasOwn(metadata.optionalRootImplementations??{},key))metadata.optionalRootImplementations[key]=operation[contract].implementation
    return metadata
  } finally {hook.deregister()}
}
