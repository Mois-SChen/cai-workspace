# 研究数据接收接口（Cloudflare Worker + D1）

半开放版（`cai-mode=study`）把每段有效使用自动上传到这里。不存 IP，不存音频。
免费额度足够研究使用；不需要备案、不需要自己的域名。

## 部署（只用网页控制台，约 30 分钟）

1. 注册并登录 https://dash.cloudflare.com 。
2. **建数据库**：左侧 *Storage & Databases → D1* → *Create* → 名称填 `cai-research` → 创建。
   打开它 → *Console* → 把 `schema.sql` 的全部内容粘贴进去 → *Execute*。
3. **建 Worker**：左侧 *Workers & Pages → Create → Worker*（选 Hello World 模板）→ 名称填 `cai-research` → *Deploy*。
   然后 *Edit code* → 删除原有代码，粘贴 `worker.js` 的全部内容 → *Deploy*。
4. **连接数据库**：Worker 页面 → *Settings → Bindings → Add → D1 database* → Variable name 填 `DB`，选 `cai-research` → 保存。
5. **设置变量**：Worker 页面 → *Settings → Variables and Secrets*：
   - `ALLOWED_ORIGINS`（类型 Text）：`https://mois-schen.github.io,http://127.0.0.1:4180`
   - `ADMIN_TOKEN`（类型 **Secret**）：自己设一个长密码（至少 20 位），这是导出数据用的，不要告诉别人。
6. 复制 Worker 的网址（形如 `https://cai-research.<你的子域>.workers.dev`），在浏览器打开 `…/v1/health`，看到 `{"ok":true}` 就成功了。
7. 把这个网址发给 Claude，它会填进网页的 `UPLOAD_URL`。

（会用命令行的话：`npx wrangler d1 create cai-research`，把返回的 id 填进 `wrangler.toml`，
`npx wrangler d1 execute cai-research --remote --file schema.sql`，`npx wrangler secret put ADMIN_TOKEN`，`npx wrangler deploy`。）

## 导出数据（研究人员）

Windows PowerShell：

```powershell
Invoke-WebRequest -Uri "https://cai-research.cai-study.workers.dev/v1/export" `
  -Headers @{ Authorization = "Bearer 你的ADMIN_TOKEN" } -OutFile cai-sessions.ndjson
```

得到的 `cai-sessions.ndjson` 每行是一段有效使用的完整 JSON（编号、版本、设备、源语出处、术语表、逐句文本和时间、行为事件）。

## 接口

| 路径 | 用途 |
|---|---|
| `POST /v1/session` | 页面上传或更新一段使用（同一段的多次检查点会覆盖） |
| `POST /v1/withdraw` | 被试撤回：删除这些编号的全部数据，之后该编号的上传会被拒绝 |
| `GET /v1/export` | 导出全部数据（需 `Authorization: Bearer ADMIN_TOKEN`） |
| `GET /v1/health` | 检查是否在线 |

防护：只接受 `ALLOWED_ORIGINS` 里的网页来源；每个编号每小时最多 120 次写入；单条最大约 1.9 MB。
