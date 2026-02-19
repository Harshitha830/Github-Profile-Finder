// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const loader = document.getElementById('loader');
const error = document.getElementById('error');
const profileContainer = document.getElementById('profileContainer');
const themeToggle = document.getElementById('themeToggle');

// API Base URL
const API_URL = 'https://api.github.com/users/';

// Event Listeners
searchBtn.addEventListener('click', searchUser);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchUser();
});
themeToggle.addEventListener('click', toggleTheme);

// Theme Toggle
function toggleTheme() {
    document.body.classList.toggle('dark');
    themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
}

// Load saved theme
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    themeToggle.textContent = '☀️';
}

// Search User Function
async function searchUser() {
    const username = searchInput.value.trim();
    
    if (!username) {
        showError('Please enter a username');
        return;
    }
    
    showLoader();
    hideError();
    hideProfile();
    
    try {
        const userResponse = await fetch(API_URL + username);
        
        if (!userResponse.ok) {
            throw new Error('User not found');
        }
        
        const userData = await userResponse.json();
        const reposResponse = await fetch(userData.repos_url + '?sort=updated&per_page=5');
        const reposData = await reposResponse.json();
        
        hideLoader();
        displayProfile(userData, reposData);
    } catch (err) {
        hideLoader();
        showError(err.message);
    }
}

// Display Profile
function displayProfile(user, repos) {
    document.getElementById('avatar').src = user.avatar_url;
    document.getElementById('name').textContent = user.name || user.login;
    document.getElementById('username').textContent = '@' + user.login;
    document.getElementById('bio').textContent = user.bio || 'No bio available';
    
    document.getElementById('location').textContent = user.location ? '📍 ' + user.location : '';
    document.getElementById('company').textContent = user.company ? '🏢 ' + user.company : '';
    document.getElementById('blog').textContent = user.blog ? '🔗 ' + user.blog : '';
    document.getElementById('created').textContent = '📅 Joined ' + new Date(user.created_at).toLocaleDateString();
    
    document.getElementById('profileLink').href = user.html_url;
    
    document.getElementById('repos').textContent = user.public_repos;
    document.getElementById('followers').textContent = user.followers;
    document.getElementById('following').textContent = user.following;
    document.getElementById('gists').textContent = user.public_gists;
    
    displayRepos(repos);
    profileContainer.style.display = 'block';
}

// Display Repositories
function displayRepos(repos) {
    const reposList = document.getElementById('reposList');
    reposList.innerHTML = '';
    
    if (repos.length === 0) {
        reposList.innerHTML = '<p>No repositories found</p>';
        return;
    }
    
    repos.forEach(repo => {
        const repoCard = document.createElement('div');
        repoCard.className = 'repo-card';
        repoCard.innerHTML = `
            <h4>${repo.name}</h4>
            <p>${repo.description || 'No description'}</p>
            <div class="repo-stats">
                <span>⭐ ${repo.stargazers_count}</span>
                <span>🍴 ${repo.forks_count}</span>
                <span>${repo.language || 'N/A'}</span>
            </div>
            <a href="${repo.html_url}" target="_blank" class="repo-link">View Repository →</a>
        `;
        reposList.appendChild(repoCard);
    });
}

// UI Helper Functions
function showLoader() {
    loader.style.display = 'block';
}

function hideLoader() {
    loader.style.display = 'none';
}

function showError(message) {
    error.textContent = '❌ ' + message;
    error.style.display = 'block';
}

function hideError() {
    error.style.display = 'none';
}

function hideProfile() {
    profileContainer.style.display = 'none';
}
