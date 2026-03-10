/* ======== LOAN MANAGEMENT — APP LOGIC ======== */

// ---- Auth Credentials ----
const VALID_ID = 'AR-1-T101';
const VALID_PASS = 'ar1234';

// ---- Customer Data (demo) ----
const customers = [
    { id:1, name:'Md. Rahim Uddin',    phone:'01712345678', loan:250000, status:'Active',    nid:'1990123456789', photo:null, nidPhoto:null },
    { id:2, name:'Fatema Begum',       phone:'01812345679', loan:180000, status:'Pending',   nid:'1985234567890', photo:null, nidPhoto:null },
    { id:3, name:'Kamal Hossain',      phone:'01912345680', loan:500000, status:'Active',    nid:'1988345678901', photo:null, nidPhoto:null },
    { id:4, name:'Nasreen Akter',      phone:'01612345681', loan:120000, status:'Overdue',   nid:'1992456789012', photo:null, nidPhoto:null },
    { id:5, name:'Abdul Karim',        phone:'01512345682', loan:350000, status:'Active',    nid:'1987567890123', photo:null, nidPhoto:null },
    { id:6, name:'Jahanara Islam',     phone:'01312345683', loan:90000,  status:'Completed', nid:'1995678901234', photo:null, nidPhoto:null },
    { id:7, name:'Shahin Alam',        phone:'01412345684', loan:420000, status:'Active',    nid:'1983789012345', photo:null, nidPhoto:null },
    { id:8, name:'Moushumi Rahman',    phone:'01712345685', loan:75000,  status:'Overdue',   nid:'1991890123456', photo:null, nidPhoto:null },
    { id:9, name:'Rafiq Mia',          phone:'01812345686', loan:600000, status:'Blacklisted',nid:'1986901234567',photo:null, nidPhoto:null },
    { id:10,name:'Sultana Razia',      phone:'01912345687', loan:200000, status:'Active',    nid:'1993012345678', photo:null, nidPhoto:null },
];

const collectionOrders = [
    { id:'CO-2026-001', customer:'Md. Rahim Uddin',  amount:25000, due:'2026-03-15', priority:'High',   status:'Pending' },
    { id:'CO-2026-002', customer:'Fatema Begum',      amount:18000, due:'2026-03-18', priority:'Medium', status:'Pending' },
    { id:'CO-2026-003', customer:'Nasreen Akter',     amount:12000, due:'2026-03-10', priority:'High',   status:'Overdue' },
    { id:'CO-2026-004', customer:'Abdul Karim',       amount:35000, due:'2026-03-22', priority:'Low',    status:'Pending' },
    { id:'CO-2026-005', customer:'Moushumi Rahman',   amount:7500,  due:'2026-03-08', priority:'High',   status:'Overdue' },
];

const historyData = [
    { date:'2026-03-09', customer:'Kamal Hossain',   amount:50000, method:'Cash',          collector:'Rahim Uddin', status:'Completed' },
    { date:'2026-03-08', customer:'Shahin Alam',     amount:42000, method:'Bank Transfer',  collector:'Kamal Hossain',status:'Completed' },
    { date:'2026-03-07', customer:'Sultana Razia',   amount:20000, method:'Mobile Banking', collector:'Jamal Ahmed', status:'Completed' },
    { date:'2026-03-06', customer:'Md. Rahim Uddin', amount:25000, method:'Cash',           collector:'Nasir Khan',  status:'Completed' },
    { date:'2026-03-05', customer:'Abdul Karim',     amount:35000, method:'Check',          collector:'Rahim Uddin', status:'Completed' },
];

const blacklistData = [
    { name:'Rafiq Mia',       phone:'01812345686', outstanding:600000, date:'2026-01-15', risk:'High' },
    { name:'Monir Hossain',   phone:'01712349999', outstanding:450000, date:'2025-11-20', risk:'High' },
    { name:'Selina Parveen',  phone:'01612348888', outstanding:280000, date:'2026-02-05', risk:'Medium' },
];

