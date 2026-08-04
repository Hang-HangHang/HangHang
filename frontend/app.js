const API_BASE = '';

let selectedSubject = 'all';

const ROLE_MENU_MAP = {
    STUDENT: ['home', 'diagnosis', 'statistics', 'courses', 'quiz'],
    TEACHER: ['home', 'diagnosis', 'statistics', 'courses', 'quiz', 'exam'],
    ADMIN: ['home', 'diagnosis', 'statistics', 'courses', 'quiz', 'exam', 'users', 'system']
};

const ROLE_FEATURE_MAP = {
    STUDENT: {
        showExamSubmit: true,
        showProfile: true,
        showTrend: true,
        showCourseList: true,
        showDiagnosis: true,
        showChat: true
    },
    TEACHER: {
        showExamSubmit: false,
        showProfile: false,
        showTrend: false,
        showCourseList: true,
        showDiagnosis: true,
        showChat: true,
        showClassManage: true,
        showExamManage: true,
        showClassStats: true
    },
    ADMIN: {
        showExamSubmit: false,
        showProfile: false,
        showTrend: false,
        showCourseList: true,
        showDiagnosis: true,
        showChat: true,
        showClassManage: true,
        showExamManage: true,
        showClassStats: true,
        showUserManage: true,
        showSystemSettings: true
    }
};

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('login-tab-btn').addEventListener('click', function() {
        document.getElementById('login-form').style.display = 'block';
        document.getElementById('register-form').style.display = 'none';
        document.getElementById('login-tab-btn').classList.add('active');
        document.getElementById('register-tab-btn').classList.remove('active');
    });

    document.getElementById('register-tab-btn').addEventListener('click', function() {
        document.getElementById('login-form').style.display = 'none';
        document.getElementById('register-form').style.display = 'block';
        document.getElementById('register-tab-btn').classList.add('active');
        document.getElementById('login-tab-btn').classList.remove('active');
    });

    document.querySelectorAll('.sidebar-nav a, .nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const tabId = this.getAttribute('data-tab');
            
            if (['home', 'login'].includes(tabId)) {
                switchTab(tabId);
                return;
            }
            
            if (!isLoggedIn()) {
                alert('请先登录');
                switchTab('login');
                return;
            }
            
            if (!hasPermission(tabId)) {
                alert('您没有权限访问此功能');
                return;
            }
            
            switchTab(tabId);
        });
    });

    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            const user = JSON.parse(savedUser);
            if (user.name) {
                showUserInfo(user);
            } else if (user.data && user.data.name) {
                showUserInfo(user.data);
                localStorage.setItem('currentUser', JSON.stringify(user.data));
            }
        } catch (e) {
            localStorage.removeItem('currentUser');
        }
    }

    updateNavVisibility();
    loadOverviewStats();
    updateFeatureVisibility();
    
    if (isLoggedIn()) {
        const sidebar = document.getElementById('sidebar');
        if (sidebar && sidebar.style.display !== 'flex') {
            sidebar.style.display = 'flex';
            document.body.classList.remove('no-sidebar');
            document.body.classList.add('has-sidebar');
        }
    }
    
    initFloatingBallDrag();
});

function isLoggedIn() {
    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) return false;
    try {
        const user = JSON.parse(savedUser);
        return user && (user.name || user.username);
    } catch (e) {
        return false;
    }
}

function getCurrentUser() {
    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) return null;
    try {
        return JSON.parse(savedUser);
    } catch (e) {
        return null;
    }
}

function getCurrentUserId() {
    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) return null;
    try {
        const user = JSON.parse(savedUser);
        return user.userId || user.id || null;
    } catch (e) {
        return null;
    }
}

function getUserRole() {
    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) return null;
    try {
        const user = JSON.parse(savedUser);
        return user.role || null;
    } catch (e) {
        return null;
    }
}

function hasPermission(tabId) {
    const role = getUserRole();
    if (!role) return false;
    
    const allowedMenus = ROLE_MENU_MAP[role] || [];
    return allowedMenus.includes(tabId);
}

function updateNavVisibility() {
    const loggedIn = isLoggedIn();
    const role = getUserRole();
    
    document.querySelectorAll('.sidebar-nav a, .nav a').forEach(link => {
        const tabId = link.getAttribute('data-tab');
        
        if (tabId === 'home') {
            link.style.display = '';
        } else if (tabId === 'login') {
            link.style.display = loggedIn ? 'none' : '';
        } else if (loggedIn && role) {
            const allowedMenus = ROLE_MENU_MAP[role] || [];
            link.style.display = allowedMenus.includes(tabId) ? '' : 'none';
        } else {
            link.style.display = 'none';
        }
    });
    
    const sidebarUser = document.getElementById('sidebar-user');
    const sidebarAvatar = document.getElementById('sidebar-avatar');
    const sidebarUserName = document.getElementById('sidebar-user-name');
    const sidebarUserRole = document.getElementById('sidebar-user-role');
    
    if (sidebarUser) {
        sidebarUser.style.display = loggedIn ? 'flex' : 'none';
        if (loggedIn && role) {
            try {
                const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
                const name = user.name || user.username || '用户';
                const roleTextMap = { STUDENT: '学生', TEACHER: '教师', ADMIN: '管理员' };
                const roleText = roleTextMap[role] || role;
                
                if (sidebarAvatar) sidebarAvatar.textContent = (name.charAt(0) || 'U').toUpperCase();
                if (sidebarUserName) sidebarUserName.textContent = name;
                if (sidebarUserRole) sidebarUserRole.textContent = roleText;
            } catch (e) {}
        }
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggle = document.getElementById('sidebar-toggle');
    
    if (sidebar) {
        sidebar.classList.toggle('collapsed');
        toggle.textContent = sidebar.classList.contains('collapsed') ? '▶' : '◀';
    }
}

function updateFeatureVisibility() {
    const role = getUserRole();

    document.querySelectorAll('[data-role]').forEach(el => {
        const requiredRole = el.getAttribute('data-role');
        if (!requiredRole) return;
        const roles = requiredRole.split(',');
        el.style.display = (role && roles.includes(role)) ? '' : 'none';
    });

    document.querySelectorAll('[data-no-role]').forEach(el => {
        const excludedRoles = (el.getAttribute('data-no-role') || '').split(',');
        if (!role) {
            el.style.display = excludedRoles.includes('STUDENT') && excludedRoles.includes('TEACHER') && excludedRoles.includes('ADMIN') ? '' : 'none';
        } else {
            el.style.display = excludedRoles.includes(role) ? 'none' : '';
        }
    });
    
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        if (role) {
            sidebar.style.display = 'flex';
            document.body.classList.remove('no-sidebar');
            document.body.classList.add('has-sidebar');
        } else {
            sidebar.style.display = 'none';
            document.body.classList.add('no-sidebar');
            document.body.classList.remove('has-sidebar');
        }
    }
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    const targetTab = document.querySelector(`#${tabId}-tab`);
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    document.querySelectorAll('.sidebar-nav a, .nav a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-tab') === tabId) {
            link.classList.add('active');
        }
    });
    
    updateFeatureVisibility();
    
    if (tabId === 'home') {
        loadStudentDashboard();
        const user = getCurrentUser();
        if (user && (user.role === 'ADMIN' || user.role === 'TEACHER')) {
            loadOverviewStats();
            loadRealtimeStats();
            loadTeacherDashboard();
            startTeacherTodoRefresh();
            if (user.role === 'ADMIN') {
                startAdminStatsRefresh();
            }
        } else {
            stopTeacherTodoRefresh();
            stopAdminStatsRefresh();
        }
    } else if (tabId === 'courses') {
        stopTeacherTodoRefresh();
        stopAdminStatsRefresh();
        loadResources();
        const role = getUserRole();
        const uploadBtn = document.getElementById('upload-resource-btn');
        if (uploadBtn) {
            uploadBtn.style.display = (role === 'TEACHER' || role === 'ADMIN') ? 'inline-flex' : 'none';
        }
    } else if (tabId === 'quiz') {
        checkClassAndLoadQuiz();
        const user = getCurrentUser();
        if (user && (user.role === 'TEACHER' || user.role === 'ADMIN')) {
            loadTeacherClasses();
            loadTeacherExamCourses();
        }
    } else if (tabId === 'exam') {
        loadExamList();
        loadExamCourses();
        const user = getCurrentUser();
        if (user && (user.role === 'TEACHER' || user.role === 'ADMIN')) {
            loadTeacherClasses();
        }
    } else if (tabId === 'diagnosis') {
        loadDiagnosisData();
        const user = getCurrentUser();
        if (user && (user.role === 'TEACHER' || user.role === 'ADMIN')) {
            loadTeacherKnowledgeOverview();
            loadTeacherClassSuggestions();
        }
        if (user && user.role === 'ADMIN') {
            loadAdminKnowledgeHeatmap();
            loadAdminPlatformWarnings();
        }
    } else if (tabId === 'statistics') {
        loadStatistics();
        const user = getCurrentUser();
        if (user && user.role === 'ADMIN') {
            loadAdminStatistics();
        }
    } else if (tabId === 'profile') {
        loadProfilePage();
    } else if (tabId === 'users') {
        loadAdminUserList();
    }
}

function checkClassAndLoadQuiz() {
    const user = getCurrentUser();
    if (!user) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    if (user.role === 'STUDENT') {
        const hasClass = checkStudentHasClass();
        if (!hasClass) {
            alert('请先加入班级才能查看测验');
            switchTab('profile');
            return;
        }
    }
    loadQuizList();
}

function showRoleLogin(role) {
    switchTab('login');
    document.getElementById('reg-role').value = role.toUpperCase();
    document.querySelectorAll('.role-login-grid .feature-card').forEach(card => {
        card.classList.remove('is-selected');
    });
    const selected = document.querySelector(`.role-login-grid .role-${role}`);
    if (selected) {
        void selected.offsetWidth;
        selected.classList.add('is-selected');
        setTimeout(() => selected.classList.remove('is-selected'), 600);
    }
}

(function attachRoleCardGlow() {
    const cards = document.querySelectorAll('.role-login-grid .feature-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--x', x + '%');
            card.style.setProperty('--y', y + '%');
        });
        card.addEventListener('mouseleave', () => {
            card.style.setProperty('--x', '50%');
            card.style.setProperty('--y', '50%');
        });
    });
})();

async function login() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    if (!username || !password) {
        showAuthResult('error', '请输入用户名和密码');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        
        if (data.code === 200 && data.data) {
                localStorage.setItem('currentUser', JSON.stringify(data.data));
                
                showUserInfo(data.data);
                updateNavVisibility();
                
                const sidebar = document.getElementById('sidebar');
                if (sidebar) {
                    sidebar.style.display = 'flex';
                    document.body.classList.remove('no-sidebar');
                    document.body.classList.add('has-sidebar');
                }
                
                updateFeatureVisibility();
                switchTab('home');
                showAuthResult('success', '登录成功！');
                loadOverviewStats();
                loadStudentDashboard();
                
                if (data.data.role === 'TEACHER' || data.data.role === 'ADMIN') {
                    loadTeacherClasses();
                    loadTeacherDashboard();
                    loadRealtimeStats();
                }
        } else {
            showAuthResult('error', data.message || '登录失败');
        }
    } catch (error) {
        showAuthResult('error', '网络连接失败，请稍后重试');
    }
}

async function register() {
    const username = document.getElementById('reg-username').value;
    const password = document.getElementById('reg-password').value;
    const name = document.getElementById('reg-name').value;
    const role = document.getElementById('reg-role').value;
    
    if (!username || !password || !name) {
        showAuthResult('error', '请填写完整信息');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password, name, role })
        });

        const data = await response.json();
        
        if (response.ok) {
            showAuthResult('success', '注册成功！请登录');
            document.getElementById('login-tab-btn').click();
        } else {
            showAuthResult('error', data.message || '注册失败');
        }
    } catch (error) {
        showAuthResult('error', '网络连接失败，请稍后重试');
    }
}

function logout() {
    stopTeacherTodoRefresh();
    stopAdminStatsRefresh();
    localStorage.removeItem('currentUser');
    document.getElementById('user-info').style.display = 'none';
    updateNavVisibility();
    updateFeatureVisibility();
    switchTab('home');
}

function showUserInfo(user) {
    document.getElementById('user-avatar').textContent = user.name.charAt(0);
    document.getElementById('user-name').textContent = user.name;
    
    const badge = document.getElementById('role-badge');
    badge.textContent = getRoleName(user.role);
    badge.className = `role-badge role-${getRoleClass(user.role)}`;
    
    document.getElementById('user-info').style.display = 'flex';
}

function getRoleName(role) {
    switch(role) {
        case 'STUDENT': return '学生';
        case 'TEACHER': return '教师';
        case 'ADMIN': return '管理员';
        default: return role;
    }
}

function getRoleClass(role) {
    switch(role) {
        case 'STUDENT': return 'student';
        case 'TEACHER': return 'teacher';
        case 'ADMIN': return 'admin';
        default: return 'student';
    }
}

function showAuthResult(type, message) {
    const resultDiv = document.getElementById('auth-result');
    resultDiv.style.display = 'block';
    resultDiv.innerHTML = `<h3>${type === 'success' ? '✅' : '❌'} ${message}</h3>`;
    resultDiv.style.borderLeftColor = type === 'success' ? '#10b981' : '#ef4444';
    
    setTimeout(() => {
        resultDiv.style.display = 'none';
    }, 3000);
}

async function loadOverviewStats() {
    try {
        const response = await fetch(`${API_BASE}/api/statistics/overview`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            document.getElementById('stat-students').textContent = data.data.studentCount || '0';
            document.getElementById('stat-courses').textContent = data.data.courseCount || '0';
            document.getElementById('stat-exams').textContent = data.data.examCount || '0';
            document.getElementById('stat-accuracy').textContent = (data.data.avgAccuracy || 0) + '%';
            
            document.getElementById('stat-students-admin').textContent = data.data.studentCount || '0';
            document.getElementById('stat-teachers-admin').textContent = data.data.teacherCount || '0';
            document.getElementById('stat-courses-admin').textContent = data.data.courseCount || '0';
            document.getElementById('stat-exams-admin').textContent = data.data.totalExamCount || '0';
        }
    } catch (error) {
        console.error('Failed to load overview stats:', error);
    }
}

async function loadRealtimeStats() {
    try {
        const response = await fetch(`${API_BASE}/api/statistics/realtime`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            const activeUsersEl = document.getElementById('realtime-active-users');
            const todayExamsEl = document.getElementById('realtime-today-exams');
            const newUsersEl = document.getElementById('realtime-new-users');
            const aiChatsEl = document.getElementById('realtime-ai-chats');
            
            if (activeUsersEl) activeUsersEl.textContent = data.data.todayActiveUsers || '0';
            if (todayExamsEl) todayExamsEl.textContent = data.data.todayCompletedExams || '0';
            if (newUsersEl) newUsersEl.textContent = data.data.newUsersToday || '0';
            if (aiChatsEl) aiChatsEl.textContent = data.data.aiChatCount || '0';
        }
    } catch (error) {
        console.error('Failed to load realtime stats:', error);
    }
}

async function loadAdminStatistics() {
    try {
        const [overviewRes, subjectRes] = await Promise.all([
            fetch(`${API_BASE}/api/statistics/overview`),
            fetch(`${API_BASE}/api/statistics/subject-distribution`)
        ]);
        
        const overviewData = await overviewRes.json();
        const subjectData = await subjectRes.json();
        
        if (overviewData.code === 200 && overviewData.data) {
            const totalUsersEl = document.getElementById('admin-stat-total-users');
            const totalCoursesEl = document.getElementById('admin-stat-total-courses');
            const totalExamsEl = document.getElementById('admin-stat-total-exams');
            const avgAccuracyEl = document.getElementById('admin-stat-avg-accuracy');
            
            const totalUsers = (overviewData.data.studentCount || 0) + (overviewData.data.teacherCount || 0);
            if (totalUsersEl) totalUsersEl.textContent = totalUsers.toLocaleString();
            if (totalCoursesEl) totalCoursesEl.textContent = (overviewData.data.courseCount || 0).toLocaleString();
            if (totalExamsEl) totalExamsEl.textContent = (overviewData.data.totalExamCount || 0).toLocaleString();
            if (avgAccuracyEl) avgAccuracyEl.textContent = (overviewData.data.avgAccuracy || 0) + '%';
        }
        
        if (subjectData.code === 200 && subjectData.data) {
            const container = document.getElementById('admin-subject-distribution');
            if (container) {
                const subjects = subjectData.data;
                let html = '';
                subjects.forEach(subject => {
                    const percentage = subject.percentage || 0;
                    html += `
                        <div class="list-item">
                            <h4>${subject.subjectName}</h4>
                            <p>活跃用户：${subject.activeUsers} 人 · 占比：${percentage}%</p>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width:${percentage}%;"></div>
                            </div>
                        </div>
                    `;
                });
                container.innerHTML = html || '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无数据</div>';
            }
        }
    } catch (error) {
        console.error('Failed to load admin statistics:', error);
    }
}

async function loadAdminKnowledgeHeatmap() {
    const container = document.getElementById('admin-knowledge-heatmap');
    if (!container) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/statistics/knowledge-heatmap`);
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            let html = '';
            data.data.forEach(item => {
                const accuracy = item.accuracy || 0;
                html += `
                    <div class="list-item">
                        <h4>${item.name} · 全平台平均正确率</h4>
                        <p>平均正确率：${accuracy}% · 主要薄弱点：${item.weakPoint}</p>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width:${accuracy}%;"></div>
                        </div>
                    </div>
                `;
            });
            container.innerHTML = html;
        } else {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无数据</div>';
        }
    } catch (error) {
        console.error('Failed to load knowledge heatmap:', error);
        container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">加载失败</div>';
    }
}

async function loadAdminPlatformWarnings() {
    const container = document.getElementById('admin-platform-warnings');
    if (!container) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/statistics/platform-warnings`);
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            let html = '';
            data.data.forEach(item => {
                html += `
                    <div class="list-item">
                        <h4>📉 ${item.knowledgePoint}掌握度持续偏低</h4>
                        <p>全平台有 ${item.weakStudentPercentage}% 的学生在${item.knowledgePoint}上得分低于 70 分，${item.suggestion}。</p>
                    </div>
                `;
            });
            container.innerHTML = html;
        } else {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无预警</div>';
        }
    } catch (error) {
        console.error('Failed to load platform warnings:', error);
        container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">加载失败</div>';
    }
}

async function loadStudentDashboard() {
    if (!isLoggedIn()) return;
    
    const userId = getCurrentUserId();
    if (!userId) return;
    
    try {
        const [profileRes, examListRes, recordsRes] = await Promise.all([
            fetch(`${API_BASE}/api/statistics/profile?studentId=${userId}`),
            fetch(`${API_BASE}/api/exam/student/${userId}/exams`),
            fetch(`${API_BASE}/api/exam/student/${userId}/records`)
        ]);
        
        const profileData = await profileRes.json();
        const examListData = await examListRes.json();
        const recordsData = await recordsRes.json();
        
        if (profileData.code === 200 && profileData.data) {
            const profile = profileData.data;
            const correctRate = profile.correctRate || 0;
            
            const totalExams = examListData.code === 200 && examListData.data ? examListData.data.length : 0;
            const completedExamIds = recordsData.code === 200 && recordsData.data 
                ? [...new Set(recordsData.data.map(r => r.examId))] 
                : [];
            const completedExams = completedExamIds.length;
            const avgScore = Math.round(correctRate);
            
            document.getElementById('student-stat-pending').textContent = Math.max(0, totalExams - completedExams);
            document.getElementById('student-stat-completed').textContent = completedExams;
            document.getElementById('student-stat-score').textContent = avgScore;
            
            const streakDays = calculateLearningStreak(recordsData);
            document.getElementById('student-stat-streak').textContent = streakDays + '天';
            
            loadWeakPoints(userId);
        }
    } catch (error) {
        console.error('Failed to load student dashboard:', error);
    }
    
    await loadResources();
    const uploadBtn = document.getElementById('upload-resource-btn');
    if (uploadBtn) uploadBtn.style.display = 'none';
}

async function loadWeakPoints(studentId) {
    try {
        const response = await fetch(`${API_BASE}/api/report/analyze/${studentId}`);
        const data = await response.json();
        
        const container = document.getElementById('weak-points-container');
        if (!container) return;
        
        if (data.code === 200 && data.data && data.data.knowledgePointAnalysis && data.data.knowledgePointAnalysis.length > 0) {
            const allPoints = data.data.knowledgePointAnalysis;
            const weakPoints = allPoints
                .filter(kp => kp.accuracy < 80)
                .sort((a, b) => a.accuracy - b.accuracy)
                .slice(0, 3);
            
            if (weakPoints.length === 0) {
                container.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: var(--success-color);">🎉 太棒了！暂无薄弱知识点，继续保持！</div>';
                return;
            }
            
            container.innerHTML = weakPoints.map(kp => {
                const color = kp.accuracy < 60 ? 'var(--danger-color)' : kp.accuracy < 70 ? '#f87171' : 'var(--warning-color)';
                const colorEnd = kp.accuracy < 60 ? '#f87171' : kp.accuracy < 70 ? '#fca5a5' : '#fbbf24';
                return `
                    <div class="list-item">
                        <h4>${kp.knowledgePointName}</h4>
                        <p>掌握度：${Math.round(kp.accuracy)}%</p>
                        <div class="progress-bar"><div class="progress-fill" style="width: ${Math.round(kp.accuracy)}%; background: linear-gradient(135deg, ${color}, ${colorEnd});"></div></div>
                    </div>
                `;
            }).join('');
        } else {
            container.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: var(--text-secondary);">暂无知识点数据，请先完成测验</div>';
        }
    } catch (error) {
        console.error('Failed to load weak points:', error);
    }
}

function calculateLearningStreak(recordsData) {
    if (!recordsData || recordsData.code !== 200 || !recordsData.data || recordsData.data.length === 0) {
        return 0;
    }
    
    const dates = [...new Set(recordsData.data.map(r => {
        const createdAt = r.createdAt;
        if (createdAt) {
            return createdAt.split('T')[0];
        }
        return null;
    }).filter(Boolean))].sort().reverse();
    
    if (dates.length === 0) return 0;
    
    let streak = 1;
    for (let i = 0; i < dates.length - 1; i++) {
        const currentDate = new Date(dates[i]);
        const nextDate = new Date(dates[i + 1]);
        
        currentDate.setHours(0, 0, 0, 0);
        nextDate.setHours(0, 0, 0, 0);
        
        const diffDays = (currentDate - nextDate) / (1000 * 60 * 60 * 24);
        
        if (diffDays === 1) {
            streak++;
        } else {
            break;
        }
    }
    
    return streak;
}

