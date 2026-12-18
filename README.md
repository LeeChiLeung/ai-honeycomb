# 🚀 TF-Router — AI 模型 API 中转平台

<p align="center">
  <img src="docs/logo.svg" alt="TF-Router Logo" width="200" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/node-24.15.0-brightgreen" alt="Node.js" />
  <img src="https://img.shields.io/badge/pnpm-10.33.0-blue" alt="pnpm" />
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178c6" alt="TypeScript" />
</p>

> 一个高性能、高可用的 AI 模型 API 统一中转网关，支持多供应商智能调度、熔断降级、预付费计费、异步任务轮询，为上层业务提供稳定可靠的模型推理接入能力。

---

## 📖 目录

- [项目简介](#项目简介)
- [架构概览](#架构概览)
- [技术栈](#技术栈)
- [核心特性](#核心特性)
- [项目结构](#项目结构)
- [快速开始](#快速开始)
- [API 设计规范](#api-设计规范)
  - [API 端点一览](#api-端点一览)
- [核心机制详解](#核心机制详解)
  - [文件系统路由](#文件系统路由)
  - [供应商融合与 VM 沙箱](#供应商融合与-vm-沙箱)
  - [熔断降级机制](#熔断降级机制)
  - [异步任务轮询](#异步任务轮询)
  - [预付费计费系统](#预付费计费系统)
  - [安全与认证](#安全与认证)
- [环境变量](#环境变量)
- [部署指南](#部署指南)
- [开发指南](#开发指南)
- [技术栈](#技术栈)
- [交流群](#交流群)
- [License](#license)

---

## 项目简介

**TF-Router**是一个面向 AI 模型推理场景的 **API 中转网关平台**。它抽象并统一了多个上游 AI 供应商（如 OpenAI、火山引擎等）的 API 接口，对外提供标准化的 **Chat（对话）**、**Image（图像生成）**、**Video（视频生成）** 等模型服务，同时内置了完善的用户体系、计费系统、管理员后台与用户控制台。

无论是自用还是对外提供 SaaS 服务，TF-Router 都能帮助你快速搭建一个生产级的 AI API 网关。

---

## 架构概览

```
┌──────────────────────────────────────────────────────────┐
│                      客户端 / 用户                        │
│           (Web Console / API Key / SDK)                  │
└───────┬──────────────────────────────────┬───────────────┘
        │                                  │
        ▼                                  ▼
┌───────────────┐                  ┌──────────────────────┐
│  api_admin    │                  │      api_web         │
│  管理后台前端  │                  │    用户控制台前端     │
│  Vue3+TDesign │                  │   Vue3+TDesign       │
└───────┬───────┘                  └──────────┬───────────┘
        │                                     │
        ▼                                     ▼
┌──────────────────────────┐    ┌──────────────────────────┐
│   api_server_admin       │    │     server_api           │
│   管理 API 服务           │    │     主 API 服务          │
│   (Express + TS)         │    │   (Express + TS)         │
│                          │    │                          │
│   • 用户/密钥/模型管理    │    │   • Chat/Image/Video API │
│   • 供应商/公告/订单      │    │   • 用户认证/充值/订单    │
│   • 仪表盘数据            │    │   • API Key 鉴权         │
└──────────────────────────┘    └───────────┬──────────────┘
                                            │
                    ┌───────────────────────┼───────────────────────┐
                    │                       │                       │
                    ▼                       ▼                       ▼
            ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
            │    MySQL     │       │    Redis     │       │  RabbitMQ    │
            │  持久化存储   │       │  缓存/熔断   │       │  异步任务队列 │
            └──────────────┘       └──────────────┘       └──────┬───────┘
                                                                 │
                                                                 ▼
                                                    ┌──────────────────────┐
                                                    │    serve_api_mq      │
                                                    │   任务轮询服务        │
                                                    │                      │
                                                    │   • 消费 MQ 任务     │
                                                    │   • 定时轮询上游状态  │
                                                    │   • 结果回写 & 通知   │
                                                    └──────────────────────┘
```

### 服务职责

| 服务               | 端口（默认） | 职责                                                    |
| ------------------ | :----------: | ------------------------------------------------------- |
| `server_api`       |    62485     | 主 API 服务，处理所有客户端请求、鉴权、计费、供应商调度 |
| `api_server_admin` |    62486     | 管理后台 API，处理管理员操作                            |
| `serve_api_mq`     |      —       | 无状态轮询 Worker，消费 MQ 任务并向上游查询结果         |
| `api_admin`        |    58884     | 管理后台前端 SPA                                        |
| `api_web`          |    58885     | 用户控制台前端 SPA                                      |

---

## 技术栈

### 后端

| 技术                            | 用途                               |
| ------------------------------- | ---------------------------------- |
| **Node.js 24** + **TypeScript** | 运行时 & 类型安全                  |
| **Express 5**                   | 高性能 HTTP 框架                   |
| **MySQL** + **Knex.js**         | 关系型数据库 & 查询构建器          |
| **Redis**（ioredis）            | 分布式缓存、熔断状态存储、会话管理 |
| **RabbitMQ**（rabbitmq-client） | 异步任务消息队列                   |
| **VM2**                         | 沙箱化供应商代码执行               |
| **Mollitia**                    | 熔断器框架（含 Redis 分布式支持）  |
| **Zod**                         | 请求参数校验                       |
| **JWT**（jsonwebtoken）         | 用户身份认证                       |
| **bcrypt**                      | 密码加密                           |
| **log4js**                      | 多通道日志系统                     |
| **esbuild** + **tsx**           | 构建 & 开发热重载                  |
| **Axios**                       | HTTP 客户端（上游调用）            |
| **Sharp**                       | 图像处理                           |
| **Aliyun OSS** / **AWS S3**     | 对象存储                           |
| **TencentCloud SMS**            | 短信验证码                         |
| **Jeepay**                      | 开源聚合支付平台                  |

### 前端

| 技术                           | 用途                      |
| ------------------------------ | ------------------------- |
| **Vue 3** + **Vite**           | 现代前端框架 & 构建工具   |
| **Pinia** + **persistedstate** | 状态管理 & 持久化         |
| **TDesign Vue Next**           | 腾讯企业级 UI 组件库      |
| **ECharts**                    | 数据可视化图表            |
| **MD Editor V3**               | Markdown 富文本编辑器     |
| **Monaco Editor**              | 代码编辑器（JSON 配置等） |
| **WangEditor**                 | 富文本编辑器              |

### 工程化

| 工具                     | 用途            |
| ------------------------ | --------------- |
| **pnpm** + **workspace** | Monorepo 包管理 |
| **TypeScript**（strict） | 全量类型覆盖    |
| **ESM**（ES Modules）    | 现代化模块系统  |

---

## 核心特性

### 🎯 多供应商智能调度

- 支持同时接入多个上游 AI 供应商（OpenAI、火山引擎、自定义供应商等）
- **VM 沙箱化供应商代码**：每个供应商的请求构建逻辑以 JavaScript 代码形式存储在数据库中，通过 VM2 安全执行，无需重启服务即可热更新供应商逻辑
- **供应商版本管理**：客户端可自动检测供应商配置更新并拉取最新版本

### 🛡️ 熔断降级

- 基于 **Mollitia** + **Redis** 的分布式熔断器，支持滑动窗口计数
- 自动识别业务错误（4xx）与服务错误（5xx/网络错误），精准熔断
- 三态切换：`CLOSED（正常）→ OPEN（熔断）→ HALF_OPEN（半开探测）`
- 熔断时自动切换至健康供应商，确保服务连续性

### 💰 预付费计费引擎

- 支持多种计费模式：**按量计费**、**按次计费**、**按秒计费**、**阶梯计费**、**规则计费**
- 任务提交时 **预先扣费**，任务完成后按实际用量结算，支持退款
- 用户折扣、密钥余额、积分包等灵活的定价体系

### 🔄 异步任务轮询

- 视频/图像等长耗时任务通过 **RabbitMQ** 解耦
- `serve_api_mq` 服务持续轮询上游供应商获取任务状态
- 支持自定义轮询间隔、最大轮询次数、结果提取路径与错误识别规则
- 同步图片任务独立队列处理

### 📁 文件系统路由

- **零配置路由**：`src/routes/` 目录下的文件自动映射为 API 路径，支持动态参数 `[taskId]`
- 开发环境 **懒加载**，生产环境 **全量预加载**
- 禁止手动指定 path，杜绝路由冲突

### 🔐 多层安全防护

- **API Key 鉴权** + **速率限制**（`/v1/` 路由）
- **JWT 用户认证** + **速率限制**（`/web/` 路由）
- **HMAC-SHA256 应答签名**：每个响应头携带 `Sign` 防篡改签名
- **请求追踪 ID**：贯穿全链路，快速定位问题
- 密码加密：手机号用户 MD5，邮箱用户 bcrypt

### 📊 完善的运营后台

- **仪表盘**：数据概览与趋势图表
- **用户管理**：创建、编辑、禁用、删除用户
- **密钥管理**：API Key 全生命周期管理
- **模型管理**：模型配置、计费规则、供应商绑定
- **供应商管理**：供应商代码编辑、状态控制、熔断监控
- **订单 & 充值**：订单流水、充值记录、发票管理
- **CDK 系统**：兑换码生成与管理
- **公告 & 通知**：系统公告与用户通知
- **OEM 支持**：自定义品牌配置
- **帮助中心**：文档管理

### 💻 用户自助控制台

- API Key 自助创建与管理
- 模型列表浏览与定价查看
- 在线充值
- 订单与消费记录查询
- 数据用量预览
- 个人信息管理

---

## 项目结构

```
TF-Router/
├── pnpm-workspace.yaml              # Monorepo 配置
│
├── server_api/                      # 🔵 核心主服务（整个系统的中枢）
│   ├── src/
│   │   ├── app.ts                   # 入口：加载环境 → 构建路由 → 启动 HTTP 服务
│   │   ├── core.ts                  # 约定式路由生成器（扫描 src/routes/ 自动生成 router.ts）
│   │   ├── loader.ts                # 应用初始化：CORS / 中间件 / 路由挂载 / 错误处理
│   │   ├── middleware.ts            # 中间件注册：API Key 鉴权 / JWT 鉴权 / 速率限制
│   │   ├── router.ts                # 🤖 自动生成的路由表（由 core.ts 生成，勿手动编辑）
│   │   ├── utils.ts                 # 工具函数统一导出（knex/redis/mq/vm/fuseSuppiler...）
│   │   ├── routes/                  # 📁 文件系统路由（约定式，目录结构即 API 路径）
│   │   │   ├── user/                #   用户认证（注册/登录/找回密码/短信）
│   │   │   ├── v1/
│   │   │   │   ├── chat/            #   对话 API（/v1/chat/completions）
│   │   │   │   ├── video/           #   视频生成 API + 状态查询
│   │   │   │   ├── image/           #   图像生成 API
│   │   │   │   ├── images/          #   图像结果查询
│   │   │   │   └── vendor/          #   供应商版本检查
│   │   │   ├── web/                 #   用户控制台 API（密钥/模型/订单/充值/用户信息）
│   │   │   ├── migrate/             #   数据迁移
│   │   │   └── other/               #   其他杂项
│   │   ├── core/                    # 核心基础设施
│   │   │   ├── logger.ts            #   多通道日志系统（app/db/http/mq 分离）
│   │   │   ├── resFnList.ts         #   标准化响应函数（success/error/tokenError...）
│   │   │   ├── loadEnv.ts           #   环境变量加载
│   │   │   └── processEvent.ts      #   未处理异常捕获
│   │   ├── plugins/                 # 基础设施插件（可复用的连接工厂）
│   │   │   ├── knex.ts              #   MySQL 连接池（含自动生成 types/database.d.ts）
│   │   │   ├── redis.ts             #   Redis 客户端
│   │   │   ├── rabbitmq.ts          #   RabbitMQ 连接工厂
│   │   │   ├── rabbitmqRPC.ts       #   RabbitMQ RPC 模式
│   │   │   └── token.ts             #   JWT 令牌生成/验证
│   │   ├── middleware/              # 中间件实现
│   │   │   ├── httpLogger.ts        #   HTTP 请求日志
│   │   │   ├── token/               #   Token 验证（userToken / checkApiKey）
│   │   │   ├── maxReqPerMin/        #   速率限制（API/Web 分开）
│   │   │   └── middleware.ts        #   参数校验中间件
│   │   ├── utils/                   # 业务工具库
│   │   │   ├── fuseSuppiler.ts      #   🔀 供应商融合调度 + Mollitia 分布式熔断
│   │   │   ├── vm.ts                #   🔒 VM2 沙箱执行供应商代码
│   │   │   ├── priceProcess/        #   💰 计费引擎（预扣/实结/退款/Token统计）
│   │   │   ├── mq/                  #   消息队列（task/syncImage）
│   │   │   ├── oss/                 #   阿里云 OSS 对象存储
│   │   │   ├── volcengine/          #   火山引擎 SDK
│   │   │   ├── captcha.ts           #   图形验证码
│   │   │   ├── sms.ts               #   腾讯云短信
│   │   │   ├── mail.ts              #   邮件发送
│   │   │   ├── pay.ts               #   Jeepay 支付接口
│   │   │   ├── hash.ts              #   密码哈希（MD5/bcrypt）
│   │   │   ├── zilb.ts              #   数据压缩
│   │   │   └── ...
│   │   ├── callBack/                # MQ 回调处理器
│   │   │   ├── video.ts             #   视频任务完成回调
│   │   │   └── image.ts             #   图片任务完成回调
│   │   ├── lib/                     # 公共库
│   │   │   └── responseFormat.ts    #   响应格式化工具
│   │   └── time/                    # 定时任务
│   ├── env/                         # 环境变量配置（.env.dev / .env.prod）
│   ├── types/                       # TypeScript 类型定义
│   ├── build/                       # 构建产物（esbuild 打包）
│   ├── logs/                        # 日志文件（app/db/http/mq 按天滚动）
│   ├── scripts/build.ts             # 构建脚本
│   └── package.json
│
├── api_server_admin/                # 🟢 管理后台 API 服务（独立部署，无状态 CRUD）
│   └── src/
│       ├── api/                     #   管理 API 端点
│       │   ├── dashboard/           #   仪表盘
│       │   ├── user/                #   用户管理
│       │   ├── key/                 #   密钥管理
│       │   ├── model/               #   模型配置
│       │   ├── supplier/            #   供应商管理
│       │   ├── order/               #   订单管理
│       │   ├── recharge/            #   充值记录
│       │   ├── cdk/                 #   CDK 兑换码
│       │   ├── announcement/        #   公告
│       │   ├── notice/              #   通知
│       │   ├── oem/                 #   OEM 品牌定制
│       │   ├── helpCenter/          #   帮助中心
│       │   ├── pointsPackage/       #   积分包
│       │   └── group/               #   用户分组
│       └── ...
│
├── serve_api_mq/                    # 🟡 异步任务轮询 Worker
│   └── src/
│       ├── app.ts                   #   轮询主循环（消费 MQ → 向上游查询 → 回写结果）
│       ├── core/                    #   日志/环境加载
│       ├── plugins/                 #   RabbitMQ 连接
│       └── utils/                   #   工具函数
│
├── api_admin/                       # 🔴 管理后台前端 SPA（Vue3 + TDesign）
│   └── src/
│       ├── views/                   #   页面组件
│       ├── router/                  #   前端路由
│       └── stores/                  #   Pinia 状态管理
│
└── api_web/                         # 🟣 用户控制台前端 SPA（Vue3 + TDesign）
    └── src/
        ├── views/                   #   页面组件
        ├── router/                  #   前端路由
        └── stores/                  #   Pinia 状态管理
```

---

## 快速开始

### Docker / Podman 部署

在项目根目录执行以下命令。Compose 会构建三个后端服务及两个前端，并启动独立的 MySQL、Redis 和 RabbitMQ 容器。首次启动时自动导入 `tf-router.sql`，并创建管理员账号。

```bash
./docker/setup-env.sh
docker compose up -d --build
docker compose ps
```

使用 Podman 时，若当前 Shell 存在同名环境变量（如 `MYSQL_*`），建议先加载项目 `.env` 再执行 Compose：

```bash
./docker/setup-env.sh
set -a && . ./.env && set +a
PODMAN_COMPOSE_PROVIDER=podman-compose podman compose up -d --build
PODMAN_COMPOSE_PROVIDER=podman-compose podman compose ps
```

升级容器时保留命名数据卷（避免使用 `down -v`），重建镜像后执行 `up -d --no-build` 即可保留已有数据库、Redis 与 RabbitMQ 数据。

| 服务 | 本地地址 |
| --- | --- |
| 管理后台 | http://127.0.0.1:58884 |
| 用户控制台 | http://127.0.0.1:58885 |
| 模型 API | http://127.0.0.1:62485 |

初始管理员账号及随机密码保存在项目根目录的 `.env` 中，可通过 `grep '^TF_ADMIN_' .env` 查看。数据库、Redis 和 RabbitMQ 使用持久化数据卷，重复启动不会覆盖已有数据库和管理员密码。

端口默认仅绑定本机回环地址。远程部署时，可在 `.env` 中按需配置 `BIND_ADDRESS`、`API_PORT`、`ADMIN_PORT`、`WEB_PORT`。图像、视频上游供应商及计费规则需要在后台配置；文件存储、短信、邮件和支付功能需另行填写对应服务的环境变量，见本文环境变量章节。

使用 `docker compose logs -f` 查看服务日志，使用 `docker compose down` 停止并移除容器（保留数据卷）。Podman 使用对应的 `podman compose` 命令。

### 环境要求

- **Node.js** >= 24.15.0
- **pnpm** >= 10.33.0
- **MySQL** 8.0+
- **Redis** 7.0+
- **RabbitMQ** 3.x+

### 1. 安装依赖

```bash
# 在项目根目录安装所有子项目依赖
pnpm install
```

### 2. 配置环境变量

各服务的环境变量文件位于 `<service>/env/` 目录下，按环境命名：

```
.env.dev    # 开发环境
.env.prod   # 生产环境
```

关键配置项参见 [环境变量](#环境变量) 章节。

### 3. 初始化数据库

```bash
# 导入数据库表结构（请根据实际 DDL 文件执行）
mysql -u root -p toonflow_api < tf-router.sql
```

#### 核心数据表

| 表名               | 说明             |
| ------------------ | ---------------- |
| `t_user`           | 用户账号         |
| `t_key`            | API Key 管理     |
| `t_model`          | 模型配置与定价   |
| `t_supplier`       | 供应商代码与状态 |
| `t_task`           | 异步任务记录     |
| `t_order`          | 充值/消费订单    |
| `t_pointsPackage`  | 积分包           |
| `t_cdk`            | 兑换码           |
| `t_announcement`   | 系统公告         |
| `t_notice`         | 用户通知         |
| `t_group`          | 用户分组与折扣   |
| `t_oem`            | OEM 品牌定制     |
| `t_helpCenter`     | 帮助中心         |
| `t_adminUser`      | 管理员账号       |
| `t_vendor`         | 前端供应商版本   |
| `t_assetCache`     | 资源缓存         |
| `t_receipt`        | 发票申请         |
| `t_systemConfig`   | 全局系统配置     |

### 4. 启动开发服务

```bash
# 主 API 服务（端口 62485）
cd server_api && pnpm dev

# 管理后台 API（端口 62486）
cd api_server_admin && pnpm dev

# 任务轮询服务
cd serve_api_mq && pnpm dev

# 管理后台前端（端口 58884）
cd api_admin && pnpm dev

# 用户控制台前端（端口 58885）
cd api_web && pnpm dev
```

---

## API 设计规范

### 统一响应格式

所有 API 返回统一的 JSON 结构：

```typescript
{
  "code": 200,           // 业务状态码
  "data": { ... },       // 响应数据
  "message": "成功",      // 提示信息
  "id": "uuid-xxx"       // 请求追踪 ID
}
```

### 状态码体系

| 状态码 | 含义         | 使用场景               |
| :----: | ------------ | ---------------------- |
| `200`  | 成功         | 请求正常处理           |
| `400`  | 客户端错误   | 参数错误、业务逻辑拒绝 |
| `401`  | 未授权       | Token 无效或过期       |
| `403`  | 账号禁用     | 账号被管理员封禁       |
| `404`  | 路径不存在   | 接口路径错误           |
| `409`  | 异地登录     | 账号在其他设备登录     |
| `422`  | 参数校验失败 | Zod 校验不通过         |
| `429`  | 请求频繁     | 速率限制触发           |
| `444`  | 账号失效     | 账号被删除             |
| `500`  | 服务器错误   | 内部异常               |
| `503`  | 服务过载     | 服务器负载过高         |
| `4444` | 非法请求     | 签名校验失败           |

### 安全响应头

每个响应头中携带 `Sign` 字段，使用 **HMAC-SHA256** 对响应 data 进行签名，防止数据篡改。

```http
HTTP/1.1 200 OK
Sign: a1b2c3d4e5f6...
Content-Type: application/json
```

### 请求追踪

每个请求自动分配唯一追踪 ID（`cls-rtracer`），贯穿整个请求生命周期，便于日志关联与问题排查。

### API 端点一览

#### 全局系统配置

管理 API 与主 API 读取同一张 `t_systemConfig` 表。两套 API 启动时自动创建并初始化这张表；已有配置会保留。数据库账号需要该表的 `CREATE`、`SELECT`、`INSERT` 和 `UPDATE` 权限。

| 服务 | 方法与路径 | 权限 |
| --- | --- | --- |
| 管理 API、主 API | `GET /other/getSystemConfig` | 公开 |
| 管理 API | `GET /systemConfig/getSystemConfig` | 管理员 JWT |
| 管理 API | `POST /systemConfig/saveSystemConfig` | 管理员 JWT |

Nginx 前端代理请求时，以上路径增加 `/api` 前缀。保存接口接受 JSON 对象，按提供的字段更新，返回完整配置。

| 字段 | 说明 |
| --- | --- |
| `systemName`、`browserTitle` | 系统名称和浏览器标题，默认 `云享API` 和 `☁ 云享API` |
| `logoUrl`、`faviconUrl` | 图片 HTTP(S) URL 或 Base64 data URL；空字符串表示使用默认图标 |
| `serverUrl`、`taskPublicUrl`、`docsUrl` | 服务器、异步任务及文档的公开 HTTP(S) 地址，可留空 |
| `footer`、`about`、`homeContent`、`userAgreement`、`privacyPolicy` | 可配置站点内容，可留空 |

图片 data URL 支持 PNG、JPEG、WebP、GIF、ICO，单个图片编码前最大 1 MiB；外部图片 URL 仅校验地址格式，服务器不会下载远程文件。所有配置字段均可公开读取，请勿存储密钥或私密信息。

在管理后台「系统配置」中保存品牌信息后，当前管理端即时更新名称、Logo、浏览器标题和图标，用户端重新打开或刷新页面时读取最新配置。未指定图片时使用内置云朵图标；读取配置失败时使用默认品牌。

服务地址使用公开基础 URL（可包含代理路径前缀，如 `https://gateway.example.com/api`）。服务器地址用于用户端的 API Base URL（追加 `/v1`）及支付回调（追加 `/other/payNotify`）；未设置时，支付回调沿用 `PAY_NOTIFY_URL`，API Base URL 使用当前用户端 API 地址。文档链接用于用户端的在线文档入口。

用户端公开页面与合规配置行为如下：

- **自定义首页（`/`）**：配置 `homeContent` 时通过安全净化后的 Markdown 渲染；留空时展示默认平台介绍页，未登录用户可直接访问首页（控制台 `/console/*` 仍需登录鉴权）。
- **页脚（`footer`）**：以纯文本形式展示在用户端首页、登录/注册页、关于/协议/隐私页、控制台底部以及管理后台布局中；留空时回退为 `© 年份 系统名称`。
- **关于我们（`/about`）**：配置 `about` 支持经过安全白名单净化的 HTML，或合法的 HTTP(S) 外部页面 URL（使用带 `sandbox` 的 `iframe` 嵌入并提供「在新窗口打开」链接）；留空时展示默认空状态。
- **用户协议（`/agreement`）与隐私政策（`/privacy`）**：支持 Markdown、安全净化 HTML 或外部 HTTP(S) URL；留空时隐藏对应阅读入口与协议勾选要求。当 `userAgreement` 非空时，用户端注册页面显示必选确认项，且 `POST /user/register` 会在消费短信验证码与写入用户前校验 `agreeUserAgreement === true`。

异步任务提交成功时，在配置了异步任务地址或服务器地址的情况下，响应提供 `status_url`。该链接以异步任务地址为优先基础 URL，留空时使用服务器地址，追加 `/v1/tasks/{任务ID}`。通过该地址携带原用户的 `Authorization: Bearer API_KEY` 查询图片及视频任务状态。查询接口支持余额耗尽后的已提交任务查询；媒体结果字段保留上游返回的原始地址。

#### V1 模型服务 API（API Key 鉴权）

| 方法   | 路径                              | 说明             |
| ------ | --------------------------------- | ---------------- |
| `POST` | `/v1/chat/completions`            | 对话补全         |
| `POST` | `/v1/video/generateVideo`         | 提交视频生成任务 |
| `POST` | `/v1/video/getVideoStatus`        | 获取视频任务状态 |
| `POST` | `/v1/image/generateImage`         | 提交图像生成任务 |
| `GET`  | `/v1/tasks/:taskId`               | 查询图像或视频生成任务 |
| `POST` | `/v1/image/getImageStatus`        | 获取图像任务状态 |

---

## 核心机制详解

### 文件系统路由

TF-Router 采用 **约定式路由**，`src/routes/` 目录下的文件结构即路由结构。

启动时 `core.ts` 扫描 `src/routes/**/*.ts`，自动生成 `router.ts`（按 MD5 hash 检测变更，仅在文件变动时重写）。

```
src/routes/
├── user/
│   └── login.ts          →  POST  /user/login
├── v1/
│   ├── chat/
│   │   └── completions.ts →  POST  /v1/chat/completions
│   ├── video/
│   │   ├── generateVideo.ts    →  POST  /v1/video/generateVideo
│   │   └── generations/
│   │       └── [taskId].ts      →  GET   /v1/video/generations/:taskId
│   └── image/
│       └── generateImage.ts    →  POST  /v1/image/generateImage
└── web/
    └── key/
        └── create.ts     →  POST  /web/key/create
```

**核心规则**：

- 文件名 = 路由路径段，目录嵌套 = URL 嵌套
- `[param]` = 动态路由参数 `:param`，`[...param]` = 通配符 `*`
- `index.ts` = 当前目录根路径
- 开发者 **无法手动指定 path**，杜绝路由冲突
- **dev 环境**：每次启动时扫描并生成 router.ts
- **prod 环境**：使用预生成的 router.ts（构建时提前生成）

### 供应商融合与 VM 沙箱

每个上游 AI 供应商的 API 调用逻辑以 **JavaScript 代码**的形式存储在数据库 `t_supplier.code` 字段中，运行时通过 **VM2 沙箱**安全执行。

**工作流程**：

```
客户端请求
    │
    ▼
选择模型 → 查询供应商 → 加载供应商代码
    │
    ▼
VM2 沙箱执行供应商代码
    │
    ├── generateVideo()  →  { url, header, body }  提交请求
    ├── generateImage()  →  { url, header, body }  提交请求
    └── chatCompletion() →  { url, header, body }  提交请求
    │
    ▼
向上游发送 HTTP 请求 → 获取 upstreamTaskId
    │
    ▼
本地记录任务 → 发送至 RabbitMQ → serve_api_mq 接管轮询
```

**VM 沙箱暴露的 API**：

- `axios` — HTTP 请求
- `jsonwebtoken` — JWT 签名
- `uuid` — ID 生成
- OSS 上传工具
- 火山引擎上传工具

**优势**：

- 🔥 **热更新**：修改供应商代码无需重启服务
- 🔒 **安全隔离**：供应商代码在沙箱中运行，无法访问系统资源
- 🧩 **高扩展性**：新增供应商只需在数据库插入一行代码配置

### 熔断降级机制

当上游供应商出现服务不可用时，系统自动触发熔断，将请求路由到其他健康供应商。

**三态切换**：

```
CLOSED (正常)
  │ 错误率 > 阈值
  ▼
OPEN (熔断) ── 拒绝所有请求，直接返回错误
  │ 冷却时间到
  ▼
HALF_OPEN (半开) ── 允许少量探测请求
  │           ┌── 探测成功 → CLOSED
  └── 探测失败 → OPEN（重新熔断）
```

**分布式支持**：熔断状态存储在 Redis 中，多实例共享，确保一致性。

### 异步任务轮询

视频生成、图像生成等长耗时任务采用 **异步轮询** 模式：

```
┌─────────┐     ┌──────────┐     ┌──────────┐     ┌──────────────┐
│ 客户端   │     │server_api│     │ RabbitMQ │     │ serve_api_mq │
└────┬────┘     └────┬─────┘     └────┬─────┘     └──────┬───────┘
     │               │               │                   │
     │ POST 提交任务  │               │                   │
     │──────────────>│               │                   │
     │               │               │                   │
     │               │ 发送任务到队列  │                   │
     │               │──────────────>│                   │
     │               │               │                   │
     │  返回 taskICode│               │                   │
     │<──────────────│               │                   │
     │               │               │   消费任务         │
     │               │               │──────────────────>│
     │               │               │                   │
     │               │               │                   │ 轮询上游
     │               │               │                   │ 供应商状态
     │               │               │                   │ (最多300次)
     │               │               │                   │
     │               │               │   结果回写数据库    │
     │               │               │<──────────────────│
     │               │               │                   │
     │ GET 查询状态   │               │                   │
     │──────────────>│ 查询本地数据库  │                   │
     │<──────────────│               │                   │
     │               │               │                   │
```

**轮询配置**：

- 默认间隔：**10 秒**
- 最大次数：**300 次**（总计 50 分钟超时）
- 支持自定义结果提取路径 `resultPath`
- 支持自定义错误识别规则 `errorResult`

### 预付费计费系统

**计费模式**：

| 模式          | 说明                               |
| ------------- | ---------------------------------- |
| **按量**（0） | 根据实际消耗的 token 数 / 时长计费 |
| **按次**（1） | 固定每次调用价格                   |
| **按秒**（2） | 按生成时长（秒）计费               |
| **阶梯**（3） | 不同用量区间不同单价               |
| **规则**（4） | 自定义计费规则                     |

**扣费流程**：

```
提交任务 → 预估费用 → 预先扣费（advancePrice）
    │
    ▼
任务完成 → 实际费用结算（settleActualPrice）
    │           │
    │           ├── 实际 < 预估 → 退还差额
    │           └── 实际 > 预估 → 补充扣费（需余额充足）
    │
任务失败 → 全额退款（refundTask）
```

### 安全与认证

```
请求进入
    │
    ├── /v1/* 路径
    │   ├── API Key 校验
    │   ├── 密钥状态检查（启用/禁用/过期）
    │   ├── 余额检查
    │   └── 速率限制（按用户）
    │
    ├── /web/* 路径
    │   ├── JWT Token 校验
    │   ├── Token 有效期检查
    │   └── 速率限制（按用户）
    │
    └── /admin/* 路径
        ├── Admin JWT Token 校验
        └── 权限检查
```

**多层防护**：

1. **传输层**：CORS 配置，暴露受控响应头
2. **认证层**：API Key / JWT 双模式认证
3. **限流层**：基于 Redis 的请求频率控制
4. **签名层**：HMAC-SHA256 响应签名防篡改
5. **追踪层**：全链路请求 ID 追踪

---

## 环境变量

### server_api 核心配置

```bash
# === 服务端口 ===
HTTP_PORT=62485

# === 数据库 ===
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=TF-Router
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=TF-Router

# === Redis ===
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_USERNAME=default
REDIS_PASSWORD=your_password

# === RabbitMQ ===
RABBIT_BASE_URL=amqp://admin:password@127.0.0.1
RABBITMQ_NAME=generateTask

# === JWT 密钥 ===
USER_TOKEN_SECRET=your_jwt_secret
ADMIN_TOKEN_SECRET=your_admin_jwt_secret

# === 应答签名 ===
RESPONSE_SIGN=your_hmac_key

# === 第三方服务 ===
# 阿里云 OSS
OSS_REGION=oss-cn-beijing
OSS_ACCESSKEYID=your_ak
OSS_ACCESSKEYSECRET=your_sk
OSS_BUCKET=TF-Router

# 腾讯云短信
TENCENT_SECRET_ID=your_secret_id
TENCENT_SECRET_KEY=your_secret_key
TENCENT_SMS_APP_ID=1400000000

# 火山引擎
VOLC_ACCESS_KEY=your_ak
VOLC_SECRET_KEY=your_sk
VOLC_ASSETGROUP_ID=group-xxx

# Jeepay 支付
MCHNO=your_merchant_no
APPID=your_app_id
PAY_BASE_URL=https://pay.example.com
PRIVATE_KEY=your_private_key

# 邮箱
SMTP_HOST=smtp.example.com
SMTP_PORT=465
SMTP_USER=noreply@example.com
SMTP_PASS=your_password
```

### serve_api_mq 核心配置

```bash
RABBITMQ_URL=amqp://admin:password@127.0.0.1
RABBITMQ_NAME=generateTask
RABBITMQ_SYNC_IMAGE_NAME=syncImageTask
# 接受任务数
CONCURRENCY=10 
```

### api_server_admin 核心配置

```bash
# === 服务端口 ===
HTTP_PORT=62487

# === 数据库 ===
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=tf-router
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=tf-router

# === Redis ===
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_USERNAME=default
REDIS_PASSWORD=your_password

# === JWT 密钥 ===
ADMIN_TOKEN_SECRET=your_admin_jwt_secret

# === 阿里云 OSS ===
OSS_REGION=oss-cn-beijing
OSS_ACCESSKEYID=your_ak
OSS_ACCESSKEYSECRET=your_sk
OSS_BUCKET=bucket
```

---

## 部署指南

### 概述

TF-Router 后端服务的部署流程分为 **本地构建 → 上传服务器 → 安装依赖 → PM2 启动** 四个步骤。构建产物位于各服务的 `build/` 目录，包含以下文件：

```
build/
├── app.js          # esbuild 打包后的单文件入口
├── package.json    # 精简的生产依赖声明（仅含运行时依赖）
├── run.json        # PM2 进程配置文件
├── env/            # 环境变量配置（.env.prod）
└── logs/           # 日志输出目录（自动创建）
```

---

### 前置要求

在服务器上准备以下运行环境：

| 依赖        | 最低版本  | 用途           |
| ----------- | :-------: | -------------- |
| **Node.js** |  24.15.0  | JavaScript 运行时 |
| **pnpm**    |  10.33.0  | 包管理器        |
| **PM2**     |   5.x+    | 进程守护        |
| **MySQL**   |   8.0+    | 持久化存储      |
| **Redis**   |   7.0+    | 缓存 & 熔断     |
| **RabbitMQ**|   3.x+    | 异步消息队列    |

---

### 第一步：本地构建

在开发机上执行构建，生成生产环境产物：

```bash
# 方式一：在项目根目录下，构建全部后端服务
pnpm build:server      # 构建 server_api → server_api/build/
pnpm build:admin-api   # 构建 api_server_admin → api_server_admin/build/
pnpm build:mq          # 构建 serve_api_mq → serve_api_mq/build/

# 或者一次性构建所有后端服务
pnpm build

# 方式二：进入对应服务目录执行构建
cd server_api && pnpm build
cd api_server_admin && pnpm build
cd serve_api_mq && pnpm build
```

> **构建说明**：使用 esbuild 将 TypeScript 源码 + 所有依赖打包为单个 `app.js` 文件，同时生成仅含运行时依赖的 `package.json` 和 PM2 配置 `run.json`。

---

### 第二步：上传至服务器

将各服务的 `build/` 目录完整复制到服务器对应路径

> **注意**：每次更新只需重新构建并同步 `build/` 目录下文件即可，无需上传源码。

---

### 第三步：服务器安装依赖

在服务器上进入对应服务的目录，安装生产依赖：

```bash

# 进入对应服务 目录，安装依赖
cd /home/app/TF-Router/server_api
pnpm install --prod

```

---

### 第四步：PM2 启动服务

每个服务的目录下已自带 `run.json`，直接使用 PM2 启动：

```bash
# 启动主 API 服务（端口 62485）
cd /home/app/TF-Router/server_api
pm2 start run.json

# 启动管理后台 API（端口 62486）
cd /home/app/TF-Router/api_server_admin
pm2 start run.json

# 启动任务轮询 Worker
cd /home/app/TF-Router/serve_api_mq
pm2 start run.json

# 保存 PM2 进程列表，设置开机自启
pm2 save
pm2 startup
```

`run.json` 示例内容：

```json
{
  "apps": [
    {
      "name": "tf-server-api",
      "script": "./app.js",
      "instances": 2,
      "exec_mode": "cluster",
      "env": {
        "NODE_ENV": "prod"
      },
      "error_file": "./logs/app/err.log",
      "out_file": "./logs/app/out.log",
      "merge_logs": true,
      "max_memory_restart": "2G"
    }
  ]
}
```

---

### PM2 常用运维命令

```bash
# 查看所有服务运行状态
pm2 status

# 查看实时日志
pm2 logs tf-server-api
pm2 logs tf-admin-api
pm2 logs tf-mq-worker

# 重启服务（平滑更新后使用）
pm2 restart tf-server-api

# 停止服务
pm2 stop tf-server-api

# 删除进程
pm2 delete tf-server-api

# 查看资源占用
pm2 monit
```

---

### 前端部署

前端为纯静态 SPA，构建后部署至 Nginx 或 CDN：

```bash
# 本地构建
cd api_admin && pnpm build-only    # 管理后台 → api_admin/dist/
cd api_web && pnpm build-only      # 用户控制台 → api_web/dist/
```

Nginx 参考配置：

```nginx
server {
    listen 80;
    server_name admin.your-domain.com;

    root /var/www/admin;
    index index.html;

    # SPA 路由回退
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 反向代理到后端
    location /api/ {
        proxy_pass http://127.0.0.1:62486/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 开发指南

### 新增一个 API 端点

只需在 `src/routes/` 对应目录下创建 `.ts` 文件，重启后路由自动生效（或 dev 环境下由 nodemon 自动重启）：

```typescript
// src/routes/v1/video/myNewApi.ts
import express from "express";
import u from "@/utils";
import { z } from "zod";
import { success, error } from "@/lib/responseFormat";
import { validateFields } from "@/middleware/middleware";

const router = express.Router();

export default router.post(
  "/",
  // Zod 参数校验中间件
  validateFields(
    {
      prompt: z.string().min(1),
      model: z.string().optional(),
    },
    "body",
  ),
  // 业务处理
  async (req, res) => {
    const { prompt, model } = req.body;

    // u.knex     → 数据库查询
    // u.redis    → 缓存操作
    // u.logger   → 日志记录
    // u.mq.task  → 发送消息队列

    const result = await doSomething(prompt, model);
    res.status(200).send(success(result, "操作成功"));
  },
);
```

保存后，路由由 `core.ts` 在启动时自动发现并注册。

### 新增一个供应商

1. 在管理后台 **供应商管理** 中创建供应商记录
2. 编写供应商 JS 代码（VM 沙箱中运行）：

```javascript
// 示例：供应商代码模板
const generateText = (openaiOptions: CreateChatCompletionRequest): ReturnAllBody | null => {
  return {
    body:openaiOptions,
    url: `https://xxxxxxxxxx`,
    header: {
      "Authorization": "Bearer ${API_KEY}",
      "Content-Type": "application/json",
    },
  };
};

const generateVideo = ({ model, prompt, duration }) => {
  return {
    url: "https://api.supplier.com/v1/video",
    method: "POST",
    header: {
      "Content-Type": "application/json",
      "Authorization": "Bearer ${API_KEY}",
    },
    body: {
      model: model,
      prompt: prompt,
      duration: duration || 5,
    },
    config: {
      resultPath: "data.video_url",      // 结果提取路径
      errorResult: {
        errorPath: "error.message",       // 错误消息路径
        errorRegx: "content_filter",      // 错误正则匹配
      },
    },
  };
},

const generateImage = ({ model, prompt, size }) => {
  return {
    url: "https://api.supplier.com/v1/image",
    method: "POST",
    header: { /* ... */ },
    body: { model, prompt, size },
    config: {
      resultPath: "data[0].url",
    },
  };
},
exports.generateText = generateText;
exports.generateImage = generateImage;
exports.generateVideo = generateVideo;

export {};
```

3. 在 **模型管理** 中将模型关联到该供应商
4. 无需重启，即刻生效

### 日志查看

```bash
# 日志文件按天滚动，保留 7 天
server_api/logs/
├── app/app.log.2026-06-08     # 应用日志
├── db/db.log.2026-06-08       # 数据库日志
├── http/http.log.2026-06-08   # HTTP 请求日志
└── mq/mq.log.2026-06-08       # 消息队列日志
```

日志格式：

```json
{
  "timestamp": 1717843200000,
  "time": "2026-06-08 12:00:00:000",
  "type": ["Serve", "API"],
  "data": "服务启动成功 62485，启动耗时 1234ms"
}
```

### 项目命名约定

| 概念          | 命名                 |
| ------------- | -------------------- |
| Router 类型   | `R` = NoPathRouter   |
| Utils 工具集  | `U` = UtilsType      |
| Middleware 集 | `M` = MiddlewareType |
| 数据库实例    | `u.knex`             |
| Redis 实例    | `u.redis`            |

---


## 交流群

扫码加入交流群，获取最新资讯：

![交流群 QR](./docs/QR.png)

---

## License

MIT

---

> **TF-Router** — 让你的 AI 模型服务接入更简单、更稳定、更高效。
