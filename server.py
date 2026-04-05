#!/usr/bin/env python3
"""
简单的Python HTTP服务器，用于接收和存储AI对话日志
"""

import http.server
import socketserver
import json
import os
import datetime

PORT = 8000
LOG_DIR = 'logs'

# 确保日志目录存在
if not os.path.exists(LOG_DIR):
    os.makedirs(LOG_DIR)

class RequestHandler(http.server.BaseHTTPRequestHandler):
    def _set_headers(self, status=200, content_type='application/json'):
        self.send_response(status)
        self.send_header('Content-type', content_type)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def do_OPTIONS(self):
        self._set_headers(204)
    
    def do_POST(self):
        if self.path == '/api/log':
            # 读取请求体
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                log_data = json.loads(post_data.decode('utf-8'))
                
                # 生成日志文件名（按日期）
                date = datetime.datetime.now()
                date_str = date.strftime('%Y-%m-%d')
                log_file_name = os.path.join(LOG_DIR, f'ai_log_{date_str}.txt')
                
                # 格式化日志条目
                timestamp = date.isoformat()
                log_entry = f"{timestamp}|{log_data.get('type')}|{log_data.get('content') or log_data.get('error')}\n"
                
                # 追加到日志文件
                with open(log_file_name, 'a', encoding='utf-8') as f:
                    f.write(log_entry)
                
                print(f"日志已保存: {log_file_name}")
                
                # 返回成功响应
                self._set_headers()
                response = json.dumps({'success': True, 'message': '日志已保存'})
                self.wfile.write(response.encode('utf-8'))
                
            except Exception as e:
                print(f"解析日志数据失败: {e}")
                self._set_headers(400)
                response = json.dumps({'success': False, 'message': '无效的日志数据'})
                self.wfile.write(response.encode('utf-8'))
                
        elif self.path == '/api/conversation':
            # 读取请求体
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                conversation_data = json.loads(post_data.decode('utf-8'))
                
                # 生成对话日志文件名（按日期）
                date = datetime.datetime.now()
                date_str = date.strftime('%Y-%m-%d')
                conversation_file_name = os.path.join(LOG_DIR, f'conversation_{date_str}.json')
                
                # 读取现有对话数据
                conversations = []
                if os.path.exists(conversation_file_name):
                    with open(conversation_file_name, 'r', encoding='utf-8') as f:
                        conversations = json.load(f)
                
                # 添加新对话
                new_conversation = {
                    'id': str(int(datetime.datetime.now().timestamp() * 1000)),
                    'timestamp': date.isoformat(),
                    **conversation_data
                }
                conversations.append(new_conversation)
                
                # 写入对话文件
                with open(conversation_file_name, 'w', encoding='utf-8') as f:
                    json.dump(conversations, f, ensure_ascii=False, indent=2)
                
                print(f"对话已保存: {conversation_file_name}")
                
                # 返回成功响应
                self._set_headers()
                response = json.dumps({'success': True, 'message': '对话已保存'})
                self.wfile.write(response.encode('utf-8'))
                
            except Exception as e:
                print(f"解析对话数据失败: {e}")
                self._set_headers(400)
                response = json.dumps({'success': False, 'message': '无效的对话数据'})
                self.wfile.write(response.encode('utf-8'))
                
        else:
            # 提供静态文件
            self._set_headers(404, 'text/plain')
            self.wfile.write('文件不存在'.encode('utf-8'))
    
    def do_GET(self):
        # 提供静态文件
        if self.path == '/':
            file_path = 'index.html'
        else:
            file_path = self.path[1:]  # 移除开头的'/'
        
        if os.path.exists(file_path) and os.path.isfile(file_path):
            # 读取文件
            with open(file_path, 'rb') as f:
                content = f.read()
            
            # 设置内容类型
            if file_path.endswith('.html'):
                content_type = 'text/html'
            elif file_path.endswith('.js'):
                content_type = 'application/javascript'
            elif file_path.endswith('.css'):
                content_type = 'text/css'
            elif file_path.endswith('.png'):
                content_type = 'image/png'
            elif file_path.endswith('.jpg') or file_path.endswith('.jpeg'):
                content_type = 'image/jpeg'
            else:
                content_type = 'application/octet-stream'
            
            self._set_headers(200, content_type)
            self.wfile.write(content)
        else:
            self._set_headers(404, 'text/plain')
            self.wfile.write('文件不存在'.encode('utf-8'))

if __name__ == '__main__':
    with socketserver.TCPServer(('', PORT), RequestHandler) as httpd:
        print(f"服务器运行在 http://localhost:{PORT}")
        print(f"日志目录: {LOG_DIR}")
        httpd.serve_forever()
