const USERS_KEY = 'LOCAL_USERS';
const CURRENT_KEY = 'LOCAL_CURRENT_USER';
const HISTORY_KEY = 'LOCAL_HISTORY';
const LIKED_KEY = 'LOCAL_LIKED';
const PLAYLIST_KEY = 'LOCAL_PLAYLIST';
const results = document.getElementById('results');
const status = document.getElementById('status');
const tpl = document.getElementById('likedTemplate');

function createCard({ id, title, desc, thumb }) {
    const node = tpl.content.cloneNode(true);
    const root = node.querySelector('.result');
    root.querySelector('.thumb').src = thumb;
    root.querySelector('.thumb').parentElement.href = `video.html?id=${id}`;
    root.querySelector('.title').textContent = title;
    root.querySelector('.desc').textContent = desc || '';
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

function renderLiked() {
    const currentUser = JSON.parse(localStorage.getItem(CURRENT_KEY));
    if (!currentUser) {
        status.textContent = 'Please log in on the Local Accounts page to access your liked videos.';
        return;
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex === -1) {
        status.textContent = 'No matching user found. Please log in again.';
        return;
    }

    const liked = JSON.parse(localStorage.getItem(LIKED_KEY) || '[]');
    const userLiked = liked[userIndex] || [];
    userLiked.reverse(); // Show most recently liked videos first
    results.innerHTML = '';

    if (!userLiked.length) {
        status.textContent = 'You haven\'t liked any videos yet. Like videos from the Search page.';
        return;
    }

    status.textContent = `You have ${userLiked.length} liked video(s).`;
    userLiked.forEach(entry => {
        const card = createCard({
            id: entry.id,
            title: entry.title,
            desc: entry.desc,
            thumb: `https://i.ytimg.com/vi/${entry.id}/mqdefault.jpg`
        });
        results.appendChild(card);
    });
}

function removeFromLiked(button) {
    const currentUser = JSON.parse(localStorage.getItem(CURRENT_KEY));
    if (!currentUser) return;

    const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex === -1) return;

    const entryNode = button.closest('.result');
    const videoLink = entryNode.querySelector('a').href;
    const id = videoLink.split('id=')[1];

    const liked = JSON.parse(localStorage.getItem(LIKED_KEY) || '[]');
    const userLiked = liked[userIndex] || [];
    liked[userIndex] = userLiked.filter(item => item.id !== id);
    localStorage.setItem(LIKED_KEY, JSON.stringify(liked));

    renderLiked();
}

renderLiked();
