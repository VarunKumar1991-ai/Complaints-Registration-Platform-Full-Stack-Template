const BACKEND_BASE_URL = 'http://localhost:3000';
const API_URL = `${BACKEND_BASE_URL}/api`;
let currentUser = null;
let currentAIQuestion = '';

// --- DOM Elements ---
const pages = {
    register: document.getElementById('register-page'),
    login: document.getElementById('login-page'),
    submitComplaint: document.getElementById('submit-complaint-page'),
    myComplaints: document.getElementById('my-complaints-page'),
    adminDashboard: document.getElementById('admin-dashboard-page')
};

const nav = {
    login: document.getElementById('nav-login'),
    register: document.getElementById('nav-register'),
    logout: document.getElementById('nav-logout')
};

// --- Utilities ---
function showNotification(message, type = 'success') {
    const area = document.getElementById('notification-area');
    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    notif.textContent = message;
    
    if (type === 'error') {
        const closeBtn = document.createElement('span');
        closeBtn.innerHTML = '&times;';
        closeBtn.style.cursor = 'pointer';
        closeBtn.style.float = 'right';
        closeBtn.style.marginLeft = '15px';
        closeBtn.onclick = () => notif.remove();
        notif.appendChild(closeBtn);
    }
    
    area.appendChild(notif);
    
    if (type !== 'error') {
        setTimeout(() => {
            notif.style.opacity = '0';
            setTimeout(() => notif.remove(), 300);
        }, 3000);
    }
}

function switchPage(pageKey) {
    Object.values(pages).forEach(p => p.classList.add('hidden'));
    if(pages[pageKey]) pages[pageKey].classList.remove('hidden');
}

function updateNav() {
    if (currentUser) {
        nav.login.classList.add('hidden');
        nav.register.classList.add('hidden');
        nav.logout.classList.remove('hidden');
    } else {
        nav.login.classList.remove('hidden');
        nav.register.classList.remove('hidden');
        nav.logout.classList.add('hidden');
    }
}

// --- API Helper ---
async function apiCall(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
    };
    if (body) options.body = JSON.stringify(body);

    try {
        const res = await fetch(`${API_URL}${endpoint}`, options);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'API Error');
        return data;
    } catch (err) {
        showNotification(err.message, 'error');
        throw err;
    }
}

// --- Session Check ---
async function checkSession() {
    try {
        currentUser = await apiCall('/auth/me');
        updateNav();
        if (currentUser.role === 'admin') {
            switchPage('adminDashboard');
            loadAdminComplaints();
        } else {
            switchPage('myComplaints');
            loadMyComplaints();
        }
    } catch (err) {
        currentUser = null;
        updateNav();
        switchPage('login');
    }
}

// --- Event Listeners: Navigation ---
nav.login.addEventListener('click', () => switchPage('login'));
nav.register.addEventListener('click', () => switchPage('register'));

const linkToRegister = document.getElementById('link-to-register');
if (linkToRegister) {
    linkToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        switchPage('register');
    });
}

const linkToLogin = document.getElementById('link-to-login');
if (linkToLogin) {
    linkToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        switchPage('login');
    });
}
nav.logout.addEventListener('click', async () => {
    await apiCall('/auth/logout', 'POST');
    currentUser = null;
    updateNav();
    switchPage('login');
});

document.getElementById('btn-new-complaint').addEventListener('click', () => {
    document.getElementById('complaint-form-step-1').classList.remove('hidden');
    document.getElementById('complaint-form-step-2').classList.add('hidden');
    document.getElementById('complaint-text').value = '';
    document.getElementById('ai-answer').value = '';
    switchPage('submitComplaint');
});

document.getElementById('back-to-complaints').addEventListener('click', () => {
    switchPage('myComplaints');
});

// --- Event Listeners: Auth ---
document.getElementById('register-step-1').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    
    const btn = document.getElementById('btn-send-otp');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    try {
        await apiCall('/auth/send-otp', 'POST', { name, email });
        showNotification('OTP sent to your email');
        document.getElementById('register-step-1').classList.add('hidden');
        document.getElementById('register-step-2').classList.remove('hidden');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Send OTP';
    }
});

document.getElementById('register-step-2').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('reg-email').value;
    const otp = document.getElementById('reg-otp').value;
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;

    if (password !== confirmPassword) {
        return showNotification('Passwords do not match', 'error');
    }

    const btn = document.getElementById('btn-verify-register');
    btn.disabled = true;
    btn.textContent = 'Verifying...';

    try {
        await apiCall('/auth/register', 'POST', { email, otp, password });
        showNotification('Registration successful! Please login.');
        document.getElementById('register-step-1').reset();
        document.getElementById('register-step-2').reset();
        document.getElementById('register-step-1').classList.remove('hidden');
        document.getElementById('register-step-2').classList.add('hidden');
        switchPage('login');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Verify & Register';
    }
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    btn.textContent = 'Logging in...';

    try {
        currentUser = await apiCall('/auth/login', 'POST', { email, password });
        updateNav();
        if (currentUser.role === 'admin') {
            switchPage('adminDashboard');
            loadAdminComplaints();
        } else {
            switchPage('myComplaints');
            loadMyComplaints();
        }
        document.getElementById('login-form').reset();
    } finally {
        btn.disabled = false;
        btn.textContent = 'Login';
    }
});

// --- Event Listeners: Complaints ---
document.getElementById('complaint-form-step-1').addEventListener('submit', async (e) => {
    e.preventDefault();
    const complaint_text = document.getElementById('complaint-text').value;
    
    const btn = document.getElementById('btn-get-ai-question');
    btn.disabled = true;
    btn.textContent = 'Analyzing...';

    try {
        const res = await apiCall('/ai/question', 'POST', { complaint_text });
        currentAIQuestion = res.question;
        
        document.getElementById('ai-question-display').textContent = currentAIQuestion;
        document.getElementById('complaint-form-step-1').classList.add('hidden');
        document.getElementById('complaint-form-step-2').classList.remove('hidden');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Analyze with AI';
    }
});

document.getElementById('complaint-form-step-2').addEventListener('submit', async (e) => {
    e.preventDefault();
    const complaint_text = document.getElementById('complaint-text').value;
    const ai_answer = document.getElementById('ai-answer').value;
    
    const btn = document.getElementById('btn-submit-final');
    btn.disabled = true;
    btn.textContent = 'Submitting...';

    try {
        await apiCall('/complaints', 'POST', { complaint_text, ai_question: currentAIQuestion, ai_answer });
        showNotification('Complaint submitted successfully!');
        switchPage('myComplaints');
        loadMyComplaints();
    } finally {
        btn.disabled = false;
        btn.textContent = 'Submit Complaint';
    }
});

// --- Load Data ---
function renderComplaint(c, isAdmin = false) {
    const date = new Date(c.created_at).toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    
    let html = `<div class="complaint-item">
        <div class="complaint-meta">
            <span>Date: ${date}</span>
        </div>`;
        
    if (isAdmin) {
        html += `<div class="complaint-meta">
            <span>User: ${c.user_name} (${c.user_email})</span>
        </div>`;
    }

    html += `<div class="complaint-text">
            <strong>Original Complaint:</strong>
            <p>${c.complaint_text}</p>
        </div>`;

    if (c.ai_question) {
        html += `<div class="complaint-qna">
            <strong>AI Question:</strong>
            <p>${c.ai_question}</p>
            <strong>User's Answer:</strong>
            <p>${c.user_answer}</p>
        </div>`;
    }
    
    html += `</div>`;
    return html;
}

async function loadMyComplaints() {
    const list = document.getElementById('user-complaints-list');
    list.innerHTML = '<p>Loading complaints...</p>';
    try {
        const complaints = await apiCall('/complaints/my');
        if (complaints.length === 0) {
            list.innerHTML = '<p class="info-text">You have not submitted any complaints yet.</p>';
            return;
        }
        list.innerHTML = complaints.map(c => renderComplaint(c)).join('');
    } catch (err) {
        list.innerHTML = '<p class="error">Failed to load complaints.</p>';
    }
}

async function loadAdminComplaints() {
    const list = document.getElementById('admin-complaints-list');
    list.innerHTML = '<p>Loading all complaints...</p>';
    try {
        const complaints = await apiCall('/admin/complaints');
        if (complaints.length === 0) {
            list.innerHTML = '<p class="info-text">No complaints found in the system.</p>';
            return;
        }
        list.innerHTML = complaints.map(c => renderComplaint(c, true)).join('');
    } catch (err) {
        list.innerHTML = '<p class="error">Failed to load complaints.</p>';
    }
}

// --- Init ---
checkSession();
