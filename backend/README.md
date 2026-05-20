# AI 阅读系统后端骨架

## 当前阶段

当前完成的是 `阶段 1：后端基础骨架`，包含：

- Express 服务启动入口
- 环境变量配置
- 健康检查接口
- 数据库连接封装
- 统一响应格式
- 错误处理中间件
- 基础目录结构

当前代码还额外补齐了一套 MVP 业务 API：

- 用户注册 / 登录 / 获取当前用户
- 阅读目标匹配评估
- 加入书架 / 查询书架 / 更新阅读状态
- 文本上传模拟解析
- 分析报告生成与查询
- 练习生成 / 提交评分
- 阅读数据总览 / 事件日志

## 目录结构

```text
backend/
  src/
    config/
    infrastructure/
    middlewares/
    modules/
    routes/
    utils/
    app.js
    server.js
```

## 启动方式

1. 复制环境变量模板

```bash
cp .env.example .env
```

2. 安装依赖

```bash
npm install
```

3. 启动开发服务

```bash
npm run dev
```

## Docker 启动

在项目根目录执行：

```bash
docker compose up --build -d
```

后端启动后地址为：

`http://localhost:3000/api`

## AI 提供商配置

后端已经预留真实 AI 调用层，当前默认是安全回退模式：

- `AI_PROVIDER=mock`
- `AI_ENABLED=false`

这意味着即使不配置真实密钥，推荐 / 分析 / 练习也会继续使用本地兜底逻辑。

如果后续接入 DeepSeek，请补充这些环境变量：

```bash
AI_PROVIDER=deepseek
AI_ENABLED=true
AI_API_KEY=your-api-key
AI_BASE_URL=https://api.deepseek.com
AI_MODEL=deepseek-chat
AI_TIMEOUT_MS=45000
```

接入后，以下模块会自动优先走真实 AI：

- 荐书理由生成
- 书籍分析报告生成
- 阅读练习题生成

## 联网书评情报配置

如果后续还要重新启用国内可用的联网书评检索，可继续配置 Bocha：

```bash
SEARCH_PROVIDER=bocha
SEARCH_ENABLED=true
BOCHA_API_KEY=your-bocha-api-key
BOCHA_BASE_URL=https://api.bochaai.com
SEARCH_TIMEOUT_MS=15000
```

启用后，当用户输入更像明确书名/作者时，推荐接口会优先走：

`Bocha 搜索公开书评 -> DeepSeek 总结值不值得读 -> 返回来源引用`

## 健康检查

启动后可访问：

`GET /api/health`

返回内容包含：

- 服务状态
- 当前环境
- 时间戳
- 数据库连接状态

## 当前可用接口

### 鉴权

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### 推荐

- `POST /api/recommendations`

### 匹配评估

- `POST /api/matching/:bookId`

### 书架

- `GET /api/bookshelf`
- `POST /api/bookshelf`
- `PATCH /api/bookshelf/:itemId`

### 上传

- `POST /api/uploads`

### 分析

- `POST /api/analysis/:bookId`
- `GET /api/analysis/:bookId`

### 练习

- `POST /api/practice/:bookId/generate`
- `GET /api/practice/:bookId`
- `POST /api/practice/:setId/submit`

### 数据

- `GET /api/metrics/overview`
- `GET /api/metrics/logs`
