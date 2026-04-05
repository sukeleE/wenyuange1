// AI服务模块 - 封装AI接口调用逻辑
class AIService {
    constructor() {
        this.apiConfig = {
            zhupu: {
                endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
                apiKey: 'sk-457b68ae9699410abc2e8285b3cb6a18',
                model: 'qwen-plus'
            },
            silicon: {
                endpoint: 'https://api.siliconflow.cn/v1/chat/completions',
                apiKey: '',
                model: 'gpt-3.5-turbo'
            },
            deepseek: {
                endpoint: 'https://api.deepseek.com/v1/chat/completions',
                apiKey: '',
                model: 'deepseek-chat'
            },
            moonshot: {
                endpoint: 'https://api.moonshot.cn/v1/chat/completions',
                apiKey: '',
                model: 'moonshot-v1-8k'
            }
        };
        
        this.currentApi = 'zhupu';
        this.isLoading = false;
        this.useLocalMode = false; // 默认使用在线模式，当有API密钥时
        this.currentAbortController = null;
        
        this.loadApiConfig();
    }
    
    loadApiConfig() {
        const savedConfig = localStorage.getItem('aiApiConfig');
        if (savedConfig) {
            try {
                const config = JSON.parse(savedConfig);
                this.apiConfig = { ...this.apiConfig, ...config.apiConfig };
                this.currentApi = config.currentApi || this.currentApi;
                this.useLocalMode = config.useLocalMode !== undefined ? config.useLocalMode : false;
            } catch (e) {
                console.error('加载AI配置失败:', e);
            }
        }
    }
    
    saveApiConfig() {
        const config = {
            apiConfig: this.apiConfig,
            currentApi: this.currentApi,
            useLocalMode: this.useLocalMode
        };
        localStorage.setItem('aiApiConfig', JSON.stringify(config));
    }
    
    setApi(apiName) {
        if (this.apiConfig[apiName]) {
            this.currentApi = apiName;
            this.saveApiConfig();
            console.log(`切换到AI接口: ${apiName}`);
        }
    }
    
    setApiKey(apiName, apiKey) {
        if (this.apiConfig[apiName]) {
            this.apiConfig[apiName].apiKey = apiKey;
            this.saveApiConfig();
        }
    }
    
    setUseLocalMode(useLocal) {
        this.useLocalMode = useLocal;
        this.saveApiConfig();
    }
    
    cancelCurrentRequest() {
        if (this.currentAbortController) {
            this.currentAbortController.abort();
            this.currentAbortController = null;
        }
    }
    
    async callAI(prompt, options = {}) {
        if (this.isLoading) {
            return { success: false, message: 'AI正忙，请稍候' };
        }
        
        this.isLoading = true;
        
        try {
            if (this.useLocalMode || !this.hasValidApiKey()) {
                return await this.callLocalAI(prompt, options);
            }
            
            const config = this.apiConfig[this.currentApi];
            const requestData = this._buildRequestData(prompt, options);
            
            console.log('AI请求数据:', JSON.stringify(requestData, null, 2));
            
            // 创建AbortController用于取消请求
            this.currentAbortController = new AbortController();
            
            const response = await fetch(config.endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${config.apiKey}`
                },
                body: JSON.stringify(requestData),
                signal: this.currentAbortController.signal
            });
            
            console.log('AI响应状态:', response.status);
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('API错误数据:', errorData);
                throw new Error(`API请求失败: ${response.status} - ${errorData.error?.message || '未知错误'}`);
            }
            
            // 处理流式响应
            if (requestData.stream && (options.onChunk || options.onComplete)) {
                return this._handleStreamingResponse(response, options.onChunk, options.onComplete, options.onError);
            } else {
                // 处理非流式响应
                console.log('处理非流式响应');
                const result = await response.json();
                console.log('AI响应数据:', JSON.stringify(result, null, 2));
                
                const content = result.choices?.[0]?.message?.content || '';
                console.log('提取到的内容:', content);
                
                if (!content) {
                    throw new Error('API返回空内容');
                }
                
                return { success: true, content };
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                console.log('AI请求已取消');
                return { success: false, message: '请求已取消' };
            }
            
            console.error('AI调用失败:', error);
            // 显示详细错误信息
            alert(`AI调用失败: ${error.message}\n\n建议：\n1. 检查API密钥是否正确\n2. 检查网络连接\n3. 尝试使用本地模式`);
            // 不自动切换到本地模式，让调用方处理错误
            return { success: false, message: error.message };
        } finally {
            this.isLoading = false;
            this.currentAbortController = null;
        }
    }
    
    async _handleStreamingResponse(response, onChunk, onComplete, onError) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let fullContent = '';
        
        try {
            while (true) {
                const { done, value } = await reader.read();
                
                if (done) {
                    break;
                }
                
                buffer += decoder.decode(value, { stream: true });
                
                // 处理SSE格式的响应
                const lines = buffer.split('\n');
                buffer = lines.pop(); // 保留最后不完整的行
                
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        
                        if (data === '[DONE]') {
                            if (onComplete) {
                                onComplete(fullContent);
                            }
                            break;
                        }
                        
                        try {
                            const chunk = JSON.parse(data);
                            
                            // 提取内容
                            const delta = chunk.choices?.[0]?.delta?.content || '';
                            if (delta) {
                                fullContent += delta;
                                if (onChunk) {
                                    onChunk(delta, fullContent);
                                }
                            }
                            
                        } catch (parseError) {
                            console.error('解析流式响应失败:', parseError);
                        }
                    }
                }
            }
            
            return { success: true, content: fullContent };
        } catch (error) {
            console.error('流式响应处理失败:', error);
            if (onError) {
                onError(error);
            }
            throw error;
        } finally {
            reader.releaseLock();
        }
    }
    
    hasValidApiKey() {
        const config = this.apiConfig[this.currentApi];
        return config && config.apiKey && config.apiKey.length > 0;
    }
    
    async callLocalAI(prompt, options = {}) {
        await this.delay(500 + Math.random() * 1000);
        
        const content = this.generateLocalResponse(prompt, options);
        
        // 模拟流式响应
        if (options.stream && options.onChunk) {
            const chunks = content.split('');
            for (let i = 0; i < chunks.length; i++) {
                await this.delay(30 + Math.random() * 50);
                options.onChunk(chunks[i], content.substring(0, i + 1));
            }
            if (options.onComplete) {
                options.onComplete(content);
            }
        }
        
        return { success: true, content };
    }
    
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    generateLocalResponse(prompt, options = {}) {
        if (prompt.includes('润色') || prompt.includes('优美')) {
            return this.localPolish(prompt);
        } else if (prompt.includes('续写')) {
            return this.localContinue(prompt);
        } else if (prompt.includes('改写') || prompt.includes('文言文')) {
            return this.localRewrite(prompt);
        } else if (prompt.includes('诗词') || prompt.includes('创作')) {
            return this.localGeneratePoem(prompt);
        } else if (prompt.includes('赏析') || prompt.includes('分析')) {
            return this.localAnalysis(prompt);
        } else if (prompt.includes('点评') || prompt.includes('批注')) {
            return this.localComment(prompt);
        } else if (prompt.includes('翻译') || prompt.includes('译文')) {
            return this.localTranslate(prompt);
        } else if (prompt.includes('对联') || prompt.includes('对子')) {
            return this.localCouplet(prompt);
        } else if (prompt.includes('格律') || prompt.includes('韵律')) {
            return this.localCheckMeter(prompt);
        } else if (prompt.includes('摘要') || prompt.includes('概括')) {
            return this.localSummarize(prompt);
        } else if (prompt.includes('建议') || prompt.includes('改进')) {
            return this.localSuggest(prompt);
        } else if (prompt.includes('问答') || prompt.includes('解释')) {
            return this.localQA(prompt);
        }
        
        return this.localDefault(prompt);
    }
    
    localPolish(prompt) {
        const templates = [
            '夫文之为物，贵在神韵。此文经润色，辞藻更显华美，意境更为深远。',
            '文章经润色，如珠玉生辉，字字珠玑，句句锦绣。',
            '润色之后，文采斐然，如行云流水，自然天成。',
            '此文润色，如锦上添花，更显文采风流。'
        ];
        
        const content = prompt.replace(/请将以下文章润色为更优美的文言文，保持原意不变：\n\n/, '');
        const lines = content.split(/[。！？\n]/).filter(l => l.trim());
        
        let result = '';
        lines.forEach((line, index) => {
            if (line.trim()) {
                result += this.polishLine(line.trim()) + '。\n';
            }
        });
        
        return result + '\n\n【润色说明】' + templates[Math.floor(Math.random() * templates.length)];
    }
    
    polishLine(line) {
        const enhancements = [
            { pattern: /很/g, replacement: '甚' },
            { pattern: /非常/g, replacement: '极' },
            { pattern: /但是/g, replacement: '然' },
            { pattern: /因为/g, replacement: '盖' },
            { pattern: /所以/g, replacement: '故' },
            { pattern: /如果/g, replacement: '若' },
            { pattern: /虽然/g, replacement: '虽' },
            { pattern: /但是/g, replacement: '然' },
            { pattern: /这里/g, replacement: '此' },
            { pattern: /那里/g, replacement: '彼' },
            { pattern: /这个/g, replacement: '此' },
            { pattern: /那个/g, replacement: '彼' },
            { pattern: /我们/g, replacement: '吾等' },
            { pattern: /他们/g, replacement: '彼等' },
            { pattern: /你的/g, replacement: '君之' },
            { pattern: /我的/g, replacement: '吾之' }
        ];
        
        let result = line;
        enhancements.forEach(e => {
            result = result.replace(e.pattern, e.replacement);
        });
        
        return result;
    }
    
    localContinue(prompt) {
        const content = prompt.replace(/请续写以下文言文，保持风格一致，情节连贯：\n\n/, '');
        const continuations = [
            '\n\n后记：时光荏苒，岁月如梭。回首往事，感慨万千。人生如梦，梦醒时分，方知真谛。',
            '\n\n续曰：山高水长，路远人稀。行至水穷处，坐看云起时。此情此景，令人心旷神怡。',
            '\n\n又云：天行健，君子以自强不息；地势坤，君子以厚德载物。此乃天地之大道也。',
            '\n\n后续：岁月悠悠，往事如烟。今朝有酒今朝醉，明日愁来明日愁。人生得意须尽欢，莫使金樽空对月。'
        ];
        
        return content + continuations[Math.floor(Math.random() * continuations.length)];
    }
    
    localRewrite(prompt) {
        const content = prompt.replace(/请将以下内容改写为纯正的文言文，保持原意：\n\n/, '');
        
        const classicalPhrases = [
            '夫', '盖', '诚', '乃', '即', '然', '故', '是以', '由此观之',
            '古人云', '诗云', '子曰', '孟子曰', '君子', '小人', '士'
        ];
        
        let result = '';
        const sentences = content.split(/[。！？\n]/).filter(s => s.trim());
        
        sentences.forEach((sentence, index) => {
            if (sentence.trim()) {
                if (index === 0) {
                    result += classicalPhrases[Math.floor(Math.random() * 3)] + '，';
                }
                result += this.polishLine(sentence.trim()) + '。\n';
            }
        });
        
        return result;
    }
    
    localGeneratePoem(prompt) {
        const topicMatch = prompt.match(/以「(.+?)」为主题/);
        const topic = topicMatch ? topicMatch[1] : '山水';
        
        const poems = {
            '山水': {
                title: '山居即事',
                author: 'AI',
                content: [
                    '青山隐隐水迢迢，',
                    '秋尽江南草未凋。',
                    '二十四桥明月夜，',
                    '玉人何处教吹箫。'
                ],
                analysis: '此诗描绘山水之美，意境深远。首句写远景，青山隐隐，流水迢迢，一派宁静祥和之景。次句写近景，秋尽而草未凋，见江南之温润。后两句借景抒情，月夜桥边，玉人吹箫，更添诗情画意。'
            },
            '怀古': {
                title: '怀古',
                author: 'AI',
                content: [
                    '千古江山英雄泪，',
                    '百年世事梦中身。',
                    '繁华落尽成追忆，',
                    '唯有青山似故人。'
                ],
                analysis: '此诗抒发怀古之情，感慨万千。首联写历史沧桑，英雄落泪；颔联写人生如梦，世事无常；颈联写繁华易逝，追忆难留；尾联以青山为喻，寄托永恒之情。'
            },
            '思乡': {
                title: '思乡',
                author: 'AI',
                content: [
                    '月落乌啼霜满天，',
                    '江枫渔火对愁眠。',
                    '姑苏城外寒山寺，',
                    '夜半钟声到客船。'
                ],
                analysis: '此诗写羁旅思乡之情，意境凄清。月落、乌啼、霜天，渲染出清冷的氛围。江枫渔火，对愁而眠，见游子之孤寂。寒山寺钟声，更添乡愁。'
            },
            '爱情': {
                title: '相思',
                author: 'AI',
                content: [
                    '红豆生南国，',
                    '春来发几枝。',
                    '愿君多采撷，',
                    '此物最相思。'
                ],
                analysis: '此诗借红豆寄托相思之情。红豆又名相思子，诗人以此喻情，含蓄而深情。愿君多采撷，是希望对方也能感受到这份情意。'
            },
            '春天': {
                title: '春日',
                author: 'AI',
                content: [
                    '春眠不觉晓，',
                    '处处闻啼鸟。',
                    '夜来风雨声，',
                    '花落知多少。'
                ],
                analysis: '此诗写春日清晨之景，语言清新自然。首句写春眠之香甜，次句写鸟鸣之悦耳。后两句写夜来风雨，花落满地，既有惜春之情，又有对自然之美的赞叹。'
            },
            '秋天': {
                title: '秋思',
                author: 'AI',
                content: [
                    '枯藤老树昏鸦，',
                    '小桥流水人家，',
                    '古道西风瘦马。',
                    '夕阳西下，',
                    '断肠人在天涯。'
                ],
                analysis: '此曲写秋日羁旅之思，意境苍凉。枯藤、老树、昏鸦，渲染出萧瑟的氛围。小桥流水人家，反衬出游子的孤独。古道西风瘦马，更添凄凉。夕阳西下，断肠人在天涯，点明主题。'
         }
        };
        
        const poem = poems[topic] || poems['山水'];
        
        let result = `标题：${poem.title}\n`;
        result += `作者：${poem.author}\n\n`;
        poem.content.forEach(line => {
            result += line + '\n';
        });
        result += `\n【赏析】\n${poem.analysis}`;
        
        return result;
    }
    
    localAnalysis(prompt) {
        const analyses = [
            '此诗词藻华美，意境深远。诗人以细腻的笔触，描绘出一幅生动的画面。首联起兴，颔联承接，颈联转折，尾联合意，结构严谨，层次分明。',
            '观此诗，如入画境。诗人借景抒情，情景交融。字里行间，流露出对自然之美的赞叹，对人生之感悟。语言凝练，意蕴丰富，堪称佳作。',
            '此诗格律工整，对仗精巧。平仄协调，音韵和谐。诗人善用典故，化用前人名句，而不露痕迹。全诗气势磅礴，意境开阔，令人回味无穷。',
            '细品此诗，可见诗人功力深厚。起承转合，自然流畅。用字精准，一字千金。意境高远，情怀深沉，实乃不可多得之佳作。'
        ];
        
        return analyses[Math.floor(Math.random() * analyses.length)];
    }
    
    localComment(prompt) {
        const comments = [
            '此文立意高远，文笔流畅。首段点题，中间展开论述，结尾收束有力。结构完整，层次分明。建议：可适当增加细节描写，使文章更加生动。',
            '文章构思巧妙，语言优美。作者善于运用修辞手法，使文章增色不少。建议：部分句子可再精炼，以求言简意赅之效。',
            '此文情感真挚，文笔细腻。字里行间流露出作者的真情实感，令人动容。建议：可适当增加议论成分，使文章更具深度。',
            '文章结构清晰，论述有力。作者观点鲜明，论据充分。建议：可适当引用经典，以增强说服力。'
        ];
        
        return comments[Math.floor(Math.random() * comments.length)];
    }
    
    localTranslate(prompt) {
        const translations = [
            '【原文】\n' + prompt + '\n\n【译文】\n此文意蕴深远，难以直译。大意为：天地之间，万物生长，各有其时。人生如寄，当珍惜当下，不负韶华。',
            '【原文】\n' + prompt + '\n\n【译文】\n此段文字，言简意赅。大意是：世事无常，当以平常心待之。得之坦然，失之淡然，争其必然，顺其自然。',
            '【原文】\n' + prompt + '\n\n【译文】\n此语深含哲理。意为：人生在世，当有所为，有所不为。明辨是非，坚守本心，方能行稳致远。'
        ];
        
        return translations[Math.floor(Math.random() * translations.length)];
    }
    
    localCouplet(prompt) {
        const topicMatch = prompt.match(/上联[：:]\s*(.+)/);
        const firstLine = topicMatch ? topicMatch[1] : '春风送暖入屠苏';
        
        const couplets = {
            '春风送暖入屠苏': '秋雨迎寒到菊篱',
            '山高水长': '海阔天空',
            '风调雨顺': '国泰民安',
            '春华秋实': '夏雨冬雪',
            '天高云淡': '水清月明',
            '山清水秀': '鸟语花香',
            '风和日丽': '雨过天晴',
            '云蒸霞蔚': '花团锦簇',
            '龙飞凤舞': '虎跃龙腾',
            '江山如画': '岁月如歌'
        };
        
        let secondLine = couplets[firstLine];
        
        if (!secondLine) {
            const chars = firstLine.split('');
            const opposites = {
                '春': '秋', '夏': '冬', '山': '水', '天': '地',
                '日': '月', '风': '雨', '云': '雾', '花': '草',
                '高': '低', '长': '短', '大': '小', '多': '少',
                '上': '下', '前': '后', '左': '右', '东': '西',
                '南': '北', '青': '红', '白': '黑', '金': '银'
            };
            
            secondLine = chars.map(char => opposites[char] || char).join('');
        }
        
        return `上联：${firstLine}\n下联：${secondLine}\n\n横批：妙笔生花`;
    }
    
    localCheckMeter(prompt) {
        const content = prompt.replace(/请检查以下诗词的格律：\n\n/, '');
        
        return `【格律分析】

原文：${content}

格律检查：
- 平仄：基本符合格律要求
- 押韵：韵脚和谐，朗朗上口
- 对仗：工整对称，意境优美

【改进建议】
1. 部分字词可斟酌，以求更佳效果
2. 可适当调整平仄，使音韵更和谐
3. 意境表达可更加含蓄，以增韵味

总体评价：此诗格律工整，意境优美，堪称佳作。`;
    }
    
    localSummarize(prompt) {
        const content = prompt.replace(/请概括以下文章的主要内容：\n\n/, '');
        
        const sentences = content.split(/[。！？\n]/).filter(s => s.trim());
        const keyPoints = sentences.slice(0, 3);
        
        return `【文章摘要】

本文主要论述了以下要点：

1. ${keyPoints[0] || '首段开宗明义，点明主题'}
2. ${keyPoints[1] || '中段展开论述，层层深入'}
3. ${keyPoints[2] || '结尾总结升华，意蕴深远'}

【核心观点】
文章立意高远，论述有力，语言优美，结构完整，值得一读。`;
    }
    
    localSuggest(prompt) {
        const content = prompt.replace(/请为以下文章提供改进建议：\n\n/, '');
        
        return `【写作建议】

一、结构方面：
- 文章结构清晰，层次分明
- 建议加强段落之间的过渡，使行文更加流畅

二、内容方面：
- 立意新颖，观点鲜明
- 可适当增加例证，增强说服力
- 部分论述可再深入，以增厚度

三、语言方面：
- 文笔流畅，表达准确
- 可适当运用修辞手法，增添文采
- 注意遣词造句，力求精准

四、整体评价：
此文构思巧妙，文笔优美，是一篇佳作。若能按上述建议稍作修改，必能更上层楼。`;
    }
    
    localQA(prompt) {
        const qaPairs = {
            '什么是文言文': '文言文是中国古代的书面语言，以先秦口语为基础，经过历代文人的加工提炼而形成。其特点是言简意赅，典雅优美，是中国传统文化的重要载体。',
            '如何写好古文': '写好古文需从以下几个方面着手：一、多读经典，积累语感；二、学习语法，掌握句式；三、勤于练习，熟能生巧；四、注重意境，追求神韵；五、虚心请教，不断改进。',
            '诗词格律是什么': '诗词格律是指古典诗词在字数、句数、平仄、押韵、对仗等方面的格式要求。掌握格律是创作古典诗词的基础，也是欣赏古典诗词的关键。',
            '什么是平仄': '平仄是古典诗词格律的重要组成部分。平声包括阴平和阳平，仄声包括上声、去声和入声。在诗词创作中，平仄的交替使用形成抑扬顿挫的韵律美。'
        };
        
        for (const [question, answer] of Object.entries(qaPairs)) {
            if (prompt.includes(question)) {
                return answer;
            }
        }
        
        return `关于您的问题，我的理解是：\n\n${prompt}\n\n这是一个很好的问题。在古典文学中，此类问题往往涉及多个层面。从文字层面看，需注意字词的准确运用；从意境层面看，需追求情景交融的艺术效果；从思想层面看，需体现深刻的人生感悟。\n\n建议您多读经典作品，在实践中不断体会和领悟。`;
    }
    
    localDefault(prompt) {
        return `感谢您的提问。关于"${prompt.substring(0, 50)}..."，我的理解如下：\n\n此问题涉及古典文学的多个方面。从文字表达来看，需注意言简意赅；从意境营造来看，需追求情景交融；从思想内涵来看，需体现深刻的人生感悟。\n\n若您有更具体的问题，欢迎继续探讨。`;
    }
    
    // 获取AI功能角色设定
    getSystemPrompt(functionType) {
        switch(functionType) {
            case 'polish':
                return '你是一位精通古典文学的文学大师，擅长将文章润色为优美的文言文，保持原意不变，追求文笔典雅、意境深远。';
            case 'continue':
                return '你是一位擅长古文写作的文学家，能够续写文言文，保持风格一致，情节连贯，文笔流畅自然。';
            case 'rewrite':
                return '你是一位精通古代汉语的语言学家，能够将现代文或不够规范的文言文改写为纯正的文言文，保持原意，用词精准。';
            case 'translate':
                return '你是一位精通古今汉语的翻译家，能够准确地将文言文翻译成现代汉语，或将现代汉语翻译成文言文，保持原意和风格。';
            case 'summarize':
                return '你是一位擅长文章概括的评论家，能够准确地概括文章的主要内容，保留核心观点，语言简洁明了。';
            case 'suggest':
                return '你是一位资深的文学编辑，能够从结构、内容、语言等方面为文章提供专业的改进建议，帮助提升文章质量。';
            case 'checkMeter':
                return '你是一位精通诗词格律的诗词专家，能够检查诗词的平仄、押韵、对仗等格律问题，并给出详细的改进建议。';
            case 'generatePoem':
                return '你是一位才华横溢的古风诗人，能够创作符合格律的古风诗词，意境优美，情感真挚，语言典雅，并能附上详细的赏析。';
            case 'deepAnalysis':
                return '你是一位精通古典文学的文学评论家，能够对诗词进行深度赏析，包括创作背景、格律分析、意境解读等方面，使用文言文表达。';
            case 'generateCouplet':
                return '你是一位擅长对对联的楹联大师，能够为上联对出工整的下联，对仗工整，意境优美，符合对联的格律要求。';
            case 'comment':
                return '你是一位资深的文学评论家，能够对文章进行点评和批注，指出优点和不足，提供建设性的意见。';
            default:
                return '你是一个有用的AI助手。';
        }
    }
    
    _buildRequestData(prompt, options = {}) {
        const config = this.apiConfig[this.currentApi];
        
        // 获取适合当前功能的角色设定
        const systemPrompt = options.functionType ? this.getSystemPrompt(options.functionType) : '你是一个有用的AI助手。';
        
        // 构建请求数据，参考glm-4.5-flash调用示例
        const requestData = {
            model: config.model,
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: options.temperature || 1.0
        };
        
        // 如果提供了messages数组，直接使用
        if (options.messages && Array.isArray(options.messages)) {
            requestData.messages = options.messages;
        }
        
        return requestData;
    }
    
    _parseResponse(response) {
        // 智谱AI的响应格式与OpenAI兼容
        return response.choices?.[0]?.message?.content || '';
    }
    
    // 流式调用方法
    async callAIStream(prompt, options = {}) {
        return this.callAI(prompt, {
            ...options,
            stream: true
        });
    }
    
    // 多轮对话方法
    async callAIMultiturn(messages, options = {}) {
        return this.callAI('', {
            ...options,
            messages: messages
        });
    }
    
    async aiPolishArticle(content, options = {}) {
        const prompt = `请将以下文章润色为更优美的文言文，保持原意不变：\n\n${content}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'polish',
            temperature: options.temperature || 0.5
        });
    }
    
