window.__ModuleLoader__.load({
  id: '@sincerity711/dsh-reflex',
  factory: (require) => {
    const React = require('react')
    const { createElement: h, Fragment, useEffect, useState, useSyncExternalStore } = React
    const exports = { inject: ['slots', 'locale'] }

    const dictionaries = {
      en: {
        scenarios: 'Trigger scenarios',
        teams: 'Teams meetings',
        details: 'Run details',
        back: '← Back',
        description: 'Capture captions when a meeting starts and send them to DSH for a summary when it ends.',
        configure: 'Settings and run history →',
        summarySettings: 'Summary settings',
        model: 'Automatic task model',
        modelHelp: 'The model selected here is saved for automatic runs. Changing the DSH default does not change it.',
        modelUnavailable: 'The saved model is not currently advertised. Restore its provider or select another model.',
        modelsUnavailable: 'Some model providers could not be loaded. Refresh to try again.',
        modelLoading: 'Loading models…',
        reasoningEffort: 'Reasoning effort',
        reasoningEffortHelp: 'Optional reasoning level for automatic summary runs. Leave on adapter default unless a specific level is needed.',
        reasoningDefault: 'Adapter default',
        archiveDirectory: 'Meeting archive directory',
        archiveDirectoryHelp: 'Absolute path for meeting notes, summaries and program-generated transcripts. Leave empty to turn off archiving.',
        archiveGitPush: 'Auto-push archive to origin/main',
        archiveGitPushHelp: 'After saving a summary, commit only this meeting’s archive files and push to origin/main. Requires an archive directory inside a Git repo on branch main.',
        invalidModel: 'Select a valid task model.',
        invalidArchiveDirectory: 'Use an absolute archive directory or leave it empty.',
        invalidArchiveGitPush: 'Git publishing setting must be a boolean.',
        archiveGitRequiresDirectory: 'Set a meeting archive directory before turning on Git publishing.',
        prompt: 'Summary prompt',
        promptHelp: 'Control how DSH processes meeting captions.',
        workspace: 'Working directory',
        workspaceHelp: 'Absolute local path for the DSH summary session.',
        lookback: 'Same-name meeting lookback (minutes)',
        lookbackHelp: 'The model considers recent meetings with the same name and decides whether to combine them. Set to 0 to turn this off.',
        save: 'Save settings',
        saving: 'Saving…',
        saved: 'Settings saved',
        history: 'Run history',
        refresh: 'Refresh',
        noRuns: 'No meeting runs yet.',
        transcript: 'Captions',
        gaps: 'Capture gaps',
        sentPrompt: 'Sent prompt',
        summary: 'Summary',
        raw: 'Raw log',
        noCaptions: 'No captions were available, so no summary was generated.',
        collecting: 'Capturing captions; there is nothing to show yet.',
        noContent: 'Nothing to show.',
        speaker: 'Speaker',
        queued: 'Queued',
        running: 'In progress',
        succeeded: 'Completed',
        failed: 'Failed',
        cancelled: 'Cancelled',
        timed_out: 'Timed out',
        requestTooLarge: 'The request is too large.',
        notLeader: 'This instance is not the active Reflex instance.',
        jsonRequired: 'A JSON request is required.',
        invalidRequest: 'The request is invalid.',
        runNotFound: 'The run was not found.',
        endpointNotFound: 'The endpoint was not found.',
        settingsConflict: 'Settings changed in another page. Refresh and try again.',
        invalidPrompt: 'Enter a summary prompt of at most 50,000 characters.',
        absoluteWorkspace: 'The working directory must be an absolute path.',
        missingWorkspace: 'The working directory does not exist or is not a folder.',
        invalidLookback: 'Lookback must be between 0 and 60 minutes.',
        unauthorized: 'Access denied. Reopen DSH and try again.',
        unknownError: 'The request failed. Please try again.',
        networkError: 'Cannot connect to Reflex. Check that the plugin is running and try again.',
        setupTitle: 'Set up Reflex',
        setupOpen: 'Installation and permissions',
        setupIntro: 'Install the local helper to capture Teams captions. macOS will ask you to confirm signing and Accessibility access. Listening stays off until you enable Teams.',
        setupInstall: 'Install helper',
        setupRetry: 'Retry installation',
        setupLater: 'Later',
        setupClose: 'Done',
        setupIdle: 'Ready to install the helper on this Mac.',
        setupChecking: 'Checking your Mac…',
        setupSigning: 'Creating a local signing identity. Confirm the macOS prompt to continue.',
        setupBuilding: 'Building and installing the helper and built-in programs…',
        setupTools: 'Complete the Command Line Tools installation, then retry. Swift 6 or later is required; if tools are already installed, update Xcode.',
        setupAccess: 'Open Accessibility settings',
        setupPermission: 'Turn on DSH Reflex Helper in Accessibility. This window will update when permission is active.',
        setupReady: 'Helper ready. Turn Teams monitoring on from this plugin page when you’re ready.',
        settingsOpenFailed: 'Could not open System Settings. Try again or open Privacy & Security → Accessibility manually.',
        setupLogs: 'Installation details',
        helperConnecting: 'Helper is connecting. Wait a moment, then retry.',
        monitoringTitle: 'Teams monitoring',
        monitoringOn: 'Enabled',
        monitoringOff: 'Not enabled',
        monitoringPausedBadge: 'Paused globally',
        monitoringReady: 'Ready for your next Teams meeting.',
        monitoringMeeting: 'Meeting detected',
        monitoringWaiting: 'Meeting temporarily undetected',
        monitoringNeedsReview: 'The program changed since the last approval. Review its current details before enabling it again.',
        monitoringSuppressed: 'Capture was stopped for this meeting. Reattach starts a fresh capture record; it does not restore the previous one.',
        monitoringAttach: 'Resume capture for this meeting',
        monitoringAttachBusy: 'Reattaching…',
        monitoringAttachedNotice: 'Capture restarted for this meeting.',
        monitoringDisable: 'Turn off monitoring',
        monitoringDisableBusy: 'Turning off…',
        monitoringDisableHelp: 'Turns off future meeting detection and stops an active caption capture. Saved records remain.',
        monitoringDisabledNotice: 'Teams monitoring is off.',
        monitoringStarting: 'Starting Teams monitor…',
        monitoringWaitingForTeams: 'Enabled; waiting for Microsoft Teams to open.',
        monitoringBackoff: 'Restarting after a temporary failure…',
        monitoringFailed: 'Teams monitoring needs attention',
        monitoringUnknown: 'Monitoring status is unavailable.',
        monitoringUnavailable: 'Unknown',
        monitoringLoading: 'Checking monitoring status…',
        tabLoading: 'Loading…',
        retry: 'Retry',
        monitoringEnable: 'Enable Teams monitoring',
        monitoringEnableBusy: 'Enabling…',
        monitoringPermissionInfo: 'This local program watches Teams meeting windows and reads live-caption text. It does not record audio or video.',
        monitoringTrustInfo: 'Enabling trusts this installed native program and the access shown below.',
        monitoringApps: 'App',
        monitoringCapabilities: 'Access requested',
        monitoringActions: 'Actions',
        monitoringVersion: 'Program version',
        monitoringEvents: 'Events emitted',
        monitoringTasks: 'Tasks',
        monitoringNoActions: 'No actions',
        monitoringNoEvents: 'None',
        monitoringNoTasks: 'None',
        monitoringHelperMissing: 'Install the local helper before enabling monitoring.',
        monitoringHelperOffline: 'The local helper is disconnected. Reconnect DSH, then refresh.',
        monitoringAccessNeeded: 'Allow DSH Reflex Helper in macOS Accessibility settings first.',
        monitoringProgramMissing: 'The Teams monitor is not installed. Open Installation and permissions.',
        monitoringBinaryUnverified: 'The installed program could not be verified. Reinstall the local helper/program before enabling it.',
        monitoringGlobalPaused: 'All Reflex programs are paused.',
        monitoringResume: 'Resume all Reflex programs',
        monitoringResumeBusy: 'Resuming…',
        monitoringResumeHelp: 'Resumes all paused Reflex programs and run processing, not just Teams.',
        monitoringResumeRuns: 'Resume Reflex run processing',
        monitoringResumeRunsBusy: 'Resuming run processing…',
        monitoringResumeRunsHelp: 'Resumes run dispatch; programs like Teams continue running.',
        monitoringProcessingPaused: 'Reflex run processing is paused. Teams can still detect meetings.',
        monitoringRefresh: 'Refresh status',
        monitoringEnabledNotice: 'Teams monitoring is enabled.',
        monitoringResumedNotice: 'Reflex programs resumed.',
        reviewRequired: 'Review and approve the program access request first.',
        manifestChanged: 'The program access request changed. Refresh and review it again.',
        binaryIdentityUnavailable: 'The local program executable could not be verified. Reinstall the local helper/program and retry.',
        meetingNotAttachable: 'This meeting is no longer available to reattach. Refresh the status and try again.',
        staleMeeting: 'The meeting changed before reattachment. Refresh the status.',
        meetingNotDetected: 'Teams no longer detects this meeting. Restore its meeting window and try again.',
        teamsNotInstalled: 'Teams monitor is not installed.',
        scopeRead: 'Read accessibility text',
        scopePrepareWeb: 'Prepare WebView accessibility',
        scopePerform: 'Perform declared UI actions',
        monitoringTeamsApp: 'Microsoft Teams',

        // Navigation & standardization
        metaSummary: 'macOS UI event automation, ReflexKit monitors, rules, and Teams meeting summaries.',
        activationTitle: 'DSH Reflex is enabled',
        activationBody: 'Open the bundle page to install the macOS Accessibility helper, review and enable monitors, and configure rules or scenarios.',
        activationOpen: 'Open configuration',
        activationDismiss: 'Dismiss',
        tabScenarios: 'Scenarios',
        tabPrograms: 'Programs',
        tabRules: 'Rules',
        tabPluginConfig: 'Plugin settings',
        tabRunsControl: 'Runs & control',

        // Programs tab (all ReflexKit programs)
        programsTitle: 'Installed monitors (ReflexKit)',
        programsHelp: 'Manage every installed native program, review requested app permissions, and adjust live program parameters.',
        programsEmpty: 'No ReflexKit programs installed yet. Open Installation and permissions to build and install built-in programs.',
        programEnable: 'Enable program',
        programDisable: 'Turn off',
        programRestart: 'Restart program',
        programEnabledNotice: 'Program enabled.',
        programDisabledNotice: 'Program turned off.',
        programRestartedNotice: 'Program restart requested.',
        programNotInstalled: 'The selected program is not installed.',
        invalidProgramId: 'Invalid program id.',
        invalidProgramConfig: 'Invalid program configuration values.',
        programConfigTitle: 'Program configuration',
        programConfigHelp: 'Saved values override defaults and apply live to the helper without reinstalling.',
        programConfigSave: 'Save program config',
        programConfigReset: 'Reset overrides',
        programConfigSaved: 'Program configuration saved.',
        programConfigResetDone: 'Program overrides cleared.',
        programConfigEmpty: 'This program declares no configurable keys.',
        programJsonFallback: 'JSON value',
        programOverrideBadge: 'Overridden in profile',
        programLayerOverrideNote: 'Profile config layer also defines overrides.',
        programProcessInfo: 'Process',
        programRestarts: 'Restarts',
        programRequiredRule: 'Referenced by rules',
        programOptionalRule: 'Not referenced by active rules',
        programStringListHelp: 'One entry per line.',
        cfg_scanSec: 'Window scan interval (seconds)',
        cfg_leaveGraceSec: 'Leave grace period (seconds)',
        cfg_frozenAfterSec: 'Window frozen / stalled threshold (seconds)',
        cfg_captionPollMs: 'Caption poll interval (ms)',
        cfg_finalizeStableSec: 'Caption line finalize delay (seconds)',
        cfg_rewriteWindowSec: 'Re-rendered line merge window (seconds)',
        cfg_captionsMissingSec: 'Missing captions alert delay (seconds)',
        cfg_maxPartBytes: 'Max transcript part size (bytes)',
        cfg_anchorIds: 'Meeting anchor DOM ids',
        cfg_clockId: 'Meeting timer DOM id',
        cfg_captionEntryClass: 'Caption entry CSS class',
        cfg_captionPanelIds: 'Caption panel DOM ids',
        cfg_titleSuffix: 'Window title suffix',
        cfg_minStableSec: 'Minimum stable focus duration (seconds)',
        cfg_titleSuffixes: 'Browser window title suffixes',

        // Rules tab
        rulesTitle: 'Automation rules (rules.yaml)',
        rulesHelp: 'Inspect rule status, toggle individual rules, or edit and validate rules.yaml directly.',
        rulesFilePath: 'Rules file',
        rulesStateLabel: 'Status',
        rulesState_ok: 'Valid',
        rulesState_missing: 'File not created yet',
        rulesState_invalid: 'Invalid (keeping last valid rules)',
        rulesCount: 'Rules loaded',
        rulesListTitle: 'Configured rules',
        rulesNoList: 'No rules loaded yet.',
        rulesOnEvents: 'Events',
        rulesSteps: 'Steps',
        rulesToggleOn: 'Enabled',
        rulesToggleOff: 'Disabled',
        rulesYamlTitle: 'rules.yaml editor',
        rulesValidate: 'Validate YAML',
        rulesSave: 'Save & reload rules',
        rulesReload: 'Reload from disk',
        rulesInitDefault: 'Create default Teams rule',
        rulesValidNotice: 'YAML is valid.',
        rulesSavedNotice: 'Rules saved and reloaded.',
        rulesReloadedNotice: 'Rules reloaded from disk.',
        rulesCreatedNotice: 'Default rules.yaml created.',
        rulesToggledNotice: 'Rule updated.',
        invalidRules: 'Invalid rules.yaml.',
        rulesMissing: 'rules.yaml does not exist yet.',
        rulesAlreadyExists: 'rules.yaml already exists.',
        ruleNotFound: 'Rule was not found in rules.yaml.',
        rulesConflict: 'Rules changed on disk.',

        // Plugin Config (Cordis Config via ConfigEditor)
        pluginConfigTitle: 'Host plugin settings',
        pluginConfigHelp: 'Configure core DSH Reflex plugin options stored in the active profile cordis.patch.yml. Saving restarts the plugin cleanly with the new values.',
        pluginConfigReadonly: 'Editing profile configuration is unavailable in this host mode (configEditor not active).',
        pluginConfigPath: 'Profile patch file',
        pluginConfigSave: 'Save plugin settings',
        pluginConfigReset: 'Reset to defaults',
        pluginConfigSaved: 'Plugin settings saved to profile.',
        configEditorUnavailable: 'Profile config editor is unavailable in this host.',
        configEntryUnavailable: 'Plugin entry is not uniquely addressable in the active profile.',
        invalidPluginConfig: 'One or more plugin settings are invalid.',
        configOverridden: 'Cannot save: a higher configuration layer ($DSH_HOME/cordis.patch.yml or --patch) overrides this plugin configuration.',
        pc_autoLaunchHelper: 'Auto-launch local helper',
        pc_autoLaunchHelperHelp: 'Start DSH Reflex Helper.app automatically when the plugin loads.',
        pc_helperIdleExitSec: 'Helper idle exit (seconds)',
        pc_helperIdleExitSecHelp: 'Helper exits after this many idle seconds with no clients or tasks (0 disables idle exit).',
        pc_rulesFile: 'Rules file path',
        pc_rulesFileHelp: 'Path to rules.yaml. Leave empty for the default ($DSH_HOME/reflex/rules.yaml).',
        pc_workspacePath: 'Default DSH workspace path',
        pc_workspacePathHelp: 'Default workspace directory for DSH sessions. Leave empty for $DSH_HOME/reflex/data.',
        pc_allowedFileRoots: 'Allowed file roots',
        pc_allowedFileRootsHelp: 'One directory per line. Only files inside these roots can be passed in dsh.files. Leave empty for the reflex data dir.',
        pc_stopGraceSec: 'Task stop grace period (seconds)',
        pc_stopGraceSecHelp: 'Grace period for a program task to finish after a stop signal (minimum 1).',
        pc_defaultTaskTimeout: 'Default task timeout',
        pc_defaultTaskTimeoutHelp: 'Duration string such as 12h, 30m, 45s.',
        pc_defaultRunTimeout: 'Default external run timeout',
        pc_defaultRunTimeoutHelp: 'Duration string such as 5m, 30s.',
        pc_defaultDshTimeout: 'Default DSH step timeout',
        pc_defaultDshTimeoutHelp: 'Duration string such as 30m, 1h.',
        pc_retentionDays: 'Run & event log retention (days)',
        pc_retentionDaysHelp: 'Delete finished run records and event logs older than this many days (minimum 1).',

        // Runs & Control tab
        controlTitle: 'Plugin & helper control',
        controlLeader: 'Instance role',
        controlLeaderActive: 'Leader (active)',
        controlLeaderPassive: 'Passive',
        controlHelper: 'Helper status',
        controlAxTrusted: 'Accessibility',
        controlAxYes: 'Granted',
        controlAxNo: 'Not granted',
        controlOutbox: 'Outbox pending',
        controlPauseRuns: 'Pause run dispatch',
        controlPauseAll: 'Pause all (stop programs)',
        controlResume: 'Resume',
        controlRestartHelper: 'Restart helper',
        controlPausedNotice: 'Reflex paused.',
        controlHelperRestarted: 'Helper restart requested.',
        allRunsTitle: 'All runs',
        allRunsEmpty: 'No runs recorded yet.',
        cancelRun: 'Cancel run',
        runCancelledNotice: 'Cancellation requested.',
        yes: 'Yes',
        no: 'No',
      },
      zh: {
        scenarios: '触发场景',
        teams: 'Teams 会议',
        details: '执行详情',
        back: '← 返回',
        description: '会议开始时记录字幕，结束后自动交给 DSH 总结。',
        configure: '配置与执行记录 →',
        summarySettings: '总结设置',
        model: '自动任务模型',
        modelHelp: '保存后，自动任务使用此处选定的模型；修改 DSH 默认模型不会影响它。',
        modelUnavailable: '已保存的模型当前不在可用列表中，请恢复对应服务或选择其他模型。',
        modelsUnavailable: '部分模型服务加载失败，请刷新重试。',
        modelLoading: '正在加载模型…',
        reasoningEffort: '推理强度',
        reasoningEffortHelp: '自动总结任务的可选推理级别；默认留空即使用模型适配器默认值。',
        reasoningDefault: '适配器默认',
        archiveDirectory: '会议归档目录',
        archiveDirectoryHelp: '保存会议入口、纪要及程序生成的 transcript，使用绝对路径；留空关闭归档。',
        archiveGitPush: '自动提交并推送归档到 origin/main',
        archiveGitPushHelp: '纪要落盘后只提交本次会议的归档文件并推送到 origin/main。需配置归档目录，且所在 Git 仓库当前位于 main 分支。',
        invalidModel: '请选择有效的任务模型。',
        invalidArchiveDirectory: '归档目录必须是绝对路径或留空。',
        invalidArchiveGitPush: 'Git 自动推送开关必须是布尔值。',
        archiveGitRequiresDirectory: '开启 Git 自动推送前，请先配置会议归档目录。',
        prompt: '总结提示词',
        promptHelp: '控制 DSH 如何处理会议字幕。',
        workspace: '工作目录',
        workspaceHelp: 'DSH 总结会话使用的本机绝对路径。',
        lookback: '同名会议回看时间（分钟）',
        lookbackHelp: '模型会参考近期同名会议，判断是否需要合并；设为 0 则关闭。',
        save: '保存设置',
        saving: '正在保存…',
        saved: '设置已保存',
        history: '执行记录',
        refresh: '刷新',
        noRuns: '暂无会议执行记录。',
        transcript: '源字幕',
        gaps: '采集缺口',
        sentPrompt: '发送的提示词',
        summary: '纪要',
        raw: '原始日志',
        noCaptions: '没有可用字幕，未生成纪要。',
        collecting: '正在采集，暂时没有可显示的内容。',
        noContent: '没有可显示的内容。',
        speaker: '发言人',
        queued: '等待中',
        running: '进行中',
        succeeded: '已完成',
        failed: '失败',
        cancelled: '已取消',
        timed_out: '超时',
        requestTooLarge: '请求过大。',
        notLeader: '当前实例不是 Reflex 主实例。',
        jsonRequired: '需要 JSON 请求。',
        invalidRequest: '请求格式无效。',
        runNotFound: '记录不存在。',
        endpointNotFound: '接口不存在。',
        settingsConflict: '设置已在其他页面更改，请刷新后重试。',
        invalidPrompt: '请输入不超过 50000 字符的总结提示词。',
        absoluteWorkspace: '工作目录必须是绝对路径。',
        missingWorkspace: '工作目录不存在或不是文件夹。',
        invalidLookback: '回看时间必须是 0–60 分钟。',
        unauthorized: '无访问权限，请重新打开 DSH 后重试。',
        unknownError: '请求失败，请重试。',
        networkError: '无法连接 Reflex，请确认插件正在运行后重试。',
        setupTitle: '设置 Reflex',
        setupOpen: '安装与权限',
        setupIntro: '安装本机助手，用于采集 Teams 字幕。macOS 会要求确认签名和辅助功能权限；Teams 监听需要之后主动启用。',
        setupInstall: '安装本机助手',
        setupRetry: '重试安装',
        setupLater: '稍后设置',
        setupClose: '完成',
        setupIdle: '准备安装本机助手。',
        setupChecking: '正在检查运行环境…',
        setupSigning: '正在创建本机签名，请确认 macOS 弹出的提示。',
        setupBuilding: '正在编译并安装助手和内置程序…',
        setupTools: '请完成系统弹出的开发工具安装，再点击重试。需要 Swift 6 或更高版本；若工具已安装，请更新 Xcode。',
        setupAccess: '打开辅助功能设置',
        setupPermission: '请在辅助功能中打开 DSH Reflex Helper。授权生效后，这里会自动更新。',
        setupReady: '助手已就绪。准备好时，可直接在本插件页面开启 Teams 会议监测。',
        settingsOpenFailed: '无法打开系统设置，请重试或手动打开“隐私与安全性 → 辅助功能”。',
        setupLogs: '安装详情',
        helperConnecting: '助手正在连接，请稍候重试。',
        monitoringTitle: 'Teams 会议监测',
        monitoringOn: '已启用',
        monitoringOff: '未启用',
        monitoringPausedBadge: '全局暂停',
        monitoringReady: '已就绪，等待下一场 Teams 会议。',
        monitoringMeeting: '检测到会议',
        monitoringWaiting: '暂时无法检测会议',
        monitoringNeedsReview: '程序自上次授权后发生变化。重新启用前，请查看当前程序信息。',
        monitoringSuppressed: '这场会议的采集已被手动停止。重新挂接会开始一条新的采集记录，不会恢复旧记录。',
        monitoringAttach: '恢复这场会议的采集',
        monitoringAttachBusy: '正在重新挂接…',
        monitoringAttachedNotice: '已重新开始采集这场会议。',
        monitoringDisable: '关闭会议监测',
        monitoringDisableBusy: '正在关闭…',
        monitoringDisableHelp: '关闭后不再检测新会议，并会停止正在进行的字幕采集；已保存记录会保留。',
        monitoringDisabledNotice: 'Teams 会议监测已关闭。',
        monitoringStarting: '正在启动 Teams 监测…',
        monitoringWaitingForTeams: '已启用，等待打开 Teams。',
        monitoringBackoff: '遇到中断，正在重启…',
        monitoringFailed: 'Teams 监测程序需要处理',
        monitoringUnknown: '暂时无法读取监测状态。',
        monitoringUnavailable: '未知',
        monitoringLoading: '正在检查监测状态…',
        tabLoading: '正在加载…',
        retry: '重试',
        monitoringEnable: '开启 Teams 会议监测',
        monitoringEnableBusy: '正在开启…',
        monitoringPermissionInfo: '本机程序会监测 Teams 会议窗口并读取实时字幕文字；不会录音或录像。',
        monitoringTrustInfo: '启用即信任当前安装的本机程序及下列访问范围。',
        monitoringApps: '应用',
        monitoringCapabilities: '请求的访问能力',
        monitoringActions: '动作',
        monitoringVersion: '程序版本',
        monitoringEvents: '发出的事件',
        monitoringTasks: '任务',
        monitoringNoActions: '无动作',
        monitoringNoEvents: '无',
        monitoringNoTasks: '无',
        monitoringHelperMissing: '启用监测前请先安装本机助手。',
        monitoringHelperOffline: '本机助手未连接。重连 DSH 后再刷新。',
        monitoringAccessNeeded: '请先在 macOS“辅助功能”设置中允许 DSH Reflex Helper。',
        monitoringProgramMissing: '尚未安装 Teams 监测程序。请打开“安装与权限”。',
        monitoringBinaryUnverified: '无法验证已安装程序的身份。请重新安装本机助手/程序后再启用。',
        monitoringGlobalPaused: '所有 Reflex 程序已暂停。',
        monitoringResume: '恢复所有 Reflex 程序',
        monitoringResumeBusy: '正在恢复…',
        monitoringResumeHelp: '这会恢复所有已暂停的 Reflex 程序并继续任务处理，不仅影响 Teams。',
        monitoringResumeRuns: '恢复 Reflex 任务处理',
        monitoringResumeRunsBusy: '正在恢复任务处理…',
        monitoringResumeRunsHelp: '只恢复自动任务派发；Teams 等程序会继续保持运行。',
        monitoringProcessingPaused: 'Reflex 任务处理已暂停。Teams 仍可检测会议，但不会派发记录任务。',
        monitoringRefresh: '刷新状态',
        monitoringEnabledNotice: 'Teams 监测已开启。',
        monitoringResumedNotice: 'Reflex 程序已恢复。',
        reviewRequired: '请先查看并确认程序的访问申请。',
        manifestChanged: '程序访问申请已变化，请刷新后重新查看。',
        binaryIdentityUnavailable: '无法验证本机程序文件。请重新安装本机助手/程序后重试。',
        meetingNotAttachable: '这场会议已无法重新挂接，请刷新状态后重试。',
        staleMeeting: '重新挂接前会议状态已变化，请刷新状态。',
        meetingNotDetected: 'Teams 已无法检测到这场会议，请先恢复会议窗口后重试。',
        teamsNotInstalled: '未安装 Teams 监测程序。',
        scopeRead: '读取无障碍界面文字',
        scopePrepareWeb: '准备 WebView 无障碍树',
        scopePerform: '执行已声明的界面动作',
        monitoringTeamsApp: 'Microsoft Teams',

        metaSummary: 'macOS UI 事件自动化、ReflexKit 监测程序、规则引擎与 Teams 会议纪要。',
        activationTitle: 'DSH Reflex 已启用',
        activationBody: '打开插件详情页面即可安装 macOS 辅助功能助手、审阅并开启监测程序，以及配置规则和场景。',
        activationOpen: '打开配置',
        activationDismiss: '知道了',
        tabScenarios: '触发场景',
        tabPrograms: '监测程序',
        tabRules: '规则',
        tabPluginConfig: '插件设置',
        tabRunsControl: '运行与控制',

        programsTitle: '已安装的监测程序 (ReflexKit)',
        programsHelp: '管理所有已安装的本机程序、审阅应用权限申请，并实时调整程序参数。',
        programsEmpty: '尚未安装 ReflexKit 程序。请打开“安装与权限”编译并安装内置程序。',
        programEnable: '启用程序',
        programDisable: '停用程序',
        programRestart: '重启程序',
        programEnabledNotice: '程序已启用。',
        programDisabledNotice: '程序已停用。',
        programRestartedNotice: '已请求重启程序。',
        programNotInstalled: '所选程序未安装。',
        invalidProgramId: '程序 ID 格式无效。',
        invalidProgramConfig: '程序配置参数类型或格式无效。',
        programConfigTitle: '程序参数配置',
        programConfigHelp: '保存后会覆盖默认值，并立即下发到助手生效，无需重装程序。',
        programConfigSave: '保存程序配置',
        programConfigReset: '恢复默认',
        programConfigSaved: '程序配置已保存并生效。',
        programConfigResetDone: '已清除程序覆盖配置。',
        programConfigEmpty: '该程序未声明可配置参数。',
        programJsonFallback: 'JSON 值',
        programOverrideBadge: '已在 profile 中覆盖',
        programLayerOverrideNote: '当前 profile 配置层也包含程序覆盖项。',
        programProcessInfo: '进程信息',
        programRestarts: '重启次数',
        programRequiredRule: '已被规则引用',
        programOptionalRule: '未被启用规则引用',
        programStringListHelp: '每行填写一项。',
        cfg_scanSec: '窗口扫描间隔（秒）',
        cfg_leaveGraceSec: '离会宽限期（秒）',
        cfg_frozenAfterSec: '窗口冻结 / 停滞判定阈值（秒）',
        cfg_captionPollMs: '字幕轮询间隔（毫秒）',
        cfg_finalizeStableSec: '字幕行定稿稳定时间（秒）',
        cfg_rewriteWindowSec: '重渲染字幕行合并窗口（秒）',
        cfg_captionsMissingSec: '字幕缺失提醒延迟（秒）',
        cfg_maxPartBytes: '单分片最大字节数',
        cfg_anchorIds: '会议锚点 DOM ID',
        cfg_clockId: '会议计时器 DOM ID',
        cfg_captionEntryClass: '字幕行 CSS Class',
        cfg_captionPanelIds: '字幕面板 DOM ID',
        cfg_titleSuffix: '窗口标题后缀',
        cfg_minStableSec: '标签页聚焦最短稳定时间（秒）',
        cfg_titleSuffixes: '浏览器窗口标题后缀',

        rulesTitle: '自动化规则 (rules.yaml)',
        rulesHelp: '查看规则加载状态、开关单条规则，或直接编辑并校验 rules.yaml。',
        rulesFilePath: '规则文件路径',
        rulesStateLabel: '状态',
        rulesState_ok: '有效',
        rulesState_missing: '文件尚未创建',
        rulesState_invalid: '无效（仍沿用上一份有效规则）',
        rulesCount: '已加载规则数',
        rulesListTitle: '规则列表',
        rulesNoList: '当前暂无已加载规则。',
        rulesOnEvents: '监听事件',
        rulesSteps: '执行步骤',
        rulesToggleOn: '已启用',
        rulesToggleOff: '已禁用',
        rulesYamlTitle: 'rules.yaml 编辑器',
        rulesValidate: '校验 YAML',
        rulesSave: '保存并重载规则',
        rulesReload: '从磁盘重载',
        rulesInitDefault: '创建默认 Teams 规则',
        rulesValidNotice: 'YAML 校验通过。',
        rulesSavedNotice: '规则已保存并重新加载。',
        rulesReloadedNotice: '已从磁盘重新加载规则。',
        rulesCreatedNotice: '已创建默认 rules.yaml。',
        rulesToggledNotice: '规则状态已更新。',
        invalidRules: 'rules.yaml 校验未通过。',
        rulesMissing: 'rules.yaml 尚未创建。',
        rulesAlreadyExists: 'rules.yaml 已存在。',
        ruleNotFound: '在 rules.yaml 中未找到该规则。',
        rulesConflict: '磁盘上的规则文件已变更。',

        pluginConfigTitle: '宿主插件设置',
        pluginConfigHelp: '配置保存在当前 profile cordis.patch.yml 中的核心插件参数。保存后会自动重载插件使新配置生效。',
        pluginConfigReadonly: '当前宿主模式不支持在 UI 中修改 profile 配置（configEditor 不可用）。',
        pluginConfigPath: 'Profile 补丁文件',
        pluginConfigSave: '保存插件设置',
        pluginConfigReset: '恢复默认设置',
        pluginConfigSaved: '插件设置已保存到 profile 并生效。',
        configEditorUnavailable: '当前宿主环境未启用 profile 配置编辑器。',
        configEntryUnavailable: '当前 profile 中无法唯一定位插件配置条目。',
        invalidPluginConfig: '部分插件设置无效，请检查数值和时长格式。',
        configOverridden: '无法保存：更高层配置（$DSH_HOME/cordis.patch.yml 或 --patch）覆盖了该插件配置。',
        pc_autoLaunchHelper: '自动启动本机助手',
        pc_autoLaunchHelperHelp: '插件加载时自动启动 DSH Reflex Helper.app。',
        pc_helperIdleExitSec: '助手空闲退出时间（秒）',
        pc_helperIdleExitSecHelp: '无客户端且无任务时，等待多少秒后自动退出助手（设为 0 则不自动退出）。',
        pc_rulesFile: '规则文件路径',
        pc_rulesFileHelp: 'rules.yaml 路径，留空使用默认路径（$DSH_HOME/reflex/rules.yaml）。',
        pc_workspacePath: '默认 DSH 工作目录',
        pc_workspacePathHelp: 'Reflex 启动 DSH 会话的默认工作目录，留空使用 $DSH_HOME/reflex/data。',
        pc_allowedFileRoots: '允许引用的文件根目录',
        pc_allowedFileRootsHelp: '每行一个目录；只有这些目录内的文件可传给 dsh.files，留空默认使用 reflex data 目录。',
        pc_stopGraceSec: '任务停止宽限期（秒）',
        pc_stopGraceSecHelp: '发送停止信号后等待程序任务收尾的时间（最小 1 秒）。',
        pc_defaultTaskTimeout: '默认 task 步骤超时',
        pc_defaultTaskTimeoutHelp: '时长格式，例如 12h、30m、45s。',
        pc_defaultRunTimeout: '默认外部 run 步骤超时',
        pc_defaultRunTimeoutHelp: '时长格式，例如 5m、30s。',
        pc_defaultDshTimeout: '默认 DSH 会话超时',
        pc_defaultDshTimeoutHelp: '时长格式，例如 30m、1h。',
        pc_retentionDays: '运行记录与事件日志保留天数',
        pc_retentionDaysHelp: '自动清理超过该天数的已完成记录和事件日志（最小 1 天）。',

        controlTitle: '插件与助手控制',
        controlLeader: '实例角色',
        controlLeaderActive: '主实例（Active）',
        controlLeaderPassive: '被动实例（Passive）',
        controlHelper: '助手连接',
        controlAxTrusted: '辅助功能权限',
        controlAxYes: '已授权',
        controlAxNo: '未授权',
        controlOutbox: '发件箱待确认',
        controlPauseRuns: '暂停派发新任务',
        controlPauseAll: '全局暂停（停用所有程序）',
        controlResume: '恢复运行',
        controlRestartHelper: '重启助手',
        controlPausedNotice: 'Reflex 已暂停。',
        controlHelperRestarted: '已请求重启本机助手。',
        allRunsTitle: '全部执行记录',
        allRunsEmpty: '暂无执行记录。',
        cancelRun: '取消运行',
        runCancelledNotice: '已请求取消该运行。',
        yes: '是',
        no: '否',
      },
    }

    let openSetup = () => {}
    let locale
    const subscribeLocale = fn => locale.subscribe(fn)
    const localeSnapshot = () => locale.getSnapshot()

    const api = async (path, options) => {
      for (let attempt = 0; ; attempt++) {
        let res
        try { res = await fetch('/dsh-reflex/api' + path, options) } catch (_) { throw new Error('networkError') }
        let data = null
        let rawText = ''
        try {
          if (typeof res.text === 'function') {
            rawText = await res.text()
            data = rawText ? JSON.parse(rawText) : null
          } else {
            data = await res.json()
          }
        } catch (_) {
          data = null
        }
        if (!res.ok) {
          if ((options?.method || 'GET').toUpperCase() === 'GET' && res.status === 503 && data?.code === 'notLeader' && attempt < 4) {
            await new Promise(resolve => setTimeout(resolve, 500))
            continue
          }
          const known = data && typeof data.code === 'string' && Object.hasOwn(dictionaries.en, data.code)
          const code = known ? data.code : (res.status === 401 || res.status === 403 ? 'unauthorized' : 'unknownError')
          const err = new Error(code)
          if (Array.isArray(data?.errors)) err.details = data.errors
          if (!known && code === 'unknownError') {
            const detail = (typeof data?.error === 'string' && data.error.trim()) || rawText.trim().slice(0, 200) || (res.status ? `HTTP ${res.status}` : '')
            if (detail) err.detail = detail
          }
          throw err
        }
        if (data === null) {
          const err = new Error('unknownError')
          err.detail = 'Empty or invalid JSON response'
          throw err
        }
        return data
      }
    }

    function installOnboarding() {
      if (typeof document === 'undefined') return () => {}
      let stopped = false, timer, dialog, current, shown = false, inFlight = false, requestError = ''
      const text = key => (dictionaries[locale.getSnapshot().active.startsWith('zh') ? 'zh' : 'en'][key] || dictionaries.en[key] || key)
      const post = action => api('/setup/' + action, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
      const style = document.createElement('style')
      style.textContent = '.reflex-setup { box-sizing:border-box; width:min(520px,calc(100vw - 32px)); max-height:calc(100dvh - 48px); overflow:auto; padding:24px; border:1px solid var(--dsw-alias-border-l2); border-radius:14px; background:var(--dsw-alias-bg-base,Canvas); color:var(--dsw-alias-label-primary,CanvasText); font:13px/1.6 system-ui; } .reflex-setup::backdrop { background:rgb(0 0 0 / .4); } .reflex-setup h2 { margin:0 0 12px; font-size:18px; } .reflex-setup button { font:inherit; padding:8px 14px; border-radius:8px; border:1px solid var(--dsw-alias-border-l2); color:inherit; background:transparent; cursor:pointer; } .reflex-setup button:focus-visible { outline:2px solid currentColor; outline-offset:3px; } .reflex-setup button:disabled { opacity:.6; cursor:wait; } .reflex-setup pre { white-space:pre-wrap; overflow-wrap:anywhere; max-height:180px; overflow:auto; font-size:12px; }'
      document.head.append(style)
      const dismiss = async () => { if (dialog) dialog.close(); await post('dismiss').catch(() => {}) }
      const show = () => {
        if (!dialog) {
          dialog = document.createElement('dialog')
          dialog.className = 'reflex-setup'
          dialog.setAttribute('aria-labelledby', 'reflex-setup-title')
          dialog.setAttribute('data-window-drag-exclude', '')
          const title = document.createElement('h2'); title.id = 'reflex-setup-title'; title.textContent = text('setupTitle')
          const intro = document.createElement('p'); intro.textContent = text('setupIntro')
          const message = document.createElement('p'); message.dataset.part = 'message'; message.setAttribute('role', 'status'); message.setAttribute('aria-live', 'polite')
          const error = document.createElement('p'); error.dataset.part = 'error'; error.setAttribute('role', 'alert')
          const details = document.createElement('details'), summary = document.createElement('summary'), logs = document.createElement('pre')
          summary.textContent = text('setupLogs'); logs.dataset.part = 'logs'; details.append(summary, logs)
          const actions = document.createElement('div'); Object.assign(actions.style, { display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '8px', marginTop: '20px' })
          const later = document.createElement('button'); later.dataset.part = 'later'; later.addEventListener('click', () => { void dismiss() })
          const primary = document.createElement('button'); primary.dataset.part = 'primary'
          primary.addEventListener('click', async () => {
            if (inFlight) return
            inFlight = true; requestError = ''; primary.disabled = true; error.textContent = ''
            try {
              const action = current?.installed && !['failed', 'tools'].includes(current?.phase) ? 'access' : 'install'
              const result = await post(action)
              if (action === 'install') current = { ...current, ...result }
              await refresh()
            } catch (e) { requestError = e.message }
            finally { inFlight = false; if (dialog?.open) render() }
          })
          actions.append(later, primary); dialog.append(title, intro, message, error, details, actions); document.body.append(dialog)
          dialog.addEventListener('cancel', e => { e.preventDefault(); void dismiss() })
        }
        shown = true; render(); if (!dialog.open) dialog.showModal()
      }
      const render = () => {
        if (!dialog) return
        if (!current) {
          dialog.querySelector('[data-part="message"]').textContent = text('setupChecking')
          dialog.querySelector('[data-part="error"]').textContent = requestError ? text(requestError) : ''
          dialog.querySelector('[data-part="primary"]').disabled = true
          dialog.querySelector('[data-part="primary"]').textContent = text('setupChecking')
          dialog.querySelector('[data-part="later"]').textContent = text('setupLater')
          return
        }
        const busy = ['checking', 'signing', 'building'].includes(current.phase)
        const ready = current.helper?.axTrusted && current.phase !== 'failed'
        const key = ready ? 'setupReady' : ({ checking: 'setupChecking', signing: 'setupSigning', building: 'setupBuilding', tools: 'setupTools' })[current.phase] || (current.installed ? 'setupPermission' : 'setupIdle')
        dialog.querySelector('[data-part="message"]').textContent = text(key)
        dialog.querySelector('[data-part="logs"]').textContent = current.log || ''
        dialog.querySelector('[data-part="error"]').textContent = current.error || (requestError ? text(requestError) : '')
        const primary = dialog.querySelector('[data-part="primary"]')
        primary.disabled = busy || inFlight
        primary.textContent = text(busy ? ({ checking: 'setupChecking', signing: 'setupChecking', building: 'setupBuilding' })[current.phase] : current.phase === 'failed' || current.phase === 'tools' ? 'setupRetry' : current.installed ? 'setupAccess' : 'setupInstall')
        dialog.querySelector('[data-part="later"]').textContent = text(ready ? 'setupClose' : 'setupLater')
      }
      const refresh = async () => {
        try {
          const next = await api('/setup')
          if (stopped) return
          current = next
          if (!shown && !current.dismissed && current.platform === 'darwin' && (!current.installed || current.helper?.axTrusted === false)) show()
          render()
        } catch (e) { requestError ||= e.message; if (!stopped) render() }
      }
      const tick = async () => { await refresh(); if (!stopped) timer = setTimeout(tick, dialog?.open ? 2000 : 10000) }
      openSetup = () => { show(); void refresh() }
      void tick()
      return () => { stopped = true; clearTimeout(timer); dialog?.remove(); style.remove(); openSetup = () => {} }
    }

    // Scoped CSS using host --dsw-alias-* theme tokens (no external ui-primitives imports).
    const SCOPED_CSS = `
      .reflex-root { margin: 0 0 32px; max-width: 760px; font-size: 13px; line-height: 1.5; color: var(--dsw-alias-label-primary, CanvasText); }
      .reflex-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; font: inherit; font-weight: 500; border-radius: 8px; padding: 6px 12px; border: 1px solid var(--dsw-alias-border-l2, #d0d7de); background: transparent; color: var(--dsw-alias-label-primary, CanvasText); cursor: pointer; transition: background-color .15s, border-color .15s, opacity .15s; }
      .reflex-btn-sm { padding: 5px 10px; font-size: 12px; line-height: 18px; }
      .reflex-btn-primary { background: var(--dsw-alias-brand-primary, var(--dsw-alias-label-primary, #1f8a70)); border-color: transparent; color: var(--dsw-alias-label-inverse, #ffffff); }
      .reflex-btn-outline { background: var(--dsw-alias-bg-base, transparent); }
      .reflex-btn-ghost { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary, GrayText); }
      .reflex-btn-ghost[aria-pressed="true"] { color: var(--dsw-alias-label-primary, CanvasText); background: var(--dsw-alias-bg-secondary, rgb(127 127 127 / .1)); }
      .reflex-btn:hover:not(:disabled) { opacity: .88; }
      .reflex-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, currentColor); outline-offset: 2px; }
      .reflex-btn:disabled { opacity: .5; cursor: not-allowed; }
      .reflex-input, .reflex-select, .reflex-textarea { display: block; box-sizing: border-box; width: 100%; border: 1px solid var(--dsw-alias-border-l2, #d0d7de); border-radius: 8px; padding: 8px 10px; margin-top: 6px; background: var(--dsw-alias-bg-base, Canvas); color: var(--dsw-alias-label-primary, CanvasText); font: inherit; line-height: 1.5; }
      .reflex-input:focus-visible, .reflex-select:focus-visible, .reflex-textarea:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, currentColor); outline-offset: 1px; }
      .reflex-number { width: 112px; }
      .reflex-textarea { min-height: 140px; resize: vertical; }
      .reflex-code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }
      .reflex-card { margin: 16px 0 20px; padding: 16px; border: 1px solid var(--dsw-alias-border-l2, #d0d7de); border-radius: 12px; background: var(--dsw-alias-bg-base, Canvas); }
      .reflex-muted { color: var(--dsw-alias-label-secondary, GrayText); font-size: 12px; line-height: 18px; }
      .reflex-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin: 14px 0 18px; padding-bottom: 10px; border-bottom: 0.5px solid var(--dsw-alias-border-l2, #d0d7de); }
      .reflex-tab { border: 1px solid transparent; border-radius: 8px; padding: 6px 11px; background: transparent; color: var(--dsw-alias-label-secondary, GrayText); font: inherit; font-weight: 500; cursor: pointer; }
      .reflex-tab[aria-selected="true"] { background: var(--dsw-alias-bg-secondary, rgb(127 127 127 / .12)); border-color: var(--dsw-alias-border-l2, #d0d7de); color: var(--dsw-alias-label-primary, CanvasText); }
      .reflex-badge { display: inline-flex; align-items: center; border: 1px solid var(--dsw-alias-border-l2, #d0d7de); border-radius: 999px; padding: 2px 8px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary, GrayText); }
      .reflex-row-btn { width: 100%; display: flex; justify-content: space-between; gap: 16px; align-items: center; text-align: start; background: transparent; color: inherit; border: 0; border-bottom: 0.5px solid var(--dsw-alias-border-l2, #d0d7de); padding: 11px 2px; cursor: pointer; font: inherit; }
      .reflex-switch { position: relative; display: inline-flex; align-items: center; width: 34px; height: 20px; border-radius: 999px; border: 1px solid var(--dsw-alias-border-l2, #d0d7de); background: var(--dsw-alias-bg-secondary, rgb(127 127 127 / .2)); cursor: pointer; padding: 2px; transition: background-color .15s; flex-shrink: 0; }
      .reflex-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary, #1f8a70); border-color: transparent; }
      .reflex-switch-knob { width: 14px; height: 14px; border-radius: 50%; background: var(--dsw-alias-bg-base, #ffffff); transition: transform .15s; }
      .reflex-switch[aria-checked="true"] .reflex-switch-knob { transform: translateX(14px); }
      .reflex-switch:disabled { opacity: .5; cursor: not-allowed; }
      .reflex-kv { display: grid; grid-template-columns: minmax(96px, 140px) minmax(0, 1fr); gap: 6px 12px; margin: 8px 0 0; }
      .reflex-kv dt { color: var(--dsw-alias-label-secondary, GrayText); font-size: 12px; }
      .reflex-kv dd { margin: 0; overflow-wrap: anywhere; }
      .reflex-field { display: block; margin: 16px 0; font-size: 13px; font-weight: 500; }
      .reflex-toggle-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin: 16px 0; }
      .reflex-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 12px; }
      .reflex-pre { white-space: pre-wrap; overflow-wrap: anywhere; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; max-height: 440px; overflow: auto; padding: 10px; border-radius: 8px; background: var(--dsw-alias-bg-secondary, rgb(127 127 127 / .06)); border: 0.5px solid var(--dsw-alias-border-l2, #d0d7de); }
    `

    function ReflexButton({ variant = 'outline', size = 'sm', className = '', children, ...rest }) {
      const cls = ['reflex-btn', `reflex-btn-${variant}`, `reflex-btn-${size}`, className].filter(Boolean).join(' ')
      return h('button', { type: 'button', className: cls, ...rest }, children)
    }

    function ReflexSwitch({ checked, disabled, onChange, label }) {
      return h('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': Boolean(checked),
        'aria-label': label,
        disabled,
        className: 'reflex-switch',
        onClick: () => { if (!disabled) onChange(!checked) },
      }, h('span', { className: 'reflex-switch-knob' }))
    }

    function formatCapability(id, t) {
      if (id === 'read') return t('scopeRead')
      if (id === 'prepareWeb') return t('scopePrepareWeb')
      if (id === 'perform') return t('scopePerform')
      return id
    }

    function formatAppName(id, t) {
      if (id === 'com.microsoft.teams2') return t('monitoringTeamsApp')
      return id
    }

    function renderLoadFallback(t, loadError, onRetry) {
      if (!loadError) return h('p', { className: 'reflex-muted' }, t('tabLoading'))
      const message = loadError.detail ? `${t(loadError.code)} (${loadError.detail})` : t(loadError.code)
      return h('div', { className: 'reflex-card' },
        h('p', { role: 'alert', style: { margin: 0, color: 'var(--dsw-alias-state-error-primary, #b42318)', whiteSpace: 'pre-wrap' } }, message),
        h('div', { className: 'reflex-actions' },
          h(ReflexButton, { variant: 'outline', onClick: () => void onRetry() }, t('retry'))))
    }

    function PluginConfigPanel({ t, onNotice, onError }) {
      const [data, setData] = useState(null)
      const [draft, setDraft] = useState(null)
      const [saving, setSaving] = useState(false)
      const [loadError, setLoadError] = useState(null)

      const load = async () => {
        setLoadError(null)
        try {
          const next = await api('/plugin-config')
          setData(next)
          setDraft({
            ...next.values,
            allowedFileRootsText: Array.isArray(next.values?.allowedFileRoots) ? next.values.allowedFileRoots.join('\n') : '',
          })
          onError('')
        } catch (e) {
          setLoadError({ code: e.message, detail: e.detail || '' })
          if (data) onError(e.message, e.detail || '')
          else onError('')
        }
      }

      useEffect(() => { void load() }, [])

      if (!data || !draft) return renderLoadFallback(t, loadError, load)

      const defaults = data.defaults || {}
      const readOnly = !data.editable
      const save = async () => {
        setSaving(true); onError(''); onNotice('')
        try {
          const payload = {
            autoLaunchHelper: Boolean(draft.autoLaunchHelper),
            helperIdleExitSec: Number(draft.helperIdleExitSec),
            rulesFile: String(draft.rulesFile || ''),
            workspacePath: String(draft.workspacePath || ''),
            allowedFileRoots: String(draft.allowedFileRootsText || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean),
            stopGraceSec: Number(draft.stopGraceSec),
            defaultTaskTimeout: String(draft.defaultTaskTimeout || ''),
            defaultRunTimeout: String(draft.defaultRunTimeout || ''),
            defaultDshTimeout: String(draft.defaultDshTimeout || ''),
            retentionDays: Number(draft.retentionDays),
          }
          const updated = await api('/plugin-config', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) })
          setData(updated)
          setDraft({
            ...updated.values,
            allowedFileRootsText: Array.isArray(updated.values?.allowedFileRoots) ? updated.values.allowedFileRoots.join('\n') : '',
          })
          onNotice('pluginConfigSaved')
        } catch (e) { onError(e.message, e.detail || '') }
        finally { setSaving(false) }
      }

      const resetDefaults = () => {
        setDraft({
          ...defaults,
          rulesFile: '',
          workspacePath: '',
          allowedFileRootsText: '',
        })
      }

      const numField = (key, min) => h('label', { className: 'reflex-field' },
        t(`pc_${key}`),
        h('span', { className: 'reflex-muted', style: { display: 'block', fontWeight: 400, marginTop: 4 } }, t(`pc_${key}Help`)),
        h('input', {
          className: 'reflex-input reflex-number', type: 'number', min, disabled: readOnly || saving,
          value: draft[key] ?? '',
          onChange: e => setDraft({ ...draft, [key]: Number(e.target.value) }),
        }))

      const textField = (key, placeholder = '') => h('label', { className: 'reflex-field' },
        t(`pc_${key}`),
        h('span', { className: 'reflex-muted', style: { display: 'block', fontWeight: 400, marginTop: 4 } }, t(`pc_${key}Help`)),
        h('input', {
          className: 'reflex-input reflex-code', type: 'text', disabled: readOnly || saving, placeholder,
          value: draft[key] ?? '',
          onChange: e => setDraft({ ...draft, [key]: e.target.value }),
        }))

      return h('div', { className: 'reflex-card' },
        h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('pluginConfigTitle')),
        h('p', { className: 'reflex-muted', style: { margin: '6px 0 0' } }, t('pluginConfigHelp')),
        data.documentPath && h('p', { className: 'reflex-muted reflex-code', style: { margin: '6px 0 0' } }, `${t('pluginConfigPath')}: ${data.documentPath}`),
        readOnly && h('p', { role: 'status', className: 'reflex-muted', style: { margin: '8px 0 0' } }, t(data.reason || 'pluginConfigReadonly')),
        h('div', { className: 'reflex-toggle-row' },
          h('div', null,
            h('div', { style: { fontWeight: 500 } }, t('pc_autoLaunchHelper')),
            h('div', { className: 'reflex-muted', style: { marginTop: 4 } }, t('pc_autoLaunchHelperHelp'))),
          h(ReflexSwitch, {
            checked: Boolean(draft.autoLaunchHelper), disabled: readOnly || saving, label: t('pc_autoLaunchHelper'),
            onChange: v => setDraft({ ...draft, autoLaunchHelper: v }),
          })),
        numField('helperIdleExitSec', 0),
        textField('rulesFile', defaults.rulesFile || ''),
        textField('workspacePath', defaults.workspacePath || ''),
        h('label', { className: 'reflex-field' },
          t('pc_allowedFileRoots'),
          h('span', { className: 'reflex-muted', style: { display: 'block', fontWeight: 400, marginTop: 4 } }, t('pc_allowedFileRootsHelp')),
          h('textarea', {
            className: 'reflex-textarea reflex-code', style: { minHeight: 84 }, disabled: readOnly || saving,
            placeholder: Array.isArray(defaults.allowedFileRoots) ? defaults.allowedFileRoots.join('\n') : '',
            value: draft.allowedFileRootsText ?? '',
            onChange: e => setDraft({ ...draft, allowedFileRootsText: e.target.value }),
          })),
        numField('stopGraceSec', 1),
        textField('defaultTaskTimeout', '12h'),
        textField('defaultRunTimeout', '5m'),
        textField('defaultDshTimeout', '30m'),
        numField('retentionDays', 1),
        h('div', { className: 'reflex-actions' },
          h(ReflexButton, { variant: 'primary', disabled: readOnly || saving, onClick: save }, saving ? t('saving') : t('pluginConfigSave')),
          h(ReflexButton, { variant: 'outline', disabled: readOnly || saving, onClick: resetDefaults }, t('pluginConfigReset')),
          h(ReflexButton, { variant: 'ghost', disabled: saving, onClick: load }, t('refresh'))))
    }

    function ProgramConfigEditor({ program, t, onSave, onReset, busy }) {
      const defaults = program.configDefaults || {}
      const overrides = program.configOverrides || {}
      const effective = program.configEffective || {}
      const keys = Array.from(new Set([...Object.keys(defaults), ...Object.keys(overrides), ...Object.keys(program.configSaved || {})]))
      const [draft, setDraft] = useState({})
      const [jsonText, setJsonText] = useState({})

      useEffect(() => {
        const nextDraft = {}, nextJson = {}
        for (const k of keys) {
          const val = Object.hasOwn(effective, k) ? effective[k] : defaults[k]
          const base = Object.hasOwn(defaults, k) ? defaults[k] : val
          if (Array.isArray(base) && base.every(x => typeof x === 'string')) {
            nextDraft[k] = Array.isArray(val) ? val.join('\n') : ''
          } else if (typeof base === 'boolean' || typeof base === 'number' || typeof base === 'string') {
            nextDraft[k] = val
          } else {
            nextJson[k] = JSON.stringify(val ?? null, null, 2)
          }
        }
        setDraft(nextDraft); setJsonText(nextJson)
      }, [program.id, JSON.stringify(effective)])

      if (keys.length === 0) return h('p', { className: 'reflex-muted' }, t('programConfigEmpty'))

      const submit = () => {
        const out = {}
        for (const k of keys) {
          const base = Object.hasOwn(defaults, k) ? defaults[k] : effective[k]
          if (Array.isArray(base) && base.every(x => typeof x === 'string')) {
            out[k] = String(draft[k] ?? '').split(/\r?\n/).map(s => s.trim()).filter(Boolean)
          } else if (typeof base === 'boolean') {
            out[k] = Boolean(draft[k])
          } else if (typeof base === 'number') {
            out[k] = Number(draft[k])
          } else if (typeof base === 'string') {
            out[k] = String(draft[k] ?? '')
          } else {
            try { out[k] = JSON.parse(jsonText[k] || 'null') } catch (_) { out[k] = effective[k] }
          }
        }
        void onSave(program.id, out)
      }

      const labelFor = key => {
        const tk = `cfg_${key}`
        return dictionaries.en[tk] ? `${t(tk)} (${key})` : key
      }

      return h('div', { style: { marginTop: 14, paddingTop: 14, borderTop: '0.5px solid var(--dsw-alias-border-l2, #d0d7de)' } },
        h('strong', { style: { fontSize: 13, fontWeight: 500 } }, t('programConfigTitle')),
        h('p', { className: 'reflex-muted', style: { margin: '4px 0 8px' } }, t('programConfigHelp')),
        Object.keys(overrides).length > 0 && h('p', { className: 'reflex-muted', style: { margin: '0 0 8px' } }, t('programLayerOverrideNote')),
        ...keys.map(k => {
          const base = Object.hasOwn(defaults, k) ? defaults[k] : effective[k]
          if (typeof base === 'boolean') {
            return h('div', { key: k, className: 'reflex-toggle-row' },
              h('div', { style: { fontWeight: 500 } }, labelFor(k)),
              h(ReflexSwitch, { checked: Boolean(draft[k]), disabled: busy, label: k, onChange: v => setDraft({ ...draft, [k]: v }) }))
          }
          if (typeof base === 'number') {
            return h('label', { key: k, className: 'reflex-field' }, labelFor(k),
              h('input', { className: 'reflex-input reflex-number', type: 'number', step: 'any', disabled: busy, value: draft[k] ?? 0, onChange: e => setDraft({ ...draft, [k]: Number(e.target.value) }) }))
          }
          if (typeof base === 'string') {
            return h('label', { key: k, className: 'reflex-field' }, labelFor(k),
              h('input', { className: 'reflex-input reflex-code', type: 'text', disabled: busy, value: draft[k] ?? '', onChange: e => setDraft({ ...draft, [k]: e.target.value }) }))
          }
          if (Array.isArray(base) && base.every(x => typeof x === 'string')) {
            return h('label', { key: k, className: 'reflex-field' }, labelFor(k),
              h('span', { className: 'reflex-muted', style: { display: 'block', fontWeight: 400, marginTop: 4 } }, t('programStringListHelp')),
              h('textarea', { className: 'reflex-textarea reflex-code', style: { minHeight: 84 }, disabled: busy, value: draft[k] ?? '', onChange: e => setDraft({ ...draft, [k]: e.target.value }) }))
          }
          return h('label', { key: k, className: 'reflex-field' }, `${labelFor(k)} (${t('programJsonFallback')})`,
            h('textarea', { className: 'reflex-textarea reflex-code', style: { minHeight: 84 }, disabled: busy, value: jsonText[k] ?? '', onChange: e => setJsonText({ ...jsonText, [k]: e.target.value }) }))
        }),
        h('div', { className: 'reflex-actions' },
          h(ReflexButton, { variant: 'primary', disabled: busy, onClick: submit }, t('programConfigSave')),
          Object.keys(program.configSaved || {}).length > 0 && h(ReflexButton, { variant: 'outline', disabled: busy, onClick: () => void onReset(program.id) }, t('programConfigReset'))))
    }

    function ProgramsPanel({ t, onNotice, onError }) {
      const [snapshot, setSnapshot] = useState(null)
      const [busyId, setBusyId] = useState('')
      const [expandedId, setExpandedId] = useState('')
      const [loadError, setLoadError] = useState(null)

      const load = async () => {
        setLoadError(null)
        try {
          setSnapshot(await api('/programs'))
          onError('')
        } catch (e) {
          setLoadError({ code: e.message, detail: e.detail || '' })
          if (snapshot) onError(e.message, e.detail || '')
          else onError('')
        }
      }
      useEffect(() => { void load() }, [])

      const runAction = async (id, fn, noticeKey) => {
        setBusyId(id); onError(''); onNotice('')
        try {
          await fn()
          await load()
          if (noticeKey) onNotice(noticeKey)
        } catch (e) { onError(e.message, e.detail || '') }
        finally { setBusyId('') }
      }

      if (!snapshot) return renderLoadFallback(t, loadError, load)
      const programs = snapshot.programs || []
      const helper = snapshot.helper || {}

      return h(Fragment, null,
        h('div', { className: 'reflex-card' },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' } },
            h('div', null,
              h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('programsTitle')),
              h('p', { className: 'reflex-muted', style: { margin: '4px 0 0' } }, t('programsHelp'))),
            h(ReflexButton, { variant: 'ghost', onClick: load }, t('refresh')))),
        programs.length === 0 && h('p', { className: 'reflex-muted' }, t('programsEmpty')),
        ...programs.map(p => {
          const busy = busyId === p.id
          const canEnable = helper.installed && helper.connected && helper.axTrusted && p.binaryIdentityVerified && !p.enabled && !snapshot.pausedAll
          const isOpen = expandedId === p.id
          const badge = snapshot.pausedAll ? t('monitoringPausedBadge') : p.enabled ? t('monitoringOn') : t('monitoringOff')
          return h('section', { key: p.id, className: 'reflex-card' },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' } },
              h('div', null,
                h('strong', { style: { fontSize: 14, fontWeight: 500 } }, p.id),
                p.version && h('span', { className: 'reflex-muted', style: { marginLeft: 8 } }, `v${p.version}`)),
              h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
                h('span', { className: 'reflex-badge' }, p.required ? t('programRequiredRule') : t('programOptionalRule')),
                h('span', { className: 'reflex-badge' }, badge))),
            p.description && h('p', { className: 'reflex-muted', style: { margin: '6px 0 0' } }, p.description),
            p.lastError && h('p', { role: 'alert', className: 'reflex-muted', style: { margin: '6px 0 0' } }, String(p.lastError)),
            h('dl', { className: 'reflex-kv' },
              h('dt', null, t('monitoringApps')), h('dd', null, (p.apps || []).map(id => formatAppName(id, t)).join(' · ') || '—'),
              h('dt', null, t('monitoringCapabilities')), h('dd', null, (p.capabilities || []).map(id => formatCapability(id, t)).join(' · ') || '—'),
              h('dt', null, t('monitoringEvents')), h('dd', null, (p.emits || []).join(' · ') || t('monitoringNoEvents')),
              h('dt', null, t('monitoringTasks')), h('dd', null, (p.tasks || []).join(' · ') || t('monitoringNoTasks')),
              h('dt', null, t('monitoringActions')), h('dd', null, p.actions?.length ? p.actions.map(a => `${a.id} · ${a.description}`).join('；') : t('monitoringNoActions')),
              p.process?.pid && h(Fragment, null,
                h('dt', null, t('programProcessInfo')),
                h('dd', null, `pid ${p.process.pid} · ${p.process.rssBytes ? `${(p.process.rssBytes / 1048576).toFixed(1)} MB` : '—'}${p.restarts ? ` · ${t('programRestarts')}: ${p.restarts}` : ''}`))),
            h('div', { className: 'reflex-actions' },
              canEnable && h(ReflexButton, {
                variant: 'primary', disabled: busy || !p.fingerprint,
                onClick: () => runAction(p.id, () => api(`/programs/${encodeURIComponent(p.id)}/enable`, {
                  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reviewed: true, fingerprint: p.fingerprint }),
                }), 'programEnabledNotice'),
              }, t('programEnable')),
              p.enabled && h(ReflexButton, {
                variant: 'outline', disabled: busy,
                onClick: () => runAction(p.id, () => api(`/programs/${encodeURIComponent(p.id)}/disable`, {
                  method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
                }), 'programDisabledNotice'),
              }, t('programDisable')),
              p.enabled && h(ReflexButton, {
                variant: 'outline', disabled: busy,
                onClick: () => runAction(p.id, () => api(`/programs/${encodeURIComponent(p.id)}/restart`, {
                  method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
                }), 'programRestartedNotice'),
              }, t('programRestart')),
              h(ReflexButton, {
                variant: 'ghost',
                onClick: () => setExpandedId(isOpen ? '' : p.id),
              }, t('programConfigTitle'))),
            isOpen && h(ProgramConfigEditor, {
              program: p, t, busy,
              onSave: (id, config) => runAction(id, () => api(`/programs/${encodeURIComponent(id)}/config`, {
                method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ config }),
              }), 'programConfigSaved'),
              onReset: id => runAction(id, () => api(`/programs/${encodeURIComponent(id)}/config/reset`, {
                method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
              }), 'programConfigResetDone'),
            }))
        }))
    }

    function RulesPanel({ t, onNotice, onError }) {
      const [data, setData] = useState(null)
      const [yamlText, setYamlText] = useState('')
      const [busy, setBusy] = useState(false)
      const [validationErrors, setValidationErrors] = useState([])
      const [loadError, setLoadError] = useState(null)

      const applyResponse = next => {
        setData(next)
        setYamlText(next.yaml || '')
        setValidationErrors(next.status?.errors || [])
      }

      const load = async () => {
        setLoadError(null)
        try {
          applyResponse(await api('/rules'))
          onError('')
        } catch (e) {
          setLoadError({ code: e.message, detail: e.detail || '' })
          if (data) onError(e.message, e.detail || '')
          else onError('')
        }
      }
      useEffect(() => { void load() }, [])

      const validate = async () => {
        setBusy(true); onError(''); onNotice('')
        try {
          const res = await api('/rules/validate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ yaml: yamlText }) })
          if (res.valid) { setValidationErrors([]); onNotice('rulesValidNotice') }
          else { setValidationErrors(res.errors || []); onError('invalidRules') }
        } catch (e) { onError(e.message, e.detail || '') }
        finally { setBusy(false) }
      }

      const save = async () => {
        setBusy(true); onError(''); onNotice('')
        try {
          const next = await api('/rules', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ yaml: yamlText }) })
          applyResponse(next); onNotice('rulesSavedNotice')
        } catch (e) {
          if (Array.isArray(e.details)) setValidationErrors(e.details)
          onError(e.message, e.detail || '')
        } finally { setBusy(false) }
      }

      const toggleRule = async (ruleId, enabled) => {
        setBusy(true); onError(''); onNotice('')
        try {
          const next = await api('/rules/toggle', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ruleId, enabled }) })
          applyResponse(next); onNotice('rulesToggledNotice')
        } catch (e) { onError(e.message, e.detail || '') }
        finally { setBusy(false) }
      }

      const reload = async () => {
        setBusy(true); onError(''); onNotice('')
        try { applyResponse(await api('/rules/reload', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })); onNotice('rulesReloadedNotice') }
        catch (e) { onError(e.message, e.detail || '') }
        finally { setBusy(false) }
      }

      const initDefault = async () => {
        setBusy(true); onError(''); onNotice('')
        try { applyResponse(await api('/rules/init-default', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })); onNotice('rulesCreatedNotice') }
        catch (e) { onError(e.message, e.detail || '') }
        finally { setBusy(false) }
      }

      if (!data) return renderLoadFallback(t, loadError, load)
      const status = data.status || {}
      const rules = data.rules || []

      return h(Fragment, null,
        h('div', { className: 'reflex-card' },
          h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('rulesTitle')),
          h('p', { className: 'reflex-muted', style: { margin: '4px 0 10px' } }, t('rulesHelp')),
          h('dl', { className: 'reflex-kv' },
            h('dt', null, t('rulesFilePath')), h('dd', { className: 'reflex-code' }, status.file || '—'),
            h('dt', null, t('rulesStateLabel')), h('dd', null, t(`rulesState_${status.state || 'missing'}`)),
            h('dt', null, t('rulesCount')), h('dd', null, String(status.ruleCount ?? rules.length))),
          status.state === 'missing' && h('div', { className: 'reflex-actions' },
            h(ReflexButton, { variant: 'primary', disabled: busy, onClick: initDefault }, t('rulesInitDefault')))),
        h('div', { className: 'reflex-card' },
          h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('rulesListTitle')),
          rules.length === 0 ? h('p', { className: 'reflex-muted', style: { margin: '8px 0 0' } }, t('rulesNoList'))
            : rules.map(rule => h('div', { key: rule.id, style: { padding: '12px 0', borderBottom: '0.5px solid var(--dsw-alias-border-l2, #d0d7de)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 } },
              h('div', null,
                h('strong', { className: 'reflex-code', style: { fontWeight: 500 } }, rule.id),
                h('div', { className: 'reflex-muted', style: { marginTop: 4 } }, `${t('rulesOnEvents')}: ${(rule.on || []).join(', ')} · ${t('rulesSteps')}: ${(rule.steps || []).map(s => `${s.id}(${s.kind})`).join(' → ')}`)),
              h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                h('span', { className: 'reflex-muted' }, t(rule.enabled ? 'rulesToggleOn' : 'rulesToggleOff')),
                h(ReflexSwitch, { checked: Boolean(rule.enabled), disabled: busy || status.state === 'missing', label: rule.id, onChange: val => void toggleRule(rule.id, val) }))))),
        h('div', { className: 'reflex-card' },
          h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('rulesYamlTitle')),
          validationErrors.length > 0 && h('pre', { role: 'alert', className: 'reflex-pre', style: { color: 'var(--dsw-alias-state-error-primary, #b42318)', marginTop: 10 } }, validationErrors.join('\n')),
          h('textarea', {
            className: 'reflex-textarea reflex-code', style: { minHeight: 260, marginTop: 10 }, disabled: busy,
            value: yamlText, onChange: e => setYamlText(e.target.value),
          }),
          h('div', { className: 'reflex-actions' },
            h(ReflexButton, { variant: 'primary', disabled: busy, onClick: save }, t('rulesSave')),
            h(ReflexButton, { variant: 'outline', disabled: busy, onClick: validate }, t('rulesValidate')),
            h(ReflexButton, { variant: 'ghost', disabled: busy, onClick: reload }, t('rulesReload')))))
    }

    function RunsControlPanel({ t, formatDate, statusText, onNotice, onError, onOpenRun }) {
      const [statusData, setStatusData] = useState(null)
      const [runs, setRuns] = useState([])
      const [busy, setBusy] = useState(false)
      const [loadError, setLoadError] = useState(null)

      const load = async () => {
        setLoadError(null)
        try {
          const [s, r] = await Promise.all([api('/status'), api('/all-runs')])
          setStatusData(s)
          setRuns(r.runs || [])
          onError('')
        } catch (e) {
          setLoadError({ code: e.message, detail: e.detail || '' })
          if (statusData) onError(e.message, e.detail || '')
          else onError('')
        }
      }
      useEffect(() => { void load() }, [])

      const doAction = async (path, body, noticeKey) => {
        setBusy(true); onError(''); onNotice('')
        try {
          await api(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
          await load()
          if (noticeKey) onNotice(noticeKey)
        } catch (e) { onError(e.message, e.detail || '') }
        finally { setBusy(false) }
      }

      if (!statusData) return renderLoadFallback(t, loadError, load)
      const plugin = statusData.plugin || {}
      const helper = statusData.helper?.helper || null
      const outbox = statusData.helper?.outbox || null

      return h(Fragment, null,
        h('div', { className: 'reflex-card' },
          h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('controlTitle')),
          h('dl', { className: 'reflex-kv' },
            h('dt', null, t('controlLeader')), h('dd', null, plugin.leader?.state === 'leader' ? t('controlLeaderActive') : `${t('controlLeaderPassive')} (${plugin.leader?.reason || ''})`),
            h('dt', null, t('controlHelper')), h('dd', null, helper ? `v${helper.version} · pid ${helper.pid} · ${Math.round((helper.rssBytes || 0) / 1048576)} MB` : (statusData.supervisor?.state || '—')),
            h('dt', null, t('controlAxTrusted')), h('dd', null, helper ? (helper.axTrusted ? t('controlAxYes') : t('controlAxNo')) : '—'),
            outbox && h(Fragment, null, h('dt', null, t('controlOutbox')), h('dd', null, String(outbox.depth ?? 0)))),
          h('div', { className: 'reflex-actions' },
            !(plugin.paused || plugin.pausedAll) && h(ReflexButton, { variant: 'outline', disabled: busy, onClick: () => void doAction('/pause', { all: false }, 'controlPausedNotice') }, t('controlPauseRuns')),
            !plugin.pausedAll && h(ReflexButton, { variant: 'outline', disabled: busy, onClick: () => void doAction('/pause', { all: true }, 'controlPausedNotice') }, t('controlPauseAll')),
            (plugin.paused || plugin.pausedAll) && h(ReflexButton, { variant: 'primary', disabled: busy, onClick: () => void doAction('/resume', {}, 'monitoringResumedNotice') }, t('controlResume')),
            h(ReflexButton, { variant: 'outline', disabled: busy, onClick: () => void doAction('/helper/restart', {}, 'controlHelperRestarted') }, t('controlRestartHelper')),
            h(ReflexButton, { variant: 'ghost', disabled: busy, onClick: load }, t('refresh')))),
        h('div', { className: 'reflex-card' },
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
            h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('allRunsTitle')),
            h(ReflexButton, { variant: 'ghost', onClick: load }, t('refresh'))),
          runs.length === 0 ? h('p', { className: 'reflex-muted', style: { margin: '8px 0 0' } }, t('allRunsEmpty'))
            : runs.map(r => h('div', { key: r.runId, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderBottom: '0.5px solid var(--dsw-alias-border-l2, #d0d7de)', padding: '8px 0' } },
              h('button', { type: 'button', className: 'reflex-row-btn', style: { borderBottom: 0, padding: '4px 2px', flex: 1 }, onClick: () => onOpenRun(r.runId, '/all-runs/') },
                h('span', null, `${r.ruleId} · ${String(r.title || r.eventType)} · ${formatDate(r.createdAt)}`),
                h('span', { className: 'reflex-muted' }, statusText(r.status))),
              ['running', 'queued'].includes(r.status) && h(ReflexButton, {
                variant: 'outline', disabled: busy,
                onClick: () => void doAction(`/runs/${r.runId}/cancel`, {}, 'runCancelledNotice'),
              }, t('cancelRun'))))))
    }

    function App({ t }) {
      const language = useSyncExternalStore(subscribeLocale, localeSnapshot, localeSnapshot).active
      const formatDate = value => { try { return new Date(value).toLocaleString(language === 'zh' ? 'zh-CN' : language) } catch (_) { return new Date(value).toLocaleString('en') } }
      const statusText = value => ['queued', 'running', 'succeeded', 'failed', 'cancelled', 'timed_out'].includes(value) ? t(value) : value

      const [activeTab, setActiveTab] = useState('scenarios')
      const [page, setPage] = useState('scenarios')
      const [settings, setSettings] = useState(null)
      const [revision, setRevision] = useState('')
      const [runs, setRuns] = useState([])
      const [detail, setDetail] = useState(null)
      const [detailBase, setDetailBase] = useState('/runs/')
      const [tab, setTab] = useState('transcript')
      const [error, setError] = useState('')
      const [errorDetail, setErrorDetail] = useState('')
      const [notice, setNotice] = useState('')
      const setErr = (code, detail = '') => { setError(code || ''); setErrorDetail(code && detail ? detail : '') }
      const [models, setModels] = useState([])
      const [modelWarning, setModelWarning] = useState(false)
      const [reasoningInfo, setReasoningInfo] = useState(null)
      const [saving, setSaving] = useState(false)
      const [monitoring, setMonitoring] = useState(null)
      const [monitoringError, setMonitoringError] = useState('')
      const [monitorBusy, setMonitorBusy] = useState(false)
      const [monitorBusyAction, setMonitorBusyAction] = useState('')

      const refresh = async () => {
        try {
          const [s, r, catalog, monitorResult] = await Promise.all([
            api('/settings'),
            api('/runs'),
            api('/models').catch(() => null),
            api('/programs/teams').then(data => ({ data })).catch(err => ({ error: err })),
          ])
          setModels(catalog?.models || [])
          setModelWarning(!catalog || catalog.unavailableProviders?.length > 0)
          setSettings({ ...s.settings, model: s.settings.model || catalog?.current || null })
          setRevision(s.revision)
          setRuns(r.runs)
          setMonitoring(monitorResult.data || null)
          setMonitoringError(monitorResult.error?.message || '')
          setErr('')
        } catch (e) { setErr(e.message, e.detail || '') }
      }

      useEffect(() => { void refresh() }, [])
      useEffect(() => {
        let stopped = false
        const poll = () => {
          void api('/programs/teams').then(value => { if (!stopped) { setMonitoring(value); setMonitoringError('') } }).catch(err => { if (!stopped) setMonitoringError(err.message) })
        }
        const id = setInterval(poll, 4000)
        return () => { stopped = true; clearInterval(id) }
      }, [])

      useEffect(() => {
        const provider = settings?.model?.provider, model = settings?.model?.model
        if (!provider || !model) { setReasoningInfo(null); return }
        let cancelled = false
        void api(`/models/reasoning?provider=${encodeURIComponent(provider)}&model=${encodeURIComponent(model)}`)
          .then(res => { if (!cancelled) setReasoningInfo(res?.reasoning || null) })
          .catch(() => { if (!cancelled) setReasoningInfo(null) })
        return () => { cancelled = true }
      }, [settings?.model?.provider, settings?.model?.model])

      useEffect(() => {
        if (page !== 'detail' || !detail || !['running', 'queued'].includes(detail.run.status)) return
        const id = setInterval(() => api(detailBase + detail.run.runId).then(setDetail).catch(e => setErr(e.message, e.detail || '')), 3000)
        return () => clearInterval(id)
      }, [page, detailBase, detail && detail.run.runId, detail && detail.run.status])

      async function save() {
        setSaving(true)
        try {
          const data = await api('/settings', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ settings, revision }) })
          setSettings(data.settings); setRevision(data.revision); setNotice('saved'); setErr('')
        } catch (e) { setErr(e.message, e.detail || ''); setNotice('') }
        finally { setSaving(false) }
      }
      async function open(id, base = '/runs/') {
        try { setDetail(await api(base + id)); setDetailBase(base); setPage('detail'); setTab('transcript'); setErr(''); setNotice('') }
        catch (e) { setErr(e.message, e.detail || '') }
      }
      async function refreshMonitoring() {
        try { setMonitoring(await api('/programs/teams')); setMonitoringError(''); setErr('') }
        catch (e) { setMonitoringError(e.message) }
      }
      async function enableMonitoring() {
        const fingerprint = monitoring?.program?.fingerprint
        if (!fingerprint || monitorBusy) return
        setMonitorBusy(true); setMonitorBusyAction('enable'); setErr(''); setNotice('')
        try { const data = await api('/programs/teams/enable', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ reviewed: true, fingerprint }) }); setMonitoring(data); setMonitoringError(''); setNotice('monitoringEnabledNotice') }
        catch (e) { setErr(e.message, e.detail || ''); if (e.message === 'manifestChanged') void refreshMonitoring() }
        finally { setMonitorBusy(false); setMonitorBusyAction('') }
      }
      async function resumeReflex() {
        if (monitorBusy) return
        setMonitorBusy(true); setMonitorBusyAction('resume'); setErr(''); setNotice('')
        try { setMonitoring(await api('/resume', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })); setMonitoringError(''); setNotice('monitoringResumedNotice') }
        catch (e) { setErr(e.message, e.detail || '') }
        finally { setMonitorBusy(false); setMonitorBusyAction('') }
      }
      async function disableMonitoring() {
        if (monitorBusy) return
        setMonitorBusy(true); setMonitorBusyAction('disable'); setErr(''); setNotice('')
        try { setMonitoring(await api('/programs/teams/disable', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })); setMonitoringError(''); setNotice('monitoringDisabledNotice') }
        catch (e) { setErr(e.message, e.detail || '') }
        finally { setMonitorBusy(false); setMonitorBusyAction('') }
      }
      async function reattachMeeting() {
        const correlationId = monitoring?.program?.status?.attachCorrelationId
        if (monitorBusy || typeof correlationId !== 'string') return
        setMonitorBusy(true); setMonitorBusyAction('attach'); setErr(''); setNotice('')
        try { setMonitoring(await api('/programs/teams/attach', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ correlationId }) })); setMonitoringError(''); setNotice('monitoringAttachedNotice') }
        catch (e) { setErr(e.message, e.detail || ''); if (e.message === 'meetingNotAttachable' || e.message === 'staleMeeting') void refreshMonitoring() }
        finally { setMonitorBusy(false); setMonitorBusyAction('') }
      }

      const title = page === 'detail' ? t('details') : page === 'teams' ? t('teams') : t('scenarios')
      const field = (name, label, help, type) => h('label', { className: 'reflex-field' },
        label,
        h('span', { className: 'reflex-muted', style: { display: 'block', fontWeight: 400, marginTop: 4 } }, help),
        type === 'textarea'
          ? h('textarea', { className: 'reflex-textarea', value: settings[name] ?? '', onChange: e => setSettings({ ...settings, [name]: e.target.value }) })
          : h('input', {
            className: type === 'number' ? 'reflex-input reflex-number' : 'reflex-input',
            type: type || 'text', min: type === 'number' ? 0 : undefined, max: type === 'number' ? 60 : undefined,
            value: settings[name] ?? '',
            onChange: e => setSettings({ ...settings, [name]: type === 'number' ? Number(e.target.value) : e.target.value }),
          }))

      const modelKey = model => model ? JSON.stringify([model.provider, model.model]) : ''
      const choices = [...models]
      if (settings?.model && !choices.some(m => modelKey(m) === modelKey(settings.model))) choices.unshift({ ...settings.model, name: settings.model.model })
      const modelField = settings && h('label', { className: 'reflex-field' }, t('model'),
        h('span', { className: 'reflex-muted', style: { display: 'block', fontWeight: 400, marginTop: 4 } }, t('modelHelp')),
        h('select', {
          className: 'reflex-select', value: modelKey(settings.model),
          onChange: e => { const [provider, model] = JSON.parse(e.target.value); setSettings({ ...settings, model: { provider, model } }) },
        },
        !settings.model && h('option', { value: '', disabled: true }, t('modelLoading')),
        ...choices.map(m => h('option', { key: modelKey(m), value: modelKey(m) }, `${m.name} · ${m.provider}`))),
        settings.model && !models.some(m => modelKey(m) === modelKey(settings.model)) && h('span', { className: 'reflex-muted', style: { display: 'block', marginTop: 4 }, role: 'status' }, t('modelUnavailable')),
        modelWarning && h('span', { className: 'reflex-muted', style: { display: 'block', marginTop: 4 }, role: 'status' }, t('modelsUnavailable')))

      const effortChoices = reasoningInfo?.efforts || []
      const currentEffort = settings?.model?.reasoningEffort || ''
      const reasoningField = settings?.model && (effortChoices.length > 0 || currentEffort) && h('label', { className: 'reflex-field' },
        t('reasoningEffort'),
        h('span', { className: 'reflex-muted', style: { display: 'block', fontWeight: 400, marginTop: 4 } }, t('reasoningEffortHelp')),
        h('select', {
          className: 'reflex-select', value: currentEffort,
          onChange: e => {
            const val = e.target.value
            const nextModel = { provider: settings.model.provider, model: settings.model.model, ...(val ? { reasoningEffort: val } : {}) }
            setSettings({ ...settings, model: nextModel })
          },
        },
        h('option', { value: '' }, t('reasoningDefault')),
        ...effortChoices.map(ef => h('option', { key: ef.id, value: ef.id }, ef.name)),
        currentEffort && !effortChoices.some(ef => ef.id === currentEffort) && h('option', { value: currentEffort }, currentEffort)))

      const monitorProgram = monitoring?.program, monitorHelper = monitoring?.helper, monitorState = monitorProgram?.status || {}
      const resumesAll = monitoring?.pausedAll === true
      let monitorMessage = monitoringError ? t(monitoringError) : t('monitoringLoading')
      if (monitoring) {
        if (!monitorHelper?.installed) monitorMessage = t('monitoringHelperMissing')
        else if (!monitorHelper?.connected) monitorMessage = t('monitoringHelperOffline')
        else if (!monitorHelper?.axTrusted) monitorMessage = t('monitoringAccessNeeded')
        else if (!monitorProgram?.installed) monitorMessage = t('monitoringProgramMissing')
        else if (monitoring.pausedAll) monitorMessage = t('monitoringGlobalPaused')
        else if (monitorProgram.state === 'failed') monitorMessage = t('monitoringFailed')
        else if (monitorProgram.state === 'starting') monitorMessage = t('monitoringStarting')
        else if (monitorProgram.state === 'backoff') monitorMessage = t('monitoringBackoff')
        else if (!monitorProgram.binaryIdentityVerified) monitorMessage = t('monitoringBinaryUnverified')
        else if (monitorProgram.needsConfirm) monitorMessage = t('monitoringNeedsReview')
        else if (monitorProgram.enabled && monitorState.meeting === 'suppressed') monitorMessage = t('monitoringSuppressed')
        else if (monitorProgram.enabled && monitorState.meeting === 'in_meeting') monitorMessage = `${t('monitoringMeeting')}: ${monitorState.title || t('teams')}`
        else if (monitorProgram.enabled && monitorState.meeting === 'leave_pending') monitorMessage = t('monitoringWaiting')
        else if (monitorProgram.enabled && monitorProgram.state === 'running') monitorMessage = t('monitoringReady')
        else if (monitorProgram.enabled && monitorProgram.state === 'idle') monitorMessage = t('monitoringWaitingForTeams')
        else if (monitorProgram.enabled) monitorMessage = t('monitoringStarting')
        else monitorMessage = t('monitoringOff')
      }
      const monitorBadge = !monitoring ? t('monitoringUnavailable') : monitoring.pausedAll ? t('monitoringPausedBadge') : monitorProgram?.enabled ? t('monitoringOn') : t('monitoringOff')
      const showAccess = monitorProgram?.installed && (!monitorProgram.enabled || monitorProgram.needsConfirm)
      const appNames = (monitorProgram?.apps || []).map(id => formatAppName(id, t)).join(' · ')
      const capabilityNames = (monitorProgram?.capabilities || []).map(id => formatCapability(id, t)).join(' · ')
      const requestedActions = monitorProgram?.actions?.length ? monitorProgram.actions.map(action => `${action.id} · ${action.description}`).join('；') : t('monitoringNoActions')
      const emittedEvents = (monitorProgram?.emits || []).join(' · ') || t('monitoringNoEvents')
      const availableTasks = (monitorProgram?.tasks || []).join(' · ') || t('monitoringNoTasks')
      const canEnableMonitoring = !monitoringError && !resumesAll && monitorHelper?.installed && monitorHelper.connected && monitorHelper.axTrusted && monitorProgram?.installed && monitorProgram.binaryIdentityVerified && !monitorProgram.enabled
      const canReattachMeeting = !monitoringError && !resumesAll && monitorHelper?.connected && monitorHelper.axTrusted && monitorProgram?.enabled && monitorState.meeting === 'suppressed' && monitorState.attachSupported === true

      const monitorActions = []
      if (monitoring?.paused || monitoring?.pausedAll) monitorActions.push(h(ReflexButton, { key: 'resume', variant: 'primary', disabled: monitorBusy, onClick: resumeReflex, title: t(resumesAll ? 'monitoringResumeHelp' : 'monitoringResumeRunsHelp') }, monitorBusy && monitorBusyAction === 'resume' ? t(resumesAll ? 'monitoringResumeBusy' : 'monitoringResumeRunsBusy') : t(resumesAll ? 'monitoringResume' : 'monitoringResumeRuns')))
      if (canReattachMeeting) monitorActions.push(h(ReflexButton, { key: 'attach', variant: 'primary', disabled: monitorBusy, onClick: reattachMeeting }, monitorBusy && monitorBusyAction === 'attach' ? t('monitoringAttachBusy') : t('monitoringAttach')))
      if (canEnableMonitoring) monitorActions.push(h(ReflexButton, { key: 'enable', variant: 'primary', disabled: monitorBusy || !monitorProgram.fingerprint, onClick: enableMonitoring }, monitorBusy && monitorBusyAction === 'enable' ? t('monitoringEnableBusy') : t('monitoringEnable')))
      if (monitorProgram?.enabled) monitorActions.push(h(ReflexButton, { key: 'disable', variant: 'outline', disabled: monitorBusy, onClick: disableMonitoring, title: t('monitoringDisableHelp'), 'aria-describedby': 'monitoring-disable-help' }, monitorBusy && monitorBusyAction === 'disable' ? t('monitoringDisableBusy') : t('monitoringDisable')))

      const monitoringPanel = h('section', { className: 'reflex-card' },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' } },
          h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('monitoringTitle')),
          h('span', { role: 'status', 'aria-live': 'polite', className: 'reflex-badge' }, monitorBadge)),
        h('p', { role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', style: { margin: '8px 0 0', fontSize: 13 } }, monitorMessage),
        monitoringError && monitoring && h('p', { role: 'alert', className: 'reflex-muted', style: { margin: '6px 0 0' } }, t(monitoringError)),
        monitorProgram?.lastError && h('p', { role: 'alert', className: 'reflex-muted', style: { margin: '6px 0 0', overflowWrap: 'anywhere' } }, String(monitorProgram.lastError)),
        monitoring?.pausedAll && h('p', { role: 'note', className: 'reflex-muted', style: { margin: '6px 0 0' } }, t('monitoringResumeHelp')),
        monitoring?.paused && !monitoring?.pausedAll && h('p', { role: 'note', className: 'reflex-muted', style: { margin: '6px 0 0' } }, t('monitoringProcessingPaused'), ' ', t('monitoringResumeRunsHelp')),
        monitorProgram?.enabled && h('p', { id: 'monitoring-disable-help', role: 'note', className: 'reflex-muted', style: { margin: '6px 0 0' } }, t('monitoringDisableHelp')),
        showAccess && h('div', { style: { marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--dsw-alias-border-l2, #d0d7de)' } },
          h('p', { className: 'reflex-muted', style: { margin: '0 0 8px' } }, t('monitoringPermissionInfo')),
          h('dl', { className: 'reflex-kv' },
            h('dt', null, t('monitoringVersion')), h('dd', null, monitorProgram.version || '—'),
            h('dt', null, t('monitoringApps')), h('dd', null, appNames || '—'),
            h('dt', null, t('monitoringCapabilities')), h('dd', null, capabilityNames || '—'),
            h('dt', null, t('monitoringEvents')), h('dd', null, emittedEvents),
            h('dt', null, t('monitoringTasks')), h('dd', null, availableTasks),
            h('dt', null, t('monitoringActions')), h('dd', null, requestedActions)),
          h('p', { className: 'reflex-muted', style: { margin: '8px 0 0' } }, t('monitoringTrustInfo'))),
        h('div', { className: 'reflex-actions' }, ...monitorActions,
          h(ReflexButton, { variant: 'ghost', disabled: monitorBusy, onClick: refreshMonitoring }, t('monitoringRefresh'))))

      const record = detail && detail.run, contents = detail && detail.contents
      const live = contents && contents.live
      let liveText = live || ''
      try { const data = JSON.parse(live); const lines = data.capture?.assembler?.lines || []; liveText = lines.map(line => `${line.speaker || t('speaker')}：${line.text || ''}`).join('\n') } catch (_) {}
      const content = contents && ({ transcript: contents.transcript || liveText, gaps: contents.gaps, prompt: contents.prompt, summary: contents.summary, raw: contents.raw })[tab]

      const tabs = [
        ['scenarios', 'tabScenarios'],
        ['programs', 'tabPrograms'],
        ['rules', 'tabRules'],
        ['plugin-config', 'tabPluginConfig'],
        ['runs-control', 'tabRunsControl'],
      ]

      return h('section', { className: 'reflex-root' },
        h('style', null, SCOPED_CSS),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 } },
          page !== 'scenarios' && h(ReflexButton, { variant: 'ghost', onClick: () => { setPage(page === 'detail' && activeTab === 'scenarios' ? 'teams' : 'scenarios'); setErr(''); void refresh() } }, t('back')),
          h('h2', { style: { margin: 0, fontSize: 14, lineHeight: '20px', fontWeight: 500 } }, title)),
        error && h('p', { role: 'alert', style: { color: 'var(--dsw-alias-state-error-primary, #b42318)', whiteSpace: 'pre-wrap' } }, errorDetail ? `${t(error)} (${errorDetail})` : t(error)),
        notice && h('p', { role: 'status', className: 'reflex-muted' }, t(notice)),
        h(ReflexButton, { variant: 'outline', onClick: () => openSetup() }, t('setupOpen')),
        page === 'scenarios' && h('div', { className: 'reflex-tabs', role: 'tablist' },
          ...tabs.map(([id, labelKey]) => h('button', {
            key: id, type: 'button', role: 'tab', 'aria-selected': activeTab === id, className: 'reflex-tab',
            onClick: () => { setActiveTab(id); setErr(''); setNotice('') },
          }, t(labelKey)))),
        page === 'scenarios' && activeTab === 'scenarios' && h(Fragment, null,
          monitoringPanel,
          h('div', { className: 'reflex-card' },
            h('strong', { style: { fontSize: 13, fontWeight: 500 } }, t('teams')),
            h('p', { className: 'reflex-muted', style: { margin: '4px 0 12px' } }, t('description')),
            h(ReflexButton, { variant: 'outline', onClick: () => { setPage('teams'); setNotice('') } }, t('configure')))),
        page === 'scenarios' && activeTab === 'programs' && h(ProgramsPanel, { t, onNotice: setNotice, onError: setErr }),
        page === 'scenarios' && activeTab === 'rules' && h(RulesPanel, { t, onNotice: setNotice, onError: setErr }),
        page === 'scenarios' && activeTab === 'plugin-config' && h(PluginConfigPanel, { t, onNotice: setNotice, onError: setErr }),
        page === 'scenarios' && activeTab === 'runs-control' && h(RunsControlPanel, { t, formatDate, statusText, onNotice: setNotice, onError: setErr, onOpenRun: open }),
        page === 'teams' && settings && h(Fragment, null,
          monitoringPanel,
          h('div', { className: 'reflex-card' },
            h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('summarySettings')),
            modelField,
            reasoningField,
            field('prompt', t('prompt'), t('promptHelp'), 'textarea'),
            field('workspace', t('workspace'), t('workspaceHelp')),
            field('lookbackMinutes', t('lookback'), t('lookbackHelp'), 'number'),
            field('archiveDirectory', t('archiveDirectory'), t('archiveDirectoryHelp')),
            h('div', { className: 'reflex-toggle-row' },
              h('div', null,
                h('div', { style: { fontWeight: 500 } }, t('archiveGitPush')),
                h('div', { className: 'reflex-muted', style: { marginTop: 4 } }, t('archiveGitPushHelp'))),
              h(ReflexSwitch, {
                checked: Boolean(settings.archiveGitPush), disabled: saving || !settings.archiveDirectory, label: t('archiveGitPush'),
                onChange: val => setSettings({ ...settings, archiveGitPush: val }),
              })),
            h(ReflexButton, { variant: 'primary', disabled: saving || !settings.model, onClick: save }, saving ? t('saving') : t('save'))),
          h('div', { className: 'reflex-card' },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
              h('h3', { style: { margin: 0, fontSize: 14, fontWeight: 500 } }, t('history')),
              h(ReflexButton, { variant: 'ghost', onClick: refresh }, t('refresh'))),
            runs.length === 0 ? h('p', { className: 'reflex-muted' }, t('noRuns'))
              : runs.map(r => h('button', { key: r.runId, type: 'button', className: 'reflex-row-btn', onClick: () => open(r.runId, '/runs/') },
                h('span', null, String(r.title || t('teams')), ' · ', formatDate(r.createdAt)),
                h('span', { className: 'reflex-muted' }, statusText(r.status)))))),
        page === 'detail' && record && h('div', { className: 'reflex-card' },
          h('strong', { style: { fontWeight: 500 } }, String(record.event.payload?.title || record.ruleId || t('teams'))),
          h('p', { className: 'reflex-muted' }, statusText(record.status), ' · ', formatDate(record.createdAt), record.currentStep ? ' · ' + record.currentStep : ''),
          record.error && h('p', { role: 'alert', style: { color: 'var(--dsw-alias-state-error-primary, #b42318)' } }, record.error),
          ...Object.values(record.steps || {}).filter(s => s.error || s.status === 'no_captions').map(s => h('p', { key: s.id, role: 'status' }, s.error || t('noCaptions'))),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 } },
            ...[['transcript', 'transcript'], ['gaps', 'gaps'], ['prompt', 'sentPrompt'], ['summary', 'summary'], ['raw', 'raw']].map(([key, label]) =>
              h(ReflexButton, { key, variant: tab === key ? 'outline' : 'ghost', 'aria-pressed': tab === key, onClick: () => setTab(key) }, t(label)))),
          h('pre', { className: 'reflex-pre', style: { opacity: content ? 1 : .65 } }, content || (record.status === 'running' ? t('collecting') : t('noContent')))))
    }

    function RowConfigView({ t, view }) {
      const [error, setError] = useState('')
      const [errorDetail, setErrorDetail] = useState('')
      const [notice, setNotice] = useState('')
      const setErr = (code, detail = '') => { setError(code || ''); setErrorDetail(code && detail ? detail : '') }
      if (view === 'summary') return t('metaSummary')
      return h('section', { className: 'reflex-root' },
        h('style', null, SCOPED_CSS),
        error && h('p', { role: 'alert', style: { color: 'var(--dsw-alias-state-error-primary, #b42318)', whiteSpace: 'pre-wrap' } }, errorDetail ? `${t(error)} (${errorDetail})` : t(error)),
        notice && h('p', { role: 'status', className: 'reflex-muted' }, t(notice)),
        h(PluginConfigPanel, { t, onNotice: setNotice, onError: setErr }))
    }

    function ActivationCard({ t, onDismiss, onOpenDetails }) {
      return h('div', { className: 'reflex-root', style: { margin: '12px 0' } },
        h('style', null, SCOPED_CSS),
        h('div', { className: 'reflex-card', style: { margin: 0 } },
          h('strong', { style: { fontSize: 13, fontWeight: 500 } }, t('activationTitle')),
          h('p', { className: 'reflex-muted', style: { margin: '4px 0 12px' } }, t('activationBody')),
          h('div', { className: 'reflex-actions' },
            h(ReflexButton, { variant: 'primary', onClick: () => onOpenDetails?.() }, t('activationOpen')),
            h(ReflexButton, { variant: 'ghost', onClick: () => onDismiss?.() }, t('activationDismiss')))))
    }

    exports.apply = ctx => {
      locale = ctx.locale
      ctx.effect(installOnboarding, 'dsh-reflex: first-run setup')
      ctx.effect(() => {
        let desired, sent, busy = false, stopped = false, timer
        const sync = async () => {
          if (stopped || busy || desired === sent) return
          busy = true
          const language = desired
          try {
            await api('/locale', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ locale: language }) })
            sent = language
          } catch (_) {
            if (!stopped) timer = setTimeout(() => { timer = undefined; void sync() }, 2000)
          } finally {
            busy = false
            if (!stopped && timer === undefined && desired !== sent) void sync()
          }
        }
        const update = () => { desired = ctx.locale.getSnapshot().active; if (timer !== undefined) { clearTimeout(timer); timer = undefined }; void sync() }
        update()
        const unsubscribe = ctx.locale.subscribe(update)
        return () => { stopped = true; if (timer !== undefined) clearTimeout(timer); unsubscribe() }
      }, 'dsh-reflex: menu locale')
      ctx.effect(() => ctx.locale.register('dsh-reflex', dictionaries), 'dsh-reflex: translations')
      ctx.slots.inject('plugins.bundle.activation', () => ctx.slots.register({ name: 'plugins.bundle.activation', key: '@sincerity711/dsh-reflex', locale: 'dsh-reflex' }, ActivationCard))
      ctx.slots.inject('plugins.row.config', () => ctx.slots.register({ name: 'plugins.row.config', key: '@sincerity711/dsh-reflex#dsh-reflex', locale: 'dsh-reflex' }, RowConfigView))
      ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({ name: 'plugins.bundle.config', key: '@sincerity711/dsh-reflex', locale: 'dsh-reflex' }, App))
    }
    return exports
  },
})
