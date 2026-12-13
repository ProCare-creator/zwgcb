# v6.16.0 上线与手机核对

当前为 `cloud-sync` 分支验收阶段。2026-12-13 只读检查生产 D1，待执行清单为 0003、0004、0005。以下变更步骤在确认发布后执行。命令从仓库根目录运行，使用本机 `CLOUDFLARE_API_TOKEN`。

## 迁移与发布顺序

1. 核对 `wrangler.jsonc` 中 `VAULT` 指向 `zwgcb-vault`，再查看清单并记下用户总数。预期依次为 `0003_cloud_sync.sql`、`0004_history_quota.sql`、`0005_separate_history.sql`。若看到 0001、0002 或其余与预期不符的条目，先停下核查目标库和已执行迁移。

   ```powershell
   npx wrangler d1 migrations list VAULT --remote
   npx wrangler d1 execute VAULT --remote --command "SELECT COUNT(*) AS user_count FROM users"
   ```

2. 把下面的 UTC 时间、库名和当前书签记入发布记录。免费方案的 Time Travel 可回溯 7 天。恢复会覆盖整库，回滚点之后的账号修改也受影响。[保留周期](https://developers.cloudflare.com/d1/platform/limits/) · [恢复说明](https://developers.cloudflare.com/d1/reference/time-travel/)

   ```powershell
   $syncRollbackUtc = [DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ss.fffZ')
   Write-Output $syncRollbackUtc
   npx wrangler d1 time-travel info zwgcb-vault --timestamp="$syncRollbackUtc"
   ```

3. 依次应用迁移。0003 创建当前记录和历史表，0004 加入历史变更序号，0005 拆分当前和历史用量并实施保留上限。v6.15.0 的账号功能兼容新增列，尚未提供同步写入接口。先迁移并核对，再合并 `main`。

   ```powershell
   npx wrangler d1 migrations apply VAULT --remote
   npx wrangler d1 migrations list VAULT --remote
   npx wrangler d1 execute VAULT --remote --command "SELECT type,name FROM sqlite_schema WHERE name IN ('docs','history','docs_user_seq','history_user_age','docs_insert','docs_update','history_insert','history_delete','history_budget') ORDER BY type,name"
   npx wrangler d1 execute VAULT --remote --command "SELECT COUNT(*) AS user_count, COUNT(CASE WHEN sync_bytes<>0 OR sync_count<>0 OR history_bytes<>0 OR history_rev<>0 THEN 1 END) AS nonzero_accounts FROM users"
   ```

4. 清单应为空。核对上面列出的两张表、两个索引、五个触发器均存在，特别是 `docs_insert` 和 `docs_update`。本次首次开通同步，用户数须与迁移前相同，`nonzero_accounts` 应为 0。若部分迁移失败，先复查清单与已创建的对象，核对成功后再继续。
5. 合并并推送 `main`。确认 Workers Builds 对应提交构建成功，核对线上页面及 Service Worker 后，为该提交创建并推送带说明的 `v6.16.0` 标签。

## 必要时恢复

若已发布，先停止新同步写入并切回兼容版本。确认影响和回滚授权后，使用发布记录中的 UTC 时间恢复，再复查用户数、迁移清单与服务版本。

```powershell
npx wrangler d1 time-travel restore zwgcb-vault --timestamp="$syncRollbackUtc"
```

## 手机验收顺序

生产构建成功后，先由管理员在手机上登录，核对认领框显示的数量，确认归入自己的账号。等待同步完成，在另一台设备登录同一账号，检查最大的聊天、近期记录及加密备份。若显示有记录只保存在本机，展开查看，再决定是否接受该容量。管理员完成这轮核对后再发邀请码。

## 查看 CPU 时间与错误

在 Cloudflare 控制台打开 **Workers & Pages → zwgcb-journal → Metrics**，时间范围选本次手机认领与恢复所在的时段。记录请求数、CPU time 的高分位值（p99），以及 Requests / Invocation statuses 中的错误数和 Exceeded CPU Time 次数。刚开始测试时先记下基线，便于区分该时段内新出现的错误。[Worker 指标](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/)

通过条件为手机操作均成功、该时段新增 CPU 超限与系统错误均为 0、CPU p99 低于免费版 10 ms 请求预算。查看单次错误时，1102 与 Exceeded CPU Time 同时出现表示 CPU 超限。4 ms 是本机基准目标。控制台统计聚合整个 Worker 的请求，样本很少时也要看错误次数。[Workers 限制](https://developers.cloudflare.com/workers/platform/limits/) · [Worker 错误](https://developers.cloudflare.com/workers/observability/errors/)

如果出现 1102，暂停发邀请码，先把 `worker/sync-limits.mjs` 的 `batchBytes` 调到 `docBytes`，使单次批量传输预算等于一条记录的上限。重新构建页面并在管理员手机上复测。若单条请求本身仍超限，保留本机记录，停止推广，重新核查单条路径。该步骤仅在获准发布修订后执行。
