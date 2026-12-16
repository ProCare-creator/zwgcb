# 正式版溪流环境

[挂载片段](mount.html) 安置在应用根节点之前。整个页面只有一个 `#river-shell` 和一个顶层环境对话框 `#river-sheet`。样式和动态控件限定在 `river-` 命名空间。业务页在照片上方独立排版。照片、视频、混光、音频和时钟均在业务页面之外常驻，环境不读取业务记录。

## 运行约定

表中方法均属于 `window.stream`。脚本用 defer 加载。可直接读已就绪的 `stream` 或在 window 上监听 `river-ready`。调用方无需等待照片或音频加载。

| 调用 | 作用 |
|---|---|
| `setMode('today')` | 沿用当前视频或照片，时间与声音由今天、计划和当前行动共用的业务层呈现，背景不接管点击 |
| `setMode('deep')` | 保留同一个播放器和声音，阅读层级由编辑区处理 |
| `setMode('nature')` | 启用第 13 阶段时钟、声音、设置和轻触收起。业务层自行收起并保留原节点 |
| `setMode('other')` | 完全隐藏背景时暂停视频，原时钟、声源和当前图像继续保留 |
| `quiet(true)`、`quiet(false)` | 隐藏、恢复纯自然控件。离开自然状态会取消隐藏 |
| `toggleSound()` | 在用户点击手势内开启或关闭。新页面默认静音 |
| `openSettings()`、`debug()` | 调节环境声音、查看当前素材和署名、模拟日期与一天。只在纯自然模式监听 D 快捷键 |
| `clock.reset()` | 退出临时调试，恢复用户的环境偏好 |

`river-time` 的 `detail` 与 `stream.scene` 相同，`river-audio` 对应 `stream.audio.status()`，`river-photo` 对应 `stream.view.status`。另有 `river-mode`、`river-quiet` 和 `river-message`，依次传递模式字符串、隐藏状态布尔值和短消息。环境切换不使用 URL 片段。音量偏好单独存于 `stream20.mix.v1`。不会读取或覆盖第 13、14、15、16 阶段原偏好。

## 动态溪流与环境偏好

从「看溪流 → 环境设置」进入。季节和时段可以单独固定，点击「恢复自然变化」让两者跟随设备。画面和音量保留原选择。设备偏好 `zwgcb-river-preference-v1` 只保存枚举值，独立于记录和备份。调试中的模拟日期和时间只作临时预览。两个可见时钟均取设备时间。

`stream.view.motion.status()` 与 `river-motion` 事件用于检查播放器。五份 900 × 1200 的 8 秒 30 fps 发布片来自原正片，均为正向无声 MP4。仅在照片就绪后请求当前场景。视频路径由 Worker 分段响应，浏览器按需缓存。离线安装只校验应用外壳，断网使用已缓存的照片。

将 PREVIOUS_SITE 指向 v7.0.0 构建副本，运行 `node tools/check-river.cjs` 检查安装、断网重开、恢复联网、动静偏好和时钟。原备份协议仍为 7.0.0。

## 资源与来源

发布 7 张 WebP、7 张 JPEG 备用图和 21 个声音组。夏季有清晨、日间、黄昏和夜晚光照，其他三季各自保留季节基准。清晨和日间播放对应影片，夏季黄昏和夜晚仅显示照片。日间、黄昏和夜晚的声音使用本季已确认的清晨分轨，按时刻调整调度。照片和声音按需加载，由正式站的 Service Worker 缓存已用素材。

鸟声节选自 Diana Tudor 的 [Common Blackbird song (Turdus merula)](https://commons.wikimedia.org/wiki/File:Common_Blackbird_song_%28Turdus_merula%29.ogg)，依据 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。原录音经过剪辑、变速、滤波、混音和转码。原有音频与视觉来源分别记录于第 13 阶段的《声音与授权》和《视觉素材与配准》。