function calculateDailyStatsData(recordsData) {
    const dailyCounts = [0, 0, 0, 0, 0, 0, 0];
    
    if (!recordsData || recordsData.code !== 200 || !recordsData.data || recordsData.data.length === 0) {
        return dailyCounts;
    }
    
    const now = new Date();
    const currentDay = now.getDay();
    const mondayOffset = currentDay === 0 ? 6 : currentDay - 1;
    
    const monday = new Date(now);
    monday.setDate(now.getDate() - mondayOffset);
    monday.setHours(0, 0, 0, 0);
    
    recordsData.data.forEach(record => {
        if (record.createdAt) {
            const recordDate = new Date(record.createdAt);
            recordDate.setHours(0, 0, 0, 0);
            
            const diffTime = recordDate - monday;
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays >= 0 && diffDays < 7) {
                dailyCounts[diffDays]++;
            }
        }
    });
    
    return dailyCounts;
}

function calculateDailyAccuracyData(recordsData) {
    const dailyStats = [
        { total: 0, correct: 0 },
        { total: 0, correct: 0 },
        { total: 0, correct: 0 },
        { total: 0, correct: 0 },
        { total: 0, correct: 0 },
        { total: 0, correct: 0 },
        { total: 0, correct: 0 }
    ];
    
    if (!recordsData || recordsData.code !== 200 || !recordsData.data || recordsData.data.length === 0) {
        return dailyStats.map(s => s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0);
    }
    
    const now = new Date();
    const currentDay = now.getDay();
    const mondayOffset = currentDay === 0 ? 6 : currentDay - 1;
    
    const monday = new Date(now);
    monday.setDate(now.getDate() - mondayOffset);
    monday.setHours(0, 0, 0, 0);
    
    recordsData.data.forEach(record => {
        if (record.createdAt) {
            const recordDate = new Date(record.createdAt);
            recordDate.setHours(0, 0, 0, 0);
            
            const diffTime = recordDate - monday;
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays >= 0 && diffDays < 7) {
                dailyStats[diffDays].total++;
                if (record.correct) {
                    dailyStats[diffDays].correct++;
                }
            }
        }
    });
    
    return dailyStats.map(s => s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0);
}

async function loadQuizList() {
    if (!isLoggedIn()) return;
    
    const user = getCurrentUser();
    const userId = getCurrentUserId();
    if (!userId) return;
    
    if (user.role === 'STUDENT' && !checkStudentHasClass()) {
        const quizSelect = document.getElementById('quiz-select');
        if (quizSelect) {
            quizSelect.innerHTML = '<option value="">请先加入班级</option>';
        }
        const historyList = document.getElementById('quiz-history-list');
        if (historyList) {
            historyList.innerHTML = '<div class="empty-state"><h3>请先在个人主页加入班级</h3></div>';
        }
        return;
    }
    
    try {
        const [examListRes, profileRes, recordsRes] = await Promise.all([
            fetch(`${API_BASE}/api/exam/student/${userId}/exams`),
            fetch(`${API_BASE}/api/statistics/profile?studentId=${userId}`),
            fetch(`${API_BASE}/api/exam/student/${userId}/records`)
        ]);
        
        const examListData = await examListRes.json();
        const profileData = await profileRes.json();
        const recordsData = await recordsRes.json();
        
        if (examListData.code === 200 && examListData.data) {
            const quizSelect = document.getElementById('quiz-select');
            quizSelect.innerHTML = '<option value="">请选择测验</option>';
            
            const completedExamIds = recordsData.code === 200 && recordsData.data 
                ? [...new Set(recordsData.data.map(r => r.examId))] 
                : [];
            
            examListData.data.forEach(exam => {
                if (!completedExamIds.includes(exam.id)) {
                    quizSelect.innerHTML += `<option value="${exam.id}">${exam.title}</option>`;
                }
            });
        }
        
        if (profileData.code === 200 && profileData.data) {
            const profile = profileData.data;
            const correctRate = profile.correctRate || 0;
            document.getElementById('quiz-stat-accuracy').textContent = correctRate + '%';
            document.getElementById('quiz-stat-score').textContent = Math.round(correctRate);
        }
        
        if (recordsData.code === 200 && recordsData.data) {
            const records = recordsData.data;
            const examIds = [...new Set(records.map(r => r.examId))];
            document.getElementById('quiz-stat-completed').textContent = examIds.length;
            
            const examMap = {};
            if (examListData.code === 200 && examListData.data) {
                examListData.data.forEach(exam => {
                    examMap[exam.id] = exam;
                });
            }
            
            let totalDuration = 0;
            let totalQuestions = 0;
            examIds.forEach(examId => {
                const exam = examMap[examId];
                const examRecords = records.filter(r => r.examId == examId);
                if (exam && exam.duration && examRecords.length > 0) {
                    totalDuration += exam.duration;
                    totalQuestions += examRecords.length;
                }
            });
            const avgTime = totalQuestions > 0 ? Math.round(totalDuration * 60 / totalQuestions) : 0;
            const avgTimeStr = avgTime >= 60 ? `${Math.floor(avgTime / 60)}min${avgTime % 60 > 0 ? avgTime % 60 + 's' : ''}` : `${avgTime}s`;
            document.getElementById('quiz-stat-time').textContent = avgTimeStr || '15min';
            
            const historyList = document.getElementById('quiz-history-list');
            historyList.innerHTML = '';
            
            if (records.length === 0) {
                historyList.innerHTML = '<div class="empty-state"><h3>暂无测验记录</h3></div>';
                return;
            }
            
            const examTitleMap = {};
            Object.entries(examMap).forEach(([id, exam]) => {
                examTitleMap[id] = exam.title;
            });
            
            const examRecordsMap = {};
            records.forEach(record => {
                if (!examRecordsMap[record.examId]) {
                    examRecordsMap[record.examId] = [];
                }
                examRecordsMap[record.examId].push(record);
            });
            
            Object.entries(examRecordsMap).forEach(([examId, examRecords]) => {
                const total = examRecords.length;
                const correct = examRecords.filter(r => r.correct).length;
                const accuracy = Math.round((correct / total) * 100);
                const score = accuracy;
                const examTitle = examTitleMap[examId] || `测验 ${examId}`;
                
                historyList.innerHTML += `
                    <div class="list-item">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <h4>${examTitle}</h4>
                                <p>正确率：${accuracy}% | 完成时间：${new Date().toLocaleDateString()}</p>
                            </div>
                            <div style="display: flex; align-items: center; gap: 0.75rem;">
                                <span class="tag ${score >= 80 ? 'tag-success' : score >= 60 ? 'tag-warning' : 'tag-danger'}">得分：${score}分</span>
                                <button class="btn btn-sm btn-primary" onclick="viewExamHistoryDetail(${examId})">查看详情</button>
                            </div>
                        </div>
                    </div>
                `;
            });
        }
    } catch (error) {
        console.error('Failed to load quiz list:', error);
    }
}

async function loadExamList() {
    if (!isLoggedIn()) return;
    
    const userId = getCurrentUserId();
    if (!userId) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/exam/teacher/${userId}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            const examList = document.getElementById('exam-list');
            examList.innerHTML = '';
            data.data.forEach(exam => {
                examList.innerHTML += `
                    <div class="list-item" style="display:flex;justify-content:space-between;align-items:center;">
                        <div>
                            <h4>${exam.title}</h4>
                            <p>${exam.description || '暂无描述'}</p>
                        </div>
                        <div style="display:flex;gap:0.5rem;">
                            <button class="btn btn-sm btn-primary" onclick="editExam(${exam.id})">编辑</button>
                            <button class="btn btn-sm" onclick="viewExamQuestions(${exam.id})">查看题目</button>
                        </div>
                    </div>
                `;
            });
        }
    } catch (error) {
        console.error('Failed to load exam list:', error);
    }
}

