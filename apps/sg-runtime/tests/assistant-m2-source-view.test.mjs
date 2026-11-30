import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHistoricalGitReader,readM2AcceptedSource} from './assistant-m2-source-view.mjs'
test('verified historical checksums preserve both owners while the actual browser source remains current',()=>{
 const root=new URL('../../../',import.meta.url),file='packages/srm-xray/src/financial-scanner.tsx'
 const expected=execFileSync('git',['show','c3b399b13241ae2f4ea8c1b3ae0168fe9a6aac7f:'+file],{cwd:root})
 assert.deepEqual(readM2AcceptedSource(new URL(file,root)),expected)
 assert.notDeepEqual(readFileSync(new URL(file,root)),expected,'Current source is never replaced for browser compilation')
 assert.throws(()=>readM2AcceptedSource(new URL('../../outside',root)))
})


test('immutable Git reads distinguish missing paths from unavailable objects and retain independent bytes',t=>{
 const cwd=mkdtempSync(path.join(tmpdir(),'sg2-test-git-history-'))
 t.after(()=>rmSync(cwd,{recursive:true,force:true}))
 const git=(args,input)=>execFileSync('git',args,{cwd,input,stdio:['pipe','pipe','pipe']})
 git(['init','--object-format=sha1','-q'])
 writeFileSync(path.join(cwd,'present.txt'),'original bytes')
 git(['add','present.txt'])
 git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','present'])
 const head=git(['rev-parse','HEAD']).toString().trim()
 const read=createHistoricalGitReader(cwd)
 const data=read(head,'present.txt')
 data.fill(0)
 assert.equal(read(head,'present.txt').toString(),'original bytes')
 const absence={code:'ENOENT'}
 assert.throws(()=>read(head,'absent.txt'),absence)
 assert.throws(()=>read(head,'absent.txt'),absence)

 const commit=Buffer.concat([git(['cat-file','commit',head]),Buffer.from('\nnew immutable object\n')])
 const missingCommit=git(['hash-object','-t','commit','--stdin'],commit).toString().trim()
 assert.throws(()=>read(missingCommit,'absent.txt'),/absence could not be verified/)
 assert.equal(git(['hash-object','-w','-t','commit','--stdin'],commit).toString().trim(),missingCommit)
 assert.throws(()=>read(missingCommit,'absent.txt'),absence)

 const brokenTree=git(['mktree','--missing'],Buffer.from('100644 blob '+'1'.repeat(40)+'\tbroken.txt\n')).toString().trim()
 const brokenCommit=git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',brokenTree],Buffer.from('unavailable blob\n')).toString().trim()
 assert.throws(()=>read(brokenCommit,'broken.txt'),error=>error.code!=='ENOENT')
 const missingFolder=path.join(cwd,'unavailable')
 assert.throws(()=>createHistoricalGitReader(missingFolder)(head,'absent.txt'),/could not run/)
})
