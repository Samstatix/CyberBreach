import test from 'node:test';
import assert from 'node:assert/strict';
import {createPostgresRepository} from './postgres-repository.mjs';
function fixture(rows){const calls=[];return {calls,repo:createPostgresRepository({query:async(sql,params)=>{calls.push({sql,params});return {rows}}})}}
test('reservation uses bound identity and template',async()=>{const {repo,calls}=fixture([{id:'s'}]);assert.deepEqual(await repo.reserveApproved('a','soc'),{id:'s'});assert.deepEqual(calls[0].params,['a','soc']);assert.match(calls[0].sql,/reserve_current_session/);});
test('missing template rejected',async()=>{const {repo}=fixture([]);await assert.rejects(repo.reserveApproved('a','missing'));});
test('lookup binds both owner and session',async()=>{const {repo,calls}=fixture([]);assert.equal(await repo.findOwned('a','s'),null);assert.deepEqual(calls[0].params,['a','s']);assert.match(calls[0].sql,/owner_id=\$1/);});
test('cancellation returns only strict boolean',async()=>{const {repo,calls}=fixture([{accepted:false}]);assert.equal(await repo.cancelOwned('a','s'),false);assert.deepEqual(calls[0].params,['a','s']);});
