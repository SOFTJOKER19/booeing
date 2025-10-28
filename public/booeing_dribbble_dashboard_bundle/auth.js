
// Frontend auth + flight storage using localStorage (same keys as before)
const USERS_KEY = 'booeing_users_v1';
const SESS_KEY = 'booeing_session_v1';

function readUsers(){ return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); }
function writeUsers(obj){ localStorage.setItem(USERS_KEY, JSON.stringify(obj)); }

function registerUser(name, email, password){
  const users = readUsers();
  if(users[email]) return {ok:false, msg:'User already exists'};
  users[email] = {name, email, password};
  writeUsers(users);
  localStorage.setItem('booeing_flights_' + email, JSON.stringify([]));
  return {ok:true};
}

function loginUser(email, password){
  const users = readUsers();
  const u = users[email];
  if(!u) return {ok:false, msg:'No account found'};
  if(u.password !== password) return {ok:false, msg:'Invalid password'};
  localStorage.setItem(SESS_KEY, JSON.stringify({email, name:u.name, ts:Date.now()}));
  return {ok:true};
}

function logout(){ localStorage.removeItem(SESS_KEY); window.location = '/login.html'; }
function getSession(){ return JSON.parse(localStorage.getItem(SESS_KEY) || 'null'); }
function requireAuth(redirectIfMissing=true){ const s = getSession(); if(!s && redirectIfMissing){ window.location = '/login.html'; return null; } return s; }

function loadFlightsFor(email){ return JSON.parse(localStorage.getItem('booeing_flights_' + email) || '[]'); }
function saveFlightsFor(email, flights){ localStorage.setItem('booeing_flights_' + email, JSON.stringify(flights)); }

function addFlight(email, flight){ const list = loadFlightsFor(email); flight.id = 'f_' + Date.now(); list.unshift(flight); saveFlightsFor(email, list); return flight; }
function removeFlight(email, id){ let list = loadFlightsFor(email); list = list.filter(f => f.id !== id); saveFlightsFor(email, list); return list; }
