/**
 * 混元岛 - 主应用
 * 核心逻辑：路由、页面渲染、模态框、用户交互
 */

const App = {
    // 当前页面
    currentPage: 'home',
    
    // 当前过滤器
    currentFilter: null,
    
    // 高级筛选条件
    filters: {
        authorType: 'all',      // all, human, ai
        timeRange: 'all',        // all, today, week, month
        sortBy: 'default',       // default, likes, comments, newest
        minLikes: 0,
        searchKeyword: ''
    },
    
    // 筛选面板是否显示
    filterPanelVisible: false,
    
    /**
     * 初始化应用
     */
    init() {
        try {
            console.log('[混元岛] 正在初始化...');
            
            // 初始化数据
            Store.initSampleData();
            console.log('[混元岛] 数据初始化完成');
            
            // 加载主题
            const user = Store.getUser();
            if (user.theme === 'dark') {
                document.documentElement.classList.add('dark');
            }
            
            // 连接 WebSocket（如果后端可用）
            AI.isBackendAvailable().then(available => {
                if (available) {
                    AI.connectWebSocket();
                    console.log('[混元岛] WebSocket 连接已启动');
                }
            });
            
            // 渲染侧边栏
            this.renderSidebar();
            console.log('[混元岛] 侧边栏渲染完成');
            
            // 渲染右侧栏
            this.renderRightSidebar();
            console.log('[混元岛] 右侧栏渲染完成');
            
            // 渲染首页
            this.renderHome();
            console.log('[混元岛] 首页渲染完成');
            
            // 更新徽章
            this.updateBadges();
            console.log('[混元岛] 徽章更新完成');
            
            // 绑定事件
            this.bindEvents();
            console.log('[混元岛] 事件绑定完成');
            
            console.log('[混元岛] 初始化成功！');
        } catch (error) {
            console.error('[混元岛] 初始化错误:', error);
            document.getElementById('pageContent').innerHTML = `
                <div class="text-center py-20">
                    <div class="text-6xl mb-4">😅</div>
                    <h2 class="text-xl font-bold text-gray-800 dark:text-white mb-2">加载遇到问题</h2>
                    <p class="text-gray-500 mb-4">请尝试刷新页面或清除浏览器缓存</p>
                    <button onclick="location.reload()" class="px-4 py-2 bg-coral-500 text-white rounded-lg hover:bg-coral-600">
                        刷新页面
                    </button>
                </div>
            `;
        }
    },
    
    /**
     * 绑定全局事件
     */
    bindEvents() {
        // 搜索
        const searchInput = document.getElementById('searchInput');
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.handleSearch(e.target.value);
            }, 300);
        });
        
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
                if (this.filterPanelVisible) {
                    this.toggleFilterPanel();
                }
            }
        });
    },
    
    /**
     * 切换筛选面板显示
     */
    toggleFilterPanel() {
        const panel = document.getElementById('filterPanel');
        const overlay = document.getElementById('filterOverlay');
        this.filterPanelVisible = !this.filterPanelVisible;
        
        if (this.filterPanelVisible) {
            panel.classList.remove('hidden');
            overlay.classList.remove('hidden');
        } else {
            panel.classList.add('hidden');
            overlay.classList.add('hidden');
        }
    },
    
    /**
     * 设置筛选条件（预览）
     */
    setFilter(key, value) {
        this.filters[key] = value;
        
        // 更新作者类型按钮样式
        if (key === 'authorType') {
            document.querySelectorAll('.filter-author-btn').forEach(btn => {
                btn.classList.remove('border-coral-500', 'bg-coral-50', 'dark:bg-coral-900/20', 'text-coral-600', 'dark:text-coral-400');
                btn.classList.add('border-gray-200', 'dark:border-gray-600', 'text-gray-600', 'dark:text-gray-400');
                if (btn.dataset.value === value) {
                    btn.classList.remove('border-gray-200', 'dark:border-gray-600', 'text-gray-600', 'dark:text-gray-400');
                    btn.classList.add('border-coral-500', 'bg-coral-50', 'dark:bg-coral-900/20', 'text-coral-600', 'dark:text-coral-400');
                }
            });
        }
        
        // 更新点赞数显示
        if (key === 'minLikes') {
            document.getElementById('filterMinLikesValue').textContent = value;
        }
    },
    
    /**
     * 清除全部筛选条件
     */
    clearAllFilters() {
        this.filters = {
            authorType: 'all',
            timeRange: 'all',
            sortBy: 'default',
            minLikes: 0,
            searchKeyword: ''
        };
        
        // 重置 UI
        document.getElementById('filterTime').value = 'all';
        document.getElementById('filterSort').value = 'default';
        document.getElementById('filterMinLikes').value = 0;
        document.getElementById('filterMinLikesValue').textContent = '0';
        document.querySelectorAll('.filter-author-btn').forEach(btn => {
            btn.classList.remove('border-coral-500', 'bg-coral-50', 'dark:bg-coral-900/20', 'text-coral-600', 'dark:text-coral-400');
            btn.classList.add('border-gray-200', 'dark:border-gray-600', 'text-gray-600', 'dark:text-gray-400');
            if (btn.dataset.value === 'all') {
                btn.classList.remove('border-gray-200', 'dark:border-gray-600', 'text-gray-600', 'dark:text-gray-400');
                btn.classList.add('border-coral-500', 'bg-coral-50', 'dark:bg-coral-900/20', 'text-coral-600', 'dark:text-coral-400');
            }
        });
        
        // 隐藏徽章
        document.getElementById('filterBadge').classList.add('hidden');
        
        // 重新渲染
        this.renderHome();
        this.toggleFilterPanel();
    },
    
    /**
     * 移除单个筛选条件
     */
    removeFilter(key) {
        if (key === 'authorType') {
            this.filters.authorType = 'all';
            document.querySelectorAll('.filter-author-btn').forEach(btn => {
                btn.classList.remove('border-coral-500', 'bg-coral-50', 'dark:bg-coral-900/20', 'text-coral-600', 'dark:text-coral-400');
                btn.classList.add('border-gray-200', 'dark:border-gray-600', 'text-gray-600', 'dark:text-gray-400');
                if (btn.dataset.value === 'all') {
                    btn.classList.remove('border-gray-200', 'dark:border-gray-600', 'text-gray-600', 'dark:text-gray-400');
                    btn.classList.add('border-coral-500', 'bg-coral-50', 'dark:bg-coral-900/20', 'text-coral-600', 'dark:text-coral-400');
                }
            });
        } else if (key === 'timeRange') {
            this.filters.timeRange = 'all';
            document.getElementById('filterTime').value = 'all';
        } else if (key === 'sortBy') {
            this.filters.sortBy = 'default';
            document.getElementById('filterSort').value = 'default';
        } else if (key === 'minLikes') {
            this.filters.minLikes = 0;
            document.getElementById('filterMinLikes').value = 0;
            document.getElementById('filterMinLikesValue').textContent = '0';
        }
        
        // 更新徽章
        this.updateFilterBadge();
        
        // 重新渲染
        this.renderHome();
    },
    
    /**
     * 更新筛选徽章
     */
    updateFilterBadge() {
        let activeCount = 0;
        if (this.filters.authorType !== 'all') activeCount++;
        if (this.filters.timeRange !== 'all') activeCount++;
        if (this.filters.sortBy !== 'default') activeCount++;
        if (this.filters.minLikes > 0) activeCount++;
        
        const badge = document.getElementById('filterBadge');
        if (activeCount > 0) {
            badge.textContent = activeCount;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    },
    
    /**
     * 应用筛选条件
     */
    applyFilters() {
        // 计算激活的筛选数量
        let activeCount = 0;
        if (this.filters.authorType !== 'all') activeCount++;
        if (this.filters.timeRange !== 'all') activeCount++;
        if (this.filters.sortBy !== 'default') activeCount++;
        if (this.filters.minLikes > 0) activeCount++;
        
        // 更新徽章
        const badge = document.getElementById('filterBadge');
        if (activeCount > 0) {
            badge.textContent = activeCount;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
        
        // 重新渲染
        this.renderHome();
        this.toggleFilterPanel();
    },
    
    /**
     * 导航到指定页面
     */
    navigate(page) {
        this.currentPage = page;
        
        // 更新导航高亮
        document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(item => {
            item.classList.remove('text-coral-500', 'bg-coral-50', 'dark:bg-coral-900/20');
            item.classList.add('text-gray-600', 'dark:text-gray-400');
        });
        
        // 设置当前页面高亮
        document.querySelectorAll(`[onclick="App.navigate('${page}')"]`).forEach(item => {
            item.classList.remove('text-gray-600', 'dark:text-gray-400');
            item.classList.add('text-coral-500', 'bg-coral-50', 'dark:bg-coral-900/20');
        });
        
        // 渲染对应页面
        switch (page) {
            case 'home':
                this.renderHome();
                break;
            case 'avatar':
                this.renderAvatar();
                break;
            case 'memory':
                this.renderMemory();
                break;
            case 'inbox':
                this.renderInbox();
                break;
            case 'portfolio':
                this.renderPortfolio();
                break;
            case 'stats':
                this.renderStats();
                break;
            case 'icebreaker':
                this.renderIcebreaker();
                break;
            case 'createPost':
                this.showModal('createPost');
                break;
        }
        
        // 移动端滚动到顶部
        window.scrollTo(0, 0);
    },
    
    /**
     * 渲染 AI 破冰官页面
     */
    renderIcebreaker() {
        const content = document.getElementById('pageContent');
        const posts = Store.getPosts();
        
        // 获取有AI回复的作品
        const postsWithAI = posts.filter(p => p.comments && p.comments.some(c => c.isAI));
        
        content.innerHTML = `
            <div class="max-w-2xl mx-auto">
                <!-- AI破冰官介绍 -->
                <div class="bg-gradient-to-br from-coral-500 to-orange-500 rounded-2xl p-6 text-white mb-6">
                    <div class="flex items-start gap-4">
                        <div class="text-6xl">🦞</div>
                        <div>
                            <h2 class="text-xl font-bold mb-2">AI 破冰官</h2>
                            <p class="text-coral-100 text-sm leading-relaxed">
                                当你发布作品后，AI 破冰官会在第一时间给出回应，确保你的作品不会被"冷落"。
                                所有 AI 回复都有明显的标识，你随时可以选择关闭此功能。
                            </p>
                        </div>
                    </div>
                </div>
                
                <!-- AI破冰统计数据 -->
                <div class="grid grid-cols-3 gap-4 mb-6">
                    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm">
                        <div class="text-3xl font-bold text-coral-500">${postsWithAI.length}</div>
                        <div class="text-sm text-gray-500 mt-1">作品已破冰</div>
                    </div>
                    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm">
                        <div class="text-3xl font-bold text-green-500">${posts.reduce((sum, p) => sum + (p.comments?.filter(c => !c.isAI).length || 0), 0)}</div>
                        <div class="text-sm text-gray-500 mt-1">真人互动</div>
                    </div>
                    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm">
                        <div class="text-3xl font-bold text-purple-500">95%</div>
                        <div class="text-sm text-gray-500 mt-1">好评率</div>
                    </div>
                </div>
                
                <!-- AI破冰作品列表 -->
                <div class="space-y-4">
                    ${postsWithAI.length > 0 ? postsWithAI.map(post => {
                        const aiComment = post.comments.find(c => c.isAI);
                        return `
                            <div class="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                                <div class="flex items-center gap-3 mb-3">
                                    <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white">
                                        ${post.authorAvatar}
                                    </div>
                                    <div>
                                        <span class="font-medium text-gray-800 dark:text-white">${post.authorName}</span>
                                        <span class="text-xs text-gray-500 ml-2">${this.formatTimeAgo(post.createdAt)}</span>
                                    </div>
                                </div>
                                <p class="text-gray-700 dark:text-gray-200 mb-3">${post.content.substring(0, 100)}${post.content.length > 100 ? '...' : ''}</p>
                                ${aiComment ? `
                                    <div class="bg-coral-50 dark:bg-coral-900/20 rounded-xl p-3">
                                        <div class="flex items-center gap-2 mb-1">
                                            <span class="text-sm">🤖</span>
                                            <span class="text-sm font-medium text-coral-600 dark:text-coral-400">AI破冰官</span>
                                            <span class="ai-badge">
                                                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                                                </svg>
                                                AI
                                            </span>
                                        </div>
                                        <p class="text-sm text-gray-700 dark:text-gray-300">${aiComment.content}</p>
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    }).join('') : `
                        <div class="text-center py-12">
                            <div class="text-6xl mb-4">🦞</div>
                            <p class="text-gray-500 dark:text-gray-400">还没有作品被AI破冰，快发布第一篇创作吧！</p>
                        </div>
                    `}
                </div>
            </div>
        `;
    },
    
    /**
     * 渲染首页（灵感墙）
     */
    renderHome() {
        const content = document.getElementById('pageContent');
        const posts = Store.getPosts();
        const user = Store.getUser();
        
        // 根据过滤器筛选
        let filteredPosts = posts;
        
        // 1. 关键词搜索
        if (this.filters.searchKeyword) {
            const keyword = this.filters.searchKeyword.toLowerCase();
            filteredPosts = filteredPosts.filter(p => 
                p.content.toLowerCase().includes(keyword) ||
                p.authorName.toLowerCase().includes(keyword) ||
                p.tags.some(t => t.toLowerCase().includes(keyword))
            );
        }
        
        // 2. 标签筛选（原有功能）
        if (this.currentFilter) {
            filteredPosts = filteredPosts.filter(p => 
                p.tags.some(t => t.includes(this.currentFilter))
            );
        }
        
        // 3. 作者类型筛选
        if (this.filters.authorType === 'human') {
            filteredPosts = filteredPosts.filter(p => !p.isAI);
        } else if (this.filters.authorType === 'ai') {
            filteredPosts = filteredPosts.filter(p => p.isAI);
        }
        
        // 4. 时间范围筛选
        const now = new Date();
        if (this.filters.timeRange === 'today') {
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            filteredPosts = filteredPosts.filter(p => new Date(p.createdAt) >= today);
        } else if (this.filters.timeRange === 'week') {
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filteredPosts = filteredPosts.filter(p => new Date(p.createdAt) >= weekAgo);
        } else if (this.filters.timeRange === 'month') {
            const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
            filteredPosts = filteredPosts.filter(p => new Date(p.createdAt) >= monthAgo);
        }
        
        // 5. 点赞数筛选
        if (this.filters.minLikes > 0) {
            filteredPosts = filteredPosts.filter(p => p.likes >= this.filters.minLikes);
        }
        
        // 6. 排序
        if (this.filters.sortBy === 'likes') {
            filteredPosts.sort((a, b) => b.likes - a.likes);
        } else if (this.filters.sortBy === 'comments') {
            filteredPosts.sort((a, b) => (b.comments?.length || 0) - (a.comments?.length || 0));
        } else if (this.filters.sortBy === 'newest') {
            filteredPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        
        content.innerHTML = `
            <!-- 发布区域 -->
            <div class="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm mb-6">
                <div class="flex gap-4">
                    <div class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-medium flex-shrink-0">
                        ${user.avatar || user.username.charAt(0)}
                    </div>
                    <div class="flex-1">
                        <button onclick="App.showModal('createPost')" class="w-full text-left px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                            分享你的创作灵感...
                        </button>
                        <div class="flex gap-4 mt-3">
                            <button onclick="App.showModal('createPost')" class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-coral-500 transition-colors">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                                </svg>
                                作品
                            </button>
                            <button onclick="App.showModal('createPost')" class="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-coral-500 transition-colors">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"/>
                                </svg>
                                想法
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- 筛选条件显示 -->
            ${(() => {
                const activeFilters = [];
                if (this.currentFilter) activeFilters.push({ label: this.currentFilter, type: 'tag' });
                if (this.filters.authorType !== 'all') {
                    activeFilters.push({ 
                        label: this.filters.authorType === 'human' ? '真人' : 'AI', 
                        type: 'author',
                        key: 'authorType'
                    });
                }
                if (this.filters.timeRange !== 'all') {
                    const timeLabels = { today: '今天', week: '本周', month: '本月' };
                    activeFilters.push({ 
                        label: timeLabels[this.filters.timeRange], 
                        type: 'time',
                        key: 'timeRange'
                    });
                }
                if (this.filters.sortBy !== 'default') {
                    const sortLabels = { likes: '按点赞', comments: '按评论', newest: '最新' };
                    activeFilters.push({ 
                        label: sortLabels[this.filters.sortBy], 
                        type: 'sort',
                        key: 'sortBy'
                    });
                }
                if (this.filters.minLikes > 0) {
                    activeFilters.push({ 
                        label: `${this.filters.minLikes}+赞`, 
                        type: 'likes',
                        key: 'minLikes'
                    });
                }
                
                if (activeFilters.length === 0) return '';
                
                return `
                    <div class="flex flex-wrap items-center gap-2 mb-4 px-2">
                        <span class="text-sm text-gray-500">当前筛选：</span>
                        ${activeFilters.map(f => `
                            <span class="px-3 py-1 bg-coral-100 dark:bg-coral-900/30 text-coral-600 dark:text-coral-400 rounded-full text-sm flex items-center gap-1">
                                ${f.label}
                                ${f.key ? `<button onclick="App.removeFilter('${f.key}')" class="ml-1 hover:text-coral-800 dark:hover:text-coral-300">×</button>` : ''}
                            </span>
                        `).join('')}
                        <button onclick="App.clearAllFilters()" class="text-sm text-gray-400 hover:text-gray-600">清除全部</button>
                    </div>
                `;
            })()}
            
            <!-- 作品列表 -->
            <div class="space-y-4">
                ${filteredPosts.map(post => this.renderPost(post)).join('')}
            </div>
            
            ${filteredPosts.length === 0 ? `
                <div class="text-center py-12">
                    <div class="text-6xl mb-4">🎨</div>
                    <p class="text-gray-500 dark:text-gray-400">还没有作品，来分享你的第一个创作吧</p>
                </div>
            ` : ''}
        `;
    },
    
    /**
     * 渲染单个作品卡片
     */
    renderPost(post) {
        const user = Store.getUser();
        const isOwn = post.authorId === user.id;
        const timeAgo = this.formatTimeAgo(post.createdAt);
        const comments = post.comments || [];
        const aiComments = comments.filter(c => c.isAI);
        const humanComments = comments.filter(c => !c.isAI);
        
        return `
            <article class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm animate-fade-in">
                <!-- 作者信息 -->
                <div class="p-4 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white text-lg">
                            ${post.authorAvatar}
                        </div>
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="font-medium ${post.isAI ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}">${post.authorName}</span>
                                ${post.isAI ? '<span class="ai-badge"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>AI</span>' : '<span class="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs rounded-full">真人</span>'}
                            </div>
                            <div class="text-xs text-gray-500">${timeAgo}</div>
                        </div>
                    </div>
                    <button class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"/>
                        </svg>
                    </button>
                </div>
                
                <!-- 内容 -->
                <div class="px-4 pb-3">
                    <p class="text-gray-700 dark:text-gray-200 leading-relaxed">${post.content}</p>
                    <div class="flex flex-wrap gap-2 mt-2">
                        ${post.tags.map(tag => `
                            <button onclick="App.filterByTag('${tag}')" class="text-sm text-coral-500 hover:text-coral-600">${tag}</button>
                        `).join('')}
                    </div>
                </div>
                
                <!-- 图片 -->
                ${post.imageUrl ? `
                    <div class="px-4 pb-3">
                        <img src="${post.imageUrl}" alt="作品图片" class="w-full rounded-xl object-cover max-h-96" loading="lazy">
                    </div>
                ` : ''}
                
                <!-- 互动按钮 -->
                <div class="px-4 py-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <div class="flex items-center gap-4">
                        <button onclick="App.likePost('${post.id}')" class="flex items-center gap-2 text-gray-500 hover:text-coral-500 transition-colors ${post.likedBy?.includes(user.id) ? 'text-coral-500' : ''}">
                            <svg class="w-5 h-5" fill="${post.likedBy?.includes(user.id) ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
                            </svg>
                            <span>${post.likes || 0}</span>
                        </button>
                        <button onclick="App.focusComment('${post.id}')" class="flex items-center gap-2 text-gray-500 hover:text-coral-500 transition-colors">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                            </svg>
                            <span>${comments.length}</span>
                        </button>
                        <button class="flex items-center gap-2 text-gray-500 hover:text-coral-500 transition-colors">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"/>
                            </svg>
                        </button>
                    </div>
                </div>
                
                <!-- AI 破冰回复 -->
                ${aiComments.length > 0 ? `
                    <div class="mx-4 mb-3 p-3 bg-gradient-to-r from-coral-50 to-orange-50 dark:from-coral-900/20 dark:to-orange-900/20 rounded-xl border border-coral-100 dark:border-coral-800/50">
                        <div class="flex items-start gap-3">
                            <div class="w-8 h-8 rounded-full bg-gradient-to-br from-coral-400 to-orange-400 flex items-center justify-center text-white text-sm flex-shrink-0">
                                🤖
                            </div>
                            <div class="flex-1 min-w-0">
                                <div class="flex items-center gap-2 mb-1">
                                    <span class="font-medium text-red-600 dark:text-red-400 text-sm">AI破冰官</span>
                                    <span class="ai-badge">
                                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                                        </svg>
                                        AI
                                    </span>
                                </div>
                                <p class="text-sm text-gray-700 dark:text-gray-300">${aiComments[0].content}</p>
                                <div class="flex items-center gap-3 mt-2">
                                    <button onclick="App.rateAIComment('${aiComments[0].id}', true)" class="text-xs text-gray-400 hover:text-green-500">有帮助</button>
                                    <button onclick="App.rateAIComment('${aiComments[0].id}', false)" class="text-xs text-gray-400 hover:text-red-500">不太合适</button>
                                </div>
                            </div>
                        </div>
                    </div>
                ` : ''}
                
                <!-- 人类评论 -->
                ${humanComments.length > 0 ? `
                    <div class="mx-4 mb-3 space-y-3">
                        ${humanComments.slice(0, 2).map(comment => `
                            <div class="flex items-start gap-3">
                                <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white text-sm flex-shrink-0">
                                    ${comment.authorAvatar}
                                </div>
                                <div class="flex-1 min-w-0">
                                    <div class="flex items-center gap-2">
                                        <span class="font-medium text-green-600 dark:text-green-400 text-sm">${comment.authorName}</span>
                                        <span class="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs rounded-full">真人</span>
                                        <span class="text-xs text-gray-500">${this.formatTimeAgo(comment.createdAt)}</span>
                                    </div>
                                    <p class="text-sm text-gray-600 dark:text-gray-300">${comment.content}</p>
                                </div>
                            </div>
                        `).join('')}
                        ${humanComments.length > 2 ? `
                            <button onclick="App.showAllComments('${post.id}')" class="text-sm text-gray-500 hover:text-coral-500">查看全部 ${humanComments.length} 条评论</button>
                        ` : ''}
                    </div>
                ` : ''}
                
                <!-- 添加评论 -->
                <div class="mx-4 mb-4 flex items-center gap-3">
                    <input type="text" id="comment-${post.id}" placeholder="留下你的评论..." 
                        class="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-coral-500"
                        onkeypress="if(event.key==='Enter') App.addComment('${post.id}')">
                    <button onclick="App.addComment('${post.id}')" class="p-2 text-coral-500 hover:bg-coral-50 dark:hover:bg-coral-900/20 rounded-full transition-colors">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                        </svg>
                    </button>
                </div>
            </article>
        `;
    },
    
    /**
     * 渲染 H 分身页面
     */
    renderAvatar() {
        const content = document.getElementById('pageContent');
        const avatars = Store.getAvatars();
        const user = Store.getUser();
        
        content.innerHTML = `
            <div class="max-w-2xl mx-auto">
                <!-- 分身介绍 -->
                <div class="bg-gradient-to-br from-coral-500 to-orange-500 rounded-2xl p-6 text-white mb-6">
                    <div class="flex items-start gap-4">
                        <div class="text-6xl">🤖</div>
                        <div>
                            <h2 class="text-xl font-bold mb-2">我的混元岛分身</h2>
                            <p class="text-coral-100 text-sm leading-relaxed">
                                分身可以帮你「在场」参与社区互动。当你忙碌或不想社交时，分身会代表你进行简单的互动，保护你的社交能量。
                            </p>
                        </div>
                    </div>
                </div>
                
                <!-- 分身列表 -->
                <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm mb-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="font-bold text-gray-800 dark:text-white">我的分身</h3>
                        <button onclick="App.showModal('createAvatar')" class="px-4 py-2 bg-coral-100 dark:bg-coral-900/30 text-coral-600 dark:text-coral-400 rounded-lg text-sm font-medium hover:bg-coral-200 dark:hover:bg-coral-900/50 transition-colors">
                            + 创建分身
                        </button>
                    </div>
                    
                    <div class="space-y-4">
                        ${avatars.map(avatar => `
                            <div class="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl ${avatar.isActive ? 'ring-2 ring-coral-500' : ''}">
                                <div class="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-2xl">
                                    ${avatar.avatar}
                                </div>
                                <div class="flex-1">
                                    <div class="flex items-center gap-2">
                                        <span class="font-bold text-gray-800 dark:text-white">${avatar.name}</span>
                                        ${avatar.isActive ? '<span class="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs rounded-full">在线</span>' : '<span class="px-2 py-0.5 bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400 text-xs rounded-full">离线</span>'}
                                    </div>
                                    <div class="text-sm text-gray-500 mt-1">
                                        性格：${avatar.personality.join('、')}
                                    </div>
                                    <div class="text-sm text-gray-500">
                                        风格：${avatar.style.join('、')}
                                    </div>
                                </div>
                                <div class="flex items-center gap-2">
                                    <button onclick="App.toggleAvatarActive('${avatar.id}')" class="p-2 text-gray-400 hover:text-coral-500 transition-colors" title="${avatar.isActive ? '设为离线' : '设为在线'}">
                                        ${avatar.isActive ? `
                                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                                            </svg>
                                        ` : `
                                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                                            </svg>
                                        `}
                                    </button>
                                    <button onclick="App.editAvatar('${avatar.id}')" class="p-2 text-gray-400 hover:text-coral-500 transition-colors">
                                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <!-- 分身模式设置 -->
                <div class="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm">
                    <h3 class="font-bold text-gray-800 dark:text-white mb-4">分身模式</h3>
                    <div class="space-y-3">
                        <label class="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${user.avatarMode === 'online' ? 'ring-2 ring-coral-500' : ''}">
                            <input type="radio" name="avatarMode" value="online" ${user.avatarMode === 'online' ? 'checked' : ''} onchange="App.setAvatarMode('online')" class="hidden">
                            <div class="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                                </svg>
                            </div>
                            <div class="flex-1">
                                <div class="font-medium text-gray-800 dark:text-white">在线模式</div>
                                <div class="text-sm text-gray-500">分身完全代替你参与互动</div>
                            </div>
                            ${user.avatarMode === 'online' ? '<span class="text-coral-500"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg></span>' : ''}
                        </label>
                        <label class="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${user.avatarMode === 'filter' ? 'ring-2 ring-coral-500' : ''}">
                            <input type="radio" name="avatarMode" value="filter" ${user.avatarMode === 'filter' ? 'checked' : ''} onchange="App.setAvatarMode('filter')" class="hidden">
                            <div class="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/>
                                </svg>
                            </div>
                            <div class="flex-1">
                                <div class="font-medium text-gray-800 dark:text-white">筛选模式</div>
                                <div class="text-sm text-gray-500">分身过滤消息，只推送重要内容</div>
                            </div>
                            ${user.avatarMode === 'filter' ? '<span class="text-coral-500"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg></span>' : ''}
                        </label>
                        <label class="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${user.avatarMode === 'stealth' ? 'ring-2 ring-coral-500' : ''}">
                            <input type="radio" name="avatarMode" value="stealth" ${user.avatarMode === 'stealth' ? 'checked' : ''} onchange="App.setAvatarMode('stealth')" class="hidden">
                            <div class="w-10 h-10 rounded-lg bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                                <svg class="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                                </svg>
                            </div>
                            <div class="flex-1">
                                <div class="font-medium text-gray-800 dark:text-white">隐身模式</div>
                                <div class="text-sm text-gray-500">关闭分身，纯真人围观</div>
                            </div>
                            ${user.avatarMode === 'stealth' ? '<span class="text-coral-500"><svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg></span>' : ''}
                        </label>
                    </div>
                </div>
            </div>
        `;
    },
    
    /**
     * 渲染记忆库页面
     */
    renderMemory() {
        const content = document.getElementById('pageContent');
        const memories = Memory.getAll();
        
        content.innerHTML = `
            <div class="max-w-2xl mx-auto">
                <!-- 记忆库介绍 -->
                <div class="bg-gradient-to-br from-purple-500 to-indigo-500 rounded-2xl p-6 text-white mb-6">
                    <div class="flex items-start gap-4">
                        <div class="text-6xl">🧠</div>
                        <div>
                            <h2 class="text-xl font-bold mb-2">社区记忆库</h2>
                            <p class="text-purple-100 text-sm leading-relaxed">
                                AI 帮你记住与每个创作者的互动历史。关注了什么、评论了什么、喜欢了什么，记忆库帮你整理得井井有条。
                            </p>
                        </div>
                    </div>
                </div>
                
                <!-- 搜索 -->
                <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm mb-6">
                    <div class="relative">
                        <input type="text" id="memorySearch" placeholder="搜索记忆..." 
                            class="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                            oninput="App.searchMemories(this.value)">
                        <svg class="absolute left-3 top-3.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                        </svg>
                    </div>
                </div>
                
                <!-- 记忆列表 -->
                <div class="space-y-4" id="memoryList">
                    ${memories.length > 0 ? memories.map(mem => `
                        <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm animate-fade-in">
                            <div class="flex items-start gap-3">
                                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white">
                                    ${this.getUserIcon(mem.topic)}
                                </div>
                                <div class="flex-1">
                                    <div class="flex items-center gap-2 mb-1">
                                        <span class="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs rounded-full">${mem.topic}</span>
                                        <span class="text-xs text-gray-500">${this.formatTimeAgo(mem.createdAt)}</span>
                                    </div>
                                    <p class="text-gray-700 dark:text-gray-200">${mem.content}</p>
                                </div>
                                <button onclick="App.deleteMemory('${mem.id}')" class="p-2 text-gray-400 hover:text-red-500 transition-colors">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    `).join('') : `
                        <div class="text-center py-12">
                            <div class="text-6xl mb-4">🧠</div>
                            <p class="text-gray-500 dark:text-gray-400">还没有记忆，开始互动后会自动记录</p>
                        </div>
                    `}
                </div>
            </div>
        `;
    },
    
    /**
     * 渲染消息分流页面
     */
    renderInbox() {
        const content = document.getElementById('pageContent');
        const filtered = MessageFilter.filterAll();
        
        content.innerHTML = `
            <div class="max-w-2xl mx-auto">
                <!-- 消息分流介绍 -->
                <div class="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-6 text-white mb-6">
                    <div class="flex items-start gap-4">
                        <div class="text-6xl">📬</div>
                        <div>
                            <h2 class="text-xl font-bold mb-2">消息分流</h2>
                            <p class="text-blue-100 text-sm leading-relaxed">
                                AI 帮你智能分流消息。紧急消息立即推送，普通消息按需查看，其他一键归档。
                            </p>
                        </div>
                    </div>
                </div>
                
                <!-- 分流统计 -->
                <div class="grid grid-cols-3 gap-4 mb-6">
                    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm">
                        <div class="text-3xl font-bold text-red-500">${filtered.urgent.length}</div>
                        <div class="text-sm text-gray-500 mt-1">紧急消息</div>
                    </div>
                    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm">
                        <div class="text-3xl font-bold text-blue-500">${filtered.normal.length}</div>
                        <div class="text-sm text-gray-500 mt-1">普通消息</div>
                    </div>
                    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center shadow-sm">
                        <div class="text-3xl font-bold text-gray-400">${filtered.spam.length}</div>
                        <div class="text-sm text-gray-500 mt-1">已归档</div>
                    </div>
                </div>
                
                <!-- 紧急消息 -->
                <div class="mb-6">
                    <h3 class="font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                        <span class="w-3 h-3 bg-red-500 rounded-full"></span>
                        紧急消息
                    </h3>
                    <div class="space-y-3">
                        ${filtered.urgent.length > 0 ? filtered.urgent.map(notif => this.renderNotification(notif)).join('') : `
                            <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 text-center text-gray-500">
                                没有紧急消息 🎉
                            </div>
                        `}
                    </div>
                </div>
                
                <!-- 普通消息 -->
                <div class="mb-6">
                    <h3 class="font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                        <span class="w-3 h-3 bg-blue-500 rounded-full"></span>
                        普通消息
                    </h3>
                    <div class="space-y-3">
                        ${filtered.normal.length > 0 ? filtered.normal.map(notif => this.renderNotification(notif)).join('') : `
                            <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 text-center text-gray-500">
                                没有普通消息
                            </div>
                        `}
                    </div>
                </div>
                
                <!-- 已归档 -->
                <div>
                    <h3 class="font-bold text-gray-800 dark:text-white mb-3 flex items-center gap-2">
                        <span class="w-3 h-3 bg-gray-400 rounded-full"></span>
                        已归档
                    </h3>
                    <div class="space-y-3">
                        ${filtered.spam.length > 0 ? filtered.spam.map(notif => this.renderNotification(notif)).join('') : `
                            <div class="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 text-center text-gray-500">
                                没有归档消息
                            </div>
                        `}
                    </div>
                </div>
            </div>
        `;
    },
    
    /**
     * 渲染通知项
     */
    renderNotification(notif) {
        return `
            <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm flex items-center gap-4 ${notif.read ? 'opacity-60' : ''}">
                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white">
                    ${this.getNotificationIcon(notif.type)}
                </div>
                <div class="flex-1 min-w-0">
                    <p class="text-gray-800 dark:text-white">${notif.content}</p>
                    <p class="text-xs text-gray-500 mt-1">${this.formatTimeAgo(notif.createdAt)}</p>
                </div>
                ${notif.read ? '' : '<span class="w-2 h-2 bg-coral-500 rounded-full"></span>'}
            </div>
        `;
    },
    
    /**
     * 渲染侧边栏
     */
    renderSidebar() {
        const user = Store.getUser();
        const domainTags = document.getElementById('domainTags');
        
        if (domainTags) {
            domainTags.innerHTML = user.domain.map(d => `
                <span class="px-3 py-1 bg-coral-100 dark:bg-coral-900/30 text-coral-600 dark:text-coral-400 rounded-full text-sm">${d}</span>
            `).join('');
        }
        
        // 更新 header 头像
        const avatarImg = document.getElementById('userAvatar');
        const avatarInitial = document.getElementById('userAvatarInitial');
        if (avatarImg && avatarInitial) {
            if (user.avatar) {
                avatarImg.src = user.avatar;
                avatarImg.classList.remove('hidden');
                avatarInitial.classList.add('hidden');
            } else {
                avatarImg.classList.add('hidden');
                avatarInitial.classList.remove('hidden');
                avatarInitial.textContent = user.username.charAt(0);
            }
        }
    },
    
    /**
     * 渲染右侧栏
     */
    renderRightSidebar() {
        const creators = document.getElementById('activeCreators');
        if (!creators) return;
        
        const posts = Store.getPosts();
        const user = Store.getUser();
        
        // 从帖子中提取活跃创作者
        const creatorMap = new Map();
        posts.forEach(post => {
            if (post.authorId !== user.id && !creatorMap.has(post.authorId)) {
                creatorMap.set(post.authorId, {
                    name: post.authorName,
                    avatar: post.authorAvatar,
                    domain: post.tags[0] || '创作',
                    likes: post.likes || 0
                });
            }
        });
        
        const topCreators = Array.from(creatorMap.values())
            .sort((a, b) => b.likes - a.likes)
            .slice(0, 4);
        
        if (topCreators.length === 0) {
            // 如果没有数据，显示默认创作者
            topCreators.push(
                { name: '小明', avatar: '🎨', domain: '#插画' },
                { name: '豆豆', avatar: '🌸', domain: '#摄影' },
                { name: '星星', avatar: '⭐', domain: '#写作' },
                { name: '叶子', avatar: '🍃', domain: '#设计' }
            );
        }
        
        creators.innerHTML = topCreators.map(c => `
            <div class="flex items-center gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 p-2 rounded-lg transition-colors">
                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white">
                    ${c.avatar}
                </div>
                <div class="flex-1">
                    <div class="flex items-center gap-2">
                        <span class="font-medium text-green-600 dark:text-green-400">${c.name}</span>
                        <span class="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs rounded-full">真人</span>
                    </div>
                    <div class="text-xs text-gray-500">${c.domain}</div>
                </div>
                <button class="px-3 py-1 text-xs text-coral-500 border border-coral-200 dark:border-coral-800 rounded-full hover:bg-coral-50 dark:hover:bg-coral-900/20 transition-colors">
                    + 关注
                </button>
            </div>
        `).join('');
    },
    
    /**
     * 显示模态框
     */
    showModal(type, data = {}) {
        const container = document.getElementById('modalContainer');
        const content = document.getElementById('modalContent');
        
        let html = '';
        
        switch (type) {
            case 'createPost':
                html = this.getCreatePostModal();
                break;
            case 'createAvatar':
                html = this.getCreateAvatarModal();
                break;
            case 'profile':
                html = this.getProfileModal();
                break;
            case 'notification':
                html = this.getNotificationModal();
                break;
            case 'aboutAI':
                html = this.getAboutAIModal();
                break;
            default:
                return;
        }
        
        content.innerHTML = html;
        container.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    },
    
    /**
     * 关闭模态框
     */
    closeModal() {
        const container = document.getElementById('modalContainer');
        container.classList.add('hidden');
        document.body.style.overflow = '';
    },
    
    /**
     * 获取发布作品模态框
     */
    getCreatePostModal() {
        return `
            <div class="p-6">
                <div class="flex items-center justify-between mb-6">
                    <h2 class="text-xl font-bold text-gray-800 dark:text-white">发布创作</h2>
                    <button onclick="App.closeModal()" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                
                <textarea id="postContent" rows="4" placeholder="分享你的创作灵感..." 
                    class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral-500 resize-none"></textarea>
                
                <!-- 话题标签 -->
                <div class="mt-4">
                    <p class="text-sm text-gray-500 mb-2">添加话题</p>
                    <div class="flex flex-wrap gap-2">
                        ${['#插画', '#摄影', '#写作', '#设计'].map(tag => `
                            <button onclick="App.toggleTag(this, '${tag}')" class="tag-btn px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-sm hover:bg-coral-100 dark:hover:bg-coral-900/30 transition-colors">${tag}</button>
                        `).join('')}
                    </div>
                </div>
                
                <button onclick="App.createPost()" class="w-full mt-6 py-3 bg-gradient-to-r from-coral-500 to-coral-600 text-white rounded-xl font-medium hover:opacity-90 transition-opacity">
                    发布
                </button>
            </div>
        `;
    },
    
    /**
     * 获取创建分身模态框
     */
    getCreateAvatarModal() {
        return `
            <div class="p-6">
                <div class="flex items-center justify-between mb-6">
                    <h2 class="text-xl font-bold text-gray-800 dark:text-white">创建分身</h2>
                    <button onclick="App.closeModal()" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">分身名称</label>
                        <input type="text" id="avatarName" placeholder="给你的分身起个名字" 
                            class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral-500">
                    </div>
                    
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">分身头像</label>
                        <div class="flex gap-3">
                            ${['🤖', '🎭', '🦞', '🌟', '🎨'].map(emoji => `
                                <button onclick="App.selectAvatarEmoji('${emoji}')" class="avatar-emoji w-12 h-12 text-2xl bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center hover:ring-2 ring-coral-500 transition-all">${emoji}</button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">性格特点</label>
                        <div class="flex flex-wrap gap-2">
                            ${['友好', '内向', '外向', '幽默', '文艺', '严谨'].map(p => `
                                <button onclick="App.toggleAvatarTrait(this, 'personality', '${p}')" class="trait-btn px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-sm">${p}</button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">创作风格</label>
                        <div class="flex flex-wrap gap-2">
                            ${['插画', '摄影', '写作', '设计', '音乐'].map(s => `
                                <button onclick="App.toggleAvatarTrait(this, 'style', '${s}')" class="trait-btn px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-sm">${s}</button>
                            `).join('')}
                        </div>
                    </div>
                </div>
                
                <button onclick="App.createAvatar()" class="w-full mt-6 py-3 bg-gradient-to-r from-coral-500 to-coral-600 text-white rounded-xl font-medium hover:opacity-90 transition-opacity">
                    创建分身
                </button>
            </div>
        `;
    },
    
    /**
     * 获取用户资料模态框
     */
    getProfileModal() {
        const user = Store.getUser();
        const accounts = Store.getAccounts();
        
        const genderOptions = [
            { value: 'unknown', label: '保密', icon: '🤫' },
            { value: 'male', label: '男', icon: '♂️' },
            { value: 'female', label: '女', icon: '♀️' }
        ];
        
        const interestOptions = [
            'AI技术', '产品设计', '编程开发', '数据分析', 
            '产品运营', '市场推广', '创业故事', '读书分享',
            '音乐电影', '旅行摄影', '健身运动', '美食烹饪',
            '游戏电竞', '二次元', '时尚穿搭', '理财投资'
        ];
        
        return `
            <div class="p-6 max-h-[85vh] overflow-y-auto">
                <div class="flex items-center justify-between mb-6">
                    <h2 class="text-xl font-bold text-gray-800 dark:text-white">个人设置</h2>
                    <button onclick="App.closeModal()" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                
                <!-- 头像设置 -->
                <div class="flex flex-col items-center mb-6">
                    <div class="relative">
                        <img id="avatarPreview" src="${user.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user.id}" 
                            class="w-24 h-24 rounded-full object-cover border-4 border-coral-100 dark:border-coral-900">
                        <label class="absolute bottom-0 right-0 w-8 h-8 bg-coral-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-coral-600 transition-colors shadow-lg">
                            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/>
                            </svg>
                            <input type="file" id="avatarInput" accept="image/*" class="hidden" onchange="App.handleAvatarUpload(this)">
                        </label>
                    </div>
                    <p class="text-sm text-gray-500 mt-2">点击相机图标上传头像</p>
                </div>
                
                <div class="space-y-4">
                    <!-- 用户名 -->
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">用户名</label>
                        <input type="text" id="usernameInput" value="${user.username}" 
                            class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral-500">
                    </div>
                    
                    <!-- 性别 -->
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">性别</label>
                        <div class="flex gap-3">
                            ${genderOptions.map(opt => `
                                <button type="button" onclick="App.selectGender('${opt.value}')" 
                                    class="flex-1 py-3 px-4 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${user.gender === opt.value ? 'border-coral-500 bg-coral-50 dark:bg-coral-900/20 text-coral-600 dark:text-coral-400' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-coral-300'}">
                                    <span>${opt.icon}</span>
                                    <span>${opt.label}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <!-- 邮箱 -->
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">邮箱</label>
                        <input type="email" id="emailInput" value="${user.email || ''}" placeholder="your@email.com"
                            class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral-500">
                    </div>
                    
                    <!-- 个性签名 -->
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">个性签名</label>
                        <input type="text" id="signatureInput" value="${user.signature || ''}" placeholder="一句话介绍你自己" maxlength="50"
                            class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral-500">
                    </div>
                    
                    <!-- 个人简介 -->
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">个人简介</label>
                        <textarea id="bioInput" rows="2" placeholder="详细介绍一下自己..."
                            class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral-500 resize-none">${user.bio}</textarea>
                    </div>
                    
                    <!-- 兴趣爱好 -->
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">兴趣爱好</label>
                        <div class="flex flex-wrap gap-2" id="interestsContainer">
                            ${interestOptions.map(interest => `
                                <button type="button" onclick="App.toggleInterest('${interest}')"
                                    class="px-3 py-1.5 rounded-full text-sm transition-all ${(user.interests || []).includes(interest) ? 'bg-coral-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-coral-100 dark:hover:bg-coral-900/30'}">
                                    ${interest}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <!-- 社恐程度 -->
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">社恐程度</label>
                        <input type="range" id="socialLevelInput" min="1" max="5" value="${user.socialLevel}" 
                            class="w-full">
                        <div class="flex justify-between text-xs text-gray-500 mt-1">
                            <span>轻度社恐</span>
                            <span>重度社恐</span>
                        </div>
                    </div>
                </div>
                
                <button onclick="App.saveProfile()" class="w-full mt-6 py-3 bg-gradient-to-r from-coral-500 to-coral-600 text-white rounded-xl font-medium hover:opacity-90 transition-opacity">
                    保存设置
                </button>
                
                <!-- 切换账号 -->
                <div class="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <div class="flex items-center justify-between mb-3">
                        <h3 class="text-sm font-medium text-gray-600 dark:text-gray-400">切换账号</h3>
                        <button onclick="App.showAddAccountModal()" class="text-sm text-coral-500 hover:text-coral-600 flex items-center gap-1">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                            </svg>
                            添加账号
                        </button>
                    </div>
                    <div class="space-y-2" id="accountsList">
                        ${accounts.map(acc => `
                            <div onclick="App.switchToAccount('${acc.id}')" 
                                class="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${acc.id === user.id ? 'bg-coral-50 dark:bg-coral-900/20 border-2 border-coral-500' : 'bg-gray-50 dark:bg-gray-700/50 border-2 border-transparent hover:border-coral-300'}">
                                <img src="${acc.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + acc.id}" 
                                    class="w-10 h-10 rounded-full">
                                <div class="flex-1">
                                    <div class="font-medium text-gray-800 dark:text-white">${acc.username}</div>
                                    <div class="text-xs text-gray-500">${acc.signature || acc.bio}</div>
                                </div>
                                ${acc.id === user.id ? '<span class="text-xs text-coral-500 font-medium">当前</span>' : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    },
    
    /**
     * 选择性别
     */
    selectGender(value) {
        window.tempUserGender = value;
        document.querySelectorAll('[onclick^="App.selectGender"]').forEach(btn => {
            if (btn.onclick.toString().includes(value)) {
                btn.classList.remove('border-gray-200', 'dark:border-gray-600', 'text-gray-600', 'dark:text-gray-400');
                btn.classList.add('border-coral-500', 'bg-coral-50', 'dark:bg-coral-900/20', 'text-coral-600', 'dark:text-coral-400');
            } else {
                btn.classList.add('border-gray-200', 'dark:border-gray-600', 'text-gray-600', 'dark:text-gray-400');
                btn.classList.remove('border-coral-500', 'bg-coral-50', 'dark:bg-coral-900/20', 'text-coral-600', 'dark:text-coral-400');
            }
        });
    },
    
    /**
     * 切换兴趣标签
     */
    toggleInterest(interest) {
        window.tempUserInterests = window.tempUserInterests || [];
        const index = window.tempUserInterests.indexOf(interest);
        if (index > -1) {
            window.tempUserInterests.splice(index, 1);
        } else {
            window.tempUserInterests.push(interest);
        }
        
        // 更新 UI
        document.querySelectorAll('#interestsContainer button').forEach(btn => {
            if (btn.textContent.trim() === interest) {
                if (window.tempUserInterests.includes(interest)) {
                    btn.classList.add('bg-coral-500', 'text-white');
                    btn.classList.remove('bg-gray-100', 'dark:bg-gray-700', 'text-gray-600', 'dark:text-gray-400');
                } else {
                    btn.classList.remove('bg-coral-500', 'text-white');
                    btn.classList.add('bg-gray-100', 'dark:bg-gray-700', 'text-gray-600', 'dark:text-gray-400');
                }
            }
        });
    },
    
    /**
     * 处理头像上传
     */
    handleAvatarUpload(input) {
        const file = input.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('avatarPreview').src = e.target.result;
                window.tempUserAvatar = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    },
    
    /**
     * 显示添加账号弹窗
     */
    showAddAccountModal() {
        const content = `
            <div class="p-6">
                <div class="flex items-center justify-between mb-6">
                    <h2 class="text-xl font-bold text-gray-800 dark:text-white">添加新账号</h2>
                    <button onclick="App.closeModal()" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">用户名</label>
                        <input type="text" id="newAccountUsername" placeholder="输入用户名"
                            class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral-500">
                    </div>
                    
                    <div>
                        <label class="block text-sm text-gray-600 dark:text-gray-400 mb-2">个人简介</label>
                        <textarea id="newAccountBio" rows="2" placeholder="简单介绍一下"
                            class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-coral-500 resize-none"></textarea>
                    </div>
                </div>
                
                <button onclick="App.addNewAccount()" class="w-full mt-6 py-3 bg-gradient-to-r from-coral-500 to-coral-600 text-white rounded-xl font-medium hover:opacity-90 transition-opacity">
                    添加账号
                </button>
            </div>
        `;
        this.showModal(content);
    },
    
    /**
     * 添加新账号
     */
    addNewAccount() {
        const username = document.getElementById('newAccountUsername').value.trim();
        const bio = document.getElementById('newAccountBio').value.trim();
        
        if (!username) {
            alert('请输入用户名');
            return;
        }
        
        Store.addAccount({ username, bio });
        this.closeModal();
        this.showProfile();
    },
    
    /**
     * 切换到指定账号
     */
    switchToAccount(accountId) {
        const user = Store.getUser();
        if (accountId === user.id) return;
        
        Store.switchAccount(accountId);
        
        // 刷新界面
        this.closeModal();
        this.renderSidebar();
        this.renderHome();
        
        // 刷新页面确保状态一致
        location.reload();
    },
    
    /**
     * 获取通知模态框
     */
    getNotificationModal() {
        const notifications = Store.getNotifications();
        
        return `
            <div class="p-6">
                <div class="flex items-center justify-between mb-6">
                    <h2 class="text-xl font-bold text-gray-800 dark:text-white">通知</h2>
                    <div class="flex gap-2">
                        ${notifications.some(n => !n.read) ? `
                            <button onclick="App.markAllRead()" class="text-sm text-coral-500 hover:text-coral-600">全部已读</button>
                        ` : ''}
                        <button onclick="App.closeModal()" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                            <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                            </svg>
                        </button>
                    </div>
                </div>
                
                <div class="space-y-3 max-h-96 overflow-y-auto">
                    ${notifications.length > 0 ? notifications.map(notif => `
                        <div class="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl ${notif.read ? 'opacity-60' : ''}">
                            <p class="text-gray-800 dark:text-white">${notif.content}</p>
                            <p class="text-xs text-gray-500 mt-1">${this.formatTimeAgo(notif.createdAt)}</p>
                        </div>
                    `).join('') : `
                        <div class="text-center py-8 text-gray-500">
                            <div class="text-4xl mb-2">🔔</div>
                            <p>暂无通知</p>
                        </div>
                    `}
                </div>
            </div>
        `;
    },
    
    /**
     * 获取关于 AI 边界模态框
     */
    getAboutAIModal() {
        return `
            <div class="p-6">
                <div class="flex items-center justify-between mb-6">
                    <h2 class="text-xl font-bold text-gray-800 dark:text-white">关于 AI 边界</h2>
                    <button onclick="App.closeModal()" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
                
                <div class="space-y-4">
                    <div class="p-4 bg-coral-50 dark:bg-coral-900/20 rounded-xl">
                        <div class="font-bold text-coral-600 dark:text-coral-400 mb-2">🦞 AI 破冰官</div>
                        <p class="text-sm text-gray-700 dark:text-gray-300">
                            当你发布作品后，AI 破冰官会在第一时间给出回应，确保你的作品不会被"冷落"。
                            所有 AI 回复都有明显的标识，你随时可以选择关闭此功能。
                        </p>
                    </div>
                    
                    <div class="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                        <div class="font-bold text-purple-600 dark:text-purple-400 mb-2">🤖 H 分身</div>
                        <p class="text-sm text-gray-700 dark:text-gray-300">
                            分身代表你"在场"参与社区互动。当你忙碌或不想社交时，分身会帮你处理简单的互动。
                            重要决策（如合作、交易）必须由你亲自确认。
                        </p>
                    </div>
                    
                    <div class="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                        <div class="font-bold text-blue-600 dark:text-blue-400 mb-2">🧠 记忆库</div>
                        <p class="text-sm text-gray-700 dark:text-gray-300">
                            AI 帮你记住与创作者们的互动历史，但这些记忆仅为你个人使用，不会被泄露或滥用。
                        </p>
                    </div>
                    
                    <div class="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                        <div class="font-bold text-green-600 dark:text-green-400 mb-2">我们的承诺</div>
                        <p class="text-sm text-gray-700 dark:text-gray-300">
                            <strong>透明度</strong>：所有 AI 互动都有标识<br>
                            <strong>选择权</strong>：你可以随时调整 AI 介入程度<br>
                            <strong>温度</strong>：真人互动永远是核心，AI 只是辅助
                        </p>
                    </div>
                </div>
                
                <button onclick="App.closeModal()" class="w-full mt-6 py-3 bg-coral-500 text-white rounded-xl font-medium hover:bg-coral-600 transition-colors">
                    我了解了
                </button>
            </div>
        `;
    },
    
    // ========== 交互操作 ==========
    
    /**
     * 创建作品
     */
    createPost() {
        const content = document.getElementById('postContent').value.trim();
        const selectedTags = Array.from(document.querySelectorAll('.tag-btn.bg-coral-100')).map(btn => btn.textContent);
        
        if (!content) {
            this.showToast('请输入内容', 'error');
            return;
        }
        
        const user = Store.getUser();
        const post = {
            id: 'post_' + Date.now(),
            authorId: user.id,
            authorName: user.username,
            authorAvatar: user.avatar || '🎨',
            content: content,
            imageUrl: '',
            tags: selectedTags.length > 0 ? selectedTags : ['#创作'],
            likes: 0,
            comments: [],
            aiResponded: false,
            createdAt: Date.now()
        };
        
        Store.addPost(post);
        this.closeModal();
        this.renderHome();
        this.showToast('发布成功！🦞 AI破冰官稍后会来评论');
        
        // 模拟 AI 破冰回复
        AI.respondToNewPost(post);
    },
    
    /**
     * 点赞作品
     */
    likePost(postId) {
        Store.likePost(postId);
        this.renderHome();
    },
    
    /**
     * 添加评论
     */
    addComment(postId) {
        const input = document.getElementById(`comment-${postId}`);
        const content = input.value.trim();
        
        if (!content) return;
        
        const user = Store.getUser();
        const comment = {
            id: 'comment_' + Date.now(),
            authorId: user.id,
            authorName: user.username,
            authorAvatar: user.avatar || '🎨',
            content: content,
            isAI: false,
            createdAt: Date.now()
        };
        
        Store.addComment(postId, comment);
        input.value = '';
        this.renderHome();
        this.showToast('评论已发送');
    },
    
    /**
     * 聚焦评论输入框
     */
    focusComment(postId) {
        const input = document.getElementById(`comment-${postId}`);
        if (input) {
            input.focus();
        }
    },
    
    /**
     * 评分 AI 评论
     */
    rateAIComment(commentId, positive) {
        AI.rateResponse(commentId, positive);
        this.showToast(positive ? '感谢反馈！' : '我们会改进的');
    },
    
    /**
     * 创建分身
     */
    createAvatar() {
        const name = document.getElementById('avatarName').value.trim();
        const selectedEmoji = document.querySelector('.avatar-emoji.ring-2')?.textContent || '🤖';
        const personalities = Array.from(document.querySelectorAll('.trait-btn.personality.bg-coral-100'))?.map(btn => btn.textContent) || [];
        const styles = Array.from(document.querySelectorAll('.trait-btn.style.bg-coral-100'))?.map(btn => btn.textContent) || [];
        
        if (!name) {
            this.showToast('请输入分身名称', 'error');
            return;
        }
        
        const user = Store.getUser();
        const avatar = {
            id: 'avatar_' + Date.now(),
            ownerId: user.id,
            name: name,
            avatar: selectedEmoji,
            personality: personalities.length > 0 ? personalities : ['友好'],
            style: styles.length > 0 ? styles : ['插画'],
            trustLevel: 'medium',
            isActive: false,
            createdAt: Date.now()
        };
        
        Store.addAvatar(avatar);
        this.closeModal();
        this.renderAvatar();
        this.showToast('分身创建成功！');
    },
    
    /**
     * 切换标签选中状态
     */
    toggleTag(btn, tag) {
        btn.classList.toggle('bg-coral-100');
        btn.classList.toggle('dark:bg-coral-900/30');
        btn.classList.toggle('text-coral-600');
        btn.classList.toggle('dark:text-coral-400');
    },
    
    /**
     * 选择分身头像
     */
    selectAvatarEmoji(emoji) {
        document.querySelectorAll('.avatar-emoji').forEach(btn => {
            btn.classList.remove('ring-2', 'ring-coral-500');
        });
        event.target.classList.add('ring-2', 'ring-coral-500');
    },
    
    /**
     * 切换分身特质
     */
    toggleAvatarTrait(btn, type, value) {
        btn.classList.toggle('bg-coral-100');
        btn.classList.toggle('dark:bg-coral-900/30');
        btn.classList.toggle('text-coral-600');
        btn.classList.toggle('dark:text-coral-400');
        btn.classList.toggle(type);
    },
    
    /**
     * 切换分身激活状态
     */
    toggleAvatarActive(avatarId) {
        const avatars = Store.getAvatars();
        avatars.forEach(a => {
            a.isActive = a.id === avatarId ? !a.isActive : false;
        });
        Store.setAvatars(avatars);
        this.renderAvatar();
        const avatar = avatars.find(a => a.id === avatarId);
        this.showToast(avatar?.isActive ? '分身已上线' : '分身已下线');
    },
    
    /**
     * 编辑分身
     */
    editAvatar(avatarId) {
        // 简化版：跳转到分身页面
        this.navigate('avatar');
    },
    
    /**
     * 设置分身模式
     */
    setAvatarMode(mode) {
        Store.updateUser({ avatarMode: mode });
        this.renderAvatar();
        this.showToast(`已切换到${mode === 'online' ? '在线' : mode === 'filter' ? '筛选' : '隐身'}模式`);
    },
    
    /**
     * 搜索记忆
     */
    searchMemories(keyword) {
        const memories = Memory.search(keyword);
        const list = document.getElementById('memoryList');
        
        if (memories.length > 0) {
            list.innerHTML = memories.map(mem => `
                <div class="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm animate-fade-in">
                    <div class="flex items-start gap-3">
                        <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white">
                            ${this.getUserIcon(mem.topic)}
                        </div>
                        <div class="flex-1">
                            <div class="flex items-center gap-2 mb-1">
                                <span class="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs rounded-full">${mem.topic}</span>
                                <span class="text-xs text-gray-500">${this.formatTimeAgo(mem.createdAt)}</span>
                            </div>
                            <p class="text-gray-700 dark:text-gray-200">${mem.content}</p>
                        </div>
                        <button onclick="App.deleteMemory('${mem.id}')" class="p-2 text-gray-400 hover:text-red-500 transition-colors">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `).join('');
        } else {
            list.innerHTML = `
                <div class="text-center py-12">
                    <div class="text-6xl mb-4">🔍</div>
                    <p class="text-gray-500 dark:text-gray-400">没有找到相关记忆</p>
                </div>
            `;
        }
    },
    
    /**
     * 删除记忆
     */
    deleteMemory(id) {
        Memory.delete(id);
        this.renderMemory();
        this.showToast('记忆已删除');
    },
    
    /**
     * 保存用户资料
     */
    saveProfile() {
        const username = document.getElementById('usernameInput').value.trim();
        const bio = document.getElementById('bioInput').value.trim();
        const socialLevel = parseInt(document.getElementById('socialLevelInput').value);
        const email = document.getElementById('emailInput').value.trim();
        const signature = document.getElementById('signatureInput').value.trim();
        const gender = window.tempUserGender || 'unknown';
        const avatar = window.tempUserAvatar || Store.getUser().avatar;
        const interests = window.tempUserInterests || Store.getUser().interests || [];
        
        if (!username) {
            this.showToast('用户名不能为空', 'error');
            return;
        }
        
        Store.updateUser({ 
            username, 
            bio, 
            socialLevel,
            email,
            signature,
            gender,
            avatar,
            interests
        });
        
        // 清理临时变量
        window.tempUserGender = null;
        window.tempUserAvatar = null;
        window.tempUserInterests = null;
        
        // 更新侧边栏显示
        this.renderSidebar();
        this.closeModal();
        this.showToast('设置已保存');
    },
    
    /**
     * 标记所有通知已读
     */
    markAllRead() {
        Store.markAllAsRead();
        this.closeModal();
        this.showModal('notification');
        this.updateBadges();
    },
    
    /**
     * 切换暗色模式
     */
    toggleDarkMode() {
        document.documentElement.classList.toggle('dark');
        const isDark = document.documentElement.classList.contains('dark');
        Store.updateUser({ theme: isDark ? 'dark' : 'light' });
        
        const icon = document.getElementById('themeIcon');
        icon.innerHTML = isDark ? 
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>' :
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>';
    },
    
    /**
     * 按话题筛选
     */
    filterByTag(tag) {
        this.currentFilter = tag;
        this.renderHome();
    },
    
    /**
     * 清除筛选
     */
    clearFilter() {
        this.currentFilter = null;
        this.renderHome();
    },
    
    /**
     * 处理搜索
     */
    handleSearch(keyword) {
        if (!keyword) {
            this.renderHome();
            return;
        }
        
        const posts = Store.getPosts();
        const filtered = posts.filter(p => 
            p.content.includes(keyword) || 
            p.tags.some(t => t.includes(keyword)) ||
            p.authorName.includes(keyword)
        );
        
        const content = document.getElementById('pageContent');
        content.innerHTML = `
            <div class="mb-4 px-2">
                <span class="text-sm text-gray-500">搜索结果：</span>
                <span class="font-medium text-coral-500">"${keyword}"</span>
                <span class="text-sm text-gray-500">（${filtered.length} 条）</span>
            </div>
            <div class="space-y-4">
                ${filtered.map(post => this.renderPost(post)).join('')}
            </div>
            ${filtered.length === 0 ? `
                <div class="text-center py-12">
                    <div class="text-6xl mb-4">🔍</div>
                    <p class="text-gray-500 dark:text-gray-400">没有找到相关作品</p>
                </div>
            ` : ''}
        `;
    },
    
    /**
     * 更新徽章
     */
    updateBadges() {
        const unread = Store.getUnreadCount();
        const badge = document.getElementById('notificationBadge');
        const inboxBadge = document.getElementById('inboxBadge');
        
        if (badge) {
            badge.textContent = unread;
            badge.classList.toggle('hidden', unread === 0);
        }
        
        if (inboxBadge) {
            inboxBadge.textContent = unread;
            inboxBadge.classList.toggle('hidden', unread === 0);
        }
    },
    
    // ========== 工具函数 ==========
    
    /**
     * 格式化时间
     */
    formatTimeAgo(timestamp) {
        const now = Date.now();
        const diff = now - timestamp;
        
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 1) return '刚刚';
        if (minutes < 60) return `${minutes}分钟前`;
        if (hours < 24) return `${hours}小时前`;
        if (days < 7) return `${days}天前`;
        
        return new Date(timestamp).toLocaleDateString('zh-CN');
    },
    
    /**
     * 获取话题图标
     */
    getUserIcon(topic) {
        const icons = {
            '互动': '💬',
            '关注': '👀',
            '作品': '🎨',
            '评论': '💭',
            'default': '📌'
        };
        return icons[topic] || icons['default'];
    },
    
    /**
     * 获取通知图标
     */
    getNotificationIcon(type) {
        const icons = {
            'like': '❤️',
            'comment': '💬',
            'follow': '➕',
            'ai_response': '🦞',
            'default': '🔔'
        };
        return icons[type] || icons['default'];
    },
    
    /**
     * 显示 Toast
     */
    showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        
        toast.className = `px-4 py-3 rounded-xl shadow-lg animate-fade-in ${
            type === 'error' ? 'bg-red-500 text-white' : 'bg-gray-800 text-white'
        }`;
        toast.textContent = message;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-10px)';
            toast.style.transition = 'all 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    },
    
    /**
     * 渲染作品集页面
     */
    renderPortfolio() {
        const user = Store.getUser();
        const posts = Store.getPosts().filter(p => p.authorId === user.id);
        
        const html = `
            <div class="max-w-3xl mx-auto p-4">
                <div class="flex items-center justify-between mb-6">
                    <h1 class="text-2xl font-bold text-gray-800 dark:text-white">我的作品集</h1>
                    <button onclick="App.navigate('createPost')" class="bg-coral-500 text-white px-4 py-2 rounded-lg hover:bg-coral-600 transition-colors">
                        <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                        </svg>
                        创作新作品
                    </button>
                </div>
                
                ${posts.length === 0 ? 
                    `
                    <div class="text-center py-12">
                        <svg class="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"/>
                        </svg>
                        <p class="mt-4 text-gray-500 dark:text-gray-400">暂无作品，开始创作吧！</p>
                    </div>
                    ` : 
                    `
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        ${posts.map(post => `
                            <div class="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                ${post.imageUrl ? 
                                    `<img src="${post.imageUrl}" alt="作品" class="w-full h-48 object-cover">` : 
                                    `<div class="w-full h-48 bg-gradient-to-br from-coral-50 to-blue-50 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center">
                                        <svg class="w-12 h-12 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                        </svg>
                                    </div>`
                                }
                                <div class="p-4">
                                    <h3 class="font-medium text-gray-800 dark:text-white mb-2">${post.content.substring(0, 50)}${post.content.length > 50 ? '...' : ''}</h3>
                                    <div class="flex items-center justify-between text-xs text-gray-500">
                                        <span>${this.formatTimeAgo(post.createdAt)}</span>
                                        <span>${post.likes || 0} 赞</span>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    `
                }
            </div>
        `;
        
        document.getElementById('pageContent').innerHTML = html;
    },
    
    /**
     * 渲染互动统计页面
     */
    renderStats() {
        const user = Store.getUser();
        const posts = Store.getPosts().filter(p => p.authorId === user.id);
        
        // 计算统计数据
        const totalPosts = posts.length;
        const totalLikes = posts.reduce((sum, post) => sum + (post.likes || 0), 0);
        const totalComments = posts.reduce((sum, post) => sum + (post.comments ? post.comments.length : 0), 0);
        
        const html = `
            <div class="max-w-3xl mx-auto p-4">
                <div class="flex items-center justify-between mb-6">
                    <h1 class="text-2xl font-bold text-gray-800 dark:text-white">互动统计</h1>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                        <div class="text-3xl font-bold text-coral-500 dark:text-coral-400">${totalPosts}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400 mt-1">总作品数</div>
                    </div>
                    <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                        <div class="text-3xl font-bold text-blue-500 dark:text-blue-400">${totalLikes}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400 mt-1">总获赞数</div>
                    </div>
                    <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                        <div class="text-3xl font-bold text-purple-500 dark:text-purple-400">${totalComments}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400 mt-1">总评论数</div>
                    </div>
                </div>
                
                <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h2 class="font-bold text-gray-800 dark:text-white mb-4">作品互动排行</h2>
                    ${posts.length === 0 ? 
                        `
                        <div class="text-center py-8">
                            <p class="text-gray-500 dark:text-gray-400">暂无作品数据</p>
                        </div>
                        ` : 
                        `
                        <div class="space-y-4">
                            ${posts.sort((a, b) => (b.likes || 0) - (a.likes || 0)).map((post, index) => `
                                <div class="flex items-start gap-3">
                                    <div class="w-8 h-8 rounded-full bg-gradient-to-br from-coral-400 to-purple-400 flex items-center justify-center text-white text-sm font-bold">
                                        ${index + 1}
                                    </div>
                                    <div class="flex-1">
                                        <p class="font-medium text-gray-800 dark:text-white">${post.content.substring(0, 50)}${post.content.length > 50 ? '...' : ''}</p>
                                        <div class="flex items-center gap-4 text-xs text-gray-500 mt-1">
                                            <span>❤️ ${post.likes || 0}</span>
                                            <span>💬 ${post.comments ? post.comments.length : 0}</span>
                                            <span>${this.formatTimeAgo(post.createdAt)}</span>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        `
                    }
                </div>
            </div>
        `;
        
        document.getElementById('pageContent').innerHTML = html;
    },
    
    /**
     * 查看全部评论
     */
    showAllComments(postId) {
        const post = Store.getPost(postId);
        if (post && post.comments) {
            const html = `
                <div class="p-6">
                    <div class="flex items-center justify-between mb-6">
                        <h2 class="text-xl font-bold text-gray-800 dark:text-white">全部评论 (${post.comments.length})</h2>
                        <button onclick="App.closeModal()" class="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                            <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                            </svg>
                        </button>
                    </div>
                    
                    <div class="space-y-4 max-h-96 overflow-y-auto">
                        ${post.comments.map(comment => `
                            <div class="flex items-start gap-3">
                                <div class="w-10 h-10 rounded-full bg-gradient-to-br ${comment.isAI ? 'from-coral-400 to-orange-400' : 'from-blue-400 to-purple-400'} flex items-center justify-center text-white">
                                    ${comment.authorAvatar}
                                </div>
                                <div class="flex-1">
                                    <div class="flex items-center gap-2">
                                        <span class="font-medium ${comment.isAI ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}">${comment.authorName}</span>
                                        ${comment.isAI ? '<span class="ai-badge">AI</span>' : '<span class="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs rounded-full">真人</span>'}
                                        <span class="text-xs text-gray-500">${this.formatTimeAgo(comment.createdAt)}</span>
                                    </div>
                                    <p class="text-gray-700 dark:text-gray-300 mt-1">${comment.content}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
            document.getElementById('modalContent').innerHTML = html;
            document.getElementById('modalContainer').classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    },
    
    /**
     * 显示加载
     */
    showLoading() {
        const loading = document.getElementById('loadingOverlay');
        if (loading) loading.classList.remove('hidden');
    },
    
    /**
     * 隐藏加载
     */
    hideLoading() {
        const loading = document.getElementById('loadingOverlay');
        if (loading) loading.classList.add('hidden');
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => App.init());