// ==================================================
//  LOGIN PAGE LOGIC
// ==================================================
(function initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return; // not on login page

    const particles = document.getElementById('particles');
    if (particles) createParticles(particles);

    const toggleBtn = document.getElementById('togglePassword');
    const pwField = document.getElementById('password');
    if (toggleBtn && pwField) {
        toggleBtn.addEventListener('click', () => {
            const show = pwField.type === 'password';
            pwField.type = show ? 'text' : 'password';
            toggleBtn.querySelector('i').className = show ? 'fas fa-eye-slash' : 'fas fa-eye';
        });
    }

    form.addEventListener('submit', e => {
        e.preventDefault();
        const uid = document.getElementById('userId').value.trim();
        const pwd = document.getElementById('password').value;
        const errEl = document.getElementById('errorMessage');
        const btn = document.getElementById('loginBtn');
        const btnText = btn.querySelector('.btn-text');
        const btnLoader = btn.querySelector('.btn-loader');

        btnText.style.display = 'none';
        btnLoader.style.display = 'inline';
        errEl.classList.remove('show');

        setTimeout(() => {
            if (uid === VALID_ID && pwd === VALID_PASS) {
                sessionStorage.setItem('loanAuth', 'true');
                window.location.href = 'dashboard.html';
            } else {
                errEl.classList.add('show');
                btnText.style.display = 'inline';
                btnLoader.style.display = 'none';
            }
        }, 800);
    });
})();

function createParticles(container) {
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 6 + 3;
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = Math.random() * 100 + '%';
        p.style.animationDuration = (Math.random() * 8 + 6) + 's';
        p.style.animationDelay = (Math.random() * 5) + 's';
        container.appendChild(p);
    }
}

// ==================================================
//  DASHBOARD PAGE LOGIC
// ==================================================
(function initDashboard() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return; // not on dashboard page

    // Auth guard
    if (sessionStorage.getItem('loanAuth') !== 'true') {
        window.location.href = 'login.html';
        return;
    }

    // --- Populate tables ---
    populateCustomersTable();
    populateCollectionOrders();
    populateHistory();
    populateBlacklist();

    // --- Sidebar navigation ---
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page-content');
    const pageTitle = document.getElementById('pageTitle');
    const titles = { 'dashboard':'Dashboard', 'collection-order':'Collection Orders', 'history':'History Collection', 'statistics':'Statistics', 'blacklist':'Blacklist' };

    navItems.forEach(item => {
        item.addEventListener('click', e => {
            e.preventDefault();
            const pg = item.dataset.page;
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            pages.forEach(p => { p.classList.remove('active'); });
            const target = document.getElementById('page-' + pg);
            if (target) target.classList.add('active');
            if (pageTitle) pageTitle.textContent = titles[pg] || 'Dashboard';
            // close mobile sidebar
            sidebar.classList.remove('open');
            document.getElementById('sidebarOverlay').classList.remove('active');
        });
    });

    // --- Mobile sidebar toggle ---
    const hamburger = document.getElementById('hamburgerBtn');
    const sidebarClose = document.getElementById('sidebarClose');
    const overlay = document.getElementById('sidebarOverlay');

    hamburger.addEventListener('click', () => { sidebar.classList.add('open'); overlay.classList.add('active'); });
    sidebarClose.addEventListener('click', () => { sidebar.classList.remove('open'); overlay.classList.remove('active'); });
    overlay.addEventListener('click', () => { sidebar.classList.remove('open'); overlay.classList.remove('active'); });

    // --- Search ---
    const searchInput = document.getElementById('customerSearch');
    const searchBtn = document.getElementById('searchBtn');
    const globalSearch = document.getElementById('globalSearch');

    searchBtn.addEventListener('click', () => performSearch(searchInput.value));
    searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') performSearch(searchInput.value); });
    globalSearch.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            // switch to dashboard page and search
            navItems.forEach(n => n.classList.remove('active'));
            document.querySelector('[data-page="dashboard"]').classList.add('active');
            pages.forEach(p => p.classList.remove('active'));
            document.getElementById('page-dashboard').classList.add('active');
            pageTitle.textContent = 'Dashboard';
            searchInput.value = globalSearch.value;
            performSearch(globalSearch.value);
        }
    });

    // --- Logout ---
    document.getElementById('logoutBtn').addEventListener('click', () => {
        sessionStorage.removeItem('loanAuth');
        window.location.href = 'login.html';
    });

    // --- Modal ---
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('customerModal').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });
})();

// --- Helper: Format currency ---
function formatTk(n) { return '৳' + Number(n).toLocaleString('en-BD'); }

// --- Populate customers table ---
function populateCustomersTable() {
    const tbody = document.getElementById('customersTableBody');
    if (!tbody) return;
    tbody.innerHTML = customers.map(c => `
        <tr>
            <td>${c.name}</td>
            <td><span class="phone-link" onclick="openCustomer(${c.id})">${c.phone}</span></td>
            <td>${formatTk(c.loan)}</td>
            <td><span class="status-badge status-${c.status.toLowerCase()}">${c.status}</span></td>
            <td>${c.nid}</td>
            <td><button class="btn-view" onclick="openCustomer(${c.id})">View</button></td>
        </tr>
    `).join('');
}