function selectSubject(subject) {
    selectedSubject = subject;
    
    const buttons = document.querySelectorAll('.subject-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    const activeBtn = document.querySelector(`[data-subject="${subject}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
    
    loadDiagnosisData();
}

async function runDiagnosis() {
    const userId = getCurrentUserId();
    if (!userId) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const diagnosisResultDiv = document.getElementById('diagnosis-result');
    diagnosisResultDiv.style.display = 'block';
    document.getElementById('diagnosis-content').innerHTML = '🔄 正在进行AI诊断分析...';
    
    try {
        let url = `${API_BASE}/api/report/analyze/${userId}`;
        if (selectedSubject !== 'all') {
            url = `${API_BASE}/api/report/analyze/${userId}/subject/${encodeURIComponent(selectedSubject)}`;
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            const analysis = data.data;
            let content = '';
            
            if (analysis.hasData) {
                content = `## 📊 诊断分析报告\n\n`;
                content += `### 🎯 整体评估\n\n`;
                content += `综合正确率：${analysis.accuracy || 0}%\n\n`;
                
                if (analysis.knowledgePointAnalysis && analysis.knowledgePointAnalysis.length > 0) {
                    content += `### 📚 知识点掌握详情\n\n`;
                    analysis.knowledgePointAnalysis.forEach(kp => {
                        const level = kp.accuracy >= 80 ? '优秀' : kp.accuracy >= 60 ? '良好' : '薄弱';
                        content += `• **${kp.knowledgePointName}**：掌握度 ${kp.accuracy}%（${level}）\n\n`;
                    });
                }
                
                if (analysis.aiSuggestion && analysis.aiSuggestion.trim()) {
                    content += `### 💡 AI学习建议\n\n`;
                    content += analysis.aiSuggestion.trim();
                }
                
                content += `\n\n---\n`;
                content += `诊断时间：${new Date().toLocaleString('zh-CN')}`;
            } else {
                content = `您还没参加任何测验，暂时无法进行诊断分析。\n\n请先参加一些测验，系统将基于您的答题记录为您提供个性化的学习建议。`;
            }
            
            document.getElementById('diagnosis-content').innerHTML = content.replace(/\n/g, '<br>');
        } else {
            document.getElementById('diagnosis-content').innerHTML = '❌ 诊断失败：' + (data.message || '未知错误');
        }
    } catch (error) {
        console.error('Diagnosis failed:', error);
        document.getElementById('diagnosis-content').innerHTML = '❌ 网络连接失败，请稍后重试';
    }
}

function selectExamSubject(subject) {
    document.getElementById('exam-subject').value = subject;
    
    const buttons = document.querySelectorAll('.subject-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    const activeBtn = document.querySelector(`[data-subject="${subject}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
    
    const courseSelect = document.getElementById('exam-course');
    courseSelect.innerHTML = '<option value="">请选择课程</option>';
    
    fetch(`${API_BASE}/api/course/list`)
        .then(response => response.json())
        .then(data => {
            if (data.code === 200 && data.data) {
                data.data.forEach(course => {
                    if (course.name.includes(subject)) {
                        const option = document.createElement('option');
                        option.value = course.id;
                        option.textContent = course.name;
                        courseSelect.appendChild(option);
                    }
                });
            }
        })
        .catch(error => console.error('Failed to load courses:', error));
}

async function loadDiagnosisData() {
    if (!isLoggedIn()) {
        document.getElementById('diagnosis-result').innerHTML = '<div class="empty-state"><h3>请先登录</h3></div>';
        document.getElementById('knowledge-progress').innerHTML = '<div class="empty-state"><h3>请先登录</h3></div>';
        return;
    }
    
    const userId = getCurrentUserId();
    if (!userId) {
        document.getElementById('diagnosis-result').innerHTML = '<div class="empty-state"><h3>用户信息异常</h3></div>';
        document.getElementById('knowledge-progress').innerHTML = '<div class="empty-state"><h3>用户信息异常</h3></div>';
        return;
    }
    
    const generateBtn = document.getElementById('generate-report-btn');
    if (generateBtn) {
        generateBtn.style.display = 'block';
    }
    
    const diagnosisResultDiv = document.getElementById('diagnosis-result');
    diagnosisResultDiv.style.display = 'block';
    diagnosisResultDiv.innerHTML = '<div style="text-align:center;padding:2rem;"><div style="font-size:2rem;margin-bottom:1rem;">🔄</div><p>正在加载诊断数据...</p></div>';
    
    try {
        console.log('Loading diagnosis data for user:', userId, 'subject:', selectedSubject);
        
        const [recordsRes, examsRes] = await Promise.all([
            fetch(`${API_BASE}/api/exam/student/${userId}/records`),
            fetch(`${API_BASE}/api/exam/student/${userId}/exams`)
        ]);
        
        console.log('API responses received:', recordsRes.status, examsRes.status);
        
        const recordsData = await recordsRes.json();
        const examsData = await examsRes.json();
        
        console.log('Records data:', recordsData);
        console.log('Exams data:', examsData);
        
        if (recordsData.code === 200 && recordsData.data && recordsData.data.length > 0) {
            const examMap = new Map();
            if (examsData.code === 200 && examsData.data) {
                examsData.data.forEach(exam => {
                    examMap.set(exam.id, exam);
                    console.log('Exam mapped:', exam.id, exam.title, exam.subjectName);
                });
            }
            
            let filteredRecords = recordsData.data;
            if (selectedSubject !== 'all') {
                console.log('Filtering by subject:', selectedSubject);
                filteredRecords = recordsData.data.filter(record => {
                    const exam = examMap.get(record.examId);
                    const matches = exam && exam.subjectName === selectedSubject;
                    console.log('Record examId:', record.examId, 'exam:', exam ? exam.title : 'not found', 'subjectName:', exam ? exam.subjectName : 'N/A', 'matches:', matches);
                    return matches;
                });
            }
            
            console.log('Filtered records count:', filteredRecords.length);
            
            if (filteredRecords.length === 0) {
                const subjectName = selectedSubject === 'all' ? '' : selectedSubject;
                diagnosisResultDiv.innerHTML = `<div class="empty-state"><h3>您还没参加${subjectName}学科的任何测验</h3></div>`;
                document.getElementById('knowledge-progress').innerHTML = `<div class="empty-state"><h3>您还没参加${subjectName}学科的任何测验</h3></div>`;
                return;
            }
            
            const totalQuestions = filteredRecords.length;
            const correctCount = filteredRecords.filter(r => r.correct).length;
            const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
            
            diagnosisResultDiv.innerHTML = `
                <div style="margin-bottom: 1.5rem;">
                    <h3 style="margin-bottom: 1rem;">📊 实时学习分析</h3>
                    <div class="grid-2" style="margin-bottom: 1.5rem;">
                        <div class="stat-card">
                            <div class="icon">📝</div>
                            <div class="number">${totalQuestions}</div>
                            <div class="label">总答题数</div>
                        </div>
                        <div class="stat-card">
                            <div class="icon">✅</div>
                            <div class="number">${correctCount}</div>
                            <div class="label">正确数</div>
                        </div>
                        <div class="stat-card">
                            <div class="icon">🎯</div>
                            <div class="number">${accuracy}%</div>
                            <div class="label">正确率</div>
                        </div>
                    </div>
                </div>
                <div style="margin-bottom: 1.5rem;">
                    <h3 style="margin-bottom: 1rem;">📚 测验记录</h3>
                    <div id="exam-records-display"></div>
                </div>
            `;
            
            displayExamRecordsForDiagnosis(filteredRecords, examMap);
            loadExamOptionsForReport();
            loadKnowledgeProgress(filteredRecords, examMap);
        } else if (recordsData.code === 200 && (!recordsData.data || recordsData.data.length === 0)) {
            diagnosisResultDiv.innerHTML = '<div class="empty-state"><h3>您还没参加任何测验</h3></div>';
            document.getElementById('knowledge-progress').innerHTML = '<div class="empty-state"><h3>您还没参加任何测验</h3></div>';
        } else {
            console.error('API error:', recordsData.message);
            diagnosisResultDiv.innerHTML = `<div class="empty-state"><h3>加载数据失败: ${recordsData.message || '未知错误'}</h3></div>`;
            document.getElementById('knowledge-progress').innerHTML = `<div class="empty-state"><h3>加载数据失败</h3></div>`;
        }
    } catch (error) {
        console.error('Failed to load diagnosis data:', error);
        diagnosisResultDiv.innerHTML = '<div class="empty-state"><h3>网络连接失败，请检查后端服务是否运行</h3></div>';
        document.getElementById('knowledge-progress').innerHTML = '<div class="empty-state"><h3>网络连接失败</h3></div>';
    }
}

function displayExamRecordsForDiagnosis(records, examMap) {
    const examRecordsMap = {};
    records.forEach(record => {
        if (!examRecordsMap[record.examId]) {
            examRecordsMap[record.examId] = [];
        }
        examRecordsMap[record.examId].push(record);
    });
    
    const displayDiv = document.getElementById('exam-records-display');
    let html = '';
    
    Object.entries(examRecordsMap).forEach(([examId, examRecords]) => {
        const exam = examMap.get(parseInt(examId));
        const examTitle = exam ? exam.title : `测验 ${examId}`;
        const subjectName = exam ? exam.subjectName : '未分类';
        const total = examRecords.length;
        const correct = examRecords.filter(r => r.correct).length;
        const accuracy = Math.round((correct / total) * 100);
        const accuracyColor = accuracy >= 80 ? '#10b981' : accuracy >= 60 ? '#f59e0b' : '#ef4444';
        
        html += `
            <div class="list-item" style="padding:1rem;margin-bottom:0.75rem;background:var(--bg-secondary);border-radius:0.5rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
                    <div>
                        <h4 style="font-weight:500;">${examTitle}</h4>
                        <span class="tag tag-secondary">${subjectName}</span>
                    </div>
                    <span class="tag" style="background:${accuracyColor}20;color:${accuracyColor}">${accuracy}%</span>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:0.85rem;color:var(--text-secondary);">
                    <span>答题: ${total}题</span>
                    <span>正确: ${correct}题</span>
                    <span>正确率: ${accuracy}%</span>
                </div>
                <div class="progress-bar" style="margin-top:0.5rem;height:6px;">
                    <div class="progress-fill" style="width:${accuracy}%;background:${accuracyColor};"></div>
                </div>
            </div>
        `;
    });
    
    displayDiv.innerHTML = html;
}

function loadKnowledgeProgress(records, examMap) {
    const knowledgePoints = {};
    
    records.forEach(record => {
        const kpName = record.knowledgePointName || '未关联知识点';
        if (!knowledgePoints[kpName]) {
            knowledgePoints[kpName] = { total: 0, correct: 0 };
        }
        knowledgePoints[kpName].total++;
        if (record.correct) {
            knowledgePoints[kpName].correct++;
        }
    });
    
    const progressDiv = document.getElementById('knowledge-progress');
    let html = '';
    
    Object.entries(knowledgePoints).forEach(([kpName, stats]) => {
        const accuracy = Math.round((stats.correct / stats.total) * 100);
        const level = accuracy >= 80 ? '优秀' : accuracy >= 60 ? '良好' : '薄弱';
        const levelColor = accuracy >= 80 ? '#10b981' : accuracy >= 60 ? '#f59e0b' : '#ef4444';
        
        html += `
            <div class="list-item">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <h4>${kpName}</h4>
                    <span class="tag" style="background:${levelColor}20;color:${levelColor}">${level} ${accuracy}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${accuracy}%;background:linear-gradient(135deg, ${levelColor}, ${levelColor}cc);"></div>
                </div>
            </div>
        `;
    });
    
    progressDiv.innerHTML = html || '<div class="empty-state"><h3>暂无知识点数据</h3></div>';
}

async function loadStatistics() {
    if (!isLoggedIn()) return;
    
    const userId = getCurrentUserId();
    if (!userId) return;
    
    const user = getCurrentUser();
    const role = user ? user.role : null;
    
    try {
        const chartDiv = document.getElementById('stats-chart');
        const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        
        if (role === 'STUDENT') {
            const [profileRes, recordsRes] = await Promise.all([
                fetch(`${API_BASE}/api/statistics/profile?studentId=${userId}`),
                fetch(`${API_BASE}/api/exam/student/${userId}/records`)
            ]);
            
            const profileData = await profileRes.json();
            const recordsData = await recordsRes.json();
            
            if (profileData.code === 200 && profileData.data) {
                const profile = profileData.data;
                const correctRate = Math.round(profile.correctRate || 0);
                const totalQuestions = recordsData.code === 200 && recordsData.data ? recordsData.data.length : 0;
                
                document.getElementById('stats-accuracy').textContent = correctRate + '%';
                document.getElementById('stats-total').textContent = totalQuestions;
                
                let weakCount = 0;
                const weakPoints = [];
                
                if (recordsData.code === 200 && recordsData.data && recordsData.data.length > 0) {
                    const knowledgePoints = {};
                    recordsData.data.forEach(record => {
                        const kpName = record.knowledgePointName || '未关联知识点';
                        if (!knowledgePoints[kpName]) {
                            knowledgePoints[kpName] = { total: 0, correct: 0 };
                        }
                        knowledgePoints[kpName].total++;
                        if (record.correct) {
                            knowledgePoints[kpName].correct++;
                        }
                    });
                    
                    Object.entries(knowledgePoints).forEach(([name, stats]) => {
                        const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
                        if (accuracy < 70) {
                            weakCount++;
                            weakPoints.push({ name, accuracy });
                        }
                    });
                    
                    weakPoints.sort((a, b) => a.accuracy - b.accuracy);
                }
                
                document.getElementById('stats-weak').textContent = weakCount;
                
                const streakDays = calculateLearningStreak(recordsData);
                document.getElementById('stats-streak').textContent = streakDays + '天';
                
                const weakList = document.getElementById('stats-weak-list');
                if (weakPoints.length === 0) {
                    weakList.innerHTML = '<div class="empty-state"><h3>暂无薄弱知识点</h3></div>';
                } else {
                    weakList.innerHTML = '';
                    weakPoints.slice(0, 3).forEach(kp => {
                        const color = kp.accuracy < 60 ? '#ef4444' : '#f59e0b';
                        weakList.innerHTML += `
                            <div style="padding: 1rem; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 0.5rem;">
                                <h4 style="margin: 0 0 0.25rem 0;">⚠️ ${kp.name}</h4>
                                <p style="margin: 0 0 0.5rem 0; font-size: 0.85rem; color: #6b7280;">掌握度：${kp.accuracy}%</p>
                                <div style="height: 8px; background: #f3f4f6; border-radius: 4px; overflow: hidden; margin: 0;">
                                    <div style="height: 100%; width: ${kp.accuracy}%; background: linear-gradient(135deg, ${color}, ${color}cc); border-radius: 4px; transition: width 0.5s ease;"></div>
                                </div>
                            </div>
                        `;
                    });
                }
                
                chartDiv.innerHTML = '';
                const dailyAccuracy = calculateDailyAccuracyData(recordsData);
                const chartHeight = 180;
                days.forEach((day, index) => {
                    const accuracy = dailyAccuracy[index] || 0;
                    const barHeight = Math.max(8, (accuracy / 100) * chartHeight);
                    const barColor = accuracy >= 80 ? '#10b981' : accuracy >= 60 ? '#f59e0b' : '#ef4444';
                    chartDiv.innerHTML += `
                        <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                            <div style="width: 50px; background: linear-gradient(135deg, ${barColor}, ${barColor}cc); border-radius: var(--radius-sm); height: ${barHeight}px;">
                                <div style="text-align:center;font-size:0.75rem;color:white;padding-top:4px;">${accuracy}%</div>
                            </div>
                            <span style="font-size: 0.8rem; color: var(--text-secondary);">${day}</span>
                        </div>
                    `;
                });
            } else {
                document.getElementById('stats-accuracy').textContent = '--';
                document.getElementById('stats-total').textContent = '--';
                document.getElementById('stats-weak').textContent = '--';
                document.getElementById('stats-streak').textContent = '--';
                document.getElementById('stats-weak-list').innerHTML = '<div class="empty-state"><h3>暂无薄弱知识点</h3></div>';
                
                chartDiv.innerHTML = '';
                days.forEach(day => {
                    chartDiv.innerHTML += `
                        <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                            <div style="width: 50px; background: #e5e7eb; border-radius: var(--radius-sm); height: 10%;"></div>
                            <span style="font-size: 0.8rem; color: var(--text-secondary);">${day}</span>
                        </div>
                    `;
                });
            }
            return;
        }
        
        const [realtimeRes, analysisRes] = await Promise.all([
            fetch(`${API_BASE}/api/report/realtime/${userId}`),
            fetch(`${API_BASE}/api/report/analyze/${userId}`)
        ]);
        
        const realtimeData = await realtimeRes.json();
        const analysisData = await analysisRes.json();
        
        if (realtimeData.code === 200 && realtimeData.data) {
            const data = realtimeData.data;
            
            if (data.status === 'no_data') {
                document.getElementById('stats-accuracy').textContent = '--';
                document.getElementById('stats-total').textContent = '--';
                document.getElementById('stats-weak').textContent = '--';
                document.getElementById('stats-streak').textContent = '--';
                
                chartDiv.innerHTML = '';
                days.forEach(day => {
                    chartDiv.innerHTML += `
                        <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                            <div style="width: 50px; background: #e5e7eb; border-radius: var(--radius-sm); height: 10%;"></div>
                            <span style="font-size: 0.8rem; color: var(--text-secondary);">${day}</span>
                        </div>
                    `;
                });
            } else {
                document.getElementById('stats-accuracy').textContent = data.accuracy + '%';
                document.getElementById('stats-total').textContent = data.totalQuestions;
                
                let weakCount = 0;
                if (data.knowledgePoints) {
                    weakCount = data.knowledgePoints.filter(kp => kp.accuracy < 70).length;
                }
                document.getElementById('stats-weak').textContent = weakCount;
                document.getElementById('stats-streak').textContent = '1天';
                
                chartDiv.innerHTML = '';
                days.forEach((day, index) => {
                    const height = 30 + Math.random() * 70;
                    chartDiv.innerHTML += `
                        <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                            <div style="width: 50px; background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); border-radius: var(--radius-sm); height: ${height}%;"></div>
                            <span style="font-size: 0.8rem; color: var(--text-secondary);">${day}</span>
                        </div>
                    `;
                });
            }
        } else {
            document.getElementById('stats-accuracy').textContent = '--';
            document.getElementById('stats-total').textContent = '--';
            document.getElementById('stats-weak').textContent = '--';
            document.getElementById('stats-streak').textContent = '--';
            
            chartDiv.innerHTML = '';
            days.forEach(day => {
                chartDiv.innerHTML += `
                    <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                        <div style="width: 50px; background: #e5e7eb; border-radius: var(--radius-sm); height: 10%;"></div>
                        <span style="font-size: 0.8rem; color: var(--text-secondary);">${day}</span>
                    </div>
                `;
            });
        }
        
        if (analysisData.code === 200 && analysisData.data) {
            const data = analysisData.data;
            
            const weakList = document.getElementById('stats-weak-list');
            weakList.innerHTML = '';
            
            if (data.hasData && data.knowledgePointAnalysis) {
                const weakPoints = data.knowledgePointAnalysis.filter(kp => kp.accuracy < 70).slice(0, 3);
                
                if (weakPoints.length === 0) {
                    weakList.innerHTML = '<div class="empty-state"><h3>暂无薄弱知识点</h3></div>';
                } else {
                    weakPoints.forEach(kp => {
                        const color = kp.accuracy < 60 ? 'var(--danger-color)' : 'var(--warning-color)';
                        weakList.innerHTML += `
                            <div class="list-item">
                                <h4>⚠️ ${kp.knowledgePointName}</h4>
                                <p>掌握度：${kp.accuracy}%</p>
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${kp.accuracy}%; background: linear-gradient(135deg, ${color}, ${color}cc);"></div>
                                </div>
                            </div>
                        `;
                    });
                }
            } else {
                weakList.innerHTML = '<div class="empty-state"><h3>暂无薄弱知识点</h3></div>';
            }
            
            const suggestionsList = document.getElementById('suggestions-list');
            suggestionsList.innerHTML = '';
            
            if (data.hasData && data.aiSuggestion && data.aiSuggestion.trim()) {
                let cleanedSuggestion = data.aiSuggestion
                    .replace(/【|】/g, '')
                    .replace(/---+/g, '')
                    .replace(/====+/g, '')
                    .replace(/\*\*/g, '')
                    .replace(/`/g, '')
                    .replace(/(#+)\s*/g, '')
                    .replace(/\n{3,}/g, '\n\n')
                    .trim();
                
                const seenLines = new Set();
                const lines = cleanedSuggestion.split('\n').filter(line => {
                    const trimmed = line.trim();
                    if (!trimmed || seenLines.has(trimmed)) return false;
                    if (trimmed.length < 5) return false;
                    if (trimmed.includes('你好') && trimmed.includes('教育分析师')) return false;
                    if (trimmed.includes('学习分析报告')) return false;
                    if (trimmed.includes('整体学习情况评价')) return false;
                    seenLines.add(trimmed);
                    return true;
                });
                
                let suggestionItems = [];
                
                lines.forEach(line => {
                    if (line.startsWith('1.') || line.startsWith('2.') || line.startsWith('3.') || line.startsWith('4.') || line.startsWith('5.')) {
                        const content = line.replace(/^\d+\.\s*/, '').trim();
                        if (content && content.length > 5) {
                            suggestionItems.push(`<div class="list-item"><h4>📌 ${content}</h4></div>`);
                        }
                    } else if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ') || line.startsWith('  - ') || line.startsWith('  • ')) {
                        const content = line.replace(/^\s*[-•*]\s*/, '').trim();
                        if (content && content.length > 5) {
                            suggestionItems.push(`<div class="list-item" style="padding-left: 1rem;"><p>✓ ${content}</p></div>`);
                        }
                    } else if (line.includes('建议') || line.includes('推荐') || line.includes('学习') || line.includes('练习') || line.includes('复习') || line.includes('提高') || line.includes('加强') || line.includes('巩固')) {
                        if (line.length > 8 && line.length < 150) {
                            suggestionItems.push(`<div class="list-item"><h4>💡 ${line.trim()}</h4></div>`);
                        }
                    }
                });
                
                if (suggestionItems.length > 0) {
                    suggestionsList.innerHTML = suggestionItems.slice(0, 5).join('');
                } else {
                    const paragraphs = cleanedSuggestion.split('\n\n').filter(p => p.trim().length > 20);
                    if (paragraphs.length > 0) {
                        const validParagraphs = paragraphs.filter(p => !p.includes('你好') && !p.includes('教育分析师') && !p.includes('学习分析报告'));
                        const displayText = validParagraphs.length > 0 ? validParagraphs[0] : paragraphs[0];
                        suggestionsList.innerHTML = `<div class="list-item"><p>${displayText.substring(0, 200)}${displayText.length > 200 ? '...' : ''}</p></div>`;
                    } else {
                        suggestionsList.innerHTML = `<div class="list-item"><p>${cleanedSuggestion.substring(0, 200)}${cleanedSuggestion.length > 200 ? '...' : ''}</p></div>`;
                    }
                }
            } else {
                const defaultSuggestions = [
                    '🎯 建议每天完成10道练习题',
                    '📚 复习错题本中的题目',
                    '💡 观看相关知识点的教学视频',
                    '✅ 定期进行自我测验'
                ];
                suggestionsList.innerHTML = defaultSuggestions.map(s => 
                    `<div class="list-item"><h4>${s}</h4></div>`
                ).join('');
            }
        } else {
            document.getElementById('stats-weak-list').innerHTML = '<div class="empty-state"><h3>暂无薄弱知识点</h3></div>';
            document.getElementById('suggestions-list').innerHTML = '<div class="empty-state"><h3>暂无学习建议</h3></div>';
        }
    } catch (error) {
        console.error('Failed to load statistics:', error);
        
        const chartDiv = document.getElementById('stats-chart');
        chartDiv.innerHTML = '';
        const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        days.forEach(day => {
            chartDiv.innerHTML += `
                <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                    <div style="width: 50px; background: #e5e7eb; border-radius: var(--radius-sm); height: 10%;"></div>
                    <span style="font-size: 0.8rem; color: var(--text-secondary);">${day}</span>
                </div>
            `;
        });
    }
}

function displayDiagnosisResult(data) {
    if (data.status === 'no_data' || (!data.totalQuestions && !data.totalAnswered)) {
        document.getElementById('diagnosis-result').innerHTML = '<div class="empty-state"><h3>暂无答题记录</h3></div>';
        document.getElementById('knowledge-progress').innerHTML = '<div class="empty-state"><h3>暂无答题记录</h3></div>';
        return;
    }
    
    const totalQuestions = data.totalQuestions || data.totalAnswered || 0;
    const correctCount = data.correctCount || data.totalCorrect || 0;
    const accuracy = data.accuracy || data.correctRate || ((totalQuestions > 0) ? Math.round((correctCount / totalQuestions) * 100) : 0);
    
    const resultDiv = document.getElementById('diagnosis-result');
    resultDiv.innerHTML = `
        <div style="margin-bottom: 1.5rem;">
            <h3 style="margin-bottom: 1rem;">📊 实时学习分析</h3>
            <div class="grid-2" style="margin-bottom: 1.5rem;">
                <div class="stat-card">
                    <div class="icon">📝</div>
                    <div class="number">${totalQuestions}</div>
                    <div class="label">总答题数</div>
                </div>
                <div class="stat-card">
                    <div class="icon">✅</div>
                    <div class="number">${correctCount}</div>
                    <div class="label">正确数</div>
                </div>
                <div class="stat-card">
                    <div class="icon">🎯</div>
                    <div class="number">${accuracy}%</div>
                    <div class="label">正确率</div>
                </div>
            </div>
            
            <h3 style="margin-bottom: 1rem;">📚 知识点掌握情况</h3>
            <div id="kp-analysis-list"></div>
        </div>
    `;
    
    const kpList = document.getElementById('kp-analysis-list');
    kpList.innerHTML = '';
    
    const knowledgeProgress = document.getElementById('knowledge-progress');
    knowledgeProgress.innerHTML = '';
    
    if (data.knowledgePoints && data.knowledgePoints.length > 0) {
        const levelColors = {
            '优秀': '#10b981',
            '良好': '#3b82f6',
            '中等': '#f59e0b',
            '及格': '#f97316',
            '薄弱': '#ef4444'
        };
        
        const levelTags = {
            '优秀': 'tag-success',
            '良好': 'tag-primary',
            '中等': 'tag-warning',
            '及格': 'tag-warning',
            '薄弱': 'tag-danger'
        };
        
        data.knowledgePoints.forEach(kp => {
            kpList.innerHTML += `
                <div class="list-item">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
                        <h4>${kp.knowledgePointName}</h4>
                        <span class="tag" style="background:${levelColors[kp.level] || '#6b7280'}20;color:${levelColors[kp.level] || '#6b7280'}">${kp.level}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;font-size:0.85rem;color:var(--text-secondary);margin-bottom:0.5rem;">
                        <span>已答: ${kp.totalAnswered}题</span>
                        <span>正确: ${kp.correctCount}题</span>
                        <span>正确率: ${kp.accuracy}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width:${kp.accuracy}%;background:linear-gradient(135deg, ${levelColors[kp.level] || '#6366f1'}, ${levelColors[kp.level] || '#8b5cf6'});"></div>
                    </div>
                </div>
            `;
            
            knowledgeProgress.innerHTML += `
                <div class="list-item">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <h4>${kp.knowledgePointName}</h4>
                        <span class="tag ${levelTags[kp.level] || 'tag-secondary'}">${kp.level} ${kp.accuracy}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${kp.accuracy}%;"></div>
                    </div>
                </div>
            `;
        });
    } else {
        kpList.innerHTML = '<div class="empty-state"><h3>暂无知识点数据</h3></div>';
        knowledgeProgress.innerHTML = '<div class="empty-state"><h3>暂无知识点数据</h3></div>';
    }
    
    resultDiv.style.display = 'block';
}

function displayExamRecords(data) {
    const examListDiv = document.getElementById('exam-records-list');
    
    if (!data.hasData) {
        examListDiv.innerHTML = '<div class="empty-state"><h3>暂无测验记录</h3></div>';
        return;
    }
    
    const subjectSummary = data.subjectSummary;
    let html = '';
    
    const subjects = ['全部', '语文', '数学', '英语'];
    
    subjects.forEach(subject => {
        if (subject === '全部') {
            if (selectedSubject === 'all') {
                for (const [subj, summary] of Object.entries(subjectSummary)) {
                    html += renderSubjectSection(subj, summary);
                }
            }
        } else {
            if (selectedSubject === 'all' || selectedSubject === subject) {
                if (subjectSummary[subject]) {
                    html += renderSubjectSection(subject, subjectSummary[subject]);
                }
            }
        }
    });
    
    if (!html) {
        html = '<div class="empty-state"><h3>该学科暂无测验记录</h3></div>';
    }
    
    examListDiv.innerHTML = html;
}

function renderSubjectSection(subjectName, summary) {
    const subjectIcons = {
        '语文': '📚',
        '数学': '📐',
        '英语': '🔤',
        '未分类': '📁'
    };
    
    const icon = subjectIcons[subjectName] || '📁';
    
    let html = `
        <div style="margin-bottom: 1.5rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
                <h3 style="display:flex;align-items:center;gap:0.5rem;">${icon} ${subjectName}</h3>
                <span class="tag tag-secondary">${summary.totalExams}个测验</span>
            </div>
            
            <div class="grid-2" style="margin-bottom:1rem;">
                <div class="stat-card small">
                    <div class="icon">📝</div>
                    <div class="number">${summary.totalQuestions}</div>
                    <div class="label">总答题数</div>
                </div>
                <div class="stat-card small">
                    <div class="icon">✅</div>
                    <div class="number">${summary.totalCorrect}</div>
                    <div class="label">正确数</div>
                </div>
                <div class="stat-card small">
                    <div class="icon">🎯</div>
                    <div class="number">${summary.avgAccuracy}%</div>
                    <div class="label">平均正确率</div>
                </div>
            </div>
            
            <div style="border-left:3px solid var(--primary-color);padding-left:1rem;">
    `;
    
    summary.exams.forEach(exam => {
        const accuracyColor = exam.accuracy >= 80 ? '#10b981' : exam.accuracy >= 60 ? '#f59e0b' : '#ef4444';
        
        html += `
            <div class="list-item" style="padding:0.75rem;margin-bottom:0.5rem;background:var(--bg-secondary);border-radius:0.5rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
                    <h4 style="font-weight:500;">${exam.examTitle}</h4>
                    <span class="tag" style="background:${accuracyColor}20;color:${accuracyColor}">${exam.accuracy}%</span>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:0.85rem;color:var(--text-secondary);">
                    <span>答题: ${exam.totalQuestions}题</span>
                    <span>正确: ${exam.correctCount}题</span>
                    <span>${exam.completedAt ? formatDateTime(exam.completedAt) : '未知时间'}</span>
                </div>
                <div class="progress-bar" style="margin-top:0.5rem;height:6px;">
                    <div class="progress-fill" style="width:${exam.accuracy}%;background:${accuracyColor};"></div>
                </div>
            </div>
        `;
    });
    
    html += `
            </div>
        </div>
    `;
    
    return html;
}

function formatDateTime(dateTimeStr) {
    if (!dateTimeStr) return '';
    const date = new Date(dateTimeStr);
    return date.toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

async function startQuiz() {
    const examId = document.getElementById('quiz-select').value;
    
    if (!examId) {
        alert('请选择测验');
        return;
    }
    
    try {
        const [questionsRes, examRes] = await Promise.all([
            fetch(`${API_BASE}/api/exam/${examId}/questions`),
            fetch(`${API_BASE}/api/exam/${examId}`)
        ]);
        
        const questionsData = await questionsRes.json();
        const examData = await examRes.json();
        
        if (questionsData.code === 200 && questionsData.data) {
            const duration = examData.code === 200 && examData.data && examData.data.duration
                ? examData.data.duration
                : 30;
            showQuizModal(parseInt(examId), questionsData.data, duration);
        } else if (questionsData.code === 500 || questionsData.message) {
            alert('加载测验失败: ' + (questionsData.message || '服务器错误'));
        } else {
            alert('该测验暂无题目');
        }
    } catch (error) {
        console.error('Failed to load exam questions:', error);
        alert('加载测验失败: ' + error.message);
    }
}

let currentExamQuestions = [];
let currentExamId = null;
let currentExamDuration = 30;
let quizTimer = null;
let quizRemainingSeconds = 0;
let fillBlankAnswers = {};

function showQuizModal(examId, questions, duration) {
    currentExamId = examId;
    currentExamQuestions = questions;
    currentExamDuration = duration || 30;
    quizRemainingSeconds = currentExamDuration * 60;
    fillBlankAnswers = {};
    
    const overlay = document.createElement('div');
    overlay.id = 'quiz-fullscreen-overlay';
    overlay.className = 'quiz-fullscreen-overlay show';
    overlay.innerHTML = `
        <div class="quiz-header">
            <div class="quiz-header-left">
                <span class="quiz-title">📝 开始测验</span>
                <div class="quiz-progress">
                    <div class="quiz-progress-bar">
                        <div class="quiz-progress-fill" id="quiz-progress-fill"></div>
                    </div>
                    <span id="quiz-progress-text">0/${questions.length}</span>
                </div>
            </div>
            <div style="display:flex;align-items:center;gap:1rem;">
                <div id="quiz-timer" style="font-size:1.2rem;font-weight:bold;color:#f97316;">
                    ⏱️ ${formatTime(quizRemainingSeconds)}
                </div>
                <button class="quiz-close-btn" onclick="confirmCloseQuiz()">×</button>
            </div>
        </div>
        <div class="quiz-content" id="quiz-content">
            ${questions.map((q, index) => {
                const options = q.options ? JSON.parse(q.options) : [];
                const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F'];
                const typeName = {
                    'SINGLE_CHOICE': '单选题',
                    'MULTIPLE_CHOICE': '多选题',
                    'TRUE_FALSE': '判断题',
                    'FILL_BLANK': '填空题'
                }[q.type] || '单选题';
                
                let optionsHtml = '';
                if (q.type === 'TRUE_FALSE') {
                    optionsHtml = `
                        <div class="quiz-options">
                            <label class="quiz-option" onclick="selectOption(this)">
                                <input type="radio" name="question_${q.id}" value="true" style="display:none;">
                                <span class="quiz-option-indicator">✓</span>
                                <span class="quiz-option-label">正确</span>
                            </label>
                            <label class="quiz-option" onclick="selectOption(this)">
                                <input type="radio" name="question_${q.id}" value="false" style="display:none;">
                                <span class="quiz-option-indicator">✗</span>
                                <span class="quiz-option-label">错误</span>
                            </label>
                        </div>
                    `;
                } else if (q.type === 'FILL_BLANK') {
                    optionsHtml = `
                        <div style="margin-top:1rem;">
                            <input type="text" placeholder="请输入答案" 
                                   style="width:100%;padding:0.75rem;border:1px solid #e5e7eb;border-radius:8px;font-size:1rem;"
                                   oninput="updateFillBlankAnswer(${q.id}, this.value)">
                        </div>
                    `;
                } else if (q.type === 'MULTIPLE_CHOICE') {
                    optionsHtml = `
                        <div class="quiz-options">
                            ${options.map((opt, optIndex) => {
                                const optionLabel = typeof opt === 'string' ? opt : opt.label || opt;
                                return `
                                    <label class="quiz-option" onclick="toggleMultiOption(this)">
                                        <input type="checkbox" name="question_${q.id}" value="${optionLabels[optIndex]}" style="display:none;">
                                        <span class="quiz-option-indicator">${optionLabels[optIndex]}</span>
                                        <span class="quiz-option-label">${optionLabel}</span>
                                    </label>
                                `;
                            }).join('')}
                        </div>
                    `;
                } else {
                    optionsHtml = `
                        <div class="quiz-options">
                            ${options.map((opt, optIndex) => {
                                const optionLabel = typeof opt === 'string' ? opt : opt.label || opt;
                                return `
                                    <label class="quiz-option" onclick="selectOption(this)">
                                        <input type="radio" name="question_${q.id}" value="${optionLabels[optIndex]}" style="display:none;">
                                        <span class="quiz-option-indicator">${optionLabels[optIndex]}</span>
                                        <span class="quiz-option-label">${optionLabel}</span>
                                    </label>
                                `;
                            }).join('')}
                        </div>
                    `;
                }
                
                return `
                    <div class="quiz-question-card">
                        <div class="quiz-question-header">
                            <div class="quiz-question-number">${index + 1}</div>
                            <span class="quiz-question-type">${typeName}</span>
                        </div>
                        <div class="quiz-question-content">${q.content}</div>
                        ${optionsHtml}
                    </div>
                `;
            }).join('')}
        </div>
        <div class="quiz-footer">
            <span style="color:#6b7280;">已答: <span id="quiz-footer-count">0</span>/${questions.length} 题</span>
            <button class="quiz-submit-btn" onclick="confirmSubmitQuiz()">提交答案</button>
        </div>
    `;
    
    document.body.appendChild(overlay);
    updateQuizProgress();
    startQuizTimer();
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function startQuizTimer() {
    if (quizTimer) clearInterval(quizTimer);
    
    quizTimer = setInterval(() => {
        quizRemainingSeconds--;
        
        const timerEl = document.getElementById('quiz-timer');
        if (timerEl) {
            timerEl.textContent = `⏱️ ${formatTime(quizRemainingSeconds)}`;
            
            if (quizRemainingSeconds <= 60) {
                timerEl.style.color = '#ef4444';
            } else if (quizRemainingSeconds <= 300) {
                timerEl.style.color = '#f59e0b';
            }
        }
        
        if (quizRemainingSeconds <= 0) {
            clearInterval(quizTimer);
            autoSubmitQuiz();
        }
    }, 1000);
}

function autoSubmitQuiz() {
    alert('考试时间到！系统将自动提交您的答卷。');
    submitQuiz(currentExamId, true);
}

function confirmCloseQuiz() {
    if (confirm('确定要退出测验吗？未提交的答案将不会保存。')) {
        closeQuiz();
    }
}

function confirmSubmitQuiz() {
    let answeredCount = 0;
    currentExamQuestions.forEach(q => {
        if (q.type === 'FILL_BLANK') {
            if (fillBlankAnswers[q.id] && fillBlankAnswers[q.id].trim()) {
                answeredCount++;
            }
        } else {
            const inputs = document.querySelectorAll(`input[name="question_${q.id}"]:checked`);
            if (inputs.length > 0) {
                answeredCount++;
            }
        }
    });
    
    if (confirm(`已完成 ${answeredCount}/${currentExamQuestions.length} 题，确定要提交吗？`)) {
        submitQuiz(currentExamId, false);
    }
}

function toggleMultiOption(label) {
    const checkbox = label.querySelector('input[type="checkbox"]');
    if (checkbox) checkbox.checked = !checkbox.checked;
    label.classList.toggle('selected', checkbox.checked);
    updateQuizProgress();
}

function updateFillBlankAnswer(questionId, value) {
    fillBlankAnswers[questionId] = value;
    updateQuizProgress();
}

function selectOption(label) {
    const options = label.closest('.quiz-options').querySelectorAll('.quiz-option');
    options.forEach(opt => opt.classList.remove('selected'));
    label.classList.add('selected');
    const radio = label.querySelector('input[type="radio"]');
    if (radio) radio.checked = true;
    updateQuizProgress();
}

function updateQuizProgress() {
    const totalQuestions = currentExamQuestions.length;
    let answeredCount = 0;
    
    currentExamQuestions.forEach(q => {
        if (q.type === 'FILL_BLANK') {
            if (fillBlankAnswers[q.id] && fillBlankAnswers[q.id].trim()) {
                answeredCount++;
            }
        } else {
            const inputs = document.querySelectorAll(`input[name="question_${q.id}"]:checked`);
            if (inputs.length > 0) {
                answeredCount++;
            }
        }
    });
    
    const progress = (answeredCount / totalQuestions) * 100;
    
    document.getElementById('quiz-progress-fill').style.width = `${progress}%`;
    document.getElementById('quiz-progress-text').textContent = `${answeredCount}/${totalQuestions}`;
    
    const footerCount = document.getElementById('quiz-footer-count');
    if (footerCount) footerCount.textContent = answeredCount;
}

function closeQuiz() {
    const overlay = document.getElementById('quiz-fullscreen-overlay');
    if (overlay) overlay.remove();
    const resultOverlay = document.getElementById('quiz-result-overlay');
    if (resultOverlay) resultOverlay.remove();
    currentExamId = null;
    currentExamQuestions = [];
    fillBlankAnswers = {};
    if (quizTimer) {
        clearInterval(quizTimer);
        quizTimer = null;
    }
}

async function submitQuiz(examId, isAutoSubmit) {
    const userId = getCurrentUserId();
    if (!userId) {
        alert('请先登录');
        return;
    }
    
    const answers = [];
    
    currentExamQuestions.forEach(q => {
        if (q.type === 'FILL_BLANK') {
            const answer = fillBlankAnswers[q.id] || '';
            if (answer.trim()) {
                answers.push({ questionId: q.id, answer: answer.trim() });
            }
        } else if (q.type === 'MULTIPLE_CHOICE') {
            const checkboxes = document.querySelectorAll(`input[name="question_${q.id}"]:checked`);
            if (checkboxes.length > 0) {
                const selected = Array.from(checkboxes).map(cb => cb.value).sort().join('');
                answers.push({ questionId: q.id, answer: selected });
            }
        } else {
            const radio = document.querySelector(`input[name="question_${q.id}"]:checked`);
            if (radio) {
                answers.push({ questionId: q.id, answer: radio.value });
            }
        }
    });
    
    if (answers.length === 0 && !isAutoSubmit) {
        alert('请至少选择一道题的答案');
        return;
    }
    
    if (quizTimer) {
        clearInterval(quizTimer);
        quizTimer = null;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/exam/submit?studentId=${userId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ examId: parseInt(examId), answers })
        });
        
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            const overlay = document.getElementById('quiz-fullscreen-overlay');
            if (overlay) overlay.remove();
            showQuizResult(data.data, examId);
            loadStudentDashboard();
            loadDiagnosisData();
            loadQuizList();
            loadStatistics();
        } else {
            alert(data.message || '提交失败');
        }
    } catch (error) {
        console.error('Failed to submit quiz:', error);
        alert('提交失败');
    }
}

function showQuizResult(result, examId) {
    const overlay = document.createElement('div');
    overlay.id = 'quiz-result-overlay';
    overlay.className = 'quiz-result-overlay show';
    overlay.innerHTML = `
        <div class="result-card">
            <div class="result-score">
                <span class="result-score-number">${result.totalScore}</span>
            </div>
            <h3 class="result-title">🎉 测验完成！</h3>
            <p class="result-subtitle">共${result.totalQuestions}题，正确${result.correctCount}题，正确率${result.accuracy}%</p>
            <div class="result-stats">
                <div class="result-stat-item">
                    <div class="result-stat-value">✅ ${result.correctCount}</div>
                    <div class="result-stat-label">正确</div>
                </div>
                <div class="result-stat-item">
                    <div class="result-stat-value">❌ ${result.totalQuestions - result.correctCount}</div>
                    <div class="result-stat-label">错误</div>
                </div>
            </div>
            <div class="result-action-btns">
                <button class="result-btn secondary" onclick="viewAnswers(${examId})">查看答案</button>
                <button class="result-btn primary" onclick="backToQuizPage()">返回</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(overlay);
}

async function viewAnswers(examId) {
    const userId = getCurrentUserId();
    if (!userId) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/exam/student/${userId}/exam/${examId}/records`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            const answersHtml = data.data.map((record, index) => {
                const status = record.correct ? 'correct' : 'incorrect';
                const statusText = record.correct ? '正确' : '错误';
                return `
                    <div class="answer-item">
                        <div class="answer-item-header">
                            <span class="answer-question">题目 ${index + 1}</span>
                            <span class="answer-status ${status}">${statusText}</span>
                        </div>
                        <div class="answer-details">
                            <span>你的答案: ${record.answer || '未作答'}</span>
                            <span>正确答案: ${record.correctAnswer}</span>
                        </div>
                    </div>
                `;
            }).join('');
            
            document.getElementById('quiz-result-overlay').innerHTML = `
                <div class="result-card" style="max-width:600px;">
                    <h3 class="result-title" style="margin-bottom:16px;">📋 答题详情</h3>
                    <div class="result-answers-list">${answersHtml}</div>
                    <button class="result-btn primary" onclick="backToQuizPage()" style="width:100%;margin-top:20px;">返回</button>
                </div>
            `;
        }
    } catch (error) {
        console.error('Failed to load answers:', error);
        alert('加载答案失败');
    }
}

function backToQuizPage() {
    closeQuiz();
    switchTab('quiz');
}
function truncateText(text, maxLength) {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

async function createExam() {
    if (!isLoggedIn()) {
        alert('请先登录');
        return;
    }
    
    const role = getUserRole();
    if (role !== 'TEACHER' && role !== 'ADMIN') {
        alert('只有教师和管理员可以创建测验');
        return;
    }
    
    const title = document.getElementById('exam-title').value;
    const description = document.getElementById('exam-desc').value;
    const duration = document.getElementById('exam-duration').value;
    const courseId = document.getElementById('exam-course').value;
    const subjectName = document.getElementById('exam-subject').value;
    
    if (!title) {
        alert('请输入测验标题');
        return;
    }
    
    if (!subjectName) {
        alert('请选择所属科目');
        return;
    }
    
    if (!courseId) {
        alert('请选择所属课程');
        return;
    }
    
    try {
        const userId = getCurrentUserId();
        const response = await fetch(`${API_BASE}/api/exam/create?teacherId=${userId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title,
                description,
                duration: parseInt(duration) || 60,
                courseId: parseInt(courseId) || 1,
                subjectName,
                questionIds: [1, 2, 3, 4, 5]
            })
        });
        
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            alert('测验创建成功！');
            document.getElementById('exam-title').value = '';
            document.getElementById('exam-desc').value = '';
            document.getElementById('exam-duration').value = '60';
            loadExamList();
        } else {
            alert(data.message || '创建失败');
        }
    } catch (error) {
        console.error('Failed to create exam:', error);
        alert('创建失败');
    }
}

function editExam(examId) {
    alert(`编辑测验 ID: ${examId}\n功能开发中...`);
}

async function viewExamHistoryDetail(examId) {
    const userId = getCurrentUserId();
    if (!userId) {
        alert('请先登录');
        return;
    }
    
    try {
        const [examRes, recordsRes, questionsRes] = await Promise.all([
            fetch(`${API_BASE}/api/exam/${examId}`),
            fetch(`${API_BASE}/api/exam/student/${userId}/exam/${examId}/records`),
            fetch(`${API_BASE}/api/exam/${examId}/questions`)
        ]);
        
        const examData = await examRes.json();
        const recordsData = await recordsRes.json();
        const questionsData = await questionsRes.json();
        
        if (examData.code !== 200 || recordsData.code !== 200 || questionsData.code !== 200) {
            alert('获取数据失败');
            return;
        }
        
        const exam = examData.data;
        const records = recordsData.data || [];
        const questions = questionsData.data || [];
        
        const questionsMap = {};
        questions.forEach(q => {
            questionsMap[q.id] = q;
        });
        
        let questionsHtml = '';
        records.forEach((record, index) => {
            const question = questionsMap[record.questionId];
            if (!question) return;
            
            const isCorrect = record.correct;
            questionsHtml += `
                <div class="card" style="margin-bottom: 16px;">
                    <div class="card-header" style="padding: 12px 16px;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span style="font-weight: 600;">第${index + 1}题</span>
                            <span class="tag ${isCorrect ? 'tag-success' : 'tag-danger'}">${isCorrect ? '正确' : '错误'}</span>
                        </div>
                    </div>
                    <div class="card-body" style="padding: 16px;">
                        <p style="margin-bottom: 12px;">${question.content}</p>
                        <div style="display: grid; gap: 8px;">
                            <div style="display: flex; gap: 12px;">
                                <span style="color: #6b7280; min-width: 70px;">您的答案：</span>
                                <span class="${isCorrect ? 'text-green-600' : 'text-red-600'} font-medium">${record.answer || '未作答'}</span>
                            </div>
                            <div style="display: flex; gap: 12px;">
                                <span style="color: #6b7280; min-width: 70px;">正确答案：</span>
                                <span class="text-green-600 font-medium">${question.answer}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px; max-height: 80vh; overflow-y: auto;">
                <div class="modal-header">
                    <h3>${exam.title}</h3>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
                </div>
                <div class="modal-body" style="padding: 0;">
                    <div style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
                        <div style="display: flex; gap: 24px;">
                            <div>
                                <span style="color: #6b7280;">题目数量：</span>
                                <span class="font-medium">${questions.length}题</span>
                            </div>
                            <div>
                                <span style="color: #6b7280;">正确率：</span>
                                <span class="font-medium">${Math.round((records.filter(r => r.correct).length / records.length) * 100)}%</span>
                            </div>
                        </div>
                    </div>
                    <div style="padding: 16px;">
                        ${questionsHtml || '<div style="text-align: center; padding: 40px; color: #9ca3af;">暂无答题记录</div>'}
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    } catch (error) {
        console.error('Failed to load exam history detail:', error);
        alert('获取详情失败');
    }
}

async function viewExamQuestions(examId) {
    try {
        const response = await fetch(`${API_BASE}/api/exam/${examId}/questions`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            const modal = document.createElement('div');
            modal.className = 'modal-overlay show';
            modal.innerHTML = `
                <div class="modal" style="max-width:800px;width:95%;max-height:90vh;">
                    <div class="modal-header">
                        <h3>📋 测验题目列表</h3>
                        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
                    </div>
                    <div style="overflow-y:auto;max-height:calc(90vh - 80px);">
                        <div id="exam-questions-list"></div>
                    </div>
                </div>
            `;
            
            const list = modal.querySelector('#exam-questions-list');
            data.data.forEach((q, index) => {
                list.innerHTML += `
                    <div class="card" style="margin-bottom:1rem;">
                        <div style="display:flex;gap:1rem;margin-bottom:1rem;">
                            <span class="tag tag-primary">第${index + 1}题</span>
                            <span class="tag">${q.type}</span>
                            ${q.knowledgePointId ? `<span class="tag tag-success">知识点: ${q.knowledgePointId}</span>` : ''}
                        </div>
                        <p style="font-weight:500;margin-bottom:1rem;">${q.content}</p>
                        <div style="font-size:0.85rem;color:var(--text-secondary);">
                            <span style="display:block;margin-bottom:0.5rem;">选项: ${q.options || '无'}</span>
                            <span>答案: ${q.answer}</span>
                        </div>
                    </div>
                `;
            });
            
            document.body.appendChild(modal);
        }
    } catch (error) {
        console.error('Failed to load exam questions:', error);
    }
}

async function viewExamResult(examId) {
    const userId = getCurrentUserId();
    if (!userId) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/exam/student/${userId}/exam/${examId}/records`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            const modal = document.createElement('div');
            modal.className = 'modal-overlay show';
            modal.innerHTML = `
                <div class="modal" style="max-width:600px;width:95%;max-height:90vh;">
                    <div class="modal-header">
                        <h3>📊 测验详情</h3>
                        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
                    </div>
                    <div style="overflow-y:auto;max-height:calc(90vh - 80px);">
                        <div id="exam-result-detail"></div>
                    </div>
                </div>
            `;
            
            const detail = modal.querySelector('#exam-result-detail');
            data.data.forEach((record, index) => {
                detail.innerHTML += `
                    <div class="list-item" style="margin-bottom:0.5rem;">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
                            <span style="font-weight:500;">题目 ${index + 1}</span>
                            <span class="tag ${record.correct ? 'tag-success' : 'tag-danger'}">${record.correct ? '正确' : '错误'}</span>
                        </div>
                        <div style="font-size:0.85rem;color:var(--text-secondary);">
                            <span style="display:block;">你的答案: ${record.answer}</span>
                            <span>得分: ${record.score}分</span>
                        </div>
                    </div>
                `;
            });
            
            document.body.appendChild(modal);
        }
    } catch (error) {
        console.error('Failed to load exam result:', error);
    }
}

let reportScope = 'all';
let selectedExamId = null;

function selectReportScope(scope) {
    reportScope = scope;
    
    const allBtn = document.getElementById('report-all-btn');
    const singleBtn = document.getElementById('report-single-btn');
    const examSelectContainer = document.getElementById('exam-select-container');
    const generateBtn = document.getElementById('generate-report-btn');
    
    if (scope === 'all') {
        allBtn.classList.remove('btn-secondary');
        allBtn.classList.add('btn-primary');
        singleBtn.classList.remove('btn-primary');
        singleBtn.classList.add('btn-secondary');
        examSelectContainer.style.display = 'none';
        generateBtn.style.display = 'block';
        selectedExamId = null;
    } else {
        singleBtn.classList.remove('btn-secondary');
        singleBtn.classList.add('btn-primary');
        allBtn.classList.remove('btn-primary');
        allBtn.classList.add('btn-secondary');
        examSelectContainer.style.display = 'block';
        generateBtn.style.display = 'block';
        loadExamOptionsForReport();
    }
}

async function loadExamOptionsForReport() {
    const userId = getCurrentUserId();
    if (!userId) return;
    
    try {
        const [examsRes, recordsRes] = await Promise.all([
            fetch(`${API_BASE}/api/exam/student/${userId}/exams`),
            fetch(`${API_BASE}/api/exam/student/${userId}/records`)
        ]);
        
        const examsData = await examsRes.json();
        const recordsData = await recordsRes.json();
        
        const examSelect = document.getElementById('exam-select-for-report');
        examSelect.innerHTML = '<option value="">请选择测验</option>';
        
        if (examsData.code === 200 && examsData.data) {
            const completedExamIds = new Set();
            if (recordsData.code === 200 && recordsData.data) {
                recordsData.data.forEach(record => {
                    completedExamIds.add(record.examId);
                });
            }
            
            examsData.data.forEach(exam => {
                const isCompleted = completedExamIds.has(exam.id);
                const option = document.createElement('option');
                option.value = exam.id;
                option.textContent = exam.title + (isCompleted ? ' ✓' : '');
                examSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load exam options:', error);
    }
}

async function generateReport() {
    const userId = getCurrentUserId();
    if (!userId) {
        alert('请先登录');
        return;
    }

    if (reportScope === 'single') {
        selectedExamId = document.getElementById('exam-select-for-report').value;
        if (!selectedExamId) {
            alert('请选择要生成报告的测验');
            return;
        }
    }

    let url;
    if (reportScope === 'single' && selectedExamId) {
        url = `${API_BASE}/api/report/generate/exam?studentId=${userId}&examId=${selectedExamId}`;
    } else if (selectedSubject !== 'all') {
        url = `${API_BASE}/api/report/generate/subject?studentId=${userId}&subjectName=${encodeURIComponent(selectedSubject)}`;
    } else {
        url = `${API_BASE}/api/report/generate?studentId=${userId}`;
    }

    const reportWindow = window.open('', '_blank', 'width=600,height=400,scrollbars=yes,resizable=yes');

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <title>生成报告中...</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #f8f7ff 0%, #ffffff 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            padding: 40px;
        }
        .spinner {
            width: 60px;
            height: 60px;
            border: 4px solid #e5e7eb;
            border-top-color: #6366f1;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 24px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        h2 {
            color: #6366f1;
            margin-bottom: 12px;
            font-size: 1.5rem;
        }
        p {
            color: #6b7280;
            font-size: 0.95rem;
        }
        .success { color: #10b981; }
        .error { color: #ef4444; }
        .btn {
            color: #6366f1;
            text-decoration: none;
            margin-top: 16px;
            padding: 10px 24px;
            border: 2px solid #6366f1;
            border-radius: 8px;
            display: inline-block;
            transition: all 0.2s;
            cursor: pointer;
            background: none;
            font-size: 0.95rem;
        }
        .btn:hover {
            background: #6366f1;
            color: white;
        }
    </style>
</head>
<body>
    <div class="spinner"></div>
    <h2>正在生成学习报告</h2>
    <p>AI正在分析您的学习数据，请稍候...</p>
    <script>
        fetch('${url}', { method: 'POST' })
            .then(function(res) { return res.json(); })
            .then(function(data) {
                if (data.code === 200 && data.data) {
                    document.body.innerHTML = '<h2 class="success">报告生成成功！</h2><p>正在跳转...</p>';
                    setTimeout(function() {
                        if (window.opener) {
                            window.opener.viewReport(${userId}, data.data.id);
                        }
                        window.close();
                    }, 1500);
                } else {
                    var msg = data.message || '未知错误';
                    if (msg.includes('null') || msg.includes('Object.toString')) {
                        msg = '您还没参加任何测验，无法生成报告';
                    }
                    document.body.innerHTML = '<h2 class="error">生成失败</h2><p>' + msg + '</p><button class="btn" onclick="window.close()">关闭</button>';
                }
            })
            .catch(function(err) {
                document.body.innerHTML = '<h2 class="error">生成失败</h2><p>网络错误: ' + err.message + '</p><button class="btn" onclick="window.close()">关闭</button>';
            });
    <\/script>
</body>
</html>`;

    reportWindow.document.open();
    reportWindow.document.write(htmlContent);
    reportWindow.document.close();
}

function showReportLoading() {
    const overlay = document.getElementById('report-loading-overlay');
    if (overlay) {
        overlay.classList.add('show');
    }
}

function hideReportLoading() {
    const overlay = document.getElementById('report-loading-overlay');
    if (overlay) {
        overlay.classList.remove('show');
    }
}

async function viewReport(userId, reportId) {
    if (!userId) userId = getCurrentUserId();
    try {
        const response = await fetch(`${API_BASE}/api/report/${reportId}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            const report = data.data;
            
            const formatReportContent = (content) => {
                if (!content) return '暂无内容';
                
                let formatted = content
                    .replace(/【|】/g, '')
                    .replace(/---+/g, '')
                    .replace(/====+/g, '')
                    .replace(/\*\*/g, '')
                    .replace(/`/g, '')
                    .replace(/~~~+/g, '')
                    .replace(/&gt;/g, '>')
                    .replace(/&lt;/g, '<');
                
                formatted = formatted.replace(/^#{1,6}\s*(.+)$/gm, '<strong style="display:block;margin-top:16px;margin-bottom:8px;font-size:1.1em;color:#6366f1;">$1</strong>');
                
                formatted = formatted.replace(/^(#{1,6})\s*/gm, '');
                
                formatted = formatted.replace(/\n\s*---\s*\n/g, '<hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;">');
                
                formatted = formatted.replace(/^\s*[-*+•●]\s+/gm, '<li style="margin-left:20px;margin-bottom:4px;">');
                const lines = formatted.split('\n');
                const processedLines = [];
                let inList = false;
                
                for (let i = 0; i < lines.length; i++) {
                    const line = lines[i];
                    if (line.startsWith('<li')) {
                        if (!inList) {
                            processedLines.push('<ul style="margin-bottom:12px;">');
                            inList = true;
                        }
                        processedLines.push(line);
                    } else {
                        if (inList) {
                            processedLines.push('</ul>');
                            inList = false;
                        }
                        processedLines.push(line);
                    }
                }
                if (inList) {
                    processedLines.push('</ul>');
                }
                formatted = processedLines.join('\n');
                
                formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
                formatted = formatted.replace(/\*(.+?)\*/g, '<em>$1</em>');
                
                formatted = formatted.replace(/\n{2,}/g, '</p><p style="margin-bottom:12px;">');
                formatted = formatted.replace(/\n/g, '<br>');
                
                formatted = `<p style="margin-bottom:12px;">${formatted}</p>`;
                
                formatted = formatted.replace(/<p><\/p>/g, '');
                formatted = formatted.replace(/<ul>\s*<\/ul>/g, '');
                
                return formatted.trim();
            };
            
            const modal = document.createElement('div');
            modal.className = 'modal-overlay show';
            modal.innerHTML = `
                <div class="modal" style="max-width:700px;width:95%;max-height:90vh;">
                    <div class="modal-header">
                        <h3>📝 学习诊断报告</h3>
                        <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
                    </div>
                    <div style="overflow-y:auto;max-height:calc(90vh - 120px);padding-bottom:1rem;">
                        <div style="font-size:0.9rem;color:var(--text-secondary);line-height:1.8;">
                            ${formatReportContent(report.analysis)}
                        </div>
                        <div style="margin-top:1.5rem;padding-top:1.5rem;border-top:1px solid var(--border-light);">
                            <h4 style="margin-bottom:1rem;">📚 学习建议</h4>
                            <div style="font-size:0.9rem;color:var(--text-secondary);line-height:1.8;">
                                ${formatReportContent(report.suggestions)}
                            </div>
                        </div>
                    </div>
                    <div style="border-top:1px solid var(--border-light);padding-top:1rem;">
                        <button class="btn btn-primary" onclick="exportReport(${reportId})" style="width:100%;">📥 导出Word文档</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
        }
    } catch (error) {
        console.error('Failed to load report:', error);
    }
}

async function loadReportHistory() {
    const userId = getCurrentUserId();
    if (!userId) {
        alert('请先登录');
        return;
    }
    
    const modal = document.getElementById('report-history-modal');
    modal.style.display = 'flex';
    
    const listContainer = document.getElementById('report-history-list');
    listContainer.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-secondary);">加载中...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/api/report/student/${userId}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            let html = '<div style="display:grid;gap:12px;">';
            data.data.forEach(report => {
                const createdAt = report.createdAt ? new Date(report.createdAt).toLocaleString('zh-CN') : '未知时间';
                const reportType = report.reportType || '综合报告';
                html += `
                    <div style="background:#f9fafb;border-radius:12px;padding:16px;display:flex;justify-content:space-between;align-items:center;">
                        <div>
                            <div style="font-weight:600;color:#374151;margin-bottom:4px;">${reportType}</div>
                            <div style="font-size:0.85rem;color:#9ca3af;">生成时间：${createdAt}</div>
                        </div>
                        <div style="display:flex;gap:8px;">
                            <button class="btn btn-primary btn-sm" onclick="viewReport(${userId}, ${report.id})">查看</button>
                            <button class="btn btn-secondary btn-sm" onclick="downloadReport(${report.id})">下载</button>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
            listContainer.innerHTML = html;
        } else {
            listContainer.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-secondary);">暂无历史报告<br><span style="font-size:0.85rem;">请先完成测验并生成报告</span></div>';
        }
    } catch (error) {
        console.error('Failed to load report history:', error);
        listContainer.innerHTML = '<div style="text-align:center;padding:40px;color:#ef4444;">加载失败</div>';
    }
}

function closeReportHistory() {
    document.getElementById('report-history-modal').style.display = 'none';
}

async function downloadReport(reportId) {
    window.open(`${API_BASE}/api/report/${reportId}/export`, '_blank');
}

function exportReport(reportId) {
    window.open(`${API_BASE}/api/report/${reportId}/export`, '_blank');
}

async function sendChat() {
    if (!isLoggedIn()) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const question = document.getElementById('chat-input').value.trim();
    
    if (!question) {
        alert('请输入您的问题');
        return;
    }

    const chatMessages = document.getElementById('chat-messages');
    const input = document.getElementById('chat-input');
    
    chatMessages.innerHTML += `
        <div class="chat-message user">
            <div class="chat-avatar user">${getUserInitial()}</div>
            <div class="chat-content">${escapeHtml(question)}</div>
        </div>
    `;
    
    chatMessages.innerHTML += `
        <div class="chat-message ai" id="typing-indicator">
            <div class="chat-avatar ai">🤖</div>
            <div class="chat-content">
                <div class="typing-indicator">
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                </div>
            </div>
        </div>
    `;
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
    input.value = '';

    try {
        const response = await fetch(`${API_BASE}/api/ai/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Accept': 'application/json; charset=utf-8'
            },
            body: JSON.stringify({ message: question })
        });

        const data = await response.json();
        
        document.getElementById('typing-indicator').remove();
        
        let answer = '很抱歉，我暂时无法回答这个问题。';
        if (data.code === 200 && data.data && data.data.content) {
            answer = data.data.content;
        } else if (data.message) {
            answer = data.message;
        } else {
            answer = generateMockAnswer(question);
        }

        chatMessages.innerHTML += `
            <div class="chat-message ai">
                <div class="chat-avatar ai">🤖</div>
                <div class="chat-content">${escapeHtml(answer)}</div>
            </div>
        `;
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    } catch (error) {
        document.getElementById('typing-indicator').remove();
        
        const answer = generateMockAnswer(question);
        chatMessages.innerHTML += `
            <div class="chat-message ai">
                <div class="chat-avatar ai">🤖</div>
                <div class="chat-content">${escapeHtml(answer)}</div>
            </div>
        `;
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

let isDragging = false;
let startX, startY, startRight, startBottom;

function initFloatingBallDrag() {
    const ball = document.getElementById('floating-ball');
    if (!ball) return;

    ball.addEventListener('mousedown', startDrag);
    ball.addEventListener('touchstart', startDrag);
}

function startDrag(e) {
    const target = e.target || e.touches?.[0]?.target;
    if (target && target.closest('.floating-ball')) {
        isDragging = true;
        const ball = document.getElementById('floating-ball');
        ball.classList.add('dragging');
        
        const clientX = e.clientX || e.touches?.[0]?.clientX || 0;
        const clientY = e.clientY || e.touches?.[0]?.clientY || 0;
        
        startX = clientX;
        startY = clientY;
        startRight = parseFloat(window.getComputedStyle(ball).right) || 30;
        startBottom = parseFloat(window.getComputedStyle(ball).bottom) || 30;
        
        document.addEventListener('mousemove', onDrag);
        document.addEventListener('mouseup', stopDrag);
        document.addEventListener('touchmove', onDrag);
        document.addEventListener('touchend', stopDrag);
        
        e.preventDefault();
    }
}

function onDrag(e) {
    if (!isDragging) return;
    
    const ball = document.getElementById('floating-ball');
    const panel = document.getElementById('floating-chat-panel');
    if (!ball) return;
    
    const clientX = e.clientX || e.touches?.[0]?.clientX || 0;
    const clientY = e.clientY || e.touches?.[0]?.clientY || 0;
    
    const deltaX = startX - clientX;
    const deltaY = startY - clientY;
    
    let newRight = startRight + deltaX;
    let newBottom = startBottom + deltaY;
    
    const maxRight = window.innerWidth - ball.offsetWidth - 10;
    const maxBottom = window.innerHeight - ball.offsetHeight - 10;
    
    newRight = Math.max(10, Math.min(maxRight, newRight));
    newBottom = Math.max(10, Math.min(maxBottom, newBottom));
    
    ball.style.right = newRight + 'px';
    ball.style.bottom = newBottom + 'px';
    
    if (panel) {
        panel.style.right = newRight + 'px';
        panel.style.bottom = (newBottom + ball.offsetHeight + 10) + 'px';
    }
}

function stopDrag() {
    isDragging = false;
    const ball = document.getElementById('floating-ball');
    if (ball) {
        ball.classList.remove('dragging');
    }
    
    document.removeEventListener('mousemove', onDrag);
    document.removeEventListener('mouseup', stopDrag);
    document.removeEventListener('touchmove', onDrag);
    document.removeEventListener('touchend', stopDrag);
}

function openFullscreenChat() {
    const overlay = document.getElementById('chat-fullscreen-overlay');
    if (overlay) {
        overlay.classList.add('show');
        toggleFloatingChat();
    }
}

function closeFullscreenChat() {
    const overlay = document.getElementById('chat-fullscreen-overlay');
    if (overlay) {
        overlay.classList.remove('show');
    }
}

async function sendFullscreenChat() {
    if (!isLoggedIn()) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const question = document.getElementById('chat-fullscreen-input').value.trim();
    
    if (!question) {
        alert('请输入您的问题');
        return;
    }

    const chatMessages = document.getElementById('chat-fullscreen-messages');
    const input = document.getElementById('chat-fullscreen-input');
    
    chatMessages.innerHTML += `
        <div class="chat-fullscreen-message user">
            <div class="chat-fullscreen-content">${escapeHtml(question)}</div>
            <div class="chat-fullscreen-avatar">${getUserInitial()}</div>
        </div>
    `;
    
    chatMessages.innerHTML += `
        <div class="chat-fullscreen-message ai" id="fullscreen-typing-indicator">
            <div class="chat-fullscreen-avatar">🤖</div>
            <div class="chat-fullscreen-content">
                <div class="typing-indicator">
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                </div>
            </div>
        </div>
    `;
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
    input.value = '';

    try {
        const response = await fetch(`${API_BASE}/api/ai/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Accept': 'application/json; charset=utf-8'
            },
            body: JSON.stringify({ message: question })
        });

        const data = await response.json();
        
        document.getElementById('fullscreen-typing-indicator').remove();
        
        let answer = '很抱歉，我暂时无法回答这个问题。';
        if (data.code === 200 && data.data && data.data.content) {
            answer = data.data.content;
        } else if (data.message) {
            answer = data.message;
        } else {
            answer = generateMockAnswer(question);
        }

        chatMessages.innerHTML += `
            <div class="chat-fullscreen-message ai">
                <div class="chat-fullscreen-avatar">🤖</div>
                <div class="chat-fullscreen-content">${escapeHtml(answer)}</div>
            </div>
        `;
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    } catch (error) {
        document.getElementById('fullscreen-typing-indicator').remove();
        
        const answer = generateMockAnswer(question);
        chatMessages.innerHTML += `
            <div class="chat-fullscreen-message ai">
                <div class="chat-fullscreen-avatar">🤖</div>
                <div class="chat-fullscreen-content">${escapeHtml(answer)}</div>
            </div>
        `;
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

function toggleFloatingChat() {
    if (isDragging) return;
    
    const ball = document.getElementById('floating-ball');
    const panel = document.getElementById('floating-chat-panel');
    
    if (ball && panel) {
        ball.classList.toggle('active');
        panel.classList.toggle('show');
    }
}

async function sendFloatingChat() {
    if (!isLoggedIn()) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const question = document.getElementById('floating-chat-input').value.trim();
    
    if (!question) {
        alert('请输入您的问题');
        return;
    }

    const chatMessages = document.getElementById('floating-chat-messages');
    const input = document.getElementById('floating-chat-input');
    
    chatMessages.innerHTML += `
        <div class="floating-chat-message user">
            <div class="floating-chat-content">${escapeHtml(question)}</div>
            <div class="floating-chat-avatar">${getUserInitial()}</div>
        </div>
    `;
    
    chatMessages.innerHTML += `
        <div class="floating-chat-message ai" id="floating-typing-indicator">
            <div class="floating-chat-avatar">🤖</div>
            <div class="floating-chat-content">
                <div class="typing-indicator">
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                </div>
            </div>
        </div>
    `;
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
    input.value = '';

    try {
        const response = await fetch(`${API_BASE}/api/ai/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Accept': 'application/json; charset=utf-8'
            },
            body: JSON.stringify({ message: question })
        });

        const data = await response.json();
        
        document.getElementById('floating-typing-indicator').remove();
        
        let answer = '很抱歉，我暂时无法回答这个问题。';
        if (data.code === 200 && data.data && data.data.content) {
            answer = data.data.content;
        } else if (data.message) {
            answer = data.message;
        } else {
            answer = generateMockAnswer(question);
        }

        chatMessages.innerHTML += `
            <div class="floating-chat-message ai">
                <div class="floating-chat-avatar">🤖</div>
                <div class="floating-chat-content">${escapeHtml(answer)}</div>
            </div>
        `;
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    } catch (error) {
        document.getElementById('floating-typing-indicator').remove();
        
        const answer = generateMockAnswer(question);
        chatMessages.innerHTML += `
            <div class="floating-chat-message ai">
                <div class="floating-chat-avatar">🤖</div>
                <div class="floating-chat-content">${escapeHtml(answer)}</div>
            </div>
        `;
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

function getUserInitial() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            const user = JSON.parse(savedUser);
            return user.name ? user.name.charAt(0) : '用';
        } catch (e) {
            return '用';
        }
    }
    return '用';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function generateMockAnswer(question) {
    const q = question.toLowerCase();
    
    if (q.includes('语文') || q.includes('阅读') || q.includes('古诗') || q.includes('作文') || q.includes('文言文') || q.includes('字词') || q.includes('拼音') || q.includes('修辞') || q.includes('病句') || q.includes('标点')) {
        const answers = [
            '这是一个很好的语文学习问题！让我来为您解答：\n\n【知识点解析】\n这个知识点是语文学习的重点之一，需要掌握以下要点：\n• 基础概念和定义\n• 常见类型和特点\n• 实际运用方法\n\n【学习建议】\n1. 多读多积累，培养语感\n2. 结合例句加深理解\n3. 勤加练习，熟能生巧\n\n如果您有更具体的问题，欢迎继续提问！',
            '关于这个语文问题，我的解答如下：\n\n【核心要点】\n理解这个知识点需要把握：\n• 基本含义和用法\n• 常见的易错点\n• 在阅读和写作中的应用\n\n【记忆技巧】\n建议通过具体的例子来记忆，效果会更好。\n\n希望对您有帮助！'
        ];
        return answers[Math.floor(Math.random() * answers.length)];
    }
    
    if (q.includes('数学') || q.includes('函数') || q.includes('方程') || q.includes('几何') || q.includes('代数') || q.includes('计算') || q.includes('应用题') || q.includes('公式') || q.includes('概率') || q.includes('统计')) {
        const answers = [
            '这是一个典型的数学问题！让我来帮您分析：\n\n【解题思路】\n解决这类问题的关键是：\n• 明确题目给出的已知条件\n• 回忆相关的数学公式和定理\n• 建立正确的数学模型\n\n【步骤分解】\n1. 仔细审题，理解题意\n2. 选择合适的解题方法\n3. 逐步推导，注意计算准确\n4. 检验答案是否合理\n\n如果还有不明白的地方，欢迎继续问我！',
            '好的，让我们一起来解决这个数学问题：\n\n【知识点回顾】\n这道题涉及的核心知识点是：\n• 基本概念和公式\n• 解题的常用方法\n• 容易出错的地方\n\n【学习建议】\n建议多做几道类似的题目，巩固这个知识点。\n\n数学学习贵在坚持，加油！'
        ];
        return answers[Math.floor(Math.random() * answers.length)];
    }
    
    if (q.includes('英语') || q.includes('english') || q.includes('单词') || q.includes('语法') || q.includes('时态') || q.includes('词汇') || q.includes('句型') || q.includes('阅读') || q.includes('作文') || q.includes('翻译')) {
        const answers = [
            '这是一个很好的英语学习问题！让我来为您解答：\n\n【知识点讲解】\n这个英语知识点的要点包括：\n• 基本规则和用法\n• 常见的特殊情况\n• 在实际语境中的应用\n\n【学习建议】\n1. 结合例句记忆，效果更好\n2. 多做练习，熟能生巧\n3. 注意归纳总结，形成知识体系\n\n英语学习需要日积月累，继续加油！',
            '关于这个英语问题，我的解答如下：\n\n【核心要点】\n掌握这个知识点需要注意：\n• 基本概念和构成\n• 常见的使用场景\n• 容易混淆的地方\n\n【记忆技巧】\n建议通过语境来记忆，而不是死记硬背。\n\n如果您有更具体的问题，欢迎继续提问！'
        ];
        return answers[Math.floor(Math.random() * answers.length)];
    }
    
    const answers = [
        '感谢您的提问！作为您的全能学习助手，我来为您解答：\n\n这个知识点非常重要，建议您：\n1. 仔细理解基本概念\n2. 结合实例加深认识\n3. 通过练习巩固所学\n\n无论语文、数学还是英语的问题，我都可以帮您解答哦！',
        '您的问题很好！让我来为您分析：\n\n这个问题涉及的核心要点包括：\n• 基础知识的掌握\n• 实际应用的方法\n• 常见问题和注意事项\n\n我可以辅导语文、数学、英语三个学科，有什么问题尽管问我！',
        '好的，我来帮您解答这个问题：\n\n【学习建议】\n• 系统学习相关知识\n• 结合具体例子理解\n• 定期复习巩固\n\n我是您的全能学习小助手，语数英都不在话下！'
    ];
    
    return answers[Math.floor(Math.random() * answers.length)];
}

function showCourseDetail(course) {
    if (!isLoggedIn()) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const courseNames = {
        math: '数学 - 代数基础',
        chinese: '语文 - 阅读理解',
        english: '英语 - 词汇语法'
    };
    alert(`您选择了课程：${courseNames[course]}\n\n功能开发中...`);
}

function createCourse() {
    if (!isLoggedIn()) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const role = getUserRole();
    if (role !== 'TEACHER' && role !== 'ADMIN') {
        alert('只有教师和管理员可以创建课程');
        return;
    }
    
    const name = document.getElementById('new-course-name').value;
    
    if (!name) {
        alert('请输入课程名称');
        return;
    }
    
    alert(`课程「${name}」创建成功！`);
    document.getElementById('new-course-name').value = '';
    document.getElementById('new-course-desc').value = '';
}

function manageClass() {
    if (!isLoggedIn()) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const role = getUserRole();
    if (role !== 'TEACHER' && role !== 'ADMIN') {
        alert('只有教师和管理员可以管理班级');
        return;
    }
    
    alert('班级管理功能开发中...');
}

function manageUsers() {
    if (!isLoggedIn()) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const role = getUserRole();
    if (role !== 'ADMIN') {
        alert('只有管理员可以管理用户');
        return;
    }
    
    alert('用户管理功能开发中...');
}

function systemSettings() {
    if (!isLoggedIn()) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const role = getUserRole();
    if (role !== 'ADMIN') {
        alert('只有管理员可以访问系统设置');
        return;
    }
    
    alert('系统设置功能开发中...');
}

function downloadResource(resourceId) {
    window.location.href = `${API_BASE}/api/resource/download/${resourceId}`;
}

async function loadResources() {
    const userId = getCurrentUserId();
    const role = getUserRole();
    
    try {
        let response;
        
        if (role === 'STUDENT') {
            response = await fetch(`${API_BASE}/api/resource/student/${userId}`);
        } else {
            response = await fetch(`${API_BASE}/api/resource/list`);
        }
        
        const data = await response.json();
        const resourceList = document.getElementById('resource-list');
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            const resources = data.data;
            resourceList.innerHTML = resources.map(resource => {
                const fileName = resource.name || '未知文件';
                const ext = fileName.split('.').pop()?.toLowerCase() || '';
                const icon = getFileIcon(ext);
                
                return `
                    <div class="list-item" style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h4>${icon} ${fileName}</h4>
                            <p>${resource.description || '暂无描述'}</p>
                        </div>
                        <button class="btn btn-secondary btn-sm" onclick="downloadResource(${resource.id})">下载</button>
                    </div>
                `;
            }).join('');
        } else {
            resourceList.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: #9ca3af;">
                    <p>暂无学习资源</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Failed to load resources:', error);
        const resourceList = document.getElementById('resource-list');
        resourceList.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #9ca3af;">
                <p>❌ 加载资源失败</p>
            </div>
        `;
    }
}

function getFileIcon(ext) {
    switch (ext) {
        case 'pdf': return '📄';
        case 'doc':
        case 'docx': return '📝';
        case 'mp4':
        case 'avi':
        case 'mov': return '🎬';
        case 'jpg':
        case 'jpeg':
        case 'png': return '🖼️';
        case 'zip':
        case 'rar': return '📦';
        default: return '📁';
    }
}

async function uploadResource() {
    const role = getUserRole();
    if (role !== 'TEACHER' && role !== 'ADMIN') {
        alert('只有教师和管理员可以上传资源');
        return;
    }
    
    const classes = await loadTeacherClassesForUpload();
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay show';
    modal.innerHTML = `
        <div class="modal" style="max-width:500px;width:95%;">
            <div class="modal-header">
                <h3>📁 上传学习资源</h3>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
            </div>
            <div style="padding:1.5rem;">
                <div class="form-group">
                    <label>选择文件</label>
                    <input type="file" id="upload-file" accept=".pdf,.doc,.docx,.mp4,.jpg,.png" style="width:100%;">
                </div>
                <div class="form-group">
                    <label>所属课程</label>
                    <select id="upload-course">
                        <option value="">请选择课程</option>
                        <option value="1">数学 - 代数基础</option>
                        <option value="2">语文 - 阅读理解</option>
                        <option value="3">英语 - 词汇语法</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>发布到班级</label>
                    <select id="upload-class">
                        <option value="">全部可见</option>
                        ${classes.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>描述</label>
                    <textarea id="upload-description" placeholder="请输入资源描述..." style="width:100%;min-height:80px;"></textarea>
                </div>
                <button class="btn btn-primary" onclick="handleUpload()" style="width:100%;">上传文件</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

async function handleUpload() {
    const fileInput = document.getElementById('upload-file');
    const courseId = document.getElementById('upload-course').value;
    const classId = document.getElementById('upload-class').value;
    const description = document.getElementById('upload-description').value;
    
    if (!fileInput.files || fileInput.files.length === 0) {
        alert('请选择要上传的文件');
        return;
    }
    
    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('file', file);
    if (courseId) formData.append('courseId', courseId);
    if (classId) formData.append('classId', classId);
    if (description) formData.append('description', description);
    
    try {
        const response = await fetch(`${API_BASE}/api/resource/upload`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            alert('上传成功！');
            document.querySelector('.modal-overlay').remove();
            await loadResources();
        } else {
            alert(data.message || '上传失败');
        }
    } catch (error) {
        console.error('Upload failed:', error);
        alert('上传失败');
    }
}

let selectedQuestionIds = [];
let teacherClasses = [];

let knowledgePointsMap = {};

async function loadKnowledgePoints() {
    try {
        const response = await fetch(`${API_BASE}/api/knowledge/list`);
        const data = await response.json();
        if (data.code === 200 && data.data) {
            knowledgePointsMap = {};
            data.data.forEach(kp => {
                knowledgePointsMap[kp.id] = kp.name;
            });
        }
    } catch (error) {
        console.error('Failed to load knowledge points:', error);
    }
}

async function loadQuestionsByCourse() {
    const courseSelect = document.getElementById('teacher-exam-course');
    if (!courseSelect) return;
    const courseId = courseSelect.value;
    const questionSection = document.getElementById('question-section');
    const questionList = document.getElementById('question-list');
    const selectedCountEl = document.getElementById('selected-count');
    
    if (!courseId) {
        if (questionSection) questionSection.style.display = 'none';
        if (questionList) questionList.innerHTML = '';
        selectedQuestionIds = [];
        if (selectedCountEl) selectedCountEl.textContent = '0';
        return;
    }
    
    await loadKnowledgePoints();
    
    try {
        const response = await fetch(`${API_BASE}/api/question/list?courseId=${courseId}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            if (questionSection) questionSection.style.display = 'block';
            if (questionList) {
                questionList.innerHTML = '';
                
                data.data.forEach(question => {
                    const isSelected = selectedQuestionIds.includes(question.id);
                    const kpName = question.knowledgePointName || 
                                  (question.knowledgePointId ? knowledgePointsMap[question.knowledgePointId] : null) || 
                                  '未关联';
                    const item = document.createElement('div');
                    item.className = `p-3 mb-2 rounded-lg cursor-pointer transition-all ${isSelected ? 'bg-primary/10 border border-primary' : 'bg-gray-50 hover:bg-gray-100 border border-transparent'}`;
                    item.innerHTML = `
                        <div style="display:flex;align-items:center;gap:1rem;">
                            <input type="checkbox" ${isSelected ? 'checked' : ''} 
                                   onchange="toggleQuestion(${question.id}, this)"
                                   style="width:18px;height:18px;">
                            <div style="flex:1;">
                                <p style="font-weight:500;margin-bottom:0.25rem;">${question.content.substring(0, 50)}${question.content.length > 50 ? '...' : ''}</p>
                                <p style="font-size:0.8rem;color:#6b7280;">知识点：${kpName}</p>
                            </div>
                        </div>
                    `;
                    questionList.appendChild(item);
                });
            }
        } else {
            if (questionSection) questionSection.style.display = 'block';
            if (questionList) questionList.innerHTML = '<p style="text-align:center;color:#9ca3af;">该课程暂无题目</p>';
        }
    } catch (error) {
        console.error('Failed to load questions:', error);
        if (questionSection) questionSection.style.display = 'block';
        if (questionList) questionList.innerHTML = '<p style="text-align:center;color:#9ca3af;">加载题目失败</p>';
    }
}

function toggleQuestion(questionId, checkbox) {
    if (checkbox.checked) {
        if (!selectedQuestionIds.includes(questionId)) {
            selectedQuestionIds.push(questionId);
        }
    } else {
        selectedQuestionIds = selectedQuestionIds.filter(id => id !== questionId);
    }
    const selectedCountEl = document.getElementById('selected-count');
    if (selectedCountEl) selectedCountEl.textContent = selectedQuestionIds.length;
    updateSelectedQuestionsPreview();
}

function updateSelectedQuestionsPreview() {
    const preview = document.getElementById('selected-questions-preview');
    if (!preview) return;
    
    if (selectedQuestionIds.length === 0) {
        preview.innerHTML = '<div style="text-align:center;color:#9ca3af;padding:1rem;">暂未选择题目</div>';
        return;
    }
    
    let html = '';
    selectedQuestionIds.forEach((qid, index) => {
        const q = allPickerQuestions.find(q => q.id === qid);
        if (q) {
            html += `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:0.5rem;border-bottom:1px solid #f3f4f6;">
                    <span style="font-size:0.85rem;">${index + 1}. ${q.content.substring(0, 40)}${q.content.length > 40 ? '...' : ''}</span>
                    <button onclick="removeSelectedQuestion(${qid})" style="background:none;border:none;color:#ef4444;cursor:pointer;padding:0.25rem;">✕</button>
                </div>
            `;
        }
    });
    preview.innerHTML = html;
}

function removeSelectedQuestion(questionId) {
    selectedQuestionIds = selectedQuestionIds.filter(id => id !== questionId);
    const selectedCountEl = document.getElementById('selected-count');
    if (selectedCountEl) selectedCountEl.textContent = selectedQuestionIds.length;
    updateSelectedQuestionsPreview();
    
    const checkbox = document.getElementById(`picker-q-${questionId}`);
    if (checkbox) checkbox.checked = false;
}

let allPickerQuestions = [];
let pickerSearchKeyword = '';
let pickerKnowledgePointId = '';
let pickerQuestionType = '';

async function openQuestionPicker() {
    const courseId = document.getElementById('teacher-exam-course').value;
    if (!courseId) {
        alert('请先选择课程');
        return;
    }
    
    await loadKnowledgePoints();
    
    const overlay = document.createElement('div');
    overlay.id = 'question-picker-overlay';
    overlay.style.cssText = `
        position: fixed; top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0,0,0,0.5); z-index: 10000;
        display: flex; align-items: center; justify-content: center;
    `;
    
    const kpOptions = Object.entries(knowledgePointsMap)
        .filter(([id, name]) => {
            const kp = Object.values(knowledgePointsMap).find((n, idx) => Object.keys(knowledgePointsMap)[idx] == id);
            return true;
        })
        .map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
    
    overlay.innerHTML = `
        <div style="background:white;border-radius:12px;width:90%;max-width:1000px;height:85vh;display:flex;flex-direction:column;overflow:hidden;">
            <div style="padding:1.5rem;border-bottom:1px solid #e5e7eb;display:flex;justify-content:space-between;align-items:center;">
                <h2 style="margin:0;">📋 题库选题</h2>
                <button onclick="closeQuestionPicker()" style="background:none;border:none;font-size:1.5rem;cursor:pointer;color:#6b7280;">×</button>
            </div>
            <div style="padding:1rem;border-bottom:1px solid #e5e7eb;display:flex;gap:1rem;flex-wrap:wrap;align-items:center;">
                <div style="flex:1;min-width:200px;">
                    <input type="text" id="picker-search" placeholder="🔍 搜索题目内容..." 
                           style="width:100%;padding:0.5rem 1rem;border:1px solid #e5e7eb;border-radius:8px;"
                           oninput="handlePickerSearch()">
                </div>
                <select id="picker-kp" onchange="handlePickerFilter()" style="padding:0.5rem 1rem;border:1px solid #e5e7eb;border-radius:8px;">
                    <option value="">全部知识点</option>
                    ${kpOptions}
                </select>
                <select id="picker-type" onchange="handlePickerFilter()" style="padding:0.5rem 1rem;border:1px solid #e5e7eb;border-radius:8px;">
                    <option value="">全部题型</option>
                    <option value="SINGLE_CHOICE">单选题</option>
                    <option value="MULTIPLE_CHOICE">多选题</option>
                    <option value="TRUE_FALSE">判断题</option>
                    <option value="FILL_BLANK">填空题</option>
                </select>
                <span style="color:#6b7280;font-size:0.9rem;">已选: <strong id="picker-selected-count">${selectedQuestionIds.length}</strong> 题</span>
            </div>
            <div id="picker-question-list" style="flex:1;overflow-y:auto;padding:1rem;">
                <div style="text-align:center;color:#9ca3af;padding:3rem;">加载中...</div>
            </div>
            <div style="padding:1rem;border-top:1px solid #e5e7eb;display:flex;justify-content:flex-end;gap:1rem;">
                <button onclick="closeQuestionPicker()" class="btn btn-secondary">取消</button>
                <button onclick="confirmPickerSelection()" class="btn btn-primary">确认选择</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(overlay);
    await loadPickerQuestions();
}

async function loadPickerQuestions() {
    const courseId = document.getElementById('teacher-exam-course').value;
    const listContainer = document.getElementById('picker-question-list');
    
    try {
        let url = `${API_BASE}/api/question/search?courseId=${courseId}`;
        if (pickerSearchKeyword) url += `&keyword=${encodeURIComponent(pickerSearchKeyword)}`;
        if (pickerKnowledgePointId) url += `&knowledgePointId=${pickerKnowledgePointId}`;
        if (pickerQuestionType) url += `&type=${pickerQuestionType}`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            allPickerQuestions = data.data;
            renderPickerQuestions();
        } else {
            listContainer.innerHTML = '<div style="text-align:center;color:#9ca3af;padding:3rem;">暂无题目</div>';
        }
    } catch (error) {
        console.error('Failed to load questions:', error);
        listContainer.innerHTML = '<div style="text-align:center;color:#ef4444;padding:3rem;">加载失败</div>';
    }
}

function renderPickerQuestions() {
    const listContainer = document.getElementById('picker-question-list');
    
    if (allPickerQuestions.length === 0) {
        listContainer.innerHTML = '<div style="text-align:center;color:#9ca3af;padding:3rem;">暂无符合条件的题目</div>';
        return;
    }
    
    let html = '';
    allPickerQuestions.forEach((question, index) => {
        const isSelected = selectedQuestionIds.includes(question.id);
        const kpName = question.knowledgePointName || 
                      (question.knowledgePointId ? knowledgePointsMap[question.knowledgePointId] : null) || 
                      '未关联';
        const typeName = {
            'SINGLE_CHOICE': '单选题',
            'MULTIPLE_CHOICE': '多选题',
            'TRUE_FALSE': '判断题',
            'FILL_BLANK': '填空题'
        }[question.type] || question.type;
        
        html += `
            <div style="border:1px solid ${isSelected ? '#6366f1' : '#e5e7eb'};border-radius:8px;padding:1rem;margin-bottom:0.75rem;background:${isSelected ? '#f5f3ff' : 'white'};">
                <div style="display:flex;align-items:flex-start;gap:1rem;">
                    <input type="checkbox" id="picker-q-${question.id}" ${isSelected ? 'checked' : ''}
                           onchange="togglePickerQuestion(${question.id})"
                           style="width:18px;height:18px;margin-top:0.25rem;flex-shrink:0;">
                    <div style="flex:1;">
                        <div style="display:flex;gap:0.5rem;margin-bottom:0.5rem;">
                            <span style="background:#6366f1;color:white;padding:0.125rem 0.5rem;border-radius:4px;font-size:0.75rem;">${typeName}</span>
                            <span style="background:#f3f4f6;color:#6b7280;padding:0.125rem 0.5rem;border-radius:4px;font-size:0.75rem;">知识点：${kpName}</span>
                            ${question.difficulty ? `<span style="background:#fef3c7;color:#d97706;padding:0.125rem 0.5rem;border-radius:4px;font-size:0.75rem;">难度：${question.difficulty}</span>` : ''}
                        </div>
                        <p style="margin:0 0 0.5rem 0;font-weight:500;">${index + 1}. ${question.content}</p>
                        ${question.options ? renderOptionsPreview(JSON.parse(question.options)) : ''}
                    </div>
                </div>
            </div>
        `;
    });
    
    listContainer.innerHTML = html;
    updatePickerSelectedCount();
}

function renderOptionsPreview(options) {
    const labels = ['A', 'B', 'C', 'D', 'E', 'F'];
    return `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;font-size:0.85rem;color:#6b7280;">
            ${options.map((opt, i) => `
                <div><span style="font-weight:600;">${labels[i]}.</span> ${typeof opt === 'string' ? opt : opt.label || opt}</div>
            `).join('')}
        </div>
    `;
}

function handlePickerSearch() {
    pickerSearchKeyword = document.getElementById('picker-search').value;
    loadPickerQuestions();
}

function handlePickerFilter() {
    pickerKnowledgePointId = document.getElementById('picker-kp').value;
    pickerQuestionType = document.getElementById('picker-type').value;
    loadPickerQuestions();
}

function togglePickerQuestion(questionId) {
    const checkbox = document.getElementById(`picker-q-${questionId}`);
    if (checkbox.checked) {
        if (!selectedQuestionIds.includes(questionId)) {
            selectedQuestionIds.push(questionId);
        }
    } else {
        selectedQuestionIds = selectedQuestionIds.filter(id => id !== questionId);
    }
    updatePickerSelectedCount();
    
    const item = checkbox.closest('[style*="border:1px solid"]');
    if (item) {
        item.style.borderColor = checkbox.checked ? '#6366f1' : '#e5e7eb';
        item.style.background = checkbox.checked ? '#f5f3ff' : 'white';
    }
}

function updatePickerSelectedCount() {
    const countEl = document.getElementById('picker-selected-count');
    if (countEl) countEl.textContent = selectedQuestionIds.length;
}

function closeQuestionPicker() {
    const overlay = document.getElementById('question-picker-overlay');
    if (overlay) overlay.remove();
}

function confirmPickerSelection() {
    document.getElementById('selected-count').textContent = selectedQuestionIds.length;
    updateSelectedQuestionsPreview();
    closeQuestionPicker();
}

function openAddQuestionModal() {
    const courseId = document.getElementById('teacher-exam-course').value;
    if (!courseId) {
        alert('请先选择课程');
        return;
    }
    
    loadKnowledgePoints();
    
    const overlay = document.createElement('div');
    overlay.id = 'add-question-overlay';
    overlay.style.cssText = `
        position: fixed; top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0,0,0,0.5); z-index: 10001;
        display: flex; align-items: center; justify-content: center;
    `;
    
    overlay.innerHTML = `
        <div style="background:white;border-radius:12px;width:90%;max-width:700px;max-height:85vh;display:flex;flex-direction:column;overflow:hidden;">
            <div style="padding:1.5rem;border-bottom:1px solid #e5e7eb;display:flex;justify-content:space-between;align-items:center;">
                <h2 style="margin:0;">➕ 添加题目</h2>
                <button onclick="closeAddQuestionModal()" style="background:none;border:none;font-size:1.5rem;cursor:pointer;color:#6b7280;">×</button>
            </div>
            <div style="flex:1;overflow-y:auto;padding:1.5rem;">
                <div style="margin-bottom:1rem;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:500;">题型</label>
                    <select id="new-q-type" onchange="handleQTypeChange()" style="width:100%;padding:0.5rem 1rem;border:1px solid #e5e7eb;border-radius:8px;">
                        <option value="SINGLE_CHOICE">单选题</option>
                        <option value="MULTIPLE_CHOICE">多选题</option>
                        <option value="TRUE_FALSE">判断题</option>
                        <option value="FILL_BLANK">填空题</option>
                    </select>
                </div>
                <div style="margin-bottom:1rem;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:500;">知识点</label>
                    <select id="new-q-kp" style="width:100%;padding:0.5rem 1rem;border:1px solid #e5e7eb;border-radius:8px;">
                        <option value="">请选择知识点</option>
                    </select>
                </div>
                <div style="margin-bottom:1rem;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:500;">难度</label>
                    <select id="new-q-difficulty" style="width:100%;padding:0.5rem 1rem;border:1px solid #e5e7eb;border-radius:8px;">
                        <option value="1">简单</option>
                        <option value="2" selected>中等</option>
                        <option value="3">困难</option>
                    </select>
                </div>
                <div style="margin-bottom:1rem;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:500;">题目内容</label>
                    <textarea id="new-q-content" rows="3" placeholder="请输入题目内容..." style="width:100%;padding:0.75rem;border:1px solid #e5e7eb;border-radius:8px;resize:vertical;"></textarea>
                </div>
                <div id="new-q-options-container" style="margin-bottom:1rem;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:500;">选项</label>
                    <div id="new-q-options-list">
                        <div style="display:flex;gap:0.5rem;margin-bottom:0.5rem;align-items:center;">
                            <span style="width:30px;text-align:center;font-weight:600;">A</span>
                            <input type="text" class="new-q-option" placeholder="选项A内容" style="flex:1;padding:0.5rem;border:1px solid #e5e7eb;border-radius:8px;">
                        </div>
                        <div style="display:flex;gap:0.5rem;margin-bottom:0.5rem;align-items:center;">
                            <span style="width:30px;text-align:center;font-weight:600;">B</span>
                            <input type="text" class="new-q-option" placeholder="选项B内容" style="flex:1;padding:0.5rem;border:1px solid #e5e7eb;border-radius:8px;">
                        </div>
                        <div style="display:flex;gap:0.5rem;margin-bottom:0.5rem;align-items:center;">
                            <span style="width:30px;text-align:center;font-weight:600;">C</span>
                            <input type="text" class="new-q-option" placeholder="选项C内容" style="flex:1;padding:0.5rem;border:1px solid #e5e7eb;border-radius:8px;">
                        </div>
                        <div style="display:flex;gap:0.5rem;margin-bottom:0.5rem;align-items:center;">
                            <span style="width:30px;text-align:center;font-weight:600;">D</span>
                            <input type="text" class="new-q-option" placeholder="选项D内容" style="flex:1;padding:0.5rem;border:1px solid #e5e7eb;border-radius:8px;">
                        </div>
                    </div>
                    <button onclick="addOption()" class="btn btn-secondary" style="margin-top:0.5rem;">+ 添加选项</button>
                </div>
                <div id="new-q-tf-container" style="margin-bottom:1rem;display:none;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:500;">正确答案</label>
                    <select id="new-q-tf-answer" style="width:100%;padding:0.5rem 1rem;border:1px solid #e5e7eb;border-radius:8px;">
                        <option value="true">正确</option>
                        <option value="false">错误</option>
                    </select>
                </div>
                <div style="margin-bottom:1rem;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:500;">正确答案</label>
                    <input type="text" id="new-q-answer" placeholder="单选题填A，多选题填AB，判断题填true/false，填空题填答案" style="width:100%;padding:0.5rem 1rem;border:1px solid #e5e7eb;border-radius:8px;">
                </div>
                <div style="margin-bottom:1rem;">
                    <label style="display:block;margin-bottom:0.5rem;font-weight:500;">答案解析</label>
                    <textarea id="new-q-analysis" rows="3" placeholder="请输入答案解析（选填）" style="width:100%;padding:0.75rem;border:1px solid #e5e7eb;border-radius:8px;resize:vertical;"></textarea>
                </div>
            </div>
            <div style="padding:1rem;border-top:1px solid #e5e7eb;display:flex;justify-content:flex-end;gap:1rem;">
                <button onclick="closeAddQuestionModal()" class="btn btn-secondary">取消</button>
                <button onclick="saveNewQuestion()" class="btn btn-primary">保存题目</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(overlay);
    
    const kpSelect = document.getElementById('new-q-kp');
    if (kpSelect) {
        setTimeout(() => {
            Object.entries(knowledgePointsMap).forEach(([id, name]) => {
                const option = document.createElement('option');
                option.value = id;
                option.textContent = name;
                kpSelect.appendChild(option);
            });
        }, 300);
    }
}

let newQOptionCount = 4;

function handleQTypeChange() {
    const type = document.getElementById('new-q-type').value;
    const optionsContainer = document.getElementById('new-q-options-container');
    const tfContainer = document.getElementById('new-q-tf-container');
    
    if (type === 'TRUE_FALSE') {
        optionsContainer.style.display = 'none';
        tfContainer.style.display = 'block';
    } else if (type === 'FILL_BLANK') {
        optionsContainer.style.display = 'none';
        tfContainer.style.display = 'none';
    } else {
        optionsContainer.style.display = 'block';
        tfContainer.style.display = 'none';
    }
}

function addOption() {
    const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const list = document.getElementById('new-q-options-list');
    if (newQOptionCount >= 8) {
        alert('最多8个选项');
        return;
    }
    
    const div = document.createElement('div');
    div.style.cssText = 'display:flex;gap:0.5rem;margin-bottom:0.5rem;align-items:center;';
    div.innerHTML = `
        <span style="width:30px;text-align:center;font-weight:600;">${labels[newQOptionCount]}</span>
        <input type="text" class="new-q-option" placeholder="选项${labels[newQOptionCount]}内容" style="flex:1;padding:0.5rem;border:1px solid #e5e7eb;border-radius:8px;">
        <button onclick="this.parentElement.remove()" style="background:none;border:none;color:#ef4444;cursor:pointer;padding:0.25rem;">✕</button>
    `;
    list.appendChild(div);
    newQOptionCount++;
}

async function saveNewQuestion() {
    const courseId = document.getElementById('teacher-exam-course').value;
    const type = document.getElementById('new-q-type').value;
    const kpId = document.getElementById('new-q-kp').value;
    const difficulty = document.getElementById('new-q-difficulty').value;
    const content = document.getElementById('new-q-content').value.trim();
    const analysis = document.getElementById('new-q-analysis').value.trim();
    
    if (!content) {
        alert('请输入题目内容');
        return;
    }
    
    let answer = '';
    let options = null;
    
    if (type === 'TRUE_FALSE') {
        answer = document.getElementById('new-q-tf-answer').value;
    } else if (type === 'FILL_BLANK') {
        answer = document.getElementById('new-q-answer').value.trim();
        if (!answer) {
            alert('请输入正确答案');
            return;
        }
    } else {
        const optionInputs = document.querySelectorAll('.new-q-option');
        const optionValues = [];
        optionInputs.forEach(input => {
            if (input.value.trim()) {
                optionValues.push(input.value.trim());
            }
        });
        
        if (optionValues.length < 2) {
            alert('请至少输入2个选项');
            return;
        }
        
        options = JSON.stringify(optionValues);
        answer = document.getElementById('new-q-answer').value.trim().toUpperCase();
        
        if (!answer) {
            alert('请输入正确答案');
            return;
        }
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/question/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                courseId: parseInt(courseId),
                knowledgePointId: kpId ? parseInt(kpId) : null,
                content,
                type,
                options,
                answer,
                analysis,
                difficulty: parseInt(difficulty)
            })
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            alert('题目添加成功！');
            closeAddQuestionModal();
            
            if (document.getElementById('question-picker-overlay')) {
                loadPickerQuestions();
            }
        } else {
            alert('添加失败：' + (data.message || '未知错误'));
        }
    } catch (error) {
        console.error('Failed to save question:', error);
        alert('添加失败：' + error.message);
    }
}

function closeAddQuestionModal() {
    const overlay = document.getElementById('add-question-overlay');
    if (overlay) overlay.remove();
    newQOptionCount = 4;
}

async function loadTeacherClasses() {
    const userId = getCurrentUserId();
    const role = getUserRole();
    console.log('Loading classes for userId:', userId, 'role:', role);
    
    const adminSection = document.getElementById('admin-class-section');
    const teacherSection = document.getElementById('teacher-class-section');
    
    if (role === 'ADMIN') {
        if (adminSection) adminSection.style.display = 'block';
        if (teacherSection) teacherSection.style.display = 'none';
        await loadAdminClasses();
    } else if (role === 'TEACHER') {
        if (adminSection) adminSection.style.display = 'none';
        if (teacherSection) teacherSection.style.display = 'block';
        await loadTeacherJoinedClasses(userId);
    }
}

async function loadAdminClasses() {
    try {
        const response = await fetch(`${API_BASE}/api/class/list`);
        console.log('Admin classes response status:', response.status);
        
        const data = await response.json();
        console.log('Admin classes data:', data);
        
        const classListContainer = document.getElementById('admin-class-list-container');
        const classSelect = document.getElementById('teacher-exam-class');
        
        if (classListContainer) {
            classListContainer.innerHTML = '';
        }
        if (classSelect) {
            classSelect.innerHTML = '<option value="">请选择班级</option>';
        }
        
        if (data.code === 200 && data.data) {
            const allClasses = data.data;
            
            if (allClasses.length === 0) {
                if (classListContainer) {
                    classListContainer.innerHTML = '<p style="text-align:center;color:#9ca3af;">暂无班级，请先创建班级</p>';
                }
                return;
            }
            
            allClasses.forEach(cls => {
                const inviteCode = (cls.inviteCode || getClassInviteCode(cls.id));
                if (classListContainer) {
                    classListContainer.innerHTML += `
                        <div style="display:flex;justify-content:space-between;align-items:center;padding:1rem;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:0.5rem;">
                            <div>
                                <h4>${cls.name}</h4>
                                <p style="font-size:0.8rem;color:#6b7280;">邀请码：<code>${inviteCode}</code></p>
                                <p style="font-size:0.8rem;color:#6b7280;">创建者ID：${cls.teacherId}</p>
                            </div>
                            <div style="display:flex;gap:0.5rem;">
                                <button class="btn btn-secondary btn-sm" onclick="copyInviteCode('${inviteCode}')">复制邀请码</button>
                                <button class="btn btn-danger btn-sm" onclick="deleteClass(${cls.id}, '${cls.name}')">删除</button>
                            </div>
                        </div>
                    `;
                }
                
                if (classSelect) {
                    classSelect.innerHTML += `
                        <option value="${cls.id}">${cls.name}</option>
                    `;
                }
            });
        } else {
            if (classListContainer) {
                classListContainer.innerHTML = '<p style="text-align:center;color:#9ca3af;">加载班级列表失败：' + (data.message || '未知错误') + '</p>';
            }
        }
    } catch (error) {
        console.error('Failed to load admin classes:', error);
        const classListContainer = document.getElementById('admin-class-list-container');
        if (classListContainer) {
            classListContainer.innerHTML = '<p style="text-align:center;color:#9ca3af;">加载班级列表失败：' + error.message + '</p>';
        }
    }
}

async function loadTeacherJoinedClasses(userId) {
    try {
        let response = await fetch(`${API_BASE}/api/class/teacher/${userId}`);
        
        if (response.status === 404) {
            console.log('Teacher classes endpoint not found, trying /api/class/list');
            response = await fetch(`${API_BASE}/api/class/list`);
        }
        
        console.log('Response status:', response.status);
        
        const data = await response.json();
        console.log('Response data:', data);
        
        const classListContainer = document.getElementById('class-list-container');
        const classSelect = document.getElementById('teacher-exam-class');
        
        if (!classListContainer && !classSelect) {
            console.error('No class-related elements found');
            return;
        }
        
        if (classListContainer) {
            classListContainer.innerHTML = '';
        }
        if (classSelect) {
            classSelect.innerHTML = '<option value="">请选择班级</option>';
        }
        
        if (data.code === 200 && data.data) {
            teacherClasses = data.data.filter(cls => String(cls.teacherId) === String(userId));
            
            if (teacherClasses.length === 0) {
                if (classListContainer) {
                    classListContainer.innerHTML = '<p style="text-align:center;color:#9ca3af;">暂无班级，请输入邀请码加入班级</p>';
                }
                return;
            }
            
            teacherClasses.forEach(cls => {
                const inviteCode = (cls.inviteCode || getClassInviteCode(cls.id));
                if (classListContainer) {
                    classListContainer.innerHTML += `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:1rem;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:0.5rem;">
                        <div>
                            <h4>${cls.name}</h4>
                            <p style="font-size:0.8rem;color:#6b7280;">邀请码：<code>${inviteCode}</code></p>
                        </div>
                        <button class="btn btn-secondary btn-sm" onclick="copyInviteCode('${inviteCode}')">复制邀请码</button>
                    </div>
                `;
                }
                
                if (classSelect) {
                    classSelect.innerHTML += `
                    <option value="${cls.id}">${cls.name}</option>
                `;
                }
            });
        } else {
            if (classListContainer) {
                classListContainer.innerHTML = '<p style="text-align:center;color:#9ca3af;">加载班级列表失败：' + (data.message || '未知错误') + '</p>';
            }
        }
    } catch (error) {
        console.error('Failed to load classes:', error);
        const classListContainer = document.getElementById('class-list-container');
        if (classListContainer) {
            classListContainer.innerHTML = '<p style="text-align:center;color:#9ca3af;">加载班级列表失败：' + error.message + '</p>';
        }
    }
}

async function loadTeacherClassesForUpload() {
    const userId = getCurrentUserId();
    const role = getUserRole();
    
    try {
        let response;
        
        if (role === 'ADMIN') {
            response = await fetch(`${API_BASE}/api/class/list`);
        } else if (role === 'TEACHER') {
            response = await fetch(`${API_BASE}/api/class/teacher/${userId}`);
            if (response.status === 404) {
                response = await fetch(`${API_BASE}/api/class/list`);
            }
        } else {
            return [];
        }
        
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            if (role === 'TEACHER') {
                return data.data.filter(cls => String(cls.teacherId) === String(userId));
            }
            return data.data;
        }
        return [];
    } catch (error) {
        console.error('Failed to load classes for upload:', error);
        return [];
    }
}

function generateInviteCode() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

async function createClass() {
    const role = getUserRole();
    if (role !== 'ADMIN') {
        alert('只有管理员可以创建班级');
        return;
    }
    
    const className = document.getElementById('class-name').value;
    
    if (!className) {
        alert('请输入班级名称');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/class/list`);
        const listData = await response.json();
        
        if (listData.code === 200 && listData.data.some(cls => cls.name === className)) {
            alert('班级名称已存在，请输入不同的名称');
            return;
        }
    } catch (e) {
        console.error('Failed to check class name:', e);
    }
    
    try {
        const userId = getCurrentUserId();
        console.log('Admin creating class:', { name: className, teacherId: userId });
        
        const response = await fetch(`${API_BASE}/api/class/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: className,
                teacherId: userId
            })
        });
        
        console.log('Response status:', response.status);
        const data = await response.json();
        console.log('Response data:', data);
        
        if (data.code === 200) {
            const newClass = data.data;
            newClass.inviteCode = newClass.inviteCode || generateInviteCode();
            saveClassInviteCode(newClass.id, newClass.inviteCode);
            
            alert('班级创建成功！邀请码：' + newClass.inviteCode);
            document.getElementById('class-name').value = '';
            loadTeacherClasses();
            loadTeacherDashboard();
        } else {
            alert(data.message || '创建失败');
        }
    } catch (error) {
        console.error('Failed to create class:', error);
        alert('创建失败: ' + error.message);
    }
}

function saveClassInviteCode(classId, inviteCode) {
    const codes = JSON.parse(localStorage.getItem('classInviteCodes') || '{}');
    codes[classId] = inviteCode;
    localStorage.setItem('classInviteCodes', JSON.stringify(codes));
}

function getClassInviteCode(classId) {
    const codes = JSON.parse(localStorage.getItem('classInviteCodes') || '{}');
    return codes[classId] || generateInviteCode();
}

async function deleteClass(classId, className) {
    if (!confirm(`确定要删除班级「${className}」吗？删除后无法恢复。`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/class/${classId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            const codes = JSON.parse(localStorage.getItem('classInviteCodes') || '{}');
            delete codes[classId];
            localStorage.setItem('classInviteCodes', JSON.stringify(codes));
            
            alert('删除成功！');
            loadTeacherClasses();
            loadTeacherDashboard();
        } else {
            alert(data.message || '删除失败');
        }
    } catch (error) {
        console.error('Failed to delete class:', error);
        alert('删除失败: ' + error.message);
    }
}

function copyInviteCode(code) {
    navigator.clipboard.writeText(code).then(() => {
        alert('邀请码已复制到剪贴板！');
    }).catch(() => {
        alert('复制失败，请手动复制：' + code);
    });
}

async function joinClass() {
    const role = getUserRole();
    const userId = getCurrentUserId();
    
    if (!userId) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const inviteCode = document.getElementById('class-invite-code').value;
    
    if (!inviteCode) {
        alert('请输入邀请码');
        return;
    }
    
    try {
        const listResponse = await fetch(`${API_BASE}/api/class/list`);
        const listData = await listResponse.json();
        
        if (listData.code !== 200) {
            alert('获取班级列表失败');
            return;
        }
        
        const targetClass = listData.data.find(cls => (cls.inviteCode || getClassInviteCode(cls.id)) === inviteCode.toUpperCase());
        
        if (!targetClass) {
            alert('邀请码无效，请检查后重试');
            return;
        }
        
        if (role === 'TEACHER' || role === 'ADMIN') {
            let existingClasses = [];
            
            const existingResponse = await fetch(`${API_BASE}/api/class/teacher/${userId}`);
            
            if (existingResponse.status === 200) {
                const existingData = await existingResponse.json();
                if (existingData.code === 200 && existingData.data) {
                    existingClasses = existingData.data;
                }
            } else {
                const altResponse = await fetch(`${API_BASE}/api/class/list`);
                const altData = await altResponse.json();
                if (altData.code === 200 && altData.data) {
                    existingClasses = altData.data.filter(cls => String(cls.teacherId) === String(userId));
                }
            }
            
            if (existingClasses.some(cls => String(cls.id) === String(targetClass.id))) {
                alert('您已经加入了该班级');
                return;
            }
            
            const response = await fetch(`${API_BASE}/api/class/${targetClass.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    teacherId: userId
                })
            });
            
            const data = await response.json();
            
            if (data.code === 200) {
                alert('加入班级成功！');
                document.getElementById('class-invite-code').value = '';
                loadTeacherClasses();
                loadTeacherDashboard();
            } else {
                alert(data.message || '加入失败');
            }
        } else if (role === 'STUDENT') {
            const user = getCurrentUser();
            if (user.classId && String(user.classId) === String(targetClass.id)) {
                alert('您已经加入了该班级');
                return;
            }
            
            const response = await fetch(`${API_BASE}/api/class/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    inviteCode: inviteCode.toUpperCase(),
                    userId: userId
                })
            });
            
            const data = await response.json();
            
            if (data.code === 200) {
                const updatedUser = data.data;
                localStorage.setItem('currentUser', JSON.stringify({
                    ...user,
                    classId: targetClass.id
                }));
                
                alert('加入班级成功！');
                document.getElementById('class-invite-code').value = '';
                loadProfilePage();
                if (document.querySelector('.modal-overlay')) {
                    document.querySelector('.modal-overlay').remove();
                }
            } else {
                alert(data.message || '加入失败');
            }
        }
    } catch (error) {
        console.error('Failed to join class:', error);
        alert('加入失败: ' + error.message);
    }
}

async function loadTeacherDashboard() {
    const userId = getCurrentUserId();
    if (!userId) return;
    
    await loadTeacherExamCourses();
    await loadTeacherClasses();
    
    try {
        const classRes = await fetch(`${API_BASE}/api/class/teacher/${userId}`);
        const classData = await classRes.json();
        
        let classCount = 0;
        let studentCount = 0;
        
        if (classData.code === 200 && classData.data) {
            classCount = classData.data.length;
            
            for (const cls of classData.data) {
                try {
                    const studentRes = await fetch(`${API_BASE}/api/class/${cls.id}/students`);
                    const studentData = await studentRes.json();
                    if (studentData.code === 200 && studentData.data) {
                        studentCount += studentData.data.length;
                    }
                } catch (e) {
                    console.error('Failed to load class students:', e);
                }
            }
        }
        
        document.getElementById('teacher-class-count').textContent = classCount;
        document.getElementById('teacher-student-count').textContent = studentCount;
        document.getElementById('teacher-pending-count').textContent = '0';
        document.getElementById('teacher-accuracy').textContent = '--';
        
        try {
            const analysisRes = await fetch(`${API_BASE}/api/report/analyze/${userId}`);
            const analysisData = await analysisRes.json();
            if (analysisData.code === 200 && analysisData.data && analysisData.data.hasData) {
                const avgAccuracy = analysisData.data.averageAccuracy;
                document.getElementById('teacher-accuracy').textContent = (avgAccuracy || 0) + '%';
            }
        } catch (e) {
            console.error('Failed to load teacher analysis:', e);
        }
        
        await loadResources();
        const uploadBtn = document.getElementById('upload-resource-btn');
        if (uploadBtn) uploadBtn.style.display = 'inline-flex';
        
        // 加载教师端动态数据
        await loadTeacherKnowledgeOverview();
        await loadTeacherClassSuggestions();
        await loadTeacherTodoList();
        await loadTeacherClassScores();
        await loadTeacherClassChart();
        await loadTeacherWeakPoints();
    } catch (error) {
        console.error('Failed to load teacher dashboard:', error);
    }
}

// 加载教师端班级知识点掌握总览
async function loadTeacherKnowledgeOverview() {
    const container = document.getElementById('teacher-knowledge-overview');
    if (!container) return;
    
    try {
        const userId = getCurrentUserId();
        const response = await fetch(`${API_BASE}/api/class/teacher/${userId}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            let html = '';
            for (const cls of data.data) {
                let accuracy = 0;
                let weakPoint = '暂无数据';
                
                try {
                    const analysisRes = await fetch(`${API_BASE}/api/report/class/${cls.id}/analysis`);
                    const analysisData = await analysisRes.json();
                    if (analysisData.code === 200 && analysisData.data) {
                        const info = analysisData.data;
                        accuracy = info.averageAccuracy || 0;
                        weakPoint = info.weakPoint || '暂无数据';
                    }
                } catch (e) {
                    console.error('Failed to load class analysis:', e);
                }
                
                html += `
                    <div class="list-item">
                        <h4>${cls.name} · 知识点掌握</h4>
                        <p>班级平均正确率：${accuracy}% · 主要薄弱点：${weakPoint}</p>
                        <div class="progress-bar"><div class="progress-fill" style="width:${accuracy}%;"></div></div>
                    </div>
                `;
            }
            container.innerHTML = html || '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无班级数据</div>';
        } else {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无班级，请先创建或加入班级</div>';
        }
    } catch (error) {
        console.error('Failed to load teacher knowledge overview:', error);
        container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">加载失败</div>';
    }
}

// 加载教师端班级学习建议
async function loadTeacherClassSuggestions() {
    const container = document.getElementById('teacher-class-suggestions');
    if (!container) return;
    
    try {
        const userId = getCurrentUserId();
        const response = await fetch(`${API_BASE}/api/report/teacher/${userId}/suggestions`);
        
        if (!response.ok) {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无学习建议，请等待学生完成测验后生成</div>';
            return;
        }
        
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            let html = '';
            for (const suggestion of data.data) {
                html += `
                    <div class="list-item">
                        <h4>${suggestion.title || '📚 教学建议'}</h4>
                        <p>${suggestion.content || suggestion}</p>
                    </div>
                `;
            }
            container.innerHTML = html;
        } else {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无学习建议，请等待学生完成测验后生成</div>';
        }
    } catch (error) {
        console.error('Failed to load teacher class suggestions:', error);
        container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无学习建议</div>';
    }
}

// 加载考试管理课程选择
async function loadExamCourses() {
    const select = document.getElementById('exam-course');
    if (!select) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/course/list`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            let html = '<option value="">请选择课程</option>';
            for (const course of data.data) {
                html += `<option value="${course.id}">${course.name}</option>`;
            }
            select.innerHTML = html;
        }
    } catch (error) {
        console.error('Failed to load exam courses:', error);
    }
}

// 加载教师创建测验课程选择
async function loadTeacherExamCourses() {
    const select = document.getElementById('teacher-exam-course');
    if (!select) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/course/list`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            let html = '<option value="">请选择课程</option>';
            for (const course of data.data) {
                html += `<option value="${course.id}">${course.name}</option>`;
            }
            select.innerHTML = html;
        }
    } catch (error) {
        console.error('Failed to load teacher exam courses:', error);
    }
}

