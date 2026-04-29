class PalmAuthApp {
    constructor() {
        this.currentSection = 'home';
        this.regPalmImage = null;
        this.loginPalmImage = null;
        this.video = null;
        this.canvas = null;
        this.stream = null;
        this.API_BASE = 'http://localhost:8000'; // ✅ Fixed API URL
        this.init();
    }

    init() {
        this.bindEvents();
        this.animateStats();
        this.loadUsers();
        this.setupCameras();
        showSection('home');
    }

    bindEvents() {
        document.getElementById('registerForm').addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('regCapture').addEventListener('click', () => this.capturePalm('reg'));
        document.getElementById('loginCapture').addEventListener('click', () => this.capturePalm('login'));
    }

    async setupCameras() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } 
            });
            
            const regVideo = document.getElementById('regVideo');
            const loginVideo = document.getElementById('loginVideo');
            
            if (regVideo) regVideo.srcObject = this.stream;
            if (loginVideo) loginVideo.srcObject = this.stream;
            
            console.log('📹 Camera initialized');
        } catch (err) {
            console.error('Camera error:', err);
            this.showAlert('Camera access denied. Please allow camera permission.', 'error');
        }
    }

    capturePalm(type) {
        const videoId = type === 'reg' ? 'regVideo' : 'loginVideo';
        const canvasId = type === 'reg' ? 'regCanvas' : 'loginCanvas';
        const previewId = type === 'reg' ? 'regPalmPreview' : 'loginPalmPreview';
        
        const video = document.getElementById(videoId);
        const canvas = document.getElementById(canvasId);
        const preview = document.getElementById(previewId);
        
        if (!video || video.videoWidth === 0) {
            this.showAlert('Please wait for camera to load', 'error');
            return;
        }
        
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);
        
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        preview.innerHTML = `<img src="${dataUrl}" alt="Palm preview" style="width:100%;height:100%;object-fit:cover;border-radius:8px;">`;
        
        if (type === 'reg') {
            this.regPalmImage = dataUrl;
        } else {
            this.loginPalmImage = dataUrl;
        }
        
        this.showAlert('✅ Palm captured successfully!', 'success');
    }

    // ✅ UPDATED REGISTER FUNCTION (PASTE HERE)
    async handleRegister(e) {
        e.preventDefault();
        
        if (!this.regPalmImage) {
            this.showAlert('Please capture your palm first!', 'error');
            return;
        }
        
        const showLoading = this.showLoading(true);
        
        const userData = {
            username: document.getElementById('regUsername').value.trim(),
            email: document.getElementById('regEmail').value.trim(),
            password: document.getElementById('regPassword').value,
            palm_image: this.regPalmImage
        };

        try {
            console.log('📤 Sending register request...');
            const response = await fetch(`${this.API_BASE}/api/register`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }

            const result = await response.json();
            console.log('✅ Register response:', result);
            
            if (result.success) {
                this.showAlert(result.message, 'success');
                this.resetForm('registerForm');
                setTimeout(() => showSection('login'), 1500);
                this.loadUsers();
            } else {
                this.showAlert(result.message || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('❌ Register error:', error);
            this.showAlert(`Network error: ${error.message}. Is backend running on port 8000?`, 'error');
        } finally {
            showLoading();
        }
    }

    // ✅ UPDATED LOGIN FUNCTION (PASTE HERE)
    async handleLogin(e) {
        e.preventDefault();
        
        if (!this.loginPalmImage) {
            this.showAlert('Please capture your palm first!', 'error');
            return;
        }
        
        const showLoading = this.showLoading(true);
        
        const userData = {
            username: document.getElementById('loginUsername').value.trim(),
            password: document.getElementById('loginPassword').value,
            palm_image: this.loginPalmImage
        };

        try {
            console.log('🔐 Sending login request...');
            const response = await fetch(`${this.API_BASE}/api/login`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }

            const result = await response.json();
            console.log('✅ Login response:', result);
            
            if (result.success) {
                this.showAlert(result.message, 'success');
                setTimeout(() => showSection('users'), 2000);
            } else {
                this.showAlert(result.message || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('❌ Login error:', error);
            this.showAlert(`Network error: ${error.message}`, 'error');
        } finally {
            showLoading();
        }
    }

    async loadUsers() {
        try {
            const response = await fetch(`${this.API_BASE}/api/users`);
            const users = await response.json();
            this.renderUsers(users);
        } catch (error) {
            console.error('Failed to load users:', error);
            document.getElementById('usersList').innerHTML = '<div class="user-card"><p>⚠️ Failed to load users</p></div>';
        }
    }

    renderUsers(users) {
        const container = document.getElementById('usersList');
        if (!users || !users.length) {
            container.innerHTML = '<div class="user-card"><p>No users registered yet.</p></div>';
            return;
        }

        container.innerHTML = users.map(user => `
            <div class="user-card">
                <div class="user-avatar">${user.username.charAt(0).toUpperCase()}</div>
                <div class="user-info">
                    <h4>${user.username}</h4>
                    <p>${user.email}</p>
                    <small>ID: ${user.id}</small>
                </div>
            </div>
        `).join('');
    }

    resetForm(formId) {
        document.getElementById(formId).reset();
        document.getElementById('regPalmPreview').innerHTML = '';
        document.getElementById('loginPalmPreview').innerHTML = '';
        this.regPalmImage = null;
        this.loginPalmImage = null;
    }

    showAlert(message, type = 'info') {
        const container = document.getElementById('alertContainer');
        const alert = document.createElement('div');
        alert.className = `alert ${type}`;
        alert.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i>
            ${message}
        `;
        container.appendChild(alert);
        setTimeout(() => alert.remove(), 5000);
    }

    showLoading(show = true) {
        const buttons = document.querySelectorAll('.btn-primary[type="submit"]');
        buttons.forEach(btn => {
            if (show) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            } else {
                btn.disabled = false;
                btn.innerHTML = '<span>Submit</span><div class="btn-shimmer"></div>';
            }
        });
    }

    animateStats() {
        const stats = document.querySelectorAll('.stat-number');
        stats.forEach(stat => {
            const target = parseFloat(stat.dataset.target);
            let current = 0;
            const increment = target / 100;
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                stat.textContent = current.toFixed(current > 10 ? 0 : 1);
            }, 30);
        });
    }
}

// Navigation function
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    document.getElementById(sectionId).classList.add('active');
    document.querySelector(`[onclick="showSection('${sectionId}')"]`).classList.add('active');
}

// Global app instance
const app = new PalmAuthApp();

// Save original button text & init
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎉 PalmAuth Frontend Loaded!');
    document.querySelectorAll('.btn-primary').forEach(btn => {
        btn.dataset.original = btn.innerHTML;
    });
});

// Cleanup camera
window.addEventListener('beforeunload', () => {
    if (app.stream) {
        app.stream.getTracks().forEach(track => track.stop());
    }
});