// --- Populate collection orders ---
function populateCollectionOrders() {
    const tbody = document.getElementById('collectionOrderBody');
    if (!tbody) return;
    tbody.innerHTML = collectionOrders.map(o => `
        <tr>
            <td>${o.id}</td>
            <td>${o.customer}</td>
            <td>${formatTk(o.amount)}</td>
            <td>${o.due}</td>
            <td><span class="status-badge priority-${o.priority.toLowerCase()}">${o.priority}</span></td>
            <td><span class="status-badge status-${o.status.toLowerCase()}">${o.status}</span></td>
        </tr>
    `).join('');
}

// --- Populate history ---
function populateHistory() {
    const tbody = document.getElementById('historyBody');
    if (!tbody) return;
    tbody.innerHTML = historyData.map(h => `
        <tr>
            <td>${h.date}</td>
            <td>${h.customer}</td>
            <td>${formatTk(h.amount)}</td>
            <td>${h.method}</td>
            <td>${h.collector}</td>
            <td><span class="status-badge status-completed">${h.status}</span></td>
        </tr>
    `).join('');
}

// --- Populate blacklist ---
function populateBlacklist() {
    const tbody = document.getElementById('blacklistBody');
    if (!tbody) return;
    tbody.innerHTML = blacklistData.map(b => `
        <tr>
            <td>${b.name}</td>
            <td>${b.phone}</td>
            <td>${formatTk(b.outstanding)}</td>
            <td>${b.date}</td>
            <td><span class="status-badge risk-${b.risk.toLowerCase()}">${b.risk}</span></td>
            <td><button class="btn-view" onclick="alert('Contact authorities for blacklisted customers.')">Details</button></td>
        </tr>
    `).join('');
}

// --- Search ---
function performSearch(query) {
    const container = document.getElementById('searchResults');
    if (!container) return;
    const q = query.trim();
    if (!q) { container.innerHTML = ''; return; }

    const results = customers.filter(c => c.phone.includes(q) || c.name.toLowerCase().includes(q.toLowerCase()));

    if (results.length === 0) {
        container.innerHTML = `<div class="no-results"><i class="fas fa-search"></i><p>No customers found for "${q}"</p></div>`;
        return;
    }

    container.innerHTML = results.map(c => `
        <div class="search-result-item" onclick="openCustomer(${c.id})">
            <div class="search-result-info">
                <div class="search-result-avatar">${c.name.charAt(0)}</div>
                <div class="search-result-text">
                    <h4>${c.name}</h4>
                    <span>${c.phone} &bull; ${formatTk(c.loan)}</span>
                </div>
            </div>
            <span class="status-badge status-${c.status.toLowerCase()}">${c.status}</span>
        </div>
    `).join('');
}

// --- Open customer detail modal ---
function openCustomer(id) {
    const c = customers.find(x => x.id === id);
    if (!c) return;
    const modal = document.getElementById('customerModal');
    const body = document.getElementById('modalBody');

    body.innerHTML = `
        <div class="customer-profile">
            <div class="customer-photo">
                <div class="customer-photo-placeholder">${c.name.charAt(0)}</div>
            </div>
            <div class="customer-main-info">
                <h2>${c.name}</h2>
                <p>Customer ID: CUST-${String(c.id).padStart(4,'0')}</p>
            </div>
        </div>
        <div class="detail-grid">
            <div class="detail-item">
                <label>Phone Number</label>
                <span>${c.phone}</span>
            </div>
            <div class="detail-item">
                <label>Loan Amount</label>
                <span>${formatTk(c.loan)}</span>
            </div>
            <div class="detail-item">
                <label>Loan Status</label>
                <span class="status-badge status-${c.status.toLowerCase()}">${c.status}</span>
            </div>
            <div class="detail-item">
                <label>NID Number</label>
                <span>${c.nid}</span>
            </div>
        </div>
        <div class="nid-section">
            <h4><i class="fas fa-id-card"></i> NID Card</h4>
            <div class="nid-card-image">
                <div class="nid-card-placeholder">
                    <i class="fas fa-id-card"></i>
                    NID Card Photo
                </div>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('customerModal').classList.remove('active');
}
