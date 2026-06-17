const tpl = document.getElementById('resultTemplate');
const results = document.getElementById('results');
const searchForm = document.getElementById('searchForm');
const status = document.getElementById('searchStatus');

const USERS_KEY = 'LOCAL_USERS';
const CURRENT_KEY = 'LOCAL_CURRENT_USER';
const HISTORY_KEY = 'LOCAL_HISTORY';
const LIKED_KEY = 'LOCAL_LIKED';
const PLAYLIST_KEY = 'LOCAL_PLAYLIST';

function clearResults() { results.innerHTML = ''; status.textContent = ''; }

function createCard({ id, title, desc, thumb }) {
    const node = tpl.content.cloneNode(true);
    const root = node.querySelector('.result');
    root.querySelector('.thumb').src = thumb;
    root.querySelector('.title').textContent = title;
    root.querySelector('.desc').textContent = desc || '';
    root.querySelector('a').href = `video.html?id=${id}`;
    return root;
}

async function searchYouTube(q, apiKey) {
    if (!apiKey) {
        status.textContent = 'No API key provided — search requires a YouTube Data API key.';
        return;
    }

    status.textContent = 'Searching...';
    
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=12&q=${encodeURIComponent(q)}&key=${encodeURIComponent(apiKey)}`;
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error((await res.json()).error?.message || res.statusText);
        const data = await res.json();
        clearResults();
        data.items.forEach(it => {
            const id = it.id.videoId;
            const snip = it.snippet;
            const card = createCard({ id, title: snip.title, desc: snip.description, thumb: snip.thumbnails.medium.url });
            results.appendChild(card);
        });
        status.textContent = `Found ${data.items.length} videos`;
    } catch (err) {
        clearResults();
        status.textContent = 'Error: ' + err.message;
    }
}

searchForm.addEventListener('submit', e => {
    e.preventDefault();
    const q = document.getElementById('q').value.trim();
    const apiKey = JSON.parse(localStorage.getItem(CURRENT_KEY))?.api_key; //document.getElementById('apiKey').value.trim();
    if (!q) return;
    if (!apiKey) {
        alert("No account logged in. Please create an account on the Account page and provide a YouTube API key to search.");
        return;
    }
    searchYouTube(q, apiKey);
});

function addHistory() {
    const currentUser = JSON.parse(localStorage.getItem(CURRENT_KEY));
    if (!currentUser) return;

    const id = event.currentTarget.href.split('id=')[1]
    const title = event.currentTarget.parentElement.querySelector('.title').textContent;
    const desc = event.currentTarget.parentElement.querySelector('.desc').textContent;
    const entry = { id, title, desc, timestamp: new Date().toISOString() };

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