'use strict';
const KEY = 'workout-management-v1';
function normalizeExercise(raw) {
  const workout = String(raw.workout || '').trim();
  const exercise = String(raw.exercise || '').trim();
  const sets = Number(raw.sets), reps = Number(raw.reps), load = Number(raw.load);
  if (!workout || !exercise || workout.length > 80 || exercise.length > 80 ||
      !Number.isInteger(sets) || sets < 1 || sets > 100 ||
      !Number.isInteger(reps) || reps < 1 || reps > 1000 ||
      raw.load === '' || raw.load == null || !Number.isFinite(load) || load < 0 || load > 1000) {
    throw new Error('Enter a valid workout, exercise, sets, reps and load.');
  }
  return { workout, exercise, sets, reps, load };
}
function recordSession(exercise, now = new Date()) {
  return { ...exercise, completedAt: now.toISOString() };
}
function readState(storage) {
  const raw = storage.getItem(KEY);
  if (!raw) return { exercises: [], history: [] };
  const state = JSON.parse(raw);
  if (!state || !Array.isArray(state.exercises) || !Array.isArray(state.history)) throw new Error('Invalid saved data.');
  for (const e of [...state.exercises, ...state.history]) {
    if (!e || typeof e.id !== 'string') throw new Error('Invalid saved record.');
    normalizeExercise(e);
  }
  if (state.history.some(e => typeof e.completedAt !== 'string' || !Number.isFinite(Date.parse(e.completedAt)))) throw new Error('Invalid history date.');
  return state;
}
function saveState(storage, state) { storage.setItem(KEY, JSON.stringify(state)); }
if (typeof module !== 'undefined') module.exports = { normalizeExercise, recordSession, readState, saveState };
if (typeof document !== 'undefined') {
  const form = document.getElementById('exercise-form');
  const status = document.getElementById('status');
  let state, editing = null;
  try { state = readState(localStorage); } catch (error) {
    status.textContent = 'Unable to read saved data. No data was overwritten.';
    form.querySelector('button[type=submit]').disabled = true;
  }
  function element(tag, text) { const node = document.createElement(tag); node.textContent = text; return node; }
  function action(text, fn) { const b = element('button', text); b.type = 'button'; b.className = 'secondary'; b.addEventListener('click', fn); return b; }
  function commit(next) {
    try { saveState(localStorage, next); state = next; render(); status.textContent = 'Saved locally.'; return true; }
    catch (error) { status.textContent = 'Unable to save. Check browser storage.'; return false; }
  }
  function reset() { editing = null; form.reset(); document.getElementById('form-title').textContent = 'Add exercise'; document.getElementById('cancel').hidden = true; }
  function render() {
    const plans = document.getElementById('plans'), history = document.getElementById('history');
    plans.replaceChildren(); history.replaceChildren();
    if (!state.exercises.length) plans.append(element('p','No exercises yet.'));
    for (const name of new Set(state.exercises.map(e => e.workout))) {
      plans.append(element('h3',name));
      for (const e of state.exercises.filter(x => x.workout === name)) {
        const row = element('div',''); row.className = 'item';
        row.append(element('strong',e.exercise), element('p',e.sets+' sets × '+e.reps+' reps · '+e.load+' kg'));
        row.append(action('Edit',()=>{ editing=e.id; for(const key of ['workout','exercise','sets','reps','load']) form.elements.namedItem(key).value=e[key]; document.getElementById('form-title').textContent='Edit exercise'; document.getElementById('cancel').hidden=false; form.elements.namedItem('workout').focus(); }),
          action('Log completion',()=>commit({...state,history:[recordSession(e),...state.history]})),
          action('Remove',()=>{if(confirm('Remove this exercise? History will be retained.')) {if(commit({...state,exercises:state.exercises.filter(x=>x.id!==e.id)}) && editing===e.id) reset();}}));
        plans.append(row);
      }
    }
    if (!state.history.length) history.append(element('p','No completed exercises yet.'));
    for (const e of state.history) { const row=element('div','');row.className='item';row.append(element('strong',e.workout+' — '+e.exercise),element('p',e.sets+' × '+e.reps+' · '+e.load+' kg · '+new Date(e.completedAt).toLocaleString()));history.append(row); }
  }
  if (state) {
    form.addEventListener('submit',event=>{event.preventDefault();try {
      const e=normalizeExercise(Object.fromEntries(new FormData(form)));
      const id=editing || crypto.randomUUID();
      const exercises=editing?state.exercises.map(x=>x.id===id?{...e,id}:x):[...state.exercises,{...e,id}];
      if(commit({...state,exercises})) reset();
    }catch(error){status.textContent=error.message;}});
    document.getElementById('cancel').addEventListener('click',reset);
    render();
  }
}
