#!/usr/bin/env node
import assert from 'node:assert/strict'
import path from 'node:path'
import {existsSync, readFileSync, realpathSync} from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolveProjectProfile } from './project-profile.mjs'
import { loadWorkspaceRegistry, checkWorkspace, readWorkspaceEnvironment } from './development-workspace.mjs'
import { validateGovernanceManifest } from './validate-governance-manifest.mjs'
import { runGovernancePreflight } from './governance-preflight.mjs'
import {reserveTaskSdkIdentity, taskSdkReservation} from './task-sdk-snapshot.mjs'

const sourceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export function resolveDevelopmentBridge(projectKey, root = sourceRoot) {
  const profile = resolveProjectProfile(projectKey, root)
  const workspace = loadWorkspaceRegistry(root).workspaces.find((entry) => entry.projectKey === profile.projectKey)
  if (!workspace) throw new Error('Project has no registered SG-dev Development track; preserve its own repository')
  const manifest = validateGovernanceManifest(root)
  // The manifest is navigational; a continuity catalogue is not authorization.
  return {
    projectKey: profile.projectKey, projectName: profile.displayName,
    workspace: workspace.workspaceName, repository: profile.repository.slug,
    targetEnvironment: 'development', ports: workspace.ports,
    canonLoadOrder: (manifest.activeDocuments ?? []).filter((document) => document.appliesTo.includes('CORE') || document.appliesTo.includes(profile.projectKey)).map((document) => document.path),
    entrypoint: 'AGENTS.md', continuity: profile.continuity,
    lifecycleImplementation: 'apps/pmos', selectionGrantsMutationAuthority: false,
  }
}

export function buildBridgePreflight(plan, options, root) {
  if (!options.taskId || !options.title || !options.scope || !options.targets?.length) throw new Error('Actual task ID, title, canonical scope and exact targets required')
  if ((!options.hostConversationId) === (!options.hostConversationUnavailable)) throw new Error('Supply the actual host conversation ID or explicitly mark it unavailable')
  const env = readWorkspaceEnvironment(path.join(root, 'apps/pmos/.env.local'))
  const executionEnvironment = env.PMOS_EXECUTION_ENVIRONMENT ?? process.env.PMOS_EXECUTION_ENVIRONMENT ?? (process.env.CODESPACES === 'true' ? 'codespaces' : 'local')
  return {
    mode: 'development', project: plan.projectKey, target_environment: 'development',
    task_id: options.taskId, title: options.title, scope: options.scope,
    workspace: plan.workspace, execution_environment: executionEnvironment,
    host_conversation_id: options.hostConversationId,
    hostConversationUnavailable: Boolean(options.hostConversationUnavailable),
    targets: options.targets, legacyExceptions: [], repository_root: root,
    includeSdkRegistration: Boolean(options.requireBegin),
    ci: false, offline: false, allowDirty: false, requireBegin: Boolean(options.requireBegin), skipRuntime: false, checkEstate: false,
  }
}

export function planSdkProvisioning(plan, options, root) {
  const identity = {repository: plan.repository.toLowerCase(), environment: plan.targetEnvironment, projectKey: plan.projectKey}
  const cardPattern = /^Canon\/proposals\/bsdc\/([A-Z][A-Z0-9_-]+)\/([A-Za-z0-9][A-Za-z0-9-]*)\.md$/
  const cards = [...new Set([...(options.targets ?? []), ...(options.sdkCardPath ? [options.sdkCardPath] : [])])]
    .filter(name => {
      const match = cardPattern.exec(name)
      return match?.[1] === plan.projectKey && !match[2].toLowerCase().includes('-as-built')
    })
  if (options.sdkCardPath && !cards.includes(options.sdkCardPath)) throw new Error('SDK card must match the routed BSDC project.')

  const reservations = cards.flatMap(name => {
    const file = path.resolve(root, name)
    if (existsSync(file) && realpathSync(file) !== path.join(realpathSync(root), name)) {
      throw new Error('SDK card must be a physical repository file.')
    }
    const rows = existsSync(file) ? readFileSync(file, 'utf8').split('\n') : []
    const identifiers = rows.flatMap(row => {
      const match = /^\|\s*[`*]*initiativeId[`*]*\s*\|\s*`?([A-Za-z0-9][A-Za-z0-9._:-]*)`?\s*\|/.exec(row)
      return match ? [match[1]] : []
    })
    if (identifiers.length > 1) throw new Error('SDK card has ambiguous initiative identity.')
    const [cardInitiative] = identifiers
    const selected = options.sdkCardPath ? name === options.sdkCardPath : cards.length === 1
    if (selected && cardInitiative && options.initiativeId && cardInitiative !== options.initiativeId) {
      throw new Error('SDK card and task initiative identities do not match.')
    }
    const initiativeId = cardInitiative ?? (selected ? options.initiativeId : undefined)
    if (!initiativeId) return []
    return [{path: name, reservation: reserveTaskSdkIdentity({...identity, initiativeId})}]
  })

  const selected = options.sdkCardPath
    ? reservations.find(card => card.path === options.sdkCardPath)
    : reservations.length === 1 ? reservations[0] : undefined
  const initiativeId = options.initiativeId ?? selected?.reservation.initiativeId ?? null
  return {cards: reservations, task: taskSdkReservation({...identity, scope: options.scope, taskId: options.taskId, initiativeId})}
}

