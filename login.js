/**
 * 登录注册模块 - 古风文言界面
 * 使用 localStorage 存储账号信息
 */

// 全局登录状态
let isLoggedIn = false;
let currentUser = null;

// 初始化登录系统
document.addEventListener('DOMContentLoaded', function() {
    initAuthSystem();
});

function initAuthSystem() {
    // 每次访问都显示登录界面，不自动登录
    isLoggedIn = false;
    currentUser = null;
    localStorage.removeItem('currentUser');
    
    showAuthOverlay();
    lockScene();
    
    // 绑定表单事件
    bindAuthEvents();
}

function bindAuthEvents() {
    // 登录表单提交
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // 注册表单提交
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

// 处理登录
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    
    // 验证输入
    if (!username || !password) {
        showAuthMessage('login', '请输入账号与密码', 'error');
        return;
    }
    
    // 从 localStorage 获取用户列表
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // 查找用户
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        // 登录成功
        isLoggedIn = true;
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        showAuthMessage('login', '登录成功，欢迎归来', 'success');
        
        // 延迟后隐藏蒙版
        setTimeout(() => {
            hideAuthOverlay();
            unlockScene();
        }, 1500);
    } else {
        showAuthMessage('login', '账号或密码有误，请重新输入', 'error');
    }
}

// 处理注册
function handleRegister(e) {
    e.preventDefault();
    
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    // 验证输入
    if (!username || !password) {
        showAuthMessage('register', '请输入账号与密码', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showAuthMessage('register', '两次输入的密码不一致', 'error');
        return;
    }
    
    if (password.length < 6) {
        showAuthMessage('register', '密码长度须至少六位', 'error');
        return;
    }
    
    // 从 localStorage 获取用户列表
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // 检查账号是否已存在
    if (users.some(u => u.username === username)) {
        showAuthMessage('register', '此账号已被注册，请更换', 'error');
        return;
    }
    
    // 创建新用户
    const newUser = {
        username: username,
        password: password,
        createdAt: new Date().toISOString()
    };
    
    // 保存用户
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showAuthMessage('register', '注册成功，请登录', 'success');
    
    // 延迟后切换到登录界面
    setTimeout(() => {
        switchAuthTab('login');
        // 填充用户名
        document.getElementById('login-username').value = username;
    }, 1500);
}

// 显示消息
function showAuthMessage(type, message, messageType) {
    const messageEl = document.getElementById(`${type}-message`);
    if (messageEl) {
        messageEl.textContent = message;
        messageEl.className = `auth-message ${messageType}`;
        
        // 3秒后自动隐藏
        setTimeout(() => {
            messageEl.className = 'auth-message';
            messageEl.textContent = '';
        }, 3000);
    }
}

// 切换登录/注册标签
function switchAuthTab(tab) {
    const loginSection = document.getElementById('login-section');
    const registerSection = document.getElementById('register-section');
    
    if (tab === 'login') {
        loginSection.classList.remove('hidden');
        registerSection.classList.add('hidden');
    } else {
        loginSection.classList.add('hidden');
        registerSection.classList.remove('hidden');
    }
    
    // 清除消息
    document.querySelectorAll('.auth-message').forEach(el => {
        el.className = 'auth-message';
        el.textContent = '';
    });
}

// 显示登录蒙版
function showAuthOverlay() {
    const overlay = document.getElementById('auth-overlay');
    if (overlay) {
        overlay.classList.remove('hidden');
    }
}

// 隐藏登录蒙版
function hideAuthOverlay() {
    const overlay = document.getElementById('auth-overlay');
    if (overlay) {
        overlay.classList.add('hidden');
    }
}

// 锁定场景（屏蔽3D交互）
function lockScene() {
    // 设置全局标志
    window.sceneLocked = true;
    
    // 禁用 canvas 交互
    const canvas = document.getElementById('canvas-container');
    if (canvas) {
        canvas.style.pointerEvents = 'none';
        canvas.style.opacity = '0.3';
    }
    
    // 弹窗的交互由CSS的.show类控制，不需要在这里设置
    
    console.log('场景已锁定，等待登录');
}

// 解锁场景（启用3D交互）
function unlockScene() {
    // 设置全局标志
    window.sceneLocked = false;
    
    // 启用 canvas 交互
    const canvas = document.getElementById('canvas-container');
    if (canvas) {
        canvas.style.pointerEvents = 'auto';
        canvas.style.opacity = '1';
    }
    
    // 弹窗的交互由CSS的.show类控制，不需要在这里设置
    
    console.log('场景已解锁，欢迎', currentUser ? currentUser.username : '访客');
}

// 退出登录
function logout() {
    isLoggedIn = false;
    currentUser = null;
    localStorage.removeItem('currentUser');
    
    showAuthOverlay();
    lockScene();
    
    // 清除表单
    document.getElementById('login-username').value = '';
    document.getElementById('login-password').value = '';
    
    console.log('已退出登录');
}

// 检查登录状态
function checkLoginStatus() {
    return isLoggedIn;
}

// 获取当前用户
function getCurrentUser() {
    return currentUser;
}

// 导出函数供其他模块使用
window.AuthSystem = {
    isLoggedIn: () => isLoggedIn,
    getCurrentUser: () => currentUser,
    logout: logout,
    checkLoginStatus: checkLoginStatus,
    showAuthOverlay: showAuthOverlay,
    hideAuthOverlay: hideAuthOverlay,
    switchAuthTab: switchAuthTab
};
