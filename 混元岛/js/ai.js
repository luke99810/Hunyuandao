/**
 * 混元岛 - AI 破冰官
 * 基于规则引擎生成个性化的破冰回复
 */

const AI = {
    // 破冰话术模板库
    templates: {
        // 插画类
        illustration: [
            '这幅画的 {detail} 让我印象深刻，{emotion}',
            '作者对 {aspect} 的处理很有想法，{question}',
            '色彩搭配上 {color}, {comment}',
            '这种 {style} 的风格很独特，{interest}',
            '画面中的 {element} 增添了 {effect}, {curiosity}'
        ],
        
        // 摄影类
        photography: [
            '这个 {moment} 抓取得很棒，{feeling}',
            '光线的运用让 {subject} 更 {description}',
            '这个 {angle} 很有冲击力，{thought}',
            '构图中的 {balance} 形成了很好的 {effect}',
            '色调 {mood} 很好地烘托了 {theme}'
        ],
        
        // 写作类
        writing: [
            '这段文字很有 {quality}, {example}',
            '关于 {topic} 的描写很 {manner}',
            '情感的表达 {emotion}, {resonance}',
            '这个 {technique} 用得很巧妙，{question}',
            '读起来 {feeling}, {experience}'
        ],
        
        // 设计类
        design: [
            '这个设计的 {aspect} 很出色，{reason}',
            '排版中的 {element} 处理得很 {manner}',
            '整体风格 {style}, {impression}',
            '对细节的处理 {quality}, {appreciation}',
            '视觉焦点设置在 {focus}, 很 {result}'
        ],
        
        // 通用意图
        general: [
            '作品很有 {quality}, {specific}',
            '能感受到作者的 {emotion}, {question}',
            '这是关于 {topic} 的创作吗？{curiosity}',
            '期待看到更多这样的作品，{reason}'
        ]
    },
    
    // 关键词映射
    keywords: {
        illustration: {
            detail: ['细节', '线条', '层次', '留白', '光影'],
            emotion: ['很有感染力', '让人感到温暖', '有种宁静感'],
            aspect: ['构图', '色彩', '氛围', '细节'],
            question: ['是在哪里寻找灵感的呢？', '能分享一下创作过程吗？'],
            color: ['很和谐', '对比很鲜明', '有一种温柔的感觉'],
            comment: ['让人想一看再看', '耐人寻味'],
            style: ['细腻写实', '抽象表现', '扁平插画'],
            interest: ['你平时也画这种风格吗？', '有其他作品可以看看吗？'],
            element: ['这个细节', '这个处理', '这个元素'],
            effect: ['层次感', '故事感', '氛围感'],
            curiosity: ['是怎么想到这个创意的？']
        },
        photography: {
            moment: ['瞬间', '光影', '色彩', '构图'],
            feeling: ['很美', '很震撼', '很治愈'],
            subject: ['画面', '主体', '氛围'],
            description: ['突出', '柔和', '有层次'],
            angle: ['视角', '角度', '取景'],
            thought: ['很有故事感', '让人想了解更多'],
            balance: ['虚实', '明暗', '色彩'],
            effect: ['平衡感', '张力', '呼吸感'],
            mood: ['冷调', '暖调', '复古'],
            theme: ['整体氛围', '这个场景', '画面情绪']
        },
        writing: {
            quality: ['感染力', '画面感', '节奏感'],
            example: ['尤其是这一句...', '这句很打动我'],
            topic: ['孤独', '成长', '城市', '自然'],
            manner: ['细腻', '克制', '动人'],
            emotion: ['层层递进', '很克制但很有力', '直击内心'],
            resonance: ['让人感同身受', '引发思考'],
            technique: ['比喻', '留白', '意象'],
            question: ['是怎么想到这个表达的？'],
            feeling: ['很流畅', '很有节奏', '余韵悠长'],
            experience: ['仿佛经历了一场旅行']
        },
        design: {
            aspect: ['配色', '排版', '留白', '层次'],
            reason: ['很有设计感', '很大气', '很舒服'],
            element: ['标题', '图片', '间距'],
            manner: ['干净利落', '恰到好处', '很有节奏'],
            style: ['简洁现代', '复古优雅', '活泼清新'],
            impression: ['很专业', '很有品味', '眼前一亮'],
            quality: ['精致', '用心', '讲究'],
            appreciation: ['能看出作者的审美很好'],
            focus: ['这里', '这个位置', '中央'],
            result: ['吸引眼球', '合理', '巧妙']
        },
        general: {
            quality: ['个人风格', '创作态度', '审美品味'],
            specific: ['很有辨识度', '让人印象深刻'],
            emotion: ['用心', '真诚', '热情'],
            question: ['创作灵感来源是什么呢？'],
            topic: ['这个主题', '这个故事'],
            curiosity: ['想了解更多背后的故事',
                '能分享一下创作初衷吗？',
                '这幅作品想表达什么呢？',
                '下一步打算做什么主题的创作？',
                '希望更多人能看到这幅作品'
            ],
            reason: ['能感受到作者的真诚',
                '这种风格很独特',
                '很有自己的思考'
            ]
        }
    },
    
    // 获取随机项
    random(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    },
    
    // 格式化模板
    format(template, replacements) {
        let result = template;
        for (const key in replacements) {
            result = result.replace(`{${key}}`, replacements[key]);
        }
        return result;
    },
    
    /**
     * 根据作品内容生成破冰话术
     * @param {Object} post - 作品对象
     * @returns {string} 破冰话术
     */
    generateIcebreaker(post) {
        const tags = post.tags || [];
        const content = post.content || '';
        
        // 根据标签判断类型
        let type = 'general';
        if (tags.some(t => ['#插画', '#绘画', '#原画', '#手绘'].includes(t))) {
            type = 'illustration';
        } else if (tags.some(t => ['#摄影', '#拍照'].includes(t))) {
            type = 'photography';
        } else if (tags.some(t => ['#写作', '#诗歌', '#小说', '#文字'].includes(t))) {
            type = 'writing';
        } else if (tags.some(t => ['#设计', '#UI', '#平面'].includes(t))) {
            type = 'design';
        }
        
        // 获取模板和关键词
        const templates = this.templates[type] || this.templates.general;
        const keywords = this.keywords[type] || this.keywords.general;
        
        // 随机选择模板
        const template = this.random(templates);
        
        // 收集可用的关键词
        const replacements = {};
        const matches = template.match(/\{(\w+)\}/g) || [];
        
        matches.forEach(match => {
            const key = match.slice(1, -1);
            if (keywords[key]) {
                replacements[key] = this.random(keywords[key]);
            }
        });
        
        return this.format(template, replacements);
    },
    
    /**
     * 生成破冰回复对象
     * @param {Object} post - 作品对象
     * @returns {Object} 包含破冰回复和元数据的对象
     */
    createResponse(post) {
        const response = {
            id: 'ai_' + Date.now(),
            postId: post.id,
            content: this.generateIcebreaker(post),
            type: 'icebreaker',
            isAI: true,
            avatar: '🤖',
            name: 'AI破冰官',
            createdAt: Date.now()
        };
        
        return response;
    },
    
    /**
     * 为新发布的作品生成 AI 破冰回复
     * @param {Object} post - 新发布的作品
     */
    respondToNewPost(post) {
        // 模拟异步延迟
        setTimeout(() => {
            const response = this.createResponse(post);
            
            // 添加到作品的评论中
            const currentPost = Store.getPost(post.id);
            if (currentPost) {
                if (!currentPost.comments) currentPost.comments = [];
                currentPost.comments.unshift(response);
                Store.updatePost(post.id, { 
                    comments: currentPost.comments,
                    aiResponded: true 
                });
                
                // 发送通知
                if (post.authorId === Store.getUser().id) {
                    Store.addNotification({
                        type: 'ai_response',
                        content: '🦞 AI破冰官 评论了你的作品',
                        targetId: post.id
                    });
                }
                
                // 刷新页面显示
                if (window.App && window.App.currentPage === 'home') {
                    window.App.renderHome();
                }
            }
        }, 3000); // 3秒后回复
    },
    
    /**
     * 评估用户对 AI 回复的满意度
     * @param {string} responseId - 回复ID
     * @param {boolean} positive - 是否满意
     */
    rateResponse(responseId, positive) {
        // 可以在这里记录反馈用于后续优化
        console.log('AI Response rated:', responseId, positive ? 'positive' : 'negative');
    }
};

