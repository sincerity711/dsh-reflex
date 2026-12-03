window.__ModuleLoader__.load({
  id: '@sincerity711/dsh-reflex',
  factory: (require) => {
    const React = require('react')
    const { Button, Input } = require('@deepseek-ai/dsh-client-ui-primitives')
    const { createElement: h, useEffect, useState, useSyncExternalStore } = React
    const exports = { inject: ['slots', 'locale'] }
    const dictionaries = {
      en: { scenarios:'Trigger scenarios', teams:'Teams meetings', details:'Run details', back:'← Back', description:'Capture captions when a meeting starts and send them to DSH for a summary when it ends.', configure:'Settings and run history →', summarySettings:'Summary settings', model:'Automatic task model', modelHelp:'The model selected here is saved for automatic runs. Changing the DSH default does not change it.', modelUnavailable:'The saved model is not currently advertised. Restore its provider or select another model.', modelsUnavailable:'Some model providers could not be loaded. Refresh to try again.', modelLoading:'Loading models…', archiveDirectory:'Meeting archive directory', archiveDirectoryHelp:'Absolute path for meeting notes, summaries and program-generated transcripts. Leave empty to turn off archiving.', invalidModel:'Select a valid task model.', invalidArchiveDirectory:'Use an absolute archive directory or leave it empty.', prompt:'Summary prompt', promptHelp:'Control how DSH processes meeting captions.', workspace:'Working directory', workspaceHelp:'Absolute local path for the DSH summary session.', lookback:'Same-name meeting lookback (minutes)', lookbackHelp:'The model considers recent meetings with the same name and decides whether to combine them. Set to 0 to turn this off.', save:'Save settings', saved:'Settings saved', history:'Run history', refresh:'Refresh', noRuns:'No meeting runs yet.', transcript:'Captions', gaps:'Capture gaps', sentPrompt:'Sent prompt', summary:'Summary', raw:'Raw log', noCaptions:'No captions were available, so no summary was generated.', collecting:'Capturing captions; there is nothing to show yet.', noContent:'Nothing to show.', speaker:'Speaker', queued:'Queued', running:'In progress', succeeded:'Completed', failed:'Failed', cancelled:'Cancelled', timed_out:'Timed out', requestTooLarge:'The request is too large.', notLeader:'This instance is not the active Reflex instance.', jsonRequired:'A JSON request is required.', invalidRequest:'The request is invalid.', runNotFound:'The run was not found.', endpointNotFound:'The endpoint was not found.', settingsConflict:'Settings changed in another page. Refresh and try again.', invalidPrompt:'Enter a summary prompt of at most 50,000 characters.', absoluteWorkspace:'The working directory must be an absolute path.', missingWorkspace:'The working directory does not exist or is not a folder.', invalidLookback:'Lookback must be between 0 and 60 minutes.', unauthorized:'Access denied. Reopen DSH and try again.', unknownError:'The request failed. Please try again.', networkError:'Cannot connect to Reflex. Check that the plugin is running and try again.' },
      zh: { scenarios:'触发场景', teams:'Teams 会议', details:'执行详情', back:'← 返回', description:'会议开始时记录字幕，结束后自动交给 DSH 总结。', configure:'配置与执行记录 →', summarySettings:'总结设置', model:'自动任务模型', modelHelp:'保存后，自动任务使用此处选定的模型；修改 DSH 默认模型不会影响它。', modelUnavailable:'已保存的模型当前不在可用列表中，请恢复对应服务或选择其他模型。', modelsUnavailable:'部分模型服务加载失败，请刷新重试。', modelLoading:'正在加载模型…', archiveDirectory:'会议归档目录', archiveDirectoryHelp:'保存会议入口、纪要及程序生成的 transcript，使用绝对路径；留空关闭归档。', invalidModel:'请选择有效的任务模型。', invalidArchiveDirectory:'归档目录必须是绝对路径或留空。', prompt:'总结提示词', promptHelp:'控制 DSH 如何处理会议字幕。', workspace:'工作目录', workspaceHelp:'DSH 总结会话使用的本机绝对路径。', lookback:'同名会议回看时间（分钟）', lookbackHelp:'模型会参考近期同名会议，判断是否需要合并；设为 0 则关闭。', save:'保存设置', saved:'设置已保存', history:'执行记录', refresh:'刷新', noRuns:'暂无会议执行记录。', transcript:'源字幕', gaps:'采集缺口', sentPrompt:'发送的提示词', summary:'纪要', raw:'原始日志', noCaptions:'没有可用字幕，未生成纪要。', collecting:'正在采集，暂时没有可显示的内容。', noContent:'没有可显示的内容。', speaker:'发言人', queued:'等待中', running:'进行中', succeeded:'已完成', failed:'失败', cancelled:'已取消', timed_out:'超时', requestTooLarge:'请求过大。', notLeader:'当前实例不是 Reflex 主实例。', jsonRequired:'需要 JSON 请求。', invalidRequest:'请求格式无效。', runNotFound:'记录不存在。', endpointNotFound:'接口不存在。', settingsConflict:'设置已在其他页面更改，请刷新后重试。', invalidPrompt:'请输入不超过 50000 字符的总结提示词。', absoluteWorkspace:'工作目录必须是绝对路径。', missingWorkspace:'工作目录不存在或不是文件夹。', invalidLookback:'回看时间必须是 0–60 分钟。', unauthorized:'无访问权限，请重新打开 DSH 后重试。', unknownError:'请求失败，请重试。', networkError:'无法连接 Reflex，请确认插件正在运行后重试。' },
    }
    Object.assign(dictionaries.en, {
      setupTitle:'Set up Reflex', setupOpen:'Installation and permissions',
      setupIntro:'Install the local helper to capture Teams captions. macOS will ask you to confirm signing and Accessibility access. Listening stays off until you enable Teams.',
      setupInstall:'Install helper', setupRetry:'Retry installation', setupLater:'Later', setupClose:'Done',
      setupIdle:'Ready to install the helper on this Mac.', setupChecking:'Checking your Mac…', setupSigning:'Creating a local signing identity. Confirm the macOS prompt to continue.',
      setupBuilding:'Building and installing the helper and built-in programs…', setupTools:'Complete the Command Line Tools installation, then retry. Swift 6 or later is required; if tools are already installed, update Xcode.',
      setupAccess:'Open Accessibility settings', setupPermission:'Turn on DSH Reflex Helper in Accessibility. This window will update when permission is active.',
      setupReady:'Helper ready. Turn Teams monitoring on from this plugin page when you’re ready.',
      settingsOpenFailed:'Could not open System Settings. Try again or open Privacy & Security → Accessibility manually.', setupLogs:'Installation details', helperConnecting:'Helper is connecting. Wait a moment, then retry.'
    })
    Object.assign(dictionaries.zh, {
      setupTitle:'设置 Reflex', setupOpen:'安装与权限',
      setupIntro:'安装本机助手，用于采集 Teams 字幕。macOS 会要求确认签名和辅助功能权限；Teams 监听需要之后主动启用。',
      setupInstall:'安装本机助手', setupRetry:'重试安装', setupLater:'稍后设置', setupClose:'完成',
      setupIdle:'准备安装本机助手。', setupChecking:'正在检查运行环境…', setupSigning:'正在创建本机签名，请确认 macOS 弹出的提示。',
      setupBuilding:'正在编译并安装助手和内置程序…', setupTools:'请完成系统弹出的开发工具安装，再点击重试。需要 Swift 6 或更高版本；若工具已安装，请更新 Xcode。',
      setupAccess:'打开辅助功能设置', setupPermission:'请在辅助功能中打开 DSH Reflex Helper。授权生效后，这里会自动更新。',
      setupReady:'助手已就绪。准备好时，可直接在本插件页面开启 Teams 会议监测。',
      settingsOpenFailed:'无法打开系统设置，请重试或手动打开“隐私与安全性 → 辅助功能”。', setupLogs:'安装详情', helperConnecting:'助手正在连接，请稍候重试。'
    })
    Object.assign(dictionaries.en, {
      monitoringTitle:'Teams monitoring', monitoringOn:'Enabled', monitoringOff:'Not enabled', monitoringPausedBadge:'Paused globally',
      monitoringReady:'Ready for your next Teams meeting.', monitoringMeeting:'Meeting detected', monitoringWaiting:'Meeting temporarily undetected',
      monitoringNeedsReview:'The program changed since the last approval. Review its current details before enabling it again.',
      monitoringSuppressed:'Capture was stopped for this meeting. Reattach starts a fresh capture record; it does not restore the previous one.',
      monitoringAttach:'Resume capture for this meeting', monitoringAttachBusy:'Reattaching…', monitoringAttachedNotice:'Capture restarted for this meeting.',
      monitoringDisable:'Turn off monitoring', monitoringDisableBusy:'Turning off…',
      monitoringDisableHelp:'Turns off future meeting detection and stops an active caption capture. Saved records remain.', monitoringDisabledNotice:'Teams monitoring is off.',
      monitoringStarting:'Starting Teams monitor…', monitoringWaitingForTeams:'Enabled; waiting for Microsoft Teams to open.', monitoringBackoff:'Restarting after a temporary failure…', monitoringFailed:'Teams monitoring needs attention',
      monitoringUnknown:'Monitoring status is unavailable.', monitoringUnavailable:'Unknown', monitoringLoading:'Checking monitoring status…', monitoringEnable:'Enable Teams monitoring',
      monitoringEnableBusy:'Enabling…', monitoringPermissionInfo:'This local program watches Teams meeting windows and reads live-caption text. It does not record audio or video.',
      monitoringTrustInfo:'Enabling trusts this installed native program and the access shown below.', monitoringApps:'App', monitoringCapabilities:'Access requested',
      monitoringActions:'Actions', monitoringVersion:'Program version', monitoringEvents:'Events emitted', monitoringTasks:'Tasks', monitoringNoActions:'No actions', monitoringNoEvents:'None', monitoringNoTasks:'None', monitoringHelperMissing:'Install the local helper before enabling monitoring.',
      monitoringHelperOffline:'The local helper is disconnected. Reconnect DSH, then refresh.', monitoringAccessNeeded:'Allow DSH Reflex Helper in macOS Accessibility settings first.',
      monitoringProgramMissing:'The Teams monitor is not installed. Open Installation and permissions.',
      monitoringBinaryUnverified:'The installed program could not be verified. Reinstall the local helper/program before enabling it.', monitoringGlobalPaused:'All Reflex programs are paused.',
      monitoringResume:'Resume all Reflex programs', monitoringResumeBusy:'Resuming…', monitoringResumeHelp:'Resumes all paused Reflex programs and run processing, not just Teams.',
      monitoringResumeRuns:'Resume Reflex run processing', monitoringResumeRunsBusy:'Resuming run processing…', monitoringResumeRunsHelp:'Resumes run dispatch; programs like Teams continue running.',
      monitoringProcessingPaused:'Reflex run processing is paused. Teams can still detect meetings.', monitoringRefresh:'Refresh status',
      monitoringEnabledNotice:'Teams monitoring is enabled.', monitoringResumedNotice:'Reflex programs resumed.',
      reviewRequired:'Review and approve the Teams access request first.', manifestChanged:'The Teams access request changed. Refresh and review it again.',
      binaryIdentityUnavailable:'The local program executable could not be verified. Reinstall the local helper/program and retry.',
      meetingNotAttachable:'This meeting is no longer available to reattach. Refresh the status and try again.', staleMeeting:'The meeting changed before reattachment. Refresh the status.',
      meetingNotDetected:'Teams no longer detects this meeting. Restore its meeting window and try again.',
      teamsNotInstalled:'Teams monitor is not installed.', scopeRead:'Read Teams accessibility text', scopePrepareWeb:'Prepare Teams WebView accessibility',
      monitoringTeamsApp:'Microsoft Teams'
    })
    Object.assign(dictionaries.zh, {
      monitoringTitle:'Teams 会议监测', monitoringOn:'已启用', monitoringOff:'未启用', monitoringPausedBadge:'全局暂停',
      monitoringReady:'已就绪，等待下一场 Teams 会议。', monitoringMeeting:'检测到会议', monitoringWaiting:'暂时无法检测会议',
      monitoringNeedsReview:'程序自上次授权后发生变化。重新启用前，请查看当前程序信息。',
      monitoringSuppressed:'这场会议的采集已被手动停止。重新挂接会开始一条新的采集记录，不会恢复旧记录。',
      monitoringAttach:'恢复这场会议的采集', monitoringAttachBusy:'正在重新挂接…', monitoringAttachedNotice:'已重新开始采集这场会议。',
      monitoringDisable:'关闭会议监测', monitoringDisableBusy:'正在关闭…',
      monitoringDisableHelp:'关闭后不再检测新会议，并会停止正在进行的字幕采集；已保存记录会保留。', monitoringDisabledNotice:'Teams 会议监测已关闭。',
      monitoringStarting:'正在启动 Teams 监测…', monitoringWaitingForTeams:'已启用，等待打开 Teams。', monitoringBackoff:'遇到中断，正在重启…', monitoringFailed:'Teams 监测程序需要处理',
      monitoringUnknown:'暂时无法读取监测状态。', monitoringUnavailable:'未知', monitoringLoading:'正在检查监测状态…', monitoringEnable:'开启 Teams 会议监测',
      monitoringEnableBusy:'正在开启…', monitoringPermissionInfo:'本机程序会监测 Teams 会议窗口并读取实时字幕文字；不会录音或录像。',
      monitoringTrustInfo:'启用即信任当前安装的本机程序及下列访问范围。', monitoringApps:'应用', monitoringCapabilities:'请求的访问能力',
      monitoringActions:'动作', monitoringVersion:'程序版本', monitoringEvents:'发出的事件', monitoringTasks:'任务', monitoringNoActions:'无动作', monitoringNoEvents:'无', monitoringNoTasks:'无', monitoringHelperMissing:'启用监测前请先安装本机助手。',
      monitoringHelperOffline:'本机助手未连接。重连 DSH 后再刷新。', monitoringAccessNeeded:'请先在 macOS“辅助功能”设置中允许 DSH Reflex Helper。',
      monitoringProgramMissing:'尚未安装 Teams 监测程序。请打开“安装与权限”。',
      monitoringBinaryUnverified:'无法验证已安装程序的身份。请重新安装本机助手/程序后再启用。', monitoringGlobalPaused:'所有 Reflex 程序已暂停。',
      monitoringResume:'恢复所有 Reflex 程序', monitoringResumeBusy:'正在恢复…', monitoringResumeHelp:'这会恢复所有已暂停的 Reflex 程序并继续任务处理，不仅影响 Teams。',
      monitoringResumeRuns:'恢复 Reflex 任务处理', monitoringResumeRunsBusy:'正在恢复任务处理…', monitoringResumeRunsHelp:'只恢复自动任务派发；Teams 等程序会继续保持运行。',
      monitoringProcessingPaused:'Reflex 任务处理已暂停。Teams 仍可检测会议，但不会派发记录任务。', monitoringRefresh:'刷新状态',
      monitoringEnabledNotice:'Teams 监测已开启。', monitoringResumedNotice:'Reflex 程序已恢复。',
      reviewRequired:'请先查看并确认 Teams 的访问申请。', manifestChanged:'Teams 访问申请已变化，请刷新后重新查看。',
      binaryIdentityUnavailable:'无法验证本机程序文件。请重新安装本机助手/程序后重试。',
      meetingNotAttachable:'这场会议已无法重新挂接，请刷新状态后重试。', staleMeeting:'重新挂接前会议状态已变化，请刷新状态。',
      meetingNotDetected:'Teams 已无法检测到这场会议，请先恢复会议窗口后重试。',
      teamsNotInstalled:'未安装 Teams 监测程序。', scopeRead:'读取 Teams 无障碍界面文字', scopePrepareWeb:'准备 Teams WebView 无障碍树',
      monitoringTeamsApp:'Microsoft Teams'
    })
    let openSetup = () => {}
    function installOnboarding() {
      if (typeof document === 'undefined') return () => {}
      let stopped = false, timer, dialog, current, shown = false, inFlight = false, requestError = ''
      const text = key => (dictionaries[locale.getSnapshot().active.startsWith('zh') ? 'zh' : 'en'][key] || dictionaries.en[key] || key)
      const post = action => api('/setup/' + action, {method:'POST',headers:{'content-type':'application/json'},body:'{}'})
      const style = document.createElement('style')
      style.textContent = '.reflex-setup { box-sizing:border-box; width:min(520px,calc(100vw - 32px)); max-height:calc(100dvh - 48px); overflow:auto; padding:24px; border:1px solid var(--dsw-alias-border-l2); border-radius:14px; background:var(--dsw-alias-bg-base,Canvas); color:var(--dsw-alias-label-primary,CanvasText); font:13px/1.6 system-ui; } .reflex-setup::backdrop { background:rgb(0 0 0 / .4); } .reflex-setup h2 { margin:0 0 12px; font-size:18px; } .reflex-setup button { font:inherit; padding:8px 14px; border-radius:8px; border:1px solid var(--dsw-alias-border-l2); color:inherit; background:transparent; cursor:pointer; } .reflex-setup button:focus-visible { outline:2px solid currentColor; outline-offset:3px; } .reflex-setup button:disabled { opacity:.6; cursor:wait; } .reflex-setup pre { white-space:pre-wrap; overflow-wrap:anywhere; max-height:180px; overflow:auto; font-size:12px; }'
      document.head.append(style)
      const dismiss = async () => { if (dialog) dialog.close(); await post('dismiss').catch(() => {}) }
      const show = () => {
        if (!dialog) {
          dialog = document.createElement('dialog'); dialog.className = 'reflex-setup'; dialog.setAttribute('aria-labelledby','reflex-setup-title'); dialog.setAttribute('data-window-drag-exclude','')
          const title = document.createElement('h2'); title.id = 'reflex-setup-title'; title.textContent = text('setupTitle')
          const intro = document.createElement('p'); intro.textContent = text('setupIntro')
          const message = document.createElement('p'); message.dataset.part = 'message'; message.setAttribute('role','status'); message.setAttribute('aria-live','polite')
          const error = document.createElement('p'); error.dataset.part = 'error'; error.setAttribute('role','alert')
          const details = document.createElement('details'), summary = document.createElement('summary'), logs = document.createElement('pre'); summary.textContent = text('setupLogs'); logs.dataset.part = 'logs'; details.append(summary,logs)
          const actions = document.createElement('div'); Object.assign(actions.style,{display:'flex',justifyContent:'flex-end',flexWrap:'wrap',gap:'8px',marginTop:'20px'})
          const later = document.createElement('button'); later.dataset.part = 'later'; later.addEventListener('click',() => { void dismiss() })
          const primary = document.createElement('button'); primary.dataset.part = 'primary'
          primary.addEventListener('click',async () => {
            if (inFlight) return
            inFlight = true; requestError = ''; primary.disabled = true; error.textContent = ''
            try {
              const action = current?.installed && !['failed','tools'].includes(current?.phase) ? 'access' : 'install'
              const result = await post(action)
              if (action === 'install') current = {...current,...result}
              await refresh()
            } catch (e) { requestError = e.message }
            finally { inFlight = false; if (dialog?.open) render() }
          })
          actions.append(later,primary); dialog.append(title,intro,message,error,details,actions); document.body.append(dialog)
          dialog.addEventListener('cancel',e => { e.preventDefault(); void dismiss() })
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
        const busy = ['checking','signing','building'].includes(current.phase)
        const ready = current.helper?.axTrusted && current.phase !== 'failed'
        const key = ready ? 'setupReady' : ({checking:'setupChecking',signing:'setupSigning',building:'setupBuilding',tools:'setupTools'})[current.phase] || (current.installed ? 'setupPermission' : 'setupIdle')
        dialog.querySelector('[data-part="message"]').textContent = text(key)
        dialog.querySelector('[data-part="logs"]').textContent = current.log || ''
        dialog.querySelector('[data-part="error"]').textContent = current.error || (requestError ? text(requestError) : '')
        const primary = dialog.querySelector('[data-part="primary"]')
        primary.disabled = busy || inFlight
        primary.textContent = text(busy ? ({checking:'setupChecking',signing:'setupChecking',building:'setupBuilding'})[current.phase] : current.phase === 'failed' || current.phase === 'tools' ? 'setupRetry' : current.installed ? 'setupAccess' : 'setupInstall')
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
    let locale
    const subscribeLocale = fn => locale.subscribe(fn)
    const localeSnapshot = () => locale.getSnapshot()
    const api = async (path, options) => {
      for (let attempt = 0; ; attempt++) {
        let res
        try { res = await fetch('/dsh-reflex/api' + path, options) } catch (_) { throw new Error('networkError') }
        let data
        try { data = await res.json() } catch (_) { throw new Error('unknownError') }
        if (!res.ok) {
          // Initial reads may race the leader's first acquisition. Do not replay
          // writes, authorization errors, or an indefinitely passive instance.
          if ((options?.method || 'GET').toUpperCase() === 'GET' && res.status === 503 && data.code === 'notLeader' && attempt < 4) {
            await new Promise(resolve => setTimeout(resolve, 500))
            continue
          }
          throw new Error(Object.hasOwn(dictionaries.en, data.code) ? data.code : 'unknownError')
        }
        return data
      }
    }
    const muted = { color:'var(--dsw-alias-label-secondary)', fontSize:12, lineHeight:'18px' }
    const rowButton = { width:'100%', display:'flex', justifyContent:'space-between', gap:16, alignItems:'center', textAlign:'start', background:'transparent', color:'inherit', border:0, borderBottom:'0.5px solid var(--dsw-alias-border-l2)', padding:'12px 2px', cursor:'pointer', font:'inherit' }
    const input = { display:'block', boxSizing:'border-box', width:'100%', border:'1px solid var(--dsw-alias-border-l2)', borderRadius:8, padding:10, marginTop:8, background:'var(--dsw-alias-bg-base)', color:'inherit', font:'inherit', fontWeight:400, lineHeight:1.5 }
    const panel = { margin:'20px 0 28px' }
    const sectionTitle = { margin:0, fontSize:14, lineHeight:'20px', fontWeight:500 }
    function App({ t }) {
      const language = useSyncExternalStore(subscribeLocale, localeSnapshot, localeSnapshot).active
      const formatDate = value => { try { return new Date(value).toLocaleString(language === 'zh' ? 'zh-CN' : language) } catch (_) { return new Date(value).toLocaleString('en') } }
      const status = value => ['queued','running','succeeded','failed','cancelled','timed_out'].includes(value) ? t(value) : value
      const [page, setPage] = useState('scenarios'), [settings, setSettings] = useState(null), [revision, setRevision] = useState(''), [runs, setRuns] = useState([]), [detail, setDetail] = useState(null), [tab, setTab] = useState('transcript'), [error, setError] = useState(''), [notice, setNotice] = useState(''), [models, setModels] = useState([]), [modelWarning, setModelWarning] = useState(false), [saving, setSaving] = useState(false), [monitoring, setMonitoring] = useState(null), [monitoringError, setMonitoringError] = useState(''), [monitorBusy, setMonitorBusy] = useState(false), [monitorBusyAction, setMonitorBusyAction] = useState('')
      const refresh = async () => { try { const [s, r, catalog, monitorResult] = await Promise.all([api('/settings'), api('/runs'), api('/models').catch(() => null), api('/programs/teams').then(data => ({ data })).catch(error => ({ error }))]); setModels(catalog?.models || []); setModelWarning(!catalog || catalog.unavailableProviders?.length > 0); setSettings({...s.settings, model:s.settings.model || catalog?.current || null}); setRevision(s.revision); setRuns(r.runs); setMonitoring(monitorResult.data || null); setMonitoringError(monitorResult.error?.message || ''); setError('') } catch (e) { setError(e.message) } }
      useEffect(() => { void refresh() }, [])
      useEffect(() => { let stopped = false; const poll = () => { void api('/programs/teams').then(value => { if (!stopped) { setMonitoring(value); setMonitoringError('') } }).catch(error => { if (!stopped) setMonitoringError(error.message) }) }; const id = setInterval(poll, 4000); return () => { stopped = true; clearInterval(id) } }, [])
      useEffect(() => { if (page !== 'detail' || !detail || !['running','queued'].includes(detail.run.status)) return; const id = setInterval(() => api('/runs/' + detail.run.runId).then(setDetail).catch(e => setError(e.message)), 3000); return () => clearInterval(id) }, [page, detail && detail.run.runId, detail && detail.run.status])
      async function save() { setSaving(true); try { const data = await api('/settings', { method:'PUT', headers: { 'content-type':'application/json' }, body: JSON.stringify({ settings, revision }) }); setSettings(data.settings); setRevision(data.revision); setNotice('saved'); setError('') } catch (e) { setError(e.message); setNotice('') } finally { setSaving(false) } }
      async function open(id) { try { setDetail(await api('/runs/' + id)); setPage('detail'); setTab('transcript'); setError(''); setNotice('') } catch (e) { setError(e.message) } }
      async function refreshMonitoring() { try { setMonitoring(await api('/programs/teams')); setMonitoringError(''); setError('') } catch (e) { setMonitoringError(e.message) } }
      async function enableMonitoring() {
        const fingerprint = monitoring?.program?.fingerprint
        if (!fingerprint || monitorBusy) return
        setMonitorBusy(true); setMonitorBusyAction('enable'); setError(''); setNotice('')
        try { const data = await api('/programs/teams/enable', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({reviewed:true,fingerprint}) }); setMonitoring(data); setMonitoringError(''); setNotice('monitoringEnabledNotice') }
        catch (e) { setError(e.message); if (e.message === 'manifestChanged') void refreshMonitoring() }
        finally { setMonitorBusy(false); setMonitorBusyAction('') }
      }
      async function resumeReflex() {
        if (monitorBusy) return
        setMonitorBusy(true); setMonitorBusyAction('resume'); setError(''); setNotice('')
        try { setMonitoring(await api('/resume', { method:'POST', headers:{'content-type':'application/json'}, body:'{}' })); setMonitoringError(''); setNotice('monitoringResumedNotice') }
        catch (e) { setError(e.message) }
        finally { setMonitorBusy(false); setMonitorBusyAction('') }
      }
      async function disableMonitoring() {
        if (monitorBusy) return
        setMonitorBusy(true); setMonitorBusyAction('disable'); setError(''); setNotice('')
        try { setMonitoring(await api('/programs/teams/disable', { method:'POST', headers:{'content-type':'application/json'}, body:'{}' })); setMonitoringError(''); setNotice('monitoringDisabledNotice') }
        catch (e) { setError(e.message) }
        finally { setMonitorBusy(false); setMonitorBusyAction('') }
      }
      async function reattachMeeting() {
        const correlationId = monitoring?.program?.status?.attachCorrelationId
        if (monitorBusy || typeof correlationId !== 'string') return
        setMonitorBusy(true); setMonitorBusyAction('attach'); setError(''); setNotice('')
        try { setMonitoring(await api('/programs/teams/attach', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({correlationId}) })); setMonitoringError(''); setNotice('monitoringAttachedNotice') }
        catch (e) { setError(e.message); if (e.message === 'meetingNotAttachable' || e.message === 'staleMeeting') void refreshMonitoring() }
        finally { setMonitorBusy(false); setMonitorBusyAction('') }
      }
      const title = t(page === 'scenarios' ? 'scenarios' : page === 'teams' ? 'teams' : 'details')
      const field = (name, label, help, type) => h('label', { style:{ display:'block', margin:'20px 0', fontSize:13, fontWeight:500 } }, label, h('span', { style:{ ...muted, display:'block', fontWeight:400, marginTop:4 } }, help), type === 'textarea' ? h('textarea', { style:{ ...input, minHeight:160, resize:'vertical' }, value:settings[name], onChange:e => setSettings({...settings,[name]:e.target.value}) }) : h(Input, { className:type === 'number' ? 'reflex-number' : 'reflex-input', type:type || 'text', min:type === 'number' ? 0 : undefined, max:type === 'number' ? 60 : undefined, value:settings[name], onChange:e => setSettings({...settings,[name]:type === 'number' ? Number(e.target.value) : e.target.value}) }))
      const modelKey = model => model ? JSON.stringify([model.provider, model.model]) : ''
      const choices = [...models]
      if (settings?.model && !choices.some(m => modelKey(m) === modelKey(settings.model))) choices.unshift({...settings.model, name:settings.model.model})
      const modelField = settings && h('label', {style:{display:'block',margin:'20px 0',fontSize:13,fontWeight:500}}, t('model'),
        h('span', {style:{...muted,display:'block',fontWeight:400,marginTop:4}}, t('modelHelp')),
        h('select', {style:input,value:modelKey(settings.model),onChange:e=>{ const [provider, model] = JSON.parse(e.target.value); setSettings({...settings,model:{provider,model}}) }},
          !settings.model && h('option',{value:'',disabled:true},t('modelLoading')),
          ...choices.map(m=>h('option',{key:modelKey(m),value:modelKey(m)},`${m.name} · ${m.provider}`))),
        settings.model && !models.some(m=>modelKey(m)===modelKey(settings.model)) && h('span',{style:{...muted,display:'block',marginTop:4},role:'status'},t('modelUnavailable')),
        modelWarning && h('span',{style:{...muted,display:'block',marginTop:4},role:'status'},t('modelsUnavailable')))
      const monitorProgram = monitoring?.program, monitorHelper = monitoring?.helper, monitorState = monitorProgram?.status || {}
      const resumesAll = monitoring?.pausedAll === true
      let monitorMessage = monitoringError ? t(monitoringError) : t('monitoringLoading')
      if (monitoring) {
        if (!monitorHelper?.installed) monitorMessage = t('monitorHelperMissing')
        else if (!monitorHelper?.connected) monitorMessage = t('monitorHelperOffline')
        else if (!monitorHelper?.axTrusted) monitorMessage = t('monitorAccessNeeded')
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
      const appNames = (monitorProgram?.apps || []).map(id => id === 'com.microsoft.teams2' ? t('monitoringTeamsApp') : id).join(' · ')
      const capabilityNames = (monitorProgram?.capabilities || []).map(id => id === 'read' ? t('scopeRead') : id === 'prepareWeb' ? t('scopePrepareWeb') : id).join(' · ')
      const requestedActions = monitorProgram?.actions?.length ? monitorProgram.actions.map(action => `${action.id} · ${action.description}`).join('；') : t('monitoringNoActions')
      const emittedEvents = (monitorProgram?.emits || []).join(' · ') || t('monitoringNoEvents')
      const availableTasks = (monitorProgram?.tasks || []).join(' · ') || t('monitoringNoTasks')
      const canEnableMonitoring = !monitoringError && !resumesAll && monitorHelper?.installed && monitorHelper.connected && monitorHelper.axTrusted && monitorProgram?.installed && monitorProgram.binaryIdentityVerified && !monitorProgram.enabled
      const canReattachMeeting = !monitoringError && !resumesAll && monitorHelper?.connected && monitorHelper.axTrusted && monitorProgram?.enabled && monitorState.meeting === 'suppressed' && monitorState.attachSupported === true
      const monitorActions = []
      if (monitoring?.paused || monitoring?.pausedAll) monitorActions.push(h(Button,{key:'resume',variant:'primary',size:'sm',disabled:monitorBusy,onClick:resumeReflex,title:t(resumesAll?'monitoringResumeHelp':'monitoringResumeRunsHelp')},monitorBusy && monitorBusyAction === 'resume' ? t(resumesAll?'monitoringResumeBusy':'monitoringResumeRunsBusy') : t(resumesAll?'monitoringResume':'monitoringResumeRuns')))
      if (canReattachMeeting) monitorActions.push(h(Button,{key:'attach',variant:'primary',size:'sm',disabled:monitorBusy,onClick:reattachMeeting},monitorBusy && monitorBusyAction === 'attach' ? t('monitoringAttachBusy') : t('monitoringAttach')))
      if (canEnableMonitoring) monitorActions.push(h(Button,{key:'enable',variant:'primary',size:'sm',disabled:monitorBusy || !monitorProgram.fingerprint,onClick:enableMonitoring},monitorBusy && monitorBusyAction === 'enable' ? t('monitoringEnableBusy') : t('monitoringEnable')))
      if (monitorProgram?.enabled) monitorActions.push(h(Button,{key:'disable',variant:'outline',size:'sm',disabled:monitorBusy,onClick:disableMonitoring,title:t('monitoringDisableHelp'),'aria-describedby':'monitoring-disable-help'},monitorBusy && monitorBusyAction === 'disable' ? t('monitoringDisableBusy') : t('monitoringDisable')))
      const monitoringPanel = h('section',{style:{...panel,marginTop:20,padding:16,border:'1px solid var(--dsw-alias-border-l2)',borderRadius:12,background:'var(--dsw-alias-bg-base, Canvas)'}},
        h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}},
          h('h3',{style:sectionTitle},t('monitoringTitle')),
          h('span',{role:'status','aria-live':'polite',style:{border:'1px solid var(--dsw-alias-border-l2)',borderRadius:999,padding:'3px 9px',fontSize:12}},monitorBadge)),
        h('p',{role:'status','aria-live':'polite','aria-atomic':'true',style:{margin:'8px 0 0',fontSize:13}},monitorMessage),
        monitoringError && monitoring && h('p',{role:'alert',style:{...muted,margin:'6px 0 0'}},t(monitoringError)),
        monitorProgram?.lastError && h('p',{role:'alert',style:{...muted,margin:'6px 0 0',overflowWrap:'anywhere'}},String(monitorProgram.lastError)),
        monitoring?.pausedAll && h('p',{role:'note',style:{...muted,margin:'6px 0 0'}},t('monitoringResumeHelp')),
        monitoring?.paused && !monitoring?.pausedAll && h('p',{role:'note',style:{...muted,margin:'6px 0 0'}},t('monitoringProcessingPaused'),' ',t('monitoringResumeRunsHelp')),
        monitorProgram?.enabled && h('p',{id:'monitoring-disable-help',role:'note',style:{...muted,margin:'6px 0 0'}},t('monitoringDisableHelp')),
        showAccess && h('div',{style:{marginTop:12,paddingTop:12,borderTop:'1px solid var(--dsw-alias-border-l2)'}},
          h('p',{style:{...muted,margin:'0 0 8px'}},t('monitoringPermissionInfo')),
          h('dl',{style:{display:'grid',gridTemplateColumns:'minmax(84px,120px) minmax(0,1fr)',gap:'6px 12px',margin:'0 0 8px'}},
            h('dt',{style:muted},t('monitoringVersion')),h('dd',{style:{margin:0}},monitorProgram.version || '—'),
            h('dt',{style:muted},t('monitoringApps')),h('dd',{style:{margin:0,overflowWrap:'anywhere'}},appNames || '—'),
            h('dt',{style:muted},t('monitoringCapabilities')),h('dd',{style:{margin:0,overflowWrap:'anywhere'}},capabilityNames || '—'),
            h('dt',{style:muted},t('monitoringEvents')),h('dd',{style:{margin:0,overflowWrap:'anywhere'}},emittedEvents),
            h('dt',{style:muted},t('monitoringTasks')),h('dd',{style:{margin:0,overflowWrap:'anywhere'}},availableTasks),
            h('dt',{style:muted},t('monitoringActions')),h('dd',{style:{margin:0,overflowWrap:'anywhere'}},requestedActions)),
          h('p',{style:{...muted,margin:0}},t('monitoringTrustInfo'))),
        h('div',{style:{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',marginTop:12}},...monitorActions,
          h(Button,{variant:'ghost',size:'sm',disabled:monitorBusy,onClick:refreshMonitoring},t('monitoringRefresh'))))
      const record = detail && detail.run, contents = detail && detail.contents
      const live = contents && contents.live
      let liveText = live || ''
      try { const data = JSON.parse(live); const lines = data.capture?.assembler?.lines || []; liveText = lines.map(line => `${line.speaker || t('speaker')}：${line.text || ''}`).join('\n') } catch (_) {}
      const content = contents && ({ transcript:contents.transcript || liveText, gaps:contents.gaps, prompt:contents.prompt, summary:contents.summary, raw:contents.raw })[tab]
      return h('section', { style:{ margin:'0 0 32px', maxWidth:760, fontSize:13, lineHeight:1.5 } },
        h('style', null, '.reflex-input { display:flex; width:100%; box-sizing:border-box; margin-top:8px; } .reflex-number { margin-top:8px; width:96px; box-sizing:border-box; }'),
        h('div', { style:{display:'flex', alignItems:'center', gap:12} }, page !== 'scenarios' && h(Button,{variant:'ghost',size:'sm',onClick:()=>{ setPage(page === 'detail' ? 'teams' : 'scenarios'); setError(''); void refresh() }},t('back')), h('h2',{style:sectionTitle},title)),
        error && h('p',{role:'alert',style:{color:'var(--dsw-alias-state-error-primary, #b42318)',whiteSpace:'pre-wrap'}},t(error)), notice && h('p',{role:'status'},t(notice)),
        h(Button,{variant:'outline',size:'sm',onClick:()=>openSetup()},t('setupOpen')),
        page === 'scenarios' && h(React.Fragment,null,monitoringPanel,h('div',{style:panel},h('div',{style:{borderBottom:'0.5px solid var(--dsw-alias-border-l2)',padding:'0 2px 14px'}},h('strong',{style:{fontSize:13,fontWeight:500}},t('teams')),h('p',{style:{...muted,margin:'4px 0 12px'}},t('description')),h(Button,{variant:'outline',size:'sm',onClick:()=>{setPage('teams');setNotice('')}},t('configure'))))),
        page === 'teams' && settings && h(React.Fragment,null,monitoringPanel,
          h('div',{style:panel},h('h3',{style:sectionTitle},t('summarySettings')),modelField,field('prompt',t('prompt'),t('promptHelp'),'textarea'),field('workspace',t('workspace'),t('workspaceHelp')),field('lookbackMinutes',t('lookback'),t('lookbackHelp'),'number'),field('archiveDirectory',t('archiveDirectory'),t('archiveDirectoryHelp')),h(Button,{variant:'primary',size:'sm',disabled:saving || !settings.model,onClick:save},t('save'))),
          h('div',{style:panel},h('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'center'}},h('h3',{style:sectionTitle},t('history')),h(Button,{variant:'ghost',size:'sm',onClick:refresh},t('refresh'))),runs.length === 0 ? h('p',{style:{opacity:.7}},t('noRuns')) : runs.map(r=>h('button',{key:r.runId,style:rowButton,onClick:()=>open(r.runId)},h('span',null,String(r.title || t('teams')),' · ',formatDate(r.createdAt)),h('span',{style:muted},status(r.status)))))) ,
        page === 'detail' && record && h('div',{style:panel},h('strong',{style:{fontWeight:500}},String(record.event.payload?.title || t('teams'))),h('p',null,status(record.status),' · ',formatDate(record.createdAt), record.currentStep ? ' · '+record.currentStep : ''),record.error && h('p',{role:'alert'},record.error),...Object.values(record.steps || {}).filter(s=>s.error || s.status === 'no_captions').map(s=>h('p',{key:s.id,role:'status'},s.error || t('noCaptions'))),
          h('div',{style:{display:'flex',flexWrap:'wrap',gap:6}},...[['transcript','transcript'],['gaps','gaps'],['prompt','sentPrompt'],['summary','summary'],['raw','raw']].map(([key,label])=>h(Button,{key,variant:tab===key?'outline':'ghost',size:'sm','aria-pressed':tab===key,onClick:()=>setTab(key)},t(label)))),h('pre',{style:{whiteSpace:'pre-wrap',overflowWrap:'anywhere',font:'inherit',fontSize:13,maxHeight:500,overflow:'auto',opacity:content?1:.65}},content || (record.status === 'running' ? t('collecting') : t('noContent'))))
      )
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
            await api('/locale', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({locale:language}) })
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
      ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({ name:'plugins.bundle.config', key:'@sincerity711/dsh-reflex', locale:'dsh-reflex' }, App))
    }
    return exports
  },
})
