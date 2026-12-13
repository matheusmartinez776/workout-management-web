const {test}=require('node:test');
const assert=require('node:assert/strict');
const {normalizeExercise,recordSession,readState,saveState}=require('../app');
const sample={workout:' A ',exercise:'Squat',sets:'3',reps:'10',load:'20'};
test('normalize valid exercise',()=>assert.deepEqual(normalizeExercise(sample),{workout:'A',exercise:'Squat',sets:3,reps:10,load:20}));
test('reject invalid values',()=>{for(const change of [{sets:0},{reps:1.5},{load:-1},{load:''},{workout:' '},{exercise:''}])assert.throws(()=>normalizeExercise({...sample,...change}));});
test('history retains snapshot',()=>{const e=normalizeExercise(sample);const h=recordSession(e,new Date('2025-01-01T00:00:00Z'));e.load=30;assert.equal(h.load,20);assert.equal(h.completedAt,'2025-01-01T00:00:00.000Z');});
test('storage round trip',()=>{const data=new Map();const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};assert.deepEqual(readState(storage),{exercises:[],history:[]});const state={exercises:[{...normalizeExercise(sample),id:'demo'}],history:[]};saveState(storage,state);assert.deepEqual(readState(storage),state);});

test('reject corrupt saved records',()=>assert.throws(()=>readState({getItem:()=>JSON.stringify({exercises:[null],history:[]})})));
