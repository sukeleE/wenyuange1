// 简单的Node.js服务器，用于接收和存储AI对话日志
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8080;
const LOG_DIR = path.join(__dirname, 'logs');

// 确保日志目录存在
if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
}

// 创建服务器
const server = http.createServer((req, res) => {
    // 处理CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // 处理OPTIONS请求
    if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
    }
    
    // 处理POST请求
    if (req.method === 'POST' && req.url === '/api/log') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const logData = JSON.parse(body);
                
                // 生成日志文件名（按日期）
                const date = new Date();
                const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                const logFileName = path.join(LOG_DIR, `ai_log_${dateStr}.txt`);
                
                // 格式化日志条目
                const timestamp = date.toISOString();
                const logEntry = `${timestamp}|${logData.type}|${logData.content || logData.error}\n`;
                
                // 追加到日志文件
                fs.appendFile(logFileName, logEntry, (err) => {
                    if (err) {
                        console.error('写入日志文件失败:', err);
                        res.statusCode = 500;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ success: false, message: '写入日志失败' }));
                    } else {
                        console.log('日志已保存:', logFileName);
                        res.statusCode = 200;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ success: true, message: '日志已保存' }));
                    }
                });
                
            } catch (error) {
                console.error('解析日志数据失败:', error);
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ success: false, message: '无效的日志数据' }));
            }
        });
    } else if (req.method === 'POST' && req.url === '/api/conversation') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const conversationData = JSON.parse(body);
                
                // 生成对话日志文件名（按日期）
                const date = new Date();
                const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                const conversationFileName = path.join(LOG_DIR, `conversation_${dateStr}.json`);
                
                // 读取现有对话数据
                let conversations = [];
                if (fs.existsSync(conversationFileName)) {
                    const existingData = fs.readFileSync(conversationFileName, 'utf8');
                    conversations = JSON.parse(existingData);
                }
                
                // 添加新对话
                conversations.push({
                    id: Date.now().toString(),
                    timestamp: date.toISOString(),
                    ...conversationData
                });
                
                // 写入对话文件
                fs.writeFile(conversationFileName, JSON.stringify(conversations, null, 2), (err) => {
                    if (err) {
                        console.error('写入对话文件失败:', err);
                        res.statusCode = 500;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ success: false, message: '写入对话失败' }));
                    } else {
                        console.log('对话已保存:', conversationFileName);
                        res.statusCode = 200;
                        res.setHeader('Content-Type', 'application/json');
                        res.end(JSON.stringify({ success: true, message: '对话已保存' }));
                    }
                });
                
            } catch (error) {
                console.error('解析对话数据失败:', error);
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ success: false, message: '无效的对话数据' }));
            }
        });
    } else {
        // 提供静态文件
        let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
        
        // 检查文件是否存在
        fs.access(filePath, fs.constants.F_OK, (err) => {
            if (err) {
                res.statusCode = 404;
                res.setHeader('Content-Type', 'text/plain');
                res.end('文件不存在');
            } else {
                // 读取并返回文件
                fs.readFile(filePath, (err, data) => {
                    if (err) {
                        res.statusCode = 500;
                        res.setHeader('Content-Type', 'text/plain');
                        res.end('读取文件失败');
                    } else {
                        // 设置内容类型
                        const ext = path.extname(filePath);
                        switch (ext) {
                            case '.html':
                                res.setHeader('Content-Type', 'text/html');
                                break;
                            case '.js':
                                res.setHeader('Content-Type', 'application/javascript');
                                break;
                            case '.css':
                                res.setHeader('Content-Type', 'text/css');
                                break;
                            case '.png':
                                res.setHeader('Content-Type', 'image/png');
                                break;
                            case '.jpg':
                            case '.jpeg':
                                res.setHeader('Content-Type', 'image/jpeg');
                                break;
                            default:
                                res.setHeader('Content-Type', 'application/octet-stream');
                        }
                        
                        res.statusCode = 200;
                        res.end(data);
                    }
                });
            }
        });
    }
});

// 启动服务器
server.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
    console.log(`日志目录: ${LOG_DIR}`);
});
