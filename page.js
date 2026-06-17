const tpl = document.getElementById('resultTemplate');

const USERS_KEY = 'LOCAL_USERS';
const CURRENT_KEY = 'LOCAL_CURRENT_USER';
const HISTORY_KEY = 'LOCAL_HISTORY';
const LIKED_KEY = 'LOCAL_LIKED';
const PLAYLIST_KEY = 'LOCAL_PLAYLIST';

function createCard({ id, title, desc, timestamp, thumb }) {
    const node = tpl.content.cloneNode(true);
    const root = node.querySelector('.result');
    root.querySelector('.thumb').src = thumb;
    root.querySelector('.title').textContent = title;
    root.querySelector('.desc').textContent = desc || '';
    root.querySelector('h4').textContent = timestamp;
    root.querySelector('a').href = `video.html?id=${id}`;
    return root;
}

function addHistory() {
    const currentUser = JSON.parse(localStorage.getItem(CURRENT_KEY));
    if (!currentUser) return;
    
    const id = event.currentTarget.href.split('id=')[1];
    const title = event.currentTarget.parentElement.querySelector('.title').textContent;
    const entry = { id, title, timestamp: new Date().toISOString() };

    let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex === -1) return;

    const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    history[userIndex] = history[userIndex] || [];
    history[userIndex].push(entry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}
function addLiked() {
    const currentUser = JSON.parse(localStorage.getItem(CURRENT_KEY));
    if (!currentUser) return;

    const result = event.currentTarget.parentElement.parentElement.parentElement;
    const id = result.querySelector('a').href.split('id=')[1];
    const title = result.querySelector('.title').textContent;
    const desc = result.querySelector('.desc').textContent;
    const entry = { id, title, desc };

    let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex === -1) return;

    const liked = JSON.parse(localStorage.getItem(LIKED_KEY) || '[]');
    if (liked[userIndex] && liked[userIndex].some(e => e.id === id)) return; // prevent duplicates
    liked[userIndex] = liked[userIndex] || [];
    liked[userIndex].push(entry);
    localStorage.setItem(LIKED_KEY, JSON.stringify(liked));
}
function addPlaylist() {
    const currentUser = JSON.parse(localStorage.getItem(CURRENT_KEY));
    if (!currentUser) return;

    const result = event.currentTarget.parentElement.parentElement.parentElement;
    const id = result.querySelector('a').href.split('id=')[1];
    const title = result.querySelector('.title').textContent;
    const desc = result.querySelector('.desc').textContent;
    const entry = { id, title, desc };

    let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex === -1) return;
    
    const playlist = JSON.parse(localStorage.getItem(PLAYLIST_KEY) || '[]');
    if (playlist[userIndex] && playlist[userIndex].some(e => e.id === id)) return;
    playlist[userIndex] = playlist[userIndex] || [];
    playlist[userIndex].push(entry);
    localStorage.setItem(PLAYLIST_KEY, JSON.stringify(playlist));
}