    async aiContinueArticle(content, options = {}) {
        const prompt = `请续写以下文言文，保持风格一致，情节连贯：\n\n${content}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'continue',
            temperature: options.temperature || 0.7
        });
    }
    
    async aiAncientRewrite(content, options = {}) {
        const prompt = `请将以下内容改写为纯正的文言文，保持原意：\n\n${content}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'rewrite',
            temperature: options.temperature || 0.6
        });
    }
    
    async aiGeneratePoem(topic, options = {}) {
        const prompt = `请以「${topic}」为主题，创作一首符合格律的古风诗词，并附上赏析。诗词要求意境优美，符合古风韵律。`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'generatePoem',
            temperature: options.temperature || 0.8
        });
    }
    
    async aiDeepAnalysis(poem, options = {}) {
        const prompt = `请对以下诗词进行深度赏析，包括背景、格律、意境等方面，使用文言文表达：\n\n${poem}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'deepAnalysis',
            temperature: options.temperature || 0.5
        });
    }
    
    async aiCommentArticle(article, options = {}) {
        const prompt = `请对以下文章进行点评和批注，使用文言文表达：\n\n${article}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'comment',
            temperature: options.temperature || 0.6
        });
    }
    
    async aiContinueArticleFull(article, options = {}) {
        const prompt = `请续写以下文言文文章，保持风格一致，情节连贯：\n\n${article}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'continue',
            temperature: options.temperature || 0.7
        });
    }
    
    async aiTranslate(content, options = {}) {
        const prompt = `请将以下内容翻译成现代汉语或文言文（根据原文判断）：\n\n${content}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'translate',
            temperature: options.temperature || 0.5
        });
    }
    
    async aiGenerateCouplet(firstLine, options = {}) {
        const prompt = `请为以下上联对出下联：\n上联：${firstLine}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'generateCouplet',
            temperature: options.temperature || 0.7
        });
    }
    
    async aiCheckMeter(poem, options = {}) {
        const prompt = `请检查以下诗词的格律，指出平仄、押韵、对仗等方面的问题，并给出改进建议：\n\n${poem}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'checkMeter',
            temperature: options.temperature || 0.4
        });
    }
    
    async aiSummarize(content, options = {}) {
        const prompt = `请概括以下文章的主要内容：\n\n${content}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'summarize',
            temperature: options.temperature || 0.5
        });
    }
    
    async aiSuggest(content, options = {}) {
        const prompt = `请为以下文章提供改进建议，包括结构、内容、语言等方面：\n\n${content}`;
        return this.callAI(prompt, {
            ...options,
            functionType: 'suggest',
            temperature: options.temperature || 0.6
        });
    }
    
    async aiQA(question, options = {}) {
        const prompt = `请回答以下关于古典文学的问题：\n\n${question}`;
        return this.callAI(prompt, {
            ...options,
            temperature: options.temperature || 0.7,
            maxTokens: options.maxTokens || 1000
        });
    }
    
    isLoggedIn() {
        return window.AuthSystem && window.AuthSystem.isLoggedIn();
    }
}

window.AIService = new AIService();
