import {setTimeout as delay} from 'node:timers/promises';
import {runOne} from './worker.mjs';

// This library does not start a production service or approve a provider.
export async function supervise({store,provider,signal,onStatus,pollMs=1000,errorMs=5000,heartbeatMs=15000}) {
 if(!signal || typeof onStatus!=='function') throw new Error('shutdown signal and telemetry required');
 for(const name of ['claim','getSession','beginProvision','activate','terminate','finish','fail','renew','reconcile']){
  if(typeof store?.[name]!=='function') throw new Error('worker store incomplete');
 }
 for(const name of ['ensure','verify','revokeAndDestroy','verifyAbsent']){
  if(typeof provider?.[name]!=='function') throw new Error('runtime provider incomplete');
 }
 for(const n of [pollMs,errorMs,heartbeatMs]) if(!Number.isSafeInteger(n)||n<1||n>30000) throw new Error('invalid timing');
 while(!signal.aborted){
  let status, wait=pollMs;
  try{
   await store.reconcile();
   if(signal.aborted) break;
   status=await runOne({store,provider,heartbeatMs});
  }catch{
   status='worker-error';wait=errorMs;
  }
  // Status sink failures intentionally stop the supervisor instead of
  // permitting unobservable execution. Raw backend errors are not exposed.
  await onStatus(status);
  if(signal.aborted) break;
  try{await delay(wait,undefined,{signal})}catch(error){
   if(error.name!=='AbortError') throw error;
  }
 }
}