// 根据课程加载知识点
async function loadKnowledgePointsByCourse() {
    const container = document.getElementById('exam-knowledge-points');
    const courseId = document.getElementById('exam-course').value;
    
    if (!container) return;
    
    if (!courseId) {
        container.innerHTML = '<p style="font-size: 0.85rem; color: var(--text-secondary);">请先选择课程</p>';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/knowledge/course/${courseId}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            let html = '';
            for (const point of data.data) {
                html += `
                    <label style="display: flex; align-items: center; gap: 0.5rem; margin-right: 1rem; margin-bottom: 0.5rem;">
                        <input type="checkbox" value="${point.id}"> ${point.name}
                    </label>
                `;
            }
            container.innerHTML = html;
        } else {
            container.innerHTML = '<p style="font-size: 0.85rem; color: var(--text-secondary);">该课程暂无知识点</p>';
        }
    } catch (error) {
        console.error('Failed to load knowledge points:', error);
        container.innerHTML = '<p style="font-size: 0.85rem; color: var(--text-secondary);">加载失败</p>';
    }
}

let teacherTodoRefreshInterval = null;
let adminStatsRefreshInterval = null;

// 加载教师端待处理列表
async function loadTeacherTodoList() {
    const container = document.getElementById('teacher-todo-list');
    if (!container) return;
    
    try {
        const userId = getCurrentUserId();
        const response = await fetch(`${API_BASE}/api/exam/teacher/${userId}/ungraded`);
        
        if (!response.ok) {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无待处理事项</div>';
            return;
        }
        
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            let html = '';
            for (const exam of data.data) {
                const dueDate = exam.dueDate ? exam.dueDate.split('T')[0] : '';
                html += `
                    <div class="list-item" style="display:flex;justify-content:space-between;align-items:center;">
                        <div>
                            <h4>${exam.title} · ${exam.className || '未分配班级'}</h4>
                            <p>总人数：${exam.totalStudents || 0} 人 · 已完成：${exam.completedStudents || 0} 人 · 待完成：${exam.pendingStudents || 0} 人</p>
                            <p style="font-size:0.8rem;color:var(--text-muted);">${dueDate ? '截止时间：' + dueDate : ''}</p>
                        </div>
                        <span class="tag tag-warning">待查看完成状态</span>
                    </div>
                `;
            }
            container.innerHTML = html;
        } else {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无待处理事项</div>';
        }
    } catch (error) {
        console.error('Failed to load teacher todo list:', error);
        container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无待处理事项</div>';
    }
}

