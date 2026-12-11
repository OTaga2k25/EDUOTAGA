import { test } from 'node:test';
import assert from 'node:assert/strict';
import { experimentLoadState, isNotFound, resolveSimulationUrl, SIMULATION_LOAD_TIMEOUT_MS } from '../services/experiment-loading.ts';
test('experiment failures and disabled queries terminate loading', () => {
  assert.equal(experimentLoadState('',false,true,false,false,false),'invalid');
  assert.equal(experimentLoadState('lab',false,true,true,false,false),'loading');
  assert.equal(experimentLoadState('lab',false,false,false,false,true),'error');
  assert.equal(experimentLoadState('lab',false,true,false,true,false),'offline');
  assert.equal(experimentLoadState('lab',false,false,false,false,false),'missing');
  assert.equal(experimentLoadState('lab',true,false,false,false,true),'ready');
});
test('simulation addresses and not-found detection', () => {
  assert.equal(resolveSimulationUrl('https://edu.otaga.in/','/experiments/lab/index.html'),'https://edu.otaga.in/experiments/lab/index.html');
  assert.equal(resolveSimulationUrl('https://edu.otaga.in','https://example.com/lab.html'),'https://example.com/lab.html');
  for (const value of ['',undefined,'//example.com/a','javascript:alert(1)','file:///a','/a b']) assert.equal(resolveSimulationUrl('https://edu.otaga.in',value),null);
  assert.equal(isNotFound({response:{status:404}}),true);
  assert.equal(isNotFound({response:{status:500}}),false);
  assert.equal(isNotFound({code:'not_found'}),true);
  assert.equal(SIMULATION_LOAD_TIMEOUT_MS,20000);
});