/**
 * 消息分流服务
 */
const MessageFilter = {
    // 分流规则
    rules: {
        urgent: ['@', '合作', '重要', '紧急'],
        normal: ['评论', '回复', '私信'],
        normalKeywords: ['不错', '喜欢', '支持', '期待'],
        spam: ['点赞', '关注', '系统']
    },
    
    /**
     * 分流单条消息
     * @param {Object} notification - 通知对象
     * @returns {string} 分类结果: 'urgent' | 'normal' | 'spam'
     */
    classify(notification) {
        const content = notification.content || '';
        
        // 检查紧急关键词
        for (const keyword of this.rules.urgent) {
            if (content.includes(keyword)) return 'urgent';
        }
        
        // 检查普通关键词
        for (const keyword of this.rules.normalKeywords) {
            if (content.includes(keyword)) return 'normal';
        }
        
        // 检查垃圾关键词
        for (const keyword of this.rules.spam) {
            if (content.includes(keyword)) return 'spam';
        }
        
        return 'normal';
    },
    
    /**
     * 分流所有通知
     * @returns {Object} 分类后的通知
     */
    filterAll() {
        const notifications = Store.getNotifications();
        
        return {
            urgent: notifications.filter(n => this.classify(n) === 'urgent'),
            normal: notifications.filter(n => this.classify(n) === 'normal'),
            spam: notifications.filter(n => this.classify(n) === 'spam')
        };
    },
    
    /**
     * 获取摘要
     * @param {string} content - 原始内容
     * @returns {string} 摘要
     */
    summarize(content) {
        if (content.length <= 30) return content;
        return content.substring(0, 30) + '...';
    }
};
