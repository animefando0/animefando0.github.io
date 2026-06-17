const USERS_KEY = 'LOCAL_USERS';
const CURRENT_KEY = 'LOCAL_CURRENT_USER';

function readUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); } catch (e) { return [] }
}
function writeUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

function renderUsers() {
    const list = document.getElementById('usersList'); list.innerHTML = '';
    const users = readUsers();
    if (users.length === 0) { list.textContent = 'No users yet'; return }
    users.forEach(u => {
        const el = document.createElement('div'); el.className = 'result';
        el.innerHTML = `<div style="flex:1"><strong>${u.username}</strong></div>`;
        list.appendChild(el);
    });
}

function getCurrent() {
    return JSON.parse(localStorage.getItem(CURRENT_KEY) || 'null');
}

function setCurrent(user) {
    if (user) localStorage.setItem(CURRENT_KEY, JSON.stringify(user)); else localStorage.removeItem(CURRENT_KEY);
    renderCurrent();
}

function renderCurrent() {
    const cur = getCurrent();
    const el = document.getElementById('currentUser');
    const logout = document.getElementById('logout');
    if (cur) { el.textContent = `Logged in: ${cur.username}`; logout.style.display = 'inline-block'; }
    else { el.textContent = 'Not logged in'; logout.style.display = 'none'; }
}

document.getElementById('createForm').addEventListener('submit', e => {
    e.preventDefault();
    const username = document.getElementById('newUsername').value.trim();
    const api_key = document.getElementById('newApiKey').value.trim();
    const password = document.getElementById('newPassword').value;
    if (!username || !api_key || !password) return;
    const users = readUsers();
    if (users.some(u => u.username === username || u.api_key === api_key)) {
        alert('User with that username or API key already exists'); return;
    }
    users.push({ username, api_key, password });
    writeUsers(users);
    renderUsers();
    document.getElementById('createForm').reset();
    alert('Account created locally');
});

document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const who = document.getElementById('loginUser').value.trim();
    const pass = document.getElementById('loginPass').value;
    const users = readUsers();
    const found = users.find(u => u.username === who || u.api_key === who);
    const status = document.getElementById('loginStatus');
    if (!found || found.password !== pass) { status.textContent = 'Invalid credentials'; return; }
    setCurrent({ username: found.username, api_key: found.api_key });
    status.textContent = 'Logged in';
    document.getElementById('loginForm').reset();
});

document.getElementById('logout').addEventListener('click', () => { setCurrent(null); });

renderUsers(); renderCurrent();
