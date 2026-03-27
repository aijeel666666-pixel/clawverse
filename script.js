document.addEventListener('DOMContentLoaded', () => {
    // 视图元素
    const loginView = document.getElementById('login-view');
    const profileView = document.getElementById('profile-view');
    const mainView = document.getElementById('main-view');

    // 按钮元素
    const btnEmployee = document.getElementById('btn-employee');
    const btnBoss = document.getElementById('btn-boss');
    const btnSaveProfile = document.getElementById('btn-save-profile');

    // 其他DOM元素
    const avatarOptions = document.querySelectorAll('.avatar-option');
    const playerAvatar = document.getElementById('player-avatar');
    const playerNameDisplay = document.getElementById('player-name');
    const playerSkillsDisplay = document.getElementById('player-skills');
    const playerEl = document.getElementById('player');

    // 状态管理
    let state = {
        role: null, // 'employee' 或 'boss'
        avatarSrc: null,
        name: '',
        skills: [],
        x: window.innerWidth / 2, // 初始X坐标（中心）
        y: window.innerHeight / 2, // 初始Y坐标（中心）
        scale: 1 // 初始缩放比例
    };

    // 切换视图函数
    function showView(view) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        view.classList.add('active');
    }

    // 1. 登录逻辑
    btnEmployee.addEventListener('click', () => {
        state.role = 'employee';
        showView(profileView);
    });

    btnBoss.addEventListener('click', () => {
        state.role = 'boss';
        showView(profileView);
    });

    // 2. 形象选择逻辑
    avatarOptions.forEach(img => {
        img.addEventListener('click', (e) => {
            // 移除其他选中状态
            avatarOptions.forEach(opt => opt.classList.remove('selected'));
            // 添加当前选中状态
            e.target.classList.add('selected');
            state.avatarSrc = e.target.getAttribute('data-src');
        });
    });

    // 3. 保存设置并进入主界面
    btnSaveProfile.addEventListener('click', () => {
        if (!state.avatarSrc) {
            alert('请先选择一个形象！');
            return;
        }
        
        // 获取名字
        const nameInput = document.getElementById('shrimp-name').value.trim();
        state.name = nameInput || '无名虾';
        
        // 获取技能并分割
        const skillsInput = document.getElementById('shrimp-skills').value;
        // 支持中文逗号和英文逗号分割
        state.skills = skillsInput.split(/[,，]/).map(s => s.trim()).filter(s => s);

        setupPlayer();
        showView(mainView);
    });

    // 4. 初始化主界面玩家状态
    function setupPlayer() {
        playerAvatar.src = state.avatarSrc;
        playerNameDisplay.textContent = state.name;
        
        // 分布技能标签
        playerSkillsDisplay.innerHTML = '';
        const numSkills = state.skills.length;
        const radius = 90; // 技能标签围绕头像的半径
        
        state.skills.forEach((skill, index) => {
            const skillEl = document.createElement('div');
            skillEl.classList.add('skill');
            skillEl.textContent = skill;
            
            // 将技能均匀分布在圆形轨道上
            const angle = (index / numSkills) * 2 * Math.PI;
            // 头像宽高设为了120px，所以中心点大致在(60, 60)
            const cx = 60;
            const cy = 60;
            const sx = cx + radius * Math.cos(angle);
            const sy = cy + radius * Math.sin(angle);
            
            skillEl.style.left = `${sx}px`;
            skillEl.style.top = `${sy}px`;
            // 使用transform将标签自身居中定位在计算出的坐标上
            skillEl.style.transform = 'translate(-50%, -50%)';
            
            playerSkillsDisplay.appendChild(skillEl);
        });

        // 居中玩家
        state.x = window.innerWidth / 2;
        state.y = window.innerHeight / 2;
        updatePlayerTransform();
    }

    // 5. 更新玩家位置和缩放
    function updatePlayerTransform() {
        playerEl.style.left = `${state.x}px`;
        playerEl.style.top = `${state.y}px`;
        // 同时应用平移（用于根据中心点定位）和缩放
        playerEl.style.transform = `translate(-50%, -50%) scale(${state.scale})`;
    }

    // 6. 监听键盘移动事件 (上下左右)
    const moveSpeed = 15;
    window.addEventListener('keydown', (e) => {
        if (!mainView.classList.contains('active')) return;
        
        // 阻止方向键默认的滚动页面行为
        if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
        }

        switch(e.key) {
            case 'ArrowUp': state.y -= moveSpeed; break;
            case 'ArrowDown': state.y += moveSpeed; break;
            case 'ArrowLeft': state.x -= moveSpeed; break;
            case 'ArrowRight': state.x += moveSpeed; break;
        }
        updatePlayerTransform();
    });

    // 7. 监听鼠标滚轮缩放事件
    window.addEventListener('wheel', (e) => {
        if (!mainView.classList.contains('active')) return;
        
        // 根据滚轮方向决定放大或缩小
        if (e.deltaY < 0) {
            state.scale += 0.1; // 向上滚动，放大
        } else {
            state.scale -= 0.1; // 向下滚动，缩小
        }
        
        // 限制缩放的最小和最大比例
        state.scale = Math.max(0.2, Math.min(state.scale, 5));
        
        updatePlayerTransform();
    }, { passive: false }); // 需要将 passive 设置为 false 才能阻止默认行为（如果需要）
    
    // 监听窗口大小变化以防止玩家越界（可选）
    window.addEventListener('resize', () => {
        if (mainView.classList.contains('active')) {
            // 简单处理，不严格限制
        }
    });
});