import { operationPayloadDigest } from '@profitia/platform-contracts/operation-context'
import type { PrismaClient } from '@/generated/market-data-client'
import { storedMarketObservationDigest } from '@/lib/market-data/history-contract'
import { createStoredForecastSourceReader } from './stored-current-read'
import { createStoredForecastReadinessPolicy } from './stored-readiness-read'
import { deliverScheduledBrentForecast, type Sg2ForecastSourceOptions } from './source-delivery'
import { createSqlDurableBrentCycle } from './brent-durable-cycle'

/** The one DEC-09 product composition. Accepts only the already admitted
 * dedicated scheduler, stored reader and native queue clients. No provider,
 * compute path, connection creation or timer is reachable here. */
export function createStoredDurableBrentScheduledCycle(options:{
 organisationId:string
 scheduler:Pick<PrismaClient,'$queryRawUnsafe'>
 source:Sg2ForecastSourceOptions
 forecastReadClient:Parameters<typeof createStoredForecastSourceReader>[0]
 forecastReadBinding:Parameters<typeof createStoredForecastSourceReader>[1]
}) {
 const { organisationId,scheduler,source }=options
 if(source.binding.environment!=='development'||new Set<object>([scheduler,options.forecastReadClient,source.prisma,source.auditPrisma]).size!==4) throw Error('Separate Development scheduler, stored read and existing native source clients required')
 const readSource=createStoredForecastSourceReader(options.forecastReadClient,options.forecastReadBinding)
 return createSqlDurableBrentCycle({
  organisationId,
  query:(sql,values)=>scheduler.$queryRawUnsafe<Array<{value:unknown}>>(sql,...values),
  readReadiness:publication=>readSource('b_c1_cl',async(transaction,history)=>{
   if(!history||storedMarketObservationDigest(history)!==publication.canonicalObservationDigest) throw Error('Stored Brent History digest mismatch')
   const snapshot=await createStoredForecastReadinessPolicy(transaction,history,'b_c1_cl').scheduledReadinessSnapshotBySeriesId('b_c1_cl')
   if(snapshot.sourceFrequency!=='DAILY') throw Error('Brent daily readiness required')
   return {...snapshot,sourceFrequency:snapshot.sourceFrequency}
  }),
  // The actual committed effect is read independently by the SQL adapter.
  deliver:async(lease,_scope,item,publication)=>{
   await deliverScheduledBrentForecast(source,{scheduledAt:new Date(lease.slot),fence:lease.fence,
     historyRunId:lease.runId,historyDigest:publication.canonicalObservationDigest,organisationId},item.command)
  },
  payloadDigest:command=>operationPayloadDigest({content:command,sourceId:'sg2.forecast.queue'}),
  now:source.now,
 })
}
