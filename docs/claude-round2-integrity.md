# 第四批优化第二轮专项修复与数据安全回归

## 1. 整体结论

4 个已知问题均完成本地修复，独立专项由 5 项失败变为 5 项通过。新增 14 项自动化回归全部通过。原前端测试有一项与新要求冲突，不能标记全量验收通过。可开展隔离真机验证。建议先确认冲突并复跑，再进入小规模线上验证，暂缓正式发布。

保留原有未提交工作及独立脚本。未操作真实数据、调用付费模型、更改生产配置、部署、提交或推送。下列位置相对 zwgcb。

## 2. 根因、修复及定位

|问题|实际根因|修复及位置|验证|
|---|---|---|---|
|证据误删|旧编号只含对话和卡片位置。同号跳过写入，却仍创建可撤销状态，随后按编号过滤删除。|ui/chat.js 第 39、103、337、394 行的 chatEvidence、chatSaveCard、chatAddCard、chatUndoCard。按版本定位，核对写入凭据，事务提交后显示成功。|同位置四版不冲突。Chrome 刷新后撤销新证据，原反例全部字段和所属假设不变。|
|旧总结被覆盖|aiRun 让非恢复请求的 max_tokens 进入正式保存分支。流处理也曾接受缺失结束原因。|ui/claude-client.js 第 66、212–215 行，ui/ai.js 第 168、222 行的 aiPersistSummary、aiRun。检查有效新增正文、message_stop、end_turn、账号、请求、会话和原总结。|截断、断流、未知原因、停止和存储失败保留旧值。Chrome 中止真实 IndexedDB 事务后刷新复验。|
|连续失败丢失原回答|重生成只备份正文，下一次续写重新创建状态，失败时丢弃备份。|ui/claude-client.js 第 35、49 行的 claudeCandidate、claudeOriginal，ui/ai.js 第 191 行和 ui/chat.js 第 237 行的恢复逻辑。|总结和探索分别经过三次续写失败、部分续写、再生成、停止与重新载入后恢复。|
|诊断错位|恢复只改正文，仍引用候选请求。零正文失败也替换了生成来源。|ui/claude-center.js 第 4、23、40 行的 claudeSources、claudeDetails、claudeShow。恢复版本及关联元数据，单列失败请求。|恢复后准确打开原编号，调用次数不增加，旧诊断不被改写。缺失时提示不可用。|

## 3. 数据归属与兼容

- 聊天仍以对话、消息位置、用户消息时间和基准请求核对草稿。新回答以首次随机请求编号作为版本号。续写沿用版本，重新生成分配新版本。最近贡献正文的请求、初始请求、此前至多 29 个贡献请求及最近无正文失败分别记录。诊断只按准确编号查询，本机每账号保留最近 30 次业务请求，检测另存。
- 证据按版本和卡片槽定位，每次实际新增另有操作编号。证据和卡片同事务提交。撤销沿用 10 秒窗口，同账号同标签刷新可通过会话凭据继续撤销。核对所属假设、来源、日期、分类、强度、正文、操作编号、其他卡片及历史引用。已有、冲突、已编辑或另有引用时保留原数据。
- 总结先写草稿。正式提交用现有 journalWrite 和 writeRows 同事务替换当天总结并消费对应草稿。没有正式提交就不清掉原总结。首次中断只留草稿。
- 保存一份非嵌套的原始快照。未收到新正文时延用当前版本，部分续写保留新增正文。正常提交或用户选择恢复后释放对应备份。用户明确确认更换材料后重新总结仍沿用原有草稿替换流程。
- 旧证据编号、分类和引用不批量改动。兼容旧字符串备份，缺少请求关联时不猜测。已被旧版本删除或覆盖的资料无法据此复原。未扫描真实库。

## 4. 横向排查

|位置|风险|级别|处置|
|---|---|---|---|
|ui/ai.js 第 43、53、314、380、396 行|探索改写后，提炼假设可能引用另一版对话|高|已修复。保留已保存来源，变化后的探索独立编号，失败提炼保留旧提案来源。|
|ui/chat-plan.js 第 82 行、ui/chat.js 第 394 行|撤销可能删除已编辑计划或有关联的假设和预测|高|已加计划写入内容比对和业务关联检查。|
|ui/claude-client.js、ui/ai.js、ui/chat.js|迟到响应或旧账号回调更新界面或草稿|高|已加请求与账号生命周期校验，模拟忽略取消的迟到响应。|
|ui/records-model.js 第 83、122、155 行|旧版严格字段校验可能拒绝新版备份|中|新版读旧版及新版加密往返通过，旧客户端读取新版未验证。保留升级前备份。|

## 5. 修改文件范围

