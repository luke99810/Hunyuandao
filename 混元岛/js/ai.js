/**
 * 混元岛 v2.0 - AI Agent 模块
 * 从规则引擎升级为 LLM Agent API 驱动
 *
 * 渐进式兼容：
 *   - 后端可用时 → 调用 Agent API（真实 LLM 驱动）
 *   - 后端不可用时 → 回退到本地规则引擎（保证可用性）
 */

const AGENT_API_BASE = 'http://localhost:8000/api/v1/agent';
const WS_URL = 'ws://localhost:8000/ws/agent';

const AI = {
    // ── 是否启用 Agent 后端（自动检测）──
    _backendAvailable: null,
    _checkTimeout: null,

    // ── WebSocket 连接状态 ──
    _ws: null,
    _wsConnected: false,
    _wsReconnectAttempts: 0,
    _wsMaxReconnectAttempts: 5,
    _wsReconnectDelay: 2000,
    _wsPingInterval: null,
    _wsPendingRequests: new Map(),

    async isBackendAvailable() {
        if (this._backendAvailable !== null) return this._backendAvailable;
        try {
            const resp = await fetch('http://localhost:8000/api/v1/health', {
                signal: AbortSignal.timeout(3000),
            });
            this._backendAvailable = resp.ok;
        } catch {
            this._backendAvailable = false;
        }
        return this._backendAvailable;
    },

    // ══════════════════════════════════════
    // WebSocket 连接管理
    // ══════════════════════════════════════

    /**
     * 建立 WebSocket 连接
     */
    connectWebSocket() {
        if (this._ws && this._ws.readyState === WebSocket.OPEN) {
            return;
        }

        try {
            this._ws = new WebSocket(WS_URL);

            this._ws.onopen = () => {
                console.log('[WebSocket] Connected to Agent server');
                this._wsConnected = true;
                this._wsReconnectAttempts = 0;
                this._startPing();
            };

            this._ws.onclose = () => {
                console.log('[WebSocket] Disconnected');
                this._wsConnected = false;
                this._stopPing();
                this._attemptReconnect();
            };

            this._ws.onerror = (err) => {
                console.warn('[WebSocket] Error:', err);
            };

            this._ws.onmessage = (event) => {
                this._handleWsMessage(event.data);
            };
        } catch (err) {
            console.warn('[WebSocket] Failed to connect:', err);
            this._attemptReconnect();
        }
    },

    /**
     * 断开 WebSocket 连接
     */
    disconnectWebSocket() {
        this._stopPing();
        if (this._ws) {
            this._ws.close();
            this._ws = null;
        }
        this._wsConnected = false;
    },

    /**
     * 发送 WebSocket 消息
     */
    _sendWsMessage(msg) {
        return new Promise((resolve, reject) => {
            if (!this._ws || this._ws.readyState !== WebSocket.OPEN) {
                reject(new Error('WebSocket not connected'));
                return;
            }

            const requestId = 'req_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            msg.request_id = requestId;

            // 设置超时
            const timeout = setTimeout(() => {
                this._wsPendingRequests.delete(requestId);
                reject(new Error('Request timeout'));
            }, 30000);

            this._wsPendingRequests.set(requestId, { resolve, reject, timeout });
            this._ws.send(JSON.stringify(msg));
        });
    },

    /**
     * 处理 WebSocket 消息
     */
    _handleWsMessage(data) {
        try {
            const msg = JSON.parse(data);

            if (msg.type === 'pong') {
                // 心跳响应
                return;
            }

            if (msg.type === 'agent_response') {
                const pending = this._wsPendingRequests.get(msg.request_id);
                if (pending) {
                    clearTimeout(pending.timeout);
                    this._wsPendingRequests.delete(msg.request_id);
                    pending.resolve(msg.data);
                }
            } else if (msg.type === 'error') {
                console.warn('[WebSocket] Server error:', msg.error);
                if (msg.request_id) {
                    const pending = this._wsPendingRequests.get(msg.request_id);
                    if (pending) {
                        clearTimeout(pending.timeout);
                        this._wsPendingRequests.delete(msg.request_id);
                        pending.reject(new Error(msg.error));
                    }
                }
            } else if (msg.type === 'event') {
                // 处理服务端推送的事件
                this._handleWsEvent(msg);
            }
        } catch (err) {
            console.warn('[WebSocket] Failed to parse message:', err);
        }
    },

    /**
     * 处理 WebSocket 事件
     */
    _handleWsEvent(msg) {
        console.log('[WebSocket] Event:', msg);
        // 可以根据事件类型做相应处理
        if (msg.agent === 'icebreaker' && msg.data) {
            // 破冰官生成完成事件
            if (msg.data.postId) {
                // 更新对应作品的评论状态
                console.log('[WebSocket] Icebreaker completed for post:', msg.data.postId);
            }
        }
    },

    /**
     * 尝试重连
     */
    _attemptReconnect() {
        if (this._wsReconnectAttempts >= this._wsMaxReconnectAttempts) {
            console.warn('[WebSocket] Max reconnect attempts reached');
            return;
        }

        this._wsReconnectAttempts++;
        const delay = this._wsReconnectDelay * Math.pow(2, this._wsReconnectAttempts - 1);
        console.log(`[WebSocket] Reconnecting in ${delay}ms (attempt ${this._wsReconnectAttempts})`);

        setTimeout(() => {
            this.connectWebSocket();
        }, delay);
    },

    /**
     * 启动心跳
     */
    _startPing() {
        this._stopPing();
        this._wsPingInterval = setInterval(() => {
            if (this._ws && this._ws.readyState === WebSocket.OPEN) {
                this._ws.send(JSON.stringify({ type: 'ping' }));
            }
        }, 30000);
    },

    /**
     * 停止心跳
     */
    _stopPing() {
        if (this._wsPingInterval) {
            clearInterval(this._wsPingInterval);
            this._wsPingInterval = null;
        }
    },

    // ── Agent API 调用封装 ──

    async callAgent(endpoint, data) {
        try {
            const resp = await fetch(`${AGENT_API_BASE}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!resp.ok) throw new Error(`Agent API error: ${resp.status}`);
            return await resp.json();
        } catch (err) {
            console.warn('[Agent API]', err.message);
            return null;
        }
    },

    // ══════════════════════════════════════
    // 破冰官 Agent（核心）
    // ══════════════════════════════════════

    /**
     * 生成破冰评论
     * @param {Object} post - 作品对象 {id, content, tags, authorId, authorName, imageUrl}
     * @returns {Promise<string>} 破冰评论文本
     */
    async generateIcebreaker(post) {
        // 1. 优先使用 WebSocket
        if (this._wsConnected) {
            try {
                const result = await this._sendWsMessage({
                    type: 'agent_call',
                    agent: 'icebreaker',
                    data: {
                        content: post.content || '',
                        tags: (post.tags || []).map(t => t.replace('#', '')),
                        author_id: post.authorId || '',
                        author_name: post.authorName || '',
                        image_url: post.imageUrl || null,
                        category: this._detectCategory(post.tags),
                    }
                });
                if (result && result.success && result.comment) {
                    return result.comment;
                }
            } catch (err) {
                console.warn('[WebSocket] Icebreaker failed, trying HTTP:', err.message);
            }
        }

        // 2. 回退到 HTTP API
        if (await this.isBackendAvailable()) {
            const result = await this.callAgent('/icebreak', {
                content: post.content || '',
                tags: (post.tags || []).map(t => t.replace('#', '')),
                author_id: post.authorId || '',
                author_name: post.authorName || '',
                image_url: post.imageUrl || null,
                category: this._detectCategory(post.tags),
            });
            if (result && result.comment) {
                return result.comment;
            }
        }

        // 3. 最终回退到本地规则引擎
        return this._localGenerateIcebreaker(post);
    },

    /**
     * 为新作品生成破冰回复
     * @param {Object} post - 作品对象
     */
    async respondToNewPost(post) {
        const comment = await this.generateIcebreaker(post);

        const response = {
            id: 'ai_' + Date.now(),
            postId: post.id,
            content: comment,
            type: 'icebreaker',
            isAI: true,
            avatar: '🦞',
            name: 'AI破冰官',
            createdAt: Date.now(),
        };

        // 添加评论
        const currentPost = Store.getPost(post.id);
        if (currentPost) {
            if (!currentPost.comments) currentPost.comments = [];
            currentPost.comments.unshift(response);
            Store.updatePost(post.id, {
                comments: currentPost.comments,
                aiResponded: true,
            });

            if (post.authorId === Store.getUser().id) {
                Store.addNotification({
                    type: 'ai_response',
                    content: '🦞 AI破冰官 评论了你的作品',
                    targetId: post.id,
                });
            }

            if (window.App && window.App.currentPage === 'home') {
                window.App.renderHome();
            }
        }
    },

    // ══════════════════════════════════════
    // 消息路由 Agent
    // ══════════════════════════════════════

    async classifyMessage(notification) {
        if (await this.isBackendAvailable()) {
            const result = await this.callAgent('/message/route', {
                content: notification.content || '',
                sender_id: notification.senderId || '',
                sender_name: notification.senderName || '',
                is_direct: notification.isDirect || false,
                mentions_user: notification.content?.includes('@') || false,
            });
            if (result) {
                return {
                    category: result.category,   // "urgent" | "normal" | "archive"
                    reason: result.reason || '',
                    priority: result.priority || 50,
                };
            }
        }

        // 回退到本地规则
        return MessageFilter._localClassify(notification);
    },

    // ══════════════════════════════════════
    // 社交记忆 Agent
    // ══════════════════════════════════════

    async searchMemory(keyword) {
        const user = Store.getUser();
        if (await this.isBackendAvailable()) {
            const result = await this.callAgent('/memory/search', {
                user_id: user.id,
                keyword: keyword || null,
                limit: 10,
            });
            if (result) return result.memories || [];
        }
        return Memory.search(keyword);
    },

    async addMemory(targetUserId, topic, content) {
        const user = Store.getUser();
        if (await this.isBackendAvailable()) {
            await this.callAgent('/memory/add', {
                user_id: user.id,
                target_user_id: targetUserId,
                topic: topic,
                content: content,
            });
        }
        Memory.add({ userId: user.id, targetUserId, topic, content });
    },

    // ══════════════════════════════════════
    // 内容分析 Agent
    // ══════════════════════════════════════

    async analyzeContent(post) {
        if (await this.isBackendAvailable()) {
            const result = await this.callAgent('/content/analyze', {
                content: post.content || '',
                tags: (post.tags || []).map(t => t.replace('#', '')),
                category: this._detectCategory(post.tags),
            });
            if (result) return result;
        }
        return { tags: [], emotion: 'neutral', quality_score: 0, summary: '', themes: [] };
    },

    // ══════════════════════════════════════
    // 本地回退（保留原规则引擎作为 fallback）
    // ══════════════════════════════════════

    // 原规则引擎模板（完整保留）
    templates: {
        illustration: [
            '这幅画的 {detail} 让我印象深刻，{emotion}',
            '作者对 {aspect} 的处理很有想法，{question}',
            '色彩搭配上 {color}, {comment}',
            '这种 {style} 的风格很独特，{interest}',
        ],
        photography: [
            '这个 {moment} 抓取得很棒，{feeling}',
            '光线的运用让 {subject} 更 {description}',
            '这个 {angle} 很有冲击力，{thought}',
        ],
        writing: [
            '这段文字很有 {quality}, {example}',
            '情感的表达 {emotion}, {resonance}',
            '读起来 {feeling}, {experience}',
        ],
        design: [
            '这个设计的 {aspect} 很出色，{reason}',
            '整体风格 {style}, {impression}',
            '视觉焦点设置在 {focus}, 很 {result}',
        ],
        general: [
            '作品很有 {quality}, {specific}',
            '能感受到作者的 {emotion}, {question}',
            '期待看到更多这样的作品，{reason}',
        ],
    },

    keywords: {
        illustration: {
            detail: ['细节', '线条', '层次', '留白', '光影'],
            emotion: ['很有感染力', '让人感到温暖', '有种宁静感'],
            aspect: ['构图', '色彩', '氛围', '细节'],
            question: ['是在哪里寻找灵感的呢？', '能分享一下创作过程吗？'],
            color: ['很和谐', '对比很鲜明', '有一种温柔的感觉'],
            comment: ['让人想一看再看', '耐人寻味'],
            style: ['细腻写实', '抽象表现', '扁平插画'],
            interest: ['你平时也画这种风格吗？'],
        },
        photography: {
            moment: ['瞬间', '光影', '色彩', '构图'],
            feeling: ['很美', '很震撼', '很治愈'],
            subject: ['画面', '主体', '氛围'],
            description: ['突出', '柔和', '有层次'],
            angle: ['视角', '角度', '取景'],
            thought: ['很有故事感', '让人想了解更多'],
        },
        writing: {
            quality: ['感染力', '画面感', '节奏感'],
            example: ['尤其是这一句...', '这句很打动我'],
            emotion: ['层层递进', '很克制但很有力', '直击内心'],
            resonance: ['让人感同身受', '引发思考'],
            feeling: ['很流畅', '很有节奏', '余韵悠长'],
        },
        design: {
            aspect: ['配色', '排版', '留白', '层次'],
            reason: ['很有设计感', '很大气', '很舒服'],
            style: ['简洁现代', '复古优雅', '活泼清新'],
            impression: ['很专业', '很有品味', '眼前一亮'],
            focus: ['这里', '这个位置', '中央'],
            result: ['吸引眼球', '合理', '巧妙'],
        },
        general: {
            quality: ['个人风格', '创作态度', '审美品味'],
            specific: ['很有辨识度', '让人印象深刻'],
            emotion: ['用心', '真诚', '热情'],
            question: ['创作灵感来源是什么呢？'],
            reason: ['能感受到作者的真诚', '这种风格很独特'],
        },
    },

    random(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    },

    _localGenerateIcebreaker(post) {
        const tags = post.tags || [];
        const type = this._detectCategory(tags);
        const templates = this.templates[type] || this.templates.general;
        const keywords = this.keywords[type] || this.keywords.general;
        const template = this.random(templates);
        const replacements = {};
        const matches = template.match(/\{(\w+)\}/g) || [];
        matches.forEach(match => {
            const key = match.slice(1, -1);
            if (keywords[key]) replacements[key] = this.random(keywords[key]);
        });
        let result = template;
        for (const key in replacements) {
            result = result.replace(`{${key}}`, replacements[key]);
        }
        return result;
    },

    _detectCategory(tags) {
        if (!tags) return '通用';
        const tagStr = tags.join(' ');
        if (/插画|绘画|原画|手绘|画/i.test(tagStr)) return '插画';
        if (/摄影|拍照|照片/i.test(tagStr)) return '摄影';
        if (/写作|诗歌|小说|文字/i.test(tagStr)) return '写作';
        if (/设计|UI|平面/i.test(tagStr)) return '设计';
        return '通用';
    },

    // 用户反馈（RLHF 数据收集）
    rateResponse(responseId, positive) {
        if (positive) {
            console.log('[RLHF] Positive feedback:', responseId);
        } else {
            console.log('[RLHF] Negative feedback:', responseId);
        }
    },
};

/**
 * 消息分流服务（兼容 Agent API + 本地规则）
 */
const MessageFilter = {
    async filterAll() {
        const notifications = Store.getNotifications();
        const urgent = [];
        const normal = [];
        const archive = [];

        for (const n of notifications) {
            const result = await AI.classifyMessage(n);
            const category = result.category || this._localClassify(n).category;
            if (category === 'urgent') urgent.push(n);
            else if (category === 'archive') archive.push(n);
            else normal.push(n);
        }

        return { urgent, normal, archive };
    },

    _localClassify(notification) {
        const content = notification.content || '';
        const urgent = ['@', '合作', '重要', '紧急'];
        const archive = ['点赞', '关注', '系统'];
        for (const kw of urgent) if (content.includes(kw)) return { category: 'urgent', reason: kw };
        for (const kw of archive) if (content.includes(kw)) return { category: 'archive', reason: kw };
        return { category: 'normal', reason: 'default' };
    },

    summarize(content) {
        return content.length <= 30 ? content : content.substring(0, 30) + '...';
    },
};