// 启动教师端待处理列表定时刷新
function startTeacherTodoRefresh() {
    if (teacherTodoRefreshInterval) {
        clearInterval(teacherTodoRefreshInterval);
    }
    
    const user = getCurrentUser();
    if (!user || (user.role !== 'TEACHER' && user.role !== 'ADMIN')) {
        return;
    }
    
    loadTeacherTodoList();
    
    teacherTodoRefreshInterval = setInterval(() => {
        loadTeacherTodoList();
    }, 10000);
}

// 停止教师端待处理列表定时刷新
function stopTeacherTodoRefresh() {
    if (teacherTodoRefreshInterval) {
        clearInterval(teacherTodoRefreshInterval);
        teacherTodoRefreshInterval = null;
    }
}

// 启动管理员端统计数据定时刷新
function startAdminStatsRefresh() {
    if (adminStatsRefreshInterval) {
        clearInterval(adminStatsRefreshInterval);
    }
    
    const user = getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
        return;
    }
    
    loadOverviewStats();
    loadRealtimeStats();
    loadAdminKnowledgeHeatmap();
    loadAdminPlatformWarnings();
    
    adminStatsRefreshInterval = setInterval(() => {
        loadOverviewStats();
        loadRealtimeStats();
        loadAdminKnowledgeHeatmap();
        loadAdminPlatformWarnings();
    }, 5000);
}

