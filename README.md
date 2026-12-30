# dsh-reflex

把 macOS 上发生的 UI 事件按规则转成动作：只执行程序、直接调用 DSH，或先执行程序、再根据结果决定是否调用 DSH。长时间的监听和采集由原生小程序负责，只有需要理解、决策或总结时才调用模型。

v1 的完整场景是 Teams 会议：识别会议开始 → 采集实时字幕 → 会后整理成记录 → 交给 DSH 写纪要。

```
Teams / 浏览器 …（Accessibility）
        │
DSH Reflex Helper.app ── 持有辅助功能授权，按需启动程序（teams、browser、你写的程序）
        │  unix socket · JSON-RPC · 发件箱（断线补发）
dsh-reflex 插件（DSH 内）── 规则 → 调度：task（程序任务）/ run（本机程序）/ dsh（会话）
```

## 组成

| 部分 | 位置 | 说明 |
|---|---|---|
| helper | `swift/Sources/ReflexHelper*` | 独立签名的 LSUIElement App。程序管理、心跳、崩溃重启、发件箱、开发工具 |
| ReflexKit | `swift/Sources/ReflexKit` | 写程序用的 Swift 库：AX 读取/观察/唤醒、事件与任务、检查点、`ReplayAX` 回放测试 |
| teams 程序 | `programs/teams` | 会议识别状态机、实时字幕采集与整理 |
| browser 程序 | `programs/browser` | 浏览器当前标签页标题事件（按 AI 编写流程写成） |
| DSH 插件 | `src/` | supervisor、事件总线、规则、调度、DshBridge、`/reflex` 命令、leader 锁 |
| CLI | `dsh-reflex`（`lib/cli/dsh-reflex.js`） | helper 安装与状态、`ax inspect/record`、探针、程序开发、模拟事件、bench |

## 在 DSH 中安装

在 DSH Desktop 的 Plugins 页面添加 `@sincerity711/dsh-reflex` 并启用。首次加载会自动弹出安装引导：点击 **安装本机助手**，按系统提示确认本机签名，再点击 **打开辅助功能设置** 授权。需要 macOS 13+ 和 Swift 6；缺少开发工具时会打开系统安装提示。安装保留已有规则与会议记录。

之后在插件页面的 **Teams 会议监测** 区查看状态，并点击 **开启 Teams 会议监测**。页面会先显示应用和访问范围，确认后即可启用；无需输入命令。该卡片也可关闭监测；如果手动结束了一场会议的采集，可从卡片重新挂接。也可选择“稍后设置”，之后从插件页面的 **安装与权限** 完成助手安装和权限设置。