function argumentsFrom(argv) {
  const options = { command: argv[0], targets: [] }
  const names = { '--project': 'project', '--root': 'root', '--task-id': 'taskId', '--title': 'title', '--scope': 'scope',
    '--host-conversation-id': 'hostConversationId', '--initiative-id': 'initiativeId', '--sdk-card': 'sdkCardPath',
    '--sdk-candidate': 'sdkCandidate', '--sdk-admission-id': 'sdkAdmissionId' }
  for (let index = 1; index < argv.length; index++) {
    const flag = argv[index]
    if (flag === '--target') options.targets.push(argv[++index])
    else if (flag === '--host-conversation-unavailable') options.hostConversationUnavailable = true
    else if (flag === '--require-begin') options.requireBegin = true
    else if (names[flag]) options[names[flag]] = argv[++index]
    else throw new Error('Unknown bridge option; bypass flags are not supported')
  }
  if (!options.project || !['select', 'preflight'].includes(options.command)) throw new Error('Use select or preflight with an explicit project')
  if ((options.sdkCandidate || options.sdkAdmissionId) && (options.command !== 'preflight'
    || !/^[a-f0-9]{40}$/.test(options.sdkCandidate ?? ''))) {
    throw new Error('SDK materialization requires an exact Git candidate')
  }
  return options
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const options = argumentsFrom(process.argv.slice(2))
    const root = path.resolve(options.root ?? sourceRoot)
    const plan = resolveDevelopmentBridge(options.project, root)
    const binding = options.requireBegin ? checkWorkspace(root, plan.projectKey, true) :
      {projectKey: plan.projectKey, root, ports: plan.ports, configurationVerified: false, continuityOptional: true}
    if (options.command === 'select') console.log(JSON.stringify({ ...plan, binding, nextAction: 'Read applicable architecture and security contracts; work on an isolated branch and use native GitHub PR and CI. PMOS/PHR capture continuity independently.' }, null, 2))
    else {
      const inputs = buildBridgePreflight(plan, options, root)
      const preflight = options.requireBegin ? runGovernancePreflight(inputs) :
        {verdict:'PASS', gates:{CONTINUITY:{status:'NOT_APPLICABLE',details:['Optional continuity; native GitHub PR controls source integration.']}}}
      const output = { bridge: plan, preflight }
      if (preflight.verdict === 'PASS') {
        output.sdkProvisioning = planSdkProvisioning(plan, options, root)
        const task = output.sdkProvisioning.task
        if (options.requireBegin && task?.initiativeId) {
          assert.deepEqual(preflight.sdkRegistration?.reservation, task, 'SDK_CARD_PMOS_RESERVATION_MISMATCH')
        }
      }
      if (preflight.verdict === 'PASS' && options.sdkCandidate) {
        const {materializeNativeSnapshot} = await import('./native-snapshot-ci.mjs')
        const {execFileSync} = await import('node:child_process')
        const base = execFileSync('git', ['--no-replace-objects','rev-parse','refs/remotes/origin/main'], {cwd:root,encoding:'utf8'}).trim()
        if (!output.sdkProvisioning.task) throw new Error('Physical snapshot requires a technical task identity')
        output.sdkProvisioning.materialized = materializeNativeSnapshot({root, base,
          candidate: options.sdkCandidate, identity: output.sdkProvisioning.task})
      }
      if (preflight.verdict === 'PASS' && !options.requireBegin) output.optionalContinuityInput = {
        schemaVersion: '2.0', taskId: options.taskId, title: options.title,
        hostConversationId: options.hostConversationId ?? null,
        project: plan.projectName, workspace: plan.workspace,
        executionEnvironment: buildBridgePreflight(plan,options,root).execution_environment,
        targetEnvironment: 'development', scope: options.scope,
        originalTaskRequest: 'Replace with the complete actual authorized task request before canonical pmos:begin.',
        declaredTargetPaths: options.targets,
        gates: Object.fromEntries(Object.entries(preflight.gates).map(([key, value]) => [key, value.status])),
        ...(output.sdkProvisioning?.task?.initiativeId ? {initiativeId: output.sdkProvisioning.task.initiativeId} : {}),
      }
      console.log(JSON.stringify(output, null, 2))
      if (preflight.verdict !== 'PASS') process.exitCode = 1
    }
  } catch (error) { console.error(error.message); process.exitCode = 1 }
}