// 停止管理员端统计数据定时刷新
function stopAdminStatsRefresh() {
    if (adminStatsRefreshInterval) {
        clearInterval(adminStatsRefreshInterval);
        adminStatsRefreshInterval = null;
    }
}

// 加载教师端班级平均分
async function loadTeacherClassScores() {
    const container = document.getElementById('teacher-class-scores');
    if (!container) return;
    
    try {
        const userId = getCurrentUserId();
        const response = await fetch(`${API_BASE}/api/class/teacher/${userId}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            let html = '';
            for (const cls of data.data) {
                let avgScore = 0;
                let passRate = 0;
                
                try {
                    const scoreRes = await fetch(`${API_BASE}/api/report/class/${cls.id}/scores`);
                    if (scoreRes.ok) {
                        const scoreData = await scoreRes.json();
                        if (scoreData.code === 200 && scoreData.data) {
                            avgScore = Math.round(scoreData.data.averageScore || 0);
                            passRate = Math.round(scoreData.data.passRate || 0);
                        }
                    }
                } catch (e) {
                    console.error('Failed to load class scores:', e);
                }
                
                html += `
                    <div class="list-item"><h4>${cls.name} · 平均分</h4><p>班级平均：${avgScore} 分 · 及格率：${passRate}%</p><div class="progress-bar"><div class="progress-fill" style="width:${avgScore}%;"></div></div></div>
                `;
            }
            container.innerHTML = html || '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无班级数据</div>';
        } else {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无班级，请先创建或加入班级</div>';
        }
    } catch (error) {
        console.error('Failed to load teacher class scores:', error);
        container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">加载失败</div>';
    }
}

// 加载教师端班级对比图表
async function loadTeacherClassChart() {
    const container = document.getElementById('teacher-class-chart');
    if (!container) return;
    
    try {
        const userId = getCurrentUserId();
        const response = await fetch(`${API_BASE}/api/class/teacher/${userId}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            const classScores = [];
            let maxScore = 1;
            
            for (const cls of data.data) {
                let avgScore = 0;
                
                try {
                    const scoreRes = await fetch(`${API_BASE}/api/report/class/${cls.id}/scores`);
                    if (scoreRes.ok) {
                        const scoreData = await scoreRes.json();
                        if (scoreData.code === 200 && scoreData.data) {
                            avgScore = Math.round(scoreData.data.averageScore || 0);
                        }
                    }
                } catch (e) {
                    console.error('Failed to load class scores:', e);
                }
                
                classScores.push({ name: cls.name, score: avgScore });
                if (avgScore > maxScore) maxScore = avgScore;
            }
            
            const chartHeight = 180;
            let html = '';
            for (const cls of classScores) {
                const barHeight = Math.max(8, (cls.score / maxScore) * chartHeight);
                html += `
                    <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
                        <div style="width: 60px; background: linear-gradient(135deg, var(--primary-color), var(--secondary-color)); border-radius: var(--radius-sm); height: ${barHeight}px;">
                            <div style="text-align:center;font-size:0.75rem;color:white;padding-top:4px;">${cls.score}</div>
                        </div>
                        <span style="font-size: 0.85rem; color: var(--text-secondary);">${cls.name}</span>
                    </div>
                `;
            }
            container.innerHTML = html || '<div style="text-align:center;color:var(--text-secondary);">暂无数据</div>';
        } else {
            container.innerHTML = '<div style="text-align:center;color:var(--text-secondary);">暂无班级数据</div>';
        }
    } catch (error) {
        console.error('Failed to load teacher class chart:', error);
        container.innerHTML = '<div style="text-align:center;color:var(--text-secondary);">加载失败</div>';
    }
}

