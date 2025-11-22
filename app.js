// LocalStorage keys
const usersKey = 'sm_users';
const postsKey = 'sm_posts';
const loggedInUserKey = 'sm_logged_in';

// Load or initialize data
let users = JSON.parse(localStorage.getItem(usersKey)) || [];
let posts = JSON.parse(localStorage.getItem(postsKey)) || [];
let loggedInUser = JSON.parse(localStorage.getItem(loggedInUserKey)) || null;

// DOM Elements
const authSection = document.getElementById('authSection');
const header = document.getElementById('header');
const welcomeUser = document.getElementById('welcomeUser');
const logoutBtn = document.getElementById('logoutBtn');
const navigation = document.getElementById('navigation');

const homeTabBtn = document.getElementById('homeTabBtn');
const dashboardTabBtn = document.getElementById('dashboardTabBtn');
const homeSection = document.getElementById('homeSection');
const dashboardSection = document.getElementById('dashboardSection');

const newPostBtn = document.getElementById('newPostBtn');
const postForm = document.getElementById('postForm');
const cancelPostBtn = document.getElementById('cancelPostBtn');
const postText = document.getElementById('postText');
const postImageUrl = document.getElementById('postImageUrl');

const dashboardPostsContainer = document.getElementById('dashboardPostsContainer');

const signupForm = document.getElementById('signupForm');
const loginForm = document.getElementById('loginForm');

// Format timestamp to readable string
function formatDate(ts) {
  return new Date(ts).toLocaleString();
}

// Format post time showing Edited if applicable
function formatPostTime(post) {
  if (post.editedAt) {
    return 'Edited: ' + new Date(post.editedAt).toLocaleString();
  }
  return 'Posted: ' + new Date(post.createdAt).toLocaleString();
}

// Sanitize string to prevent XSS
function sanitizeHTML(str) {
  const temp = document.createElement('div');
  temp.textContent = str;
  return temp.innerHTML;
}

// Save all data to localStorage
function saveToStorage() {
  localStorage.setItem(usersKey, JSON.stringify(users));
  localStorage.setItem(postsKey, JSON.stringify(posts));
  localStorage.setItem(loggedInUserKey, JSON.stringify(loggedInUser));
}

// Authentication UI Control
function showAuth() {
  authSection.classList.remove('hidden');
  header.classList.add('hidden');
  navigation.classList.add('hidden');
  homeSection.classList.add('hidden');
  dashboardSection.classList.add('hidden');
}

function showApp() {
  authSection.classList.add('hidden');
  header.classList.remove('hidden');
  navigation.classList.remove('hidden');
  homeSection.classList.remove('hidden');
  dashboardSection.classList.add('hidden');
  welcomeUser.textContent = `Welcome, ${loggedInUser.name}`;
  setActiveTab('home');
  renderHomePosts();
}

// Signup
signupForm.addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim().toLowerCase();
  const password = document.getElementById('signupPassword').value;

  if(users.find(u => u.email === email)) {
    alert('Email already registered. Please login.');
    signupForm.reset();
    return;
  }

  users.push({name, email, password});
  saveToStorage();
  alert('Signup successful! Please login.');
  signupForm.reset();
});

// Login
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const user = users.find(u => u.email === email && u.password === password);
  if(!user) {
    alert('Invalid email or password');
    return;
  }
  loggedInUser = user;
  saveToStorage();
  showApp();
});

// Logout
logoutBtn.onclick = () => {
  loggedInUser = null;
  saveToStorage();
  showAuth();
};

// Toggle active tab button style
function setActiveTab(tabName) {
  if(tabName === 'home') {
    homeTabBtn.classList.add('active');
    dashboardTabBtn.classList.remove('active');
    homeSection.classList.remove('hidden');
    homeSection.classList.add('visible');
    dashboardSection.classList.add('hidden');
    dashboardSection.classList.remove('visible');
  } else {
    dashboardTabBtn.classList.add('active');
    homeTabBtn.classList.remove('active');
    dashboardSection.classList.remove('hidden');
    dashboardSection.classList.add('visible');
    homeSection.classList.add('hidden');
    homeSection.classList.remove('visible');
  }
}

// Tab switching handlers
homeTabBtn.onclick = () => {
  setActiveTab('home');
  renderHomePosts();
};
dashboardTabBtn.onclick = () => {
  setActiveTab('dashboard');
  renderDashboardPosts();
};

// Like toggle helper
function toggleLike(postId) {
  const post = posts.find(p => p.id === postId);
  if(!post) return;
  if(!post.likes) post.likes = [];
  const idx = post.likes.indexOf(loggedInUser.email);
  if(idx === -1) post.likes.push(loggedInUser.email);
  else post.likes.splice(idx, 1);
  saveToStorage();
}

// Delete post helper
function deletePost(postId) {
  if(confirm('Are you sure you want to delete this post?')) {
    posts = posts.filter(p => p.id !== postId);
    saveToStorage();
  }
}