尚未发布到 npm 时，可在 Plugins 页面添加 [GitHub Release](https://github.com/sincerity711/dsh-reflex/releases/latest) 中 `.tgz` 资产的下载 URL，安装引导相同。

构建和发布说明见 [docs/RELEASING.md](docs/RELEASING.md)。

## 本地开发

详细步骤见 [docs/INSTALL.md](docs/INSTALL.md)。

```bash
npm install && npm run build
npm run skills:init                          # 可选：拉取/更新仓库级 DSH 插件开发 Skill 到 .agents/skills/dsh-plugin-dev
./scripts/setup-local-signing.sh            # 只需一次，会要求输入登录密码
node lib/cli/dsh-reflex.js helper install   # 编译、签名、安装 helper 和内置程序
node lib/cli/dsh-reflex.js helper access    # 在系统设置里打开 DSH Reflex Helper
node lib/cli/dsh-reflex.js selftest         # 验证程序子进程能用 helper 的授权
```

仓库已在 `.agents/skills/dsh-plugin-dev/` 收录 DSH 插件开发 Skill（来自 `green-dalii/dsh-plugin-dev-skill`），Agent 打开仓库即可自动加载；运行 `npm run skills:init`（即 `./scripts/init-skills.sh`）可从上游拉取或更新到最新版本（该目录不打入 npm 发行包）。

然后在 DSH 中挂载插件、在 UI 的 **Plugins → DSH Reflex**（或直接编辑规则）中完成配置，用 `/reflex status` 查看状态，`/reflex program enable teams` 启用 teams 程序。

## 文档

- [ARCHITECTURE](docs/ARCHITECTURE.md)：进程模型、数据流、安全边界
- [PROTOCOL](docs/PROTOCOL.md)：插件 ↔ helper、helper ↔ 程序的消息格式与文件布局
- [RULES](docs/RULES.md)：`rules.yaml` 参考
- [AUTHORING](docs/AUTHORING.md)：用 ReflexKit 写一个新程序（给 AI 和人看的流程）
- [TEAMS](docs/TEAMS.md)：teams 程序的行为、配置与限制
- [INSTALL](docs/INSTALL.md)：Mac 上的安装与实测步骤
- [PERF](docs/PERF.md)：资源占用实测
- [VERIFIED](docs/VERIFIED.md)：已验证的能力、版本与仍待实测的部分
- [PLAN](docs/PLAN.md)：设计与实施方案

## 测试

```bash
npm test                                   # 插件（含与真实 helper 进程的集成测试）
cd swift && swift test                     # ReflexKit + helper（程序托管用真实子进程）
cd programs/teams && swift test            # teams 状态机、字幕合并、回放
cd programs/browser && swift test
```

支持 DSH 0.3 系列（从 rc.2 起）和 0.4 系列（从 rc.1 起），当前已对照 DSH **0.4.0-rc.2** 的接口完成构建与回归测试（含 `webServer` `auth: 'required'` 鉴权适配，修复 DSH 0.3 移除 `connection.requestRejection` 导致的插件页面 API 全部报错）；未验证其他未来版本。仅 macOS。npm/源码开发要求 Node.js **24.9+**，Desktop 自带运行时。MIT。

此兼容更新对齐 DSH/Cordis 依赖，修复重启后已投递消息的识别，并为安装弹窗显式声明 macOS 非拖动区域。总结会话默认以 `workspace-write` 权限预设运行，`reflex-summarizer` 开放工作区内的文件读写与搜索工具（无 shell、无 web），写操作仍受 `workspace-write` 沙箱约束。现有规则、场景设置及会议归档的格式不变；若旧 `rules.yaml` 仍写着 `permissionPreset: read-only`，在不支持该预设的宿主上会自动回退到 `workspace-write`，也可在「规则」页直接改为 `workspace-write`。升级已安装插件后，若 Plugin Manager 提示需要重启，请正常退出并重新打开 DSH；仅刷新页面不会替换宿主插件模块。

v0.1.7 修复全新安装的启动顺序：获取主实例锁之前自动创建私有运行目录，不再需要手动创建 `$DSH_HOME/reflex/run`。助手未安装时等待而非忙循环，安装完成立即重试连接；页面会有限重试启动期间的读取请求。发行检查会解压真实安装包，从完全不存在的数据目录启动并验证安装接口及重启。原生助手仍需在“安装与权限”中显式安装，Swift 6、macOS 签名确认及辅助功能授权仍是前提。

### Desktop 全量 UI 配置与会议记录

v0.1.9 起标准化了 DSH 插件清单（`dsh.manifestVersion: 1`、`locale/*.json`、`assets/plugin-icon.svg`、`plugins.bundle.activation` / `plugins.row.config` / `plugins.bundle.config` 槽位，移除对内部 `ui-primitives` 的直接 `require`），并在 **Plugins → DSH Reflex** 中提供五个完整配置标签页（无需手改 YAML / JSON）：

- **触发场景**：查看 Teams 监测状态、进入 Teams 总结设置（自动任务模型与可选 `reasoningEffort`、提示词、工作目录、同名回看分钟数、归档目录与 **`archiveGitPush` 自动提交推送**开关）及会议执行详情。
- **监测程序**：统一管理所有已安装 ReflexKit 程序（`teams`、`browser` 及自定义程序），支持查看申请的 App / 能力 / 动作后授权启用、停用、重启，以及按程序 manifest 动态编辑并热下发全部配置参数（或一键重置覆盖）。
- **规则**：查看 `rules.yaml` 加载状态与错误，一键初始化默认规则、开关单条规则（保留原文件注释），或直接在线校验、保存并重载 `rules.yaml`。
- **插件设置**：通过 DSH `ConfigEditor` 在 UI 直接配置 `cordis.patch.yml` 中的所有宿主参数（`autoLaunchHelper`、`helperIdleExitSec`、`rulesFile`、`workspacePath`、`allowedFileRoots`、`stopGraceSec`、`defaultTaskTimeout`、`defaultRunTimeout`、`defaultDshTimeout`、`retentionDays`），并在 `dsh-reflex` 行配置页同步提供。
- **运行与控制**：查看主/被动实例与 helper 进程/辅助功能权限状态，执行暂停派发 / 全局暂停 / 恢复 / 重启助手，以及查看全部规则的运行记录并取消运行中的任务。

旧版说明如下：在 Desktop 的 **Plugins → DSH Reflex → 配置与执行记录** 中，选择 Teams 会议，可设置总结提示词、DSH 会话工作目录和同名会议回看时间（默认 5 分钟，0 表示关闭）。保存只影响该场景，不改写 `rules.yaml`。在执行记录中可查看字幕、采集缺口、发送给 DSH 的提示词、纪要和原始日志。设置存放在 `$DSH_HOME/reflex/state/teams-settings.json`，执行记录遵循插件的保留期限。

setup 还可选择自动任务的模型和会议归档目录。保存的 provider/model 用于此后的自动总结，不受 DSH 全局默认模型切换影响；升级前未选择模型的配置仍使用默认模型。总结会话默认拥有工作目录内的 `workspace-write` 权限，按提示词在工作目录中写入纪要；归档目录留空时关闭插件归档，启用后由插件代码保存会议入口、`ai-summary.md` 和 `transcript.md`，原始采集文件保存在归档目录的 `_reflex-captures/<runId>/` 中，不随 Reflex 运行记录过期删除。启用插件归档时，模型只生成纪要和要合并的候选 runId；程序复制完整原文、按时间拼接并以 runId 去重。确认连续的会议更新同一归档，同名独立会议或已有 Teams recap 会使用独立文件名。模型或归档失败会显示在执行记录，模型失败前已复制的原始字幕仍保留。可选的归档提示词范例见 `prompts/obsidian-meeting-summary.md`，日期使用运行机器的本地时区计算。

Teams 程序启用后，检测到会议开始时启动字幕采集并发送本机通知；检测到离会时立即收尾，字幕可用时交给 DSH 总结。实际延迟取决于 Teams 窗口检测、采集收尾和模型响应。近期同名会议的记录只是提供给模型的参考，由模型判断是否合并；每次原始运行仍独立保存。Teams 字幕需要开启，识别可能有误。零等待意味着短暂的窗口检测丢失也可能被视为离会；如有需要，可通过插件的 `programs.teams.leaveGraceSec` 配置调整。

需要会后自动同步 Git 时，可在 `$DSH_HOME/reflex/state/teams-settings.json` 设置 `"archiveGitPush": true`（默认关闭，需要已配置归档目录）。纪要成功落盘后，插件只提交本次会议的入口、纪要、原文、归档清单及引用的原始采集文件，再推送 `origin/main`；其他已暂存和未暂存文件保留。仓库必须已在 `main`，插件不会切分支、拉取合并或强推。推送失败保留本地纪要和已创建的提交，执行记录显示错误，`summarize/git.json` 保存结果；修复网络或远端分歧后可重新执行发布。无文件变化时不重复提交，仍尝试推送已有本地提交。这个设置由插件执行 Git，不需要给总结模型增加写入或 shell 权限。

Teams 窗口冻结或字幕面板不可读取连续约 5 秒后，Reflex 会发送英文通知，提醒让会议窗口或弹出的字幕窗口在屏幕上可见。每次故障只提醒一次，恢复后再次故障会重新提醒；正常静音不触发。可用 `programs.teams.frozenAfterSec` 和 `captionsMissingSec` 调整阈值，实际提醒时间受轮询周期影响。

macOS 菜单栏的 Reflex 波形图标可展开状态面板，查看当前会议、最近字幕和总结状态；面板收起不影响采集。正常退出 DSH 时 Helper 和采集任务停止，已写入的数据保留，中断的任务不会自动生成纪要；仅关闭 DSH 窗口而不退出应用时继续运行。面板中的“打开 DSH”唤醒 DSH，具体记录可从插件页面打开。
