const USERS_KEY = 'LOCAL_USERS';
const CURRENT_KEY = 'LOCAL_CURRENT_USER';
const HISTORY_KEY = 'LOCAL_HISTORY';
const LIKED_KEY = 'LOCAL_LIKED';
const PLAYLIST_KEY = 'LOCAL_PLAYLIST';
const results = document.getElementById('results');
const status = document.getElementById('status');
const tpl = document.getElementById('playlistTemplate');

function createCard({ id, title, desc, thumb }) {
    const node = tpl.content.cloneNode(true);
    const root = node.querySelector('.result');
    root.querySelector('.thumb').src = thumb;
    root.querySelector('.thumb').parentElement.href = `video.html?id=${id}`;
    root.querySelector('.title').textContent = title;
    root.querySelector('.desc').textContent = desc || '';
    return root;
}

function renderPlaylist() {
    const currentUser = JSON.parse(localStorage.getItem(CURRENT_KEY));
    if (!currentUser) {
        status.textContent = 'Please log in on the Local Accounts page to access your playlist.';
        return;
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex === -1) {
        status.textContent = 'No matching user found. Please log in again.';
        return;
    }

    const playlist = JSON.parse(localStorage.getItem(PLAYLIST_KEY) || '[]');
    const userPlaylist = playlist[userIndex] || [];
    userPlaylist.reverse(); // Show most recently added videos first
    results.innerHTML = '';

    if (!userPlaylist.length) {
        status.textContent = 'Your playlist is empty. Add videos from the Search page.';
        return;
    }

    status.textContent = `You have ${userPlaylist.length} video(s) in your playlist.`;
    userPlaylist.forEach(entry => {
        const card = createCard({
            id: entry.id,
            title: entry.title,
            desc: entry.desc,
            thumb: `https://i.ytimg.com/vi/${entry.id}/mqdefault.jpg`
        });
        results.appendChild(card);
    });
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

function removeFromPlaylist(button) {
    const currentUser = JSON.parse(localStorage.getItem(CURRENT_KEY));
    if (!currentUser) return;

    const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex === -1) return;

    const entryNode = button.closest('.result');
    const videoLink = entryNode.querySelector('a').href;
    const id = videoLink.split('id=')[1];

    const playlist = JSON.parse(localStorage.getItem(PLAYLIST_KEY) || '[]');
    const userPlaylist = playlist[userIndex] || [];
    playlist[userIndex] = userPlaylist.filter(item => item.id !== id);
    localStorage.setItem(PLAYLIST_KEY, JSON.stringify(playlist));

    renderPlaylist();
}

renderPlaylist();