// 加载教师端各班薄弱知识点
async function loadTeacherWeakPoints() {
    const container = document.getElementById('teacher-weak-points');
    if (!container) return;
    
    try {
        const userId = getCurrentUserId();
        const response = await fetch(`${API_BASE}/api/class/teacher/${userId}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data && data.data.length > 0) {
            let html = '';
            for (const cls of data.data) {
                let weakPoint = '';
                let masteryRate = 0;
                
                try {
                    const analysisRes = await fetch(`${API_BASE}/api/report/class/${cls.id}/analysis`);
                    if (analysisRes.ok) {
                        const analysisData = await analysisRes.json();
                        if (analysisData.code === 200 && analysisData.data && analysisData.data.weakPoint) {
                            weakPoint = analysisData.data.weakPoint;
                            masteryRate = analysisData.data.weakPointMasteryRate || 0;
                        }
                    }
                } catch (e) {
                    console.error('Failed to load class analysis:', e);
                }
                
                if (weakPoint) {
                    const color = masteryRate < 60 ? 'linear-gradient(135deg, var(--danger-color), #f87171)' : 
                                  masteryRate < 70 ? 'linear-gradient(135deg, var(--warning-color), #fbbf24)' : 
                                  'linear-gradient(135deg, var(--success-color), #34d399)';
                    html += `
                        <div class="list-item"><h4>${cls.name} · ${weakPoint}</h4><p>掌握度：${masteryRate}%</p><div class="progress-bar"><div class="progress-fill" style="width:${masteryRate}%; background: ${color};"></div></div></div>
                    `;
                }
            }
            container.innerHTML = html || '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无薄弱知识点数据</div>';
        } else {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无班级，请先创建或加入班级</div>';
        }
    } catch (error) {
        console.error('Failed to load teacher weak points:', error);
        container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">加载失败</div>';
    }
}
// 加载管理员用户列表
async function loadAdminUserList() {
    const container = document.getElementById('admin-user-list');
    if (!container) return;
    
    const searchInput = document.getElementById('admin-user-search');
    const keyword = searchInput ? searchInput.value.trim() : '';
    
    try {
        const url = keyword 
            ? `${API_BASE}/api/auth/users?keyword=${encodeURIComponent(keyword)}`
            : `${API_BASE}/api/auth/users`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            const users = data.data;
            const roleMap = { 'STUDENT': '学生', 'TEACHER': '教师', 'ADMIN': '管理员' };
            
            let html = '';
            
            if (keyword) {
                for (const user of users) {
                    const roleName = roleMap[user.role] || user.role;
                    html += `
                        <div class="list-item" style="display:flex;justify-content:space-between;align-items:center;">
                            <div><h4>${user.name}</h4><p>用户名：${user.username} | 角色：${roleName}</p></div>
                            <div style="display: flex; gap: 8px;">
                                <button class="btn btn-sm btn-outline" onclick="showUserDetail(${user.id})">详情</button>
                                <span class="tag tag-success">正常</span>
                            </div>
                        </div>
                    `;
                }
                if (users.length === 0) {
                    html = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">未找到匹配的用户</div>';
                }
            } else {
                const displayCount = Math.min(users.length, 3);
                
                for (let i = 0; i < displayCount; i++) {
                    const user = users[i];
                    const roleName = roleMap[user.role] || user.role;
                    html += `
                        <div class="list-item" style="display:flex;justify-content:space-between;align-items:center;">
                            <div><h4>${user.name}</h4><p>用户名：${user.username} | 角色：${roleName}</p></div>
                            <div style="display: flex; gap: 8px;">
                                <button class="btn btn-sm btn-outline" onclick="showUserDetail(${user.id})">详情</button>
                                <span class="tag tag-success">正常</span>
                            </div>
                        </div>
                    `;
                }
                
                if (users.length > 3) {
                    html += `
                        <div class="list-item" style="text-align:center;">
                            <button class="btn btn-outline" onclick="openUserSearchModal()">查看全部 (${users.length}人)</button>
                        </div>
                    `;
                }
            }
            
            container.innerHTML = html || '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无用户</div>';
        } else {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">加载失败</div>';
        }
    } catch (error) {
        console.error('Failed to load admin user list:', error);
        container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">加载失败</div>';
    }
}

function searchAdminUsers() {
    loadAdminUserList();
}

async function addUser() {
    const username = document.getElementById('add-user-username').value.trim();
    const name = document.getElementById('add-user-name').value.trim();
    const role = document.getElementById('add-user-role').value;
    const password = document.getElementById('add-user-password').value;

    if (!username || !name || !password) {
        alert('请填写完整信息');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password, name, role })
        });

        const data = await response.json();

        if (data.code === 200) {
            alert('用户添加成功');
            document.getElementById('add-user-username').value = '';
            document.getElementById('add-user-name').value = '';
            document.getElementById('add-user-password').value = '';
            loadAdminUserList();
        } else {
            alert(data.message || '添加失败');
        }
    } catch (error) {
        console.error('Failed to add user:', error);
        alert('添加失败，请检查网络连接');
    }
}

let currentUserId = null;

function openUserSearchModal() {
    document.getElementById('user-search-modal').style.display = 'flex';
    loadAllUsersForSearch();
}

function closeUserSearchModal() {
    document.getElementById('user-search-modal').style.display = 'none';
    document.getElementById('user-search-input').value = '';
}

async function loadAllUsersForSearch() {
    const container = document.getElementById('user-search-results');
    if (!container) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/auth/users`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            renderUserList(data.data);
        }
    } catch (error) {
        console.error('Failed to load users:', error);
    }
}

