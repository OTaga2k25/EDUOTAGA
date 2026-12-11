const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./script.js');

test('one observation per slide and time, independent repeat trials', () => {
  const rows = [], a = Object.assign(P.newSlide(1, 10, false), {id: 1}), b = Object.assign(P.newSlide(2, 10, false), {id: 2});
  assert.equal(P.addObservation(rows, a, 0), false);
  assert.equal(P.addObservation(rows, a, 10), true);
  assert.equal(P.addObservation(rows, a, 10), false);
  assert.equal(P.addObservation(rows, b, 10), true);
  assert.equal(P.addObservation(rows, a, 20), true);
  assert.deepEqual(P.slideReadings(rows, 1).map(r => r.t), [10, 20]);
  assert.deepEqual(P.slideReadings(rows, 2).map(r => r.t), [10]);
});
test('pooled graph excludes earlier times and separates boric acid', () => {
  const rows = [{slideId:1,conc:10,boric:false,t:30,total:10,germ:8},{slideId:2,conc:10,boric:false,t:30,total:30,germ:12},{slideId:3,conc:10,boric:true,t:30,total:10,germ:9},{slideId:1,conc:10,boric:false,t:10,total:10,germ:1}];
  assert.deepEqual(P.at30(rows,false), {10:50});
  assert.deepEqual(P.at30(rows,true), {10:90});
  assert.equal(P.bestConcentrations(rows).length, 0);
  rows.push({slideId:4,conc:5,boric:false,t:30,total:20,germ:10},{slideId:5,conc:15,boric:false,t:30,total:10,germ:1});
  assert.deepEqual(P.bestConcentrations(rows), [5,10]);
});