|文件|修改内容与目的|范围|
|---|---|---|
|ui/chat.js、ui/chat-plan.js|恢复版本和卡片，校验写入、撤销与后续编辑|聊天、证据、假设、预测、计划|
|ui/ai.js|正式总结与草稿分离、保存提示、探索来源|总结、探索、提炼|
|ui/claude-client.js、ui/claude-protocol.mjs、ui/claude-center.js|版本、结束判断、length 分类、诊断入口|请求及诊断|
|ui/records-model.js|新旧字段校验及嵌套限制|持久化与备份|
|ui/ai.test.mjs、ui/chat.test.mjs、ui/chat-model.test.mjs|分别追加 7、5、2 项测试|前端回归|
|tools/check-claude-integrity.cjs|新增长期浏览器回归，直接核对 IndexedDB|临时浏览器与内存 Worker|
|index.html、journal.js、sw.js|构建生成脚本及资源摘要|本地构建|
|docs/claude-round2-integrity.md|本报告|复查|

## 6. 测试对照与复跑

|项目|修复前|修复后|
|---|---|---|
|独立专项|0/5|5/5|
|Worker|47/47|47/47|
|原前端|185/185|184/185|
|新增前端|无|14/14，合计 198/199，跳过 0 项|
|资源校验|54 项及 _headers 通过|重新生成页面，54 项及 _headers 通过|
|历史、离线、账号、加密|此前复查通过，本轮未在修改前重跑浏览器套件|本地 Chrome 合成数据通过|
|连续异常与真实性|独立专项失败|内存模拟与浏览器专项通过|

**保留的冲突。** ui/ai.test.mjs 第 36–40 行在没有旧总结时要求首次截断直接写入正式 summary.stopReason，并在第二次无正文时从正式 summary.text 读取截断内容。新规则要求首次截断只留草稿，第 38 行因此报错。正式字段还用于当天总结入口及探索上下文。原测试完整保留并执行。第 129 行起另测截断原因、正文、请求来源、第二次无正文提示及正式字段不存在，均通过。建议独立确认后再调整旧验收口径。

主要命令在 zwgcb 下运行。浏览器使用本机 Playwright、Chrome、临时资料、内存账号库及合成上游。存储脚本默认临时路径两次等待 Service Worker 超时，改用工作区较短的 QA_OUTPUT 目录后原脚本通过，未确定超时根因。

~~~powershell
node ../第四批复查.mjs
npm.cmd run test:worker
npm.cmd run test:ui
npm.cmd run build:page
npm.cmd run build
git diff --check
$env:PLAYWRIGHT_PATH="$env:USERPROFILE\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\playwright"
$env:QA_OUTPUT=(New-Item -ItemType Directory -Force -Path '../round2-qa/safe-regression').FullName
node tools/check-claude-integrity.cjs
node tools/check-claude-recovery.cjs
node tools/check-chat-release.cjs
node tools/check-claude-storage.cjs
node tools/check-claude-access.cjs
node tools/check-release-mobile.cjs
~~~

6 个浏览器脚本均通过。另用 node --check 逐个校验 13 个脚本，git diff --check 通过。项目无独立 TypeScript 或 lint 命令。

Node 覆盖同位置四版证据、重复加入和撤销、已存在、编辑、共享、归档、编号冲突、失败写入、连续异常、旧请求迟到、账号失效、诊断缺失及加密往返。Chrome 通过页面与 IndexedDB 核对证据、卡片、消息、诊断、总结、草稿及无关预测，验证刷新、重启、离线、同步冲突、备份恢复、授权和 320、360、390 像素等视口。未对每一种故障排列都做浏览器重启。

## 7. Claude 配置

|项目|修改前|修改后|
|---|---|---|
|聊天、探索|claude-opus-5-5，xhigh，32000，SSE|相同|
|总结|claude-sonnet-5-5，high，8000，SSE|相同|
|提炼|claude-sonnet-5-5，medium，4000，JSON|相同|
|深度思考|adaptive，summarized|相同|
|有限重试、主备切换、分阶段超时、保活|已实现|沿用原转发实现|

依据为 wrangler.jsonc 第 21–26 行、worker/worker.mjs 第 120–144 行及 worker/claude-relay.test.mjs 第 91–104 行等模拟请求测试。未验证真实供应商的生效强度、实际输出长度、主备可用性与计费。

## 8. 剩余风险与下一阶段

1. 先用测试账号及合成资料验证 iOS Safari、Android Chrome 和安装为应用后的切后台、系统回收、断网及低存储场景。会话存储不可用时，刷新后无法延续撤销窗口。
2. 确认旧测试定义并复跑，保留旧版加密备份，先在隔离副本验证回滚。无需批量迁移。
3. 获得部署和费用授权后，再小范围验证真实结束原因、限额、诊断与费用。出现误删、错误覆盖或账号串写时停止扩大验证。
