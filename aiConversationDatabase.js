// AI对话数据库
// 存储主网页的AI对话信息

const aiConversationDatabase = {
    // 对话历史记录
    conversations: [],
    
    // 保存对话记录
    saveConversation(conversation) {
        const newConversation = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            ...conversation
        };
        
        this.conversations.push(newConversation);
        this.saveToLocalStorage();
        
        // 上传到服务器
        this.uploadToServer(newConversation);
    },
    
    // 上传对话到服务器
    uploadToServer(conversation) {
        // 暂时关闭上传到服务器功能，避免页面刷新
        /*
        try {
            fetch('http://localhost:3001/api/conversation', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(conversation)
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    console.log('对话已成功上传到服务器');
                } else {
                    console.error('上传对话到服务器失败:', data.message);
                }
            })
            .catch(error => {
                console.error('上传对话到服务器时发生错误:', error);
                // 服务器上传失败时，不影响本地存储
            });
        } catch (error) {
            console.error('上传对话到服务器时发生错误:', error);
        }
        */
        console.log('对话已保存到本地存储');
    },
    
    // 从本地存储加载数据
    loadFromLocalStorage() {
        try {
            const storedData = localStorage.getItem('aiConversations');
            if (storedData) {
                this.conversations = JSON.parse(storedData);
            }
        } catch (error) {
            console.error('加载AI对话数据失败:', error);
            this.conversations = [];
        }
    },
    
    // 保存数据到本地存储
    saveToLocalStorage() {
        try {
            localStorage.setItem('aiConversations', JSON.stringify(this.conversations));
        } catch (error) {
            console.error('保存AI对话数据失败:', error);
        }
    },
    
    // 获取对话历史
    getConversations() {
        return this.conversations;
    },
    
    // 根据ID获取对话
    getConversationById(id) {
        return this.conversations.find(conv => conv.id === id);
    },
    
    // 清空对话历史
    clearConversations() {
        this.conversations = [];
        this.saveToLocalStorage();
    },
    
    // 获取最近的对话
    getRecentConversations(limit = 10) {
        return this.conversations
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
    }
};

// 初始化加载数据
aiConversationDatabase.loadFromLocalStorage();

// 导出数据库对象
if (typeof module !== 'undefined' && module.exports) {
    module.exports = aiConversationDatabase;
} else {
    window.aiConversationDatabase = aiConversationDatabase;
}
