# 构建与发布

仓库：https://github.com/sincerity711/dsh-reflex
npm 包：`@sincerity711/dsh-reflex`（无 scope 的名称属于其他维护者）。

## GitHub Actions

- push 到 main、PR 或手动运行 Build and release：macOS 15 + Node 24，测试 Swift 三个包，构建 helper，执行 TypeScript 检查、插件/进程集成测试，再生成和验证 npm tarball，上传 Actions artifact。
- 推送 `v<package.json.version>` 标签：检查版本一致，创建 GitHub Release 并附上相同的 `.tgz` tarball，随后自动调用 Publish npm package 发布到 npm（如需临时跳过自动发布，可设置仓库变量 `NPM_PUBLISH_ENABLED=false`）。包携带编译后的 JavaScript、DSH 元数据及 Swift 源码；在用户本机创建签名并编译助手。
- Publish npm package 工作流支持由 Build and release 自动调用，也可通过 `workflow_dispatch` 手动指定已构建完成的 release 标签（例如 `v0.1.8`）执行发布。

## npm 首次配置

GitHub 凭据无法代替 npm 账号授权。首次发布可以在仓库 `npm` environment（或仓库 Secrets）配置允许发布 `@sincerity711` scope 的 `NPM_TOKEN`，再手动运行 Publish npm package（例如 `version: v0.1.8`）。也可以由有权限的 npm 维护者下载 release tarball，执行 `npm publish <tarball> --access public`。

包创建后，推荐在 npm 包设置的 Trusted Publisher 中配置：

- Provider: GitHub Actions
- Organization or user: sincerity711
- Repository: dsh-reflex
- Workflow filename: publish.yml
- Environment: npm

Trusted Publishing 不需要长期 token，配置完成后即可移除 `NPM_TOKEN`。未设置 `NPM_TOKEN` 时工作流不会写入 `_authToken` 配置，由 Node 24 / npm 11.5.1+ 自动通过 OIDC 申请短期凭据并附带 provenance。

## 后续发布

更新 package.json 和 package-lock.json 中的版本，提交后推送 main，再推送对应标签：

```sh
git tag v0.1.3
git push origin v0.1.3
```

npm 版本不可覆盖；重试前确认该版本是否已发布。构建失败不会产生 release。GitHub Release 可用 `.tgz` URL 直接作为 DSH 插件来源，即使 npm 尚未配置也能安装。

## 默认配置与隐私

发布默认值不包含开发者或安装者的模型 ID、服务地址、用户目录、知识库路径或个人提示词。模型未选择时使用安装者自己的 DSH 默认模型；归档默认关闭；工作目录从运行环境生成。默认纪要跟随会议的主要语言，归档日期使用运行机器时区。

个人设置只保存在本机 `$DSH_HOME/reflex/state/teams-settings.json`，不会因为修改发布默认值而覆盖。npm 包只包含面向使用者的文档，不包含开发设计记录和本机验证日志。公开 Git 历史和旧版本安装包由仓库维护者另行决定是否清理。
