const LIKED_KEY = 'LOCAL_LIKED';
const PLAYLIST_KEY = 'LOCAL_PLAYLIST';
const USERS_KEY = 'LOCAL_USERS';
const CURRENT_KEY = 'LOCAL_CURRENT_USER';

const status = document.getElementById('status');
const videoTitle = document.getElementById('videoTitle');
const videoDate = document.getElementById('videoDate').firstElementChild;
const videoDesc = document.getElementById('videoDescription');

let currentVideo = {
    id: null
};

// Initialize player on page load
document.addEventListener('DOMContentLoaded', () => {
    loadVideoFromQuery();
});

function getQueryParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        id: params.get('id')
    };
}

async function getVideoInfo(id) {
    const apiKey = JSON.parse(localStorage.getItem(CURRENT_KEY))?.api_key;
    const url = `https://youtube.googleapis.com/youtube/v3/videos?part=snippet&id=${id}&key=${apiKey}`;
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error((await res.json()).error?.message || res.statusText);
        const data = await res.json();
        return data.items[0].snippet;
    } catch (err) {
        status.textContent = 'Error: ' + err.message;
    }
}

function loadVideoFromQuery() {
    const params = getQueryParams();
    const errorDiv = document.getElementById('error');

    if (!params.id) {
        errorDiv.innerHTML = '<div class="error-message">Error: No video ID provided in URL. Please provide a valid YouTube video ID.</div>';
        return;
    }

    currentVideo = {
        id: params.id
    };

    renderVideo();
}

function renderVideo() {
    // Set YouTube iframe
    const iframe = document.getElementById('videoPlayer');
    iframe.src = `https://www.youtube.com/embed/${currentVideo.id}?autoplay=0`;

    // Set video info
    const info = getVideoInfo(currentVideo.id).then(info => {
        if (!info) {
            status.textContent = 'Error: Unable to fetch video information.';
            return;
        }

        videoTitle.textContent = info.title;
        videoDate.textContent = new Date(info.publishedAt).toLocaleDateString();
        videoDesc.textContent = info.description;
    }).catch(err => {
        status.textContent = 'Error: ' + err.message;
    });
}

function addLiked() {
    const currentUser = JSON.parse(localStorage.getItem(CURRENT_KEY));
    if (!currentUser) return;

    const result = event.currentTarget.parentElement.parentElement.parentElement;
    const id = result.querySelector('a').href.split('v=')[1] || result.querySelector('a').href.split('.be/')[1];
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
    const id = result.querySelector('a').href.split('v=')[1] || result.querySelector('a').href.split('.be/')[1];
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

function showFeedback(message, isSuccess) {
    const feedbackDiv = document.getElementById('feedbackMessage');
    feedbackDiv.className = isSuccess ? 'success-message' : 'error-message';
    feedbackDiv.textContent = message;

    setTimeout(() => {
        feedbackDiv.textContent = '';
    }, 3000);
}

function goBack() {
    window.history.back();
}