function renderUserList(users) {
    const container = document.getElementById('user-search-results');
    if (!container) return;
    
    const roleMap = { 'STUDENT': '学生', 'TEACHER': '教师', 'ADMIN': '管理员' };
    
    let html = '';
    for (const user of users) {
        const roleName = roleMap[user.role] || user.role;
        html += `
            <div class="list-item" style="display:flex;justify-content:space-between;align-items:center;">
                <div><h4>${user.name}</h4><p>用户名：${user.username} | 角色：${roleName}</p></div>
                <button class="btn btn-sm btn-outline" onclick="showUserDetail(${user.id})">详情</button>
            </div>
        `;
    }
    
    container.innerHTML = html || '<div class="list-item" style="text-align:center;color:var(--text-secondary);">暂无用户</div>';
}

async function searchUsers() {
    const keyword = document.getElementById('user-search-input').value.trim();
    const container = document.getElementById('user-search-results');
    
    if (!keyword) {
        loadAllUsersForSearch();
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/auth/users?keyword=${encodeURIComponent(keyword)}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            renderUserList(data.data);
        } else {
            container.innerHTML = '<div class="list-item" style="text-align:center;color:var(--text-secondary);">未找到匹配的用户</div>';
        }
    } catch (error) {
        console.error('Failed to search users:', error);
    }
}

async function showUserDetail(userId) {
    currentUserId = userId;
    
    try {
        const response = await fetch(`${API_BASE}/api/auth/users/${userId}`);
        const data = await response.json();
        
        if (data.code === 200 && data.data) {
            const user = data.data;
            
            document.getElementById('detail-id').value = user.id;
            document.getElementById('detail-username').value = user.username;
            document.getElementById('detail-name').value = user.name;
            document.getElementById('detail-password').value = '******';
            document.getElementById('detail-role').value = user.role;
            
            const searchModal = document.getElementById('user-search-modal');
            if (searchModal && searchModal.style.display !== 'none') {
                closeUserSearchModal();
            }
            
            document.getElementById('user-detail-modal').style.display = 'flex';
        } else {
            alert('获取用户详情失败: ' + (data.message || '未知错误'));
        }
    } catch (error) {
        console.error('Failed to load user detail:', error);
        alert('加载用户详情失败: ' + error.message);
    }
}

async function saveUserDetail() {
    if (!currentUserId) return;
    
    const name = document.getElementById('detail-name').value.trim();
    const role = document.getElementById('detail-role').value;
    
    if (!name) {
        alert('姓名不能为空');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/auth/users/${currentUserId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, role })
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            alert('修改成功');
            closeUserDetailModal();
            loadAdminUserList();
        } else {
            alert(data.message || '修改失败');
        }
    } catch (error) {
        console.error('Failed to save user detail:', error);
        alert('修改失败: ' + error.message);
    }
}

function closeUserDetailModal() {
    document.getElementById('user-detail-modal').style.display = 'none';
    currentUserId = null;
}

function showChangePasswordModal() {
    document.getElementById('user-detail-modal').style.display = 'none';
    document.getElementById('change-password-modal').style.display = 'flex';
    document.getElementById('modal-new-password').value = '';
    document.getElementById('modal-confirm-password').value = '';
}

function closeChangePasswordModal() {
    document.getElementById('change-password-modal').style.display = 'none';
}

async function modalChangePassword() {
    const newPassword = document.getElementById('modal-new-password').value;
    const confirmPassword = document.getElementById('modal-confirm-password').value;
    
    if (!newPassword) {
        alert('请输入新密码');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('两次输入的密码不一致');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/auth/users/${currentUserId}/password`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ password: newPassword })
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            alert('密码修改成功');
            closeChangePasswordModal();
            document.getElementById('user-detail-modal').style.display = 'flex';
        } else {
            alert(data.message || '修改失败');
        }
    } catch (error) {
        console.error('Failed to change password:', error);
        alert('修改失败');
    }
}

async function deleteUser() {
    if (!confirm('确定要注销该用户吗？此操作不可撤销！')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/auth/users/${currentUserId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            alert('用户注销成功');
            closeUserDetailModal();
            loadAdminUserList();
        } else {
            alert(data.message || '注销失败');
        }
    } catch (error) {
        console.error('Failed to delete user:', error);
        alert('注销失败');
    }
}

let isCreatingExam = false;

async function teacherCreateExam() {
    if (isCreatingExam) {
        return;
    }
    
    const classId = document.getElementById('teacher-exam-class').value;
    const courseId = document.getElementById('teacher-exam-course').value;
    const title = document.getElementById('teacher-exam-title').value;
    const duration = document.getElementById('teacher-exam-duration').value;
    
    if (!classId) {
        alert('请选择班级');
        return;
    }
    if (!courseId) {
        alert('请选择课程');
        return;
    }
    if (!title) {
        alert('请输入测验名称');
        return;
    }
    if (selectedQuestionIds.length === 0) {
        alert('请选择至少一道题目');
        return;
    }
    
    const courseSubjectMap = {
        1: '数学',
        2: '语文',
        3: '英语'
    };
    const subjectName = courseSubjectMap[courseId] || '数学';
    
    isCreatingExam = true;
    
    try {
        const userId = getCurrentUserId();
        const response = await fetch(`${API_BASE}/api/exam/create?teacherId=${userId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title,
                classId: parseInt(classId),
                courseId: parseInt(courseId),
                duration: parseInt(duration) || 30,
                questionIds: selectedQuestionIds,
                subjectName: subjectName
            })
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            alert('测验创建成功！');
            const titleEl = document.getElementById('teacher-exam-title');
            if (titleEl) titleEl.value = '';
            const durationEl = document.getElementById('teacher-exam-duration');
            if (durationEl) durationEl.value = '30';
            const courseEl = document.getElementById('teacher-exam-course');
            if (courseEl) courseEl.value = '';
            const classEl = document.getElementById('teacher-exam-class');
            if (classEl) classEl.value = '';
            const questionSection = document.getElementById('question-section');
            if (questionSection) questionSection.style.display = 'none';
            const questionList = document.getElementById('question-list');
            if (questionList) questionList.innerHTML = '';
            selectedQuestionIds = [];
            const selectedCount = document.getElementById('selected-count');
            if (selectedCount) selectedCount.textContent = '0';
            const selectedQuestionsPreview = document.getElementById('selected-questions-preview');
            if (selectedQuestionsPreview) {
                selectedQuestionsPreview.innerHTML = '<div style="text-align:center;color:#9ca3af;padding:1rem;">暂未选择题目</div>';
            }
            loadExamList();
        } else {
            alert(data.message || '创建失败');
        }
    } catch (error) {
        console.error('Failed to create exam:', error);
        alert('创建失败: ' + error.message);
    } finally {
        isCreatingExam = false;
    }
}

// ==================== 个人主页相关函数 ====================

async function loadProfilePage() {
    const user = getCurrentUser();
    if (!user) {
        alert('请先登录');
        switchTab('login');
        return;
    }
    
    const name = user.username || user.name || '用户';
    document.getElementById('profile-username').textContent = name;
    document.getElementById('profile-role').textContent = getRoleName(user.role);
    document.getElementById('profile-id').textContent = user.userId || user.id || '-';
    document.getElementById('profile-welcome').textContent = `你好，${name} 👋`;
    
    const avatarText = document.getElementById('profile-avatar-text');
    if (avatarText) {
        avatarText.textContent = name.charAt(0).toUpperCase();
    }
    
    const adminClassDiv = document.getElementById('profile-admin-class');
    const joinClassDiv = document.getElementById('profile-join-class');
    const myClassesDiv = document.getElementById('profile-my-classes');
    
    if (user.role === 'ADMIN') {
        adminClassDiv.style.display = 'block';
        joinClassDiv.style.display = 'none';
        myClassesDiv.style.display = 'none';
        await loadProfileAdminClasses();
    } else {
        adminClassDiv.style.display = 'none';
        joinClassDiv.style.display = 'block';
        myClassesDiv.style.display = 'block';
        await loadProfileMyClasses();
    }
    
}

function getRoleName(role) {
    const roleMap = {
        'ADMIN': '管理员',
        'TEACHER': '教师',
        'STUDENT': '学生'
    };
    return roleMap[role] || role;
}

function showProfileForm() {
    alert('个人信息编辑功能开发中...');
}

async function changePassword() {
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (!currentPassword || !newPassword || !confirmPassword) {
        alert('请填写所有密码字段');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('两次输入的新密码不一致');
        return;
    }
    
    if (newPassword.length < 6) {
        alert('新密码长度不能少于6位');
        return;
    }
    
    try {
        const user = getCurrentUser();
        const response = await fetch(`${API_BASE}/api/user/password`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: user.userId || user.id,
                oldPassword: currentPassword,
                newPassword: newPassword
            })
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            alert('密码修改成功！');
            document.getElementById('current-password').value = '';
            document.getElementById('new-password').value = '';
            document.getElementById('confirm-password').value = '';
        } else {
            alert(data.message || '密码修改失败');
        }
    } catch (error) {
        console.error('Failed to change password:', error);
        alert('密码修改失败');
    }
}

async function profileCreateClass() {
    const role = getUserRole();
    if (role !== 'ADMIN') {
        alert('只有管理员可以创建班级');
        return;
    }
    
    const className = document.getElementById('profile-class-name').value;
    
    if (!className) {
        alert('请输入班级名称');
        return;
    }
    
    try {
        const listResponse = await fetch(`${API_BASE}/api/class/list`);
        const listData = await listResponse.json();
        
        if (listData.code === 200 && listData.data.some(cls => cls.name === className)) {
            alert('班级名称已存在，请输入不同的名称');
            return;
        }
    } catch (e) {
        console.error('Failed to check class name:', e);
    }
    
    try {
        const userId = getCurrentUserId();
        const response = await fetch(`${API_BASE}/api/class/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: className,
                teacherId: userId
            })
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            const newClass = data.data;
            newClass.inviteCode = newClass.inviteCode || generateInviteCode();
            saveClassInviteCode(newClass.id, newClass.inviteCode);
            
            alert('班级创建成功！邀请码：' + newClass.inviteCode);
            document.getElementById('profile-class-name').value = '';
            loadProfileAdminClasses();
            loadProfileMyClasses();
        } else {
            alert(data.message || '创建失败');
        }
    } catch (error) {
        console.error('Failed to create class:', error);
        alert('创建失败: ' + error.message);
    }
}

async function profileJoinClass() {
    const role = getUserRole();
    if (role !== 'TEACHER' && role !== 'STUDENT') {
        alert('只有老师和学生可以加入班级');
        return;
    }
    
    const inviteCode = document.getElementById('profile-invite-code').value;
    
    if (!inviteCode) {
        alert('请输入邀请码');
        return;
    }
    
    try {
        const userId = getCurrentUserId();
        const user = getCurrentUser();
        
        const response = await fetch(`${API_BASE}/api/class/join`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inviteCode: inviteCode.toUpperCase(),
                userId: userId
            })
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            const listResponse = await fetch(`${API_BASE}/api/class/list`);
            const listData = await listResponse.json();
            if (listData.code === 200 && listData.data) {
                const targetClass = listData.data.find(cls => (cls.inviteCode || getClassInviteCode(cls.id)) === inviteCode.toUpperCase());
                if (targetClass) {
                    localStorage.setItem('currentUser', JSON.stringify({
                        ...user,
                        classId: targetClass.id
                    }));
                }
            }
            
            alert('加入班级成功！');
            document.getElementById('profile-invite-code').value = '';
            loadProfilePage();
            
            if (role === 'TEACHER') {
                loadTeacherDashboard();
            }
        } else {
            alert(data.message || '加入班级失败');
        }
    } catch (error) {
        console.error('Failed to join class:', error);
        alert('加入失败: ' + error.message);
    }
}

async function loadProfileAdminClasses() {
    try {
        const response = await fetch(`${API_BASE}/api/class/list`);
        const data = await response.json();
        
        const container = document.getElementById('profile-admin-class-list');
        
        if (data.code === 200 && data.data) {
            if (data.data.length === 0) {
                container.innerHTML = '<p style="color:#9ca3af;">暂无班级</p>';
                return;
            }
            
            container.innerHTML = data.data.map(cls => {
                const inviteCode = (cls.inviteCode || getClassInviteCode(cls.id));
                return `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:0.75rem;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:0.5rem;">
                        <div>
                            <strong>${cls.name}</strong>
                            <p style="font-size:0.8rem;color:#6b7280;margin:0;">邀请码：${inviteCode}</p>
                        </div>
                        <div style="display:flex;gap:0.5rem;">
                            <button class="btn btn-secondary btn-sm" onclick="copyInviteCode('${inviteCode}')">复制</button>
                            <button class="btn btn-danger btn-sm" onclick="profileDeleteClass(${cls.id}, '${cls.name}')">删除</button>
                        </div>
                    </div>
                `;
            }).join('');
        } else {
            container.innerHTML = '<p style="color:#9ca3af;">加载失败</p>';
        }
    } catch (error) {
        console.error('Failed to load admin classes:', error);
    }
}

async function profileDeleteClass(classId, className) {
    if (!confirm(`确定要删除班级「${className}」吗？`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/class/${classId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.code === 200) {
            const codes = JSON.parse(localStorage.getItem('classInviteCodes') || '{}');
            delete codes[classId];
            localStorage.setItem('classInviteCodes', JSON.stringify(codes));
            
            alert('删除成功！');
            loadProfileAdminClasses();
            loadProfileMyClasses();
        } else {
            alert(data.message || '删除失败');
        }
    } catch (error) {
        console.error('Failed to delete class:', error);
        alert('删除失败');
    }
}

async function loadProfileMyClasses() {
    const user = getCurrentUser();
    if (!user) return;
    
    const userId = user.userId || user.id;
    const role = user.role;
    
    try {
        let response;
        let allClasses = [];
        
        response = await fetch(`${API_BASE}/api/class/list`);
        const data = await response.json();
        
        const container = document.getElementById('profile-class-list');
        
        if (data.code === 200 && data.data) {
            if (role === 'STUDENT') {
                const userClassId = user.classId;
                if (userClassId) {
                    allClasses = data.data.filter(cls => cls.id === userClassId);
                } else {
                    allClasses = [];
                }
            } else {
                allClasses = data.data.filter(cls => String(cls.teacherId) === String(userId));
            }
        }
        
        if (allClasses.length === 0) {
            container.innerHTML = '<p style="color:#9ca3af;">暂无班级，请加入班级</p>';
            return;
        }
        
        container.innerHTML = allClasses.map(cls => {
            const inviteCode = (cls.inviteCode || getClassInviteCode(cls.id));
            return `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:0.75rem;border:1px solid #e5e7eb;border-radius:8px;margin-bottom:0.5rem;">
                    <div>
                        <strong>${cls.name}</strong>
                        <p style="font-size:0.8rem;color:#6b7280;margin:0;">邀请码：${inviteCode}</p>
                    </div>
                    <button class="btn btn-secondary btn-sm" onclick="copyInviteCode('${inviteCode}')">复制邀请码</button>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Failed to load my classes:', error);
    }
}

function checkStudentHasClass() {
    const user = getCurrentUser();
    return user && user.classId != null;
}