// Edit popup with updated editedAt time setting
function openEditPopup(postId) {
  const post = posts.find(p => p.id === postId);
  if(!post) return;

  const popup = document.createElement('div');
  popup.style.position = 'fixed';
  popup.style.top = 0;
  popup.style.left = 0;
  popup.style.width = '100vw';
  popup.style.height = '100vh';
  popup.style.background = 'rgba(0,0,0,0.5)';
  popup.style.display = 'flex';
  popup.style.justifyContent = 'center';
  popup.style.alignItems = 'center';
  popup.style.zIndex = 10000;

  popup.innerHTML = `
    <div style="background:#fff; max-width:400px; width:90vw; padding:1em; border-radius:8px; box-shadow: 0 0 10px rgba(0,0,0,0.25);">
      <h3>Edit Post</h3>
      <label>Text:<br><textarea id="editText" rows="4" style="width:100%;">${sanitizeHTML(post.text)}</textarea></label><br>
      <label>Image URL:<br><input id="editImageUrl" type="text" style="width:100%;" value="${sanitizeHTML(post.imageUrl || '')}" /></label>
      <div style="margin-top:1em; text-align:right;">
        <button id="cancelEditBtn" style="margin-right:10px;">Cancel</button>
        <button id="saveEditBtn">Save</button>
      </div>
    </div>
  `;

  document.body.appendChild(popup);

  document.getElementById('cancelEditBtn').onclick = () => popup.remove();
  document.getElementById('saveEditBtn').onclick = () => {
    const newText = document.getElementById('editText').value.trim();
    const newImg = document.getElementById('editImageUrl').value.trim();
    if(!newText) {
      alert('Post text cannot be empty');
      return;
    }
    post.text = newText;
    post.imageUrl = newImg || null;
    post.editedAt = Date.now(); // Update edited time here
    saveToStorage();
    popup.remove();
    renderDashboardPosts();
    renderHomePosts();
  };
}

// Render all posts on Home with proper time display
function renderHomePosts() {
  homeSection.innerHTML = `<h2>Home (All Posts)</h2>` +
  posts.map(post => {
    const liked = post.likes && post.likes.includes(loggedInUser.email);
    const likeCount = post.likes ? post.likes.length : 0;
    return `
    <article class="post">
      <div><strong>${sanitizeHTML(post.author)}</strong>, <em>${formatPostTime(post)}</em></div>
      <div>${sanitizeHTML(post.text)}</div>
      ${post.imageUrl ? `<img src="${sanitizeHTML(post.imageUrl)}" alt="Post Image" />` : ''}
      <div class="post-actions">
        <button class="like-btn${liked ? ' liked' : ''}" data-id="${post.id}" aria-label="Like post">&#10084;</button>
        <span>${likeCount}</span>
      </div>
    </article>`;
  }).join('');

  homeSection.querySelectorAll('.like-btn').forEach(btn => {
    btn.onclick = () => {
      toggleLike(btn.dataset.id);
      renderHomePosts();
      renderDashboardPosts();
    };
  });
}

// Render user's posts on Dashboard with Edit, Delete, Like and time
function renderDashboardPosts() {
  dashboardPostsContainer.innerHTML = posts.filter(p => p.authorEmail === loggedInUser.email).map(post => {
    const liked = post.likes && post.likes.includes(loggedInUser.email);
    const likeCount = post.likes ? post.likes.length : 0;
    return `
    <article class="post" data-id="${post.id}">
      <div><strong>${sanitizeHTML(post.author)}</strong>, <em>${formatPostTime(post)}</em></div>
      <div>${sanitizeHTML(post.text)}</div>
      ${post.imageUrl ? `<img src="${sanitizeHTML(post.imageUrl)}" alt="Post Image" />` : ''}
      <div class="post-actions">
        <button class="like-btn${liked ? ' liked' : ''}" data-id="${post.id}" aria-label="Like post">&#10084;</button>
        <span>${likeCount}</span>
        <button class="edit-btn" data-id="${post.id}" aria-label="Edit post">&#9998;</button>
        <button class="delete-btn" data-id="${post.id}" aria-label="Delete post">&#128465;</button>
      </div>
    </article>`;
  }).join('');

  dashboardPostsContainer.querySelectorAll('.like-btn').forEach(btn =>
    btn.onclick = () => {
      toggleLike(btn.dataset.id);
      renderDashboardPosts();
      renderHomePosts();
    });

  dashboardPostsContainer.querySelectorAll('.delete-btn').forEach(btn =>
    btn.onclick = () => {
      deletePost(btn.dataset.id);
      renderDashboardPosts();
      renderHomePosts();
    });

  dashboardPostsContainer.querySelectorAll('.edit-btn').forEach(btn =>
    btn.onclick = () => openEditPopup(btn.dataset.id));
}

// New Post button & form toggling
newPostBtn.onclick = () => {
  postForm.classList.remove('hidden');
  newPostBtn.classList.add('hidden');
};
cancelPostBtn.onclick = () => {
  postForm.reset();
  postForm.classList.add('hidden');
  newPostBtn.classList.remove('hidden');
};

// Handle post creation
postForm.onsubmit = e => {
  e.preventDefault();
  const text = postText.value.trim();
  const imageUrl = postImageUrl.value.trim();
  if(!text) {
    alert('Post text cannot be empty');
    return;
  }
  const newPost = {
    id: 'post_' + Date.now(),
    author: loggedInUser.name,
    authorEmail: loggedInUser.email,
    text,
    imageUrl: imageUrl || null,
    createdAt: Date.now(),
    likes: []
  };
  posts.unshift(newPost);
  saveToStorage();
  postForm.reset();
  postForm.classList.add('hidden');
  newPostBtn.classList.remove('hidden');
  renderDashboardPosts();
  renderHomePosts();
  setActiveTab('dashboard');
};

// Initialize on page load
if(loggedInUser) {
  showApp();
} else {
  showAuth();
}
