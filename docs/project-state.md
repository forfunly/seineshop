# 项目状态

这里只写现状，最后核对时间是 2026-12-18。旧的流水记录在 [历史记录](history/project-state-log-2026-11-to-2026-12-17.md)。更新这份文件时，直接改掉过时的内容，不在顶部追加流水账。

## 正式站

- 官网：https://www.seineshop.com。店铺：ps83if-c4.myshopify.com。托管：Oxygen。
- 最近一次 Production 部署：2026-12-17，main 提交 `3e7d32b`，Oxygen 部署编号 5455605。上线内容：PR #17（YICH-758）CSP 的 `img-src` 增加 `https://c.bing.com`（Clarity 回传），`connect-src` 增加 `https://otlp-http-production.shopifysvc.com`（Shopify 同意横幅和 perf-kit 指标）；PR #18（YICH-757）语言词典加载兜底：词典 6 秒未下载完按失败处理并整页加载目标语言，已被新跳转取消的旧跳转不再整页接管，失败后的重试改用 `?retry=N` 地址以确保 Safari 也真的重新请求，等待词典的逻辑改为 root `clientMiddleware`，加购和重新验证不再多发 `_routes=root` 请求。站内跨语言跳转不整页重挂载、日文和德文页预加载当前语言词典、商品页评价区按商品 key 等 YICH-756 的行为保持不变。
- 部署前在最新 main 上检查：662 项测试 661 通过，唯一失败是已知的代发子应用缺 `@shopify/shopify-api`；lint 0 错误；codegen 无差异；build、集合筛选、来源暴露审计通过。
- 部署后核对：首页引用的静态资源全部来自 5455605，与本次构建一致；英文、日文、德文首页和一个英文商品页无 CSP 违规和控制台错误，首页实际发出 `c.bing.com` 请求未被拦截；三种语言首页的 CSP 响应头一致，与上一版相比只多上述两个来源。正式站模拟词典挂起时约 6 秒后整页加载到日文页；挂起途中改点英文页，最终停在英文页；第一次词典请求失败后发出 `?retry=1` 并完成站内跳转；正常跳转只请求一次词典；手动重新验证只发一个 `.data` 请求。
- 未在正式站实测：无头浏览器没有触发 `otlp-http-production.shopifysvc.com` 请求，该来源的放行只由响应头核对。
- 统计口径变化：从 5454385 起，德国访客不同意就不进 GA。Shopify 后台「客户隐私」目前只有德国需要同意，其他欧盟国家、英国、瑞士不需要，是否扩大等 pia 决定。
- 回滚点：上一次部署是 main `27dfcbb`，Oxygen 5454994（PR #15，YICH-756）。
- 待办：Clarity 后台遮挡模式未核实（Strict 会整页遮挡），需 pia 确认改为 Balanced 后看一条新回放。
- 正式站开着店铺密码，没有指令时保持开启。

## 已定决策（2026-12-17，pia）

- 定位是综合型货源站，以 3C 为主，之后扩展到个护健康等品类。新增大类要 pia 批准。
- Seine Shop 是店铺品牌，不宣称商品是自有品牌。要不要在页面展示商品的真实厂商品牌，还等 pia 决定。
- 定价不在本项目维护，不改价格，也不推导售价。
- 小队历史流程见 [Git 工作流](rules/git-workflow.md#分支合并与发布)。本次市场同步修复以当前聊天要求为准，每次 push、合并 PR 和生产发布均须用户具体批准。
- IndexNow 已接入。商品数据通道（Google Merchant Center 等）暂不开通，规则见 [商品规范](rules/catalog.md)。

## 进行中，未上线

以下是记录里还没上线的工作。接手前先对照远程分支和 PR，确认现在的实际状态。

- **首页改版**：认证商品、店铺评价征集、Blog 和视频区已于 2026-12-17 上线。还缺：店铺评价的真实保存和审核验证，以及商品与视频的精确绑定。详情见 [导航与首页验收记录](qa/2026-11-25-header-navigation.md)。
- **页面逐项对齐参考站**：导航、分类筛选、商品详情页购买区等局部成果已在本地完成。自动阶梯优惠暂缓，因为后台浏览器的安全验证没有完成，pia 要求先不做这一步。
- **技术 SEO 模板修订**：标题截词、摘要兜底、首页三种语言的主题等修复，记录为"本地待发布"，需要核对是否已经进入 main。详情见 [SEO 验收记录](qa/2026-11-12-inventory-seo.md)。
- **商品正文翻译**：日语和德语的商品正文大多还是英文，是已知缺口。
- **市场同步修复**：Shopify 后台已关闭墨西哥，保留美国、加拿大、日本、德国。网站候选从后台读取国家名单，校验币种并拒绝已关闭国家，旧会话回退到可用国家。已合入远程 `3ea1293` 的更新并复核，680 项测试、lint、代码生成、构建、集合筛选和来源审计通过。用户于 2026-12-18 明确授权推送 main 并部署；推送与上线结果待核验，Shopify CLI 等待本人恢复登录。副本为 `shopify-settings-sync`，分支为 `codex/shopify-settings-sync`，保留待授权与收尾。详情见 [原导航验收记录](qa/2026-11-25-header-navigation.md#market-sync-20261217)。

## 已知缺口

- 没有真实用户的性能数据（CrUX）。
- 政策页没有可信的 lastmod。
- GEOly 里还没有监测提问，所以没有 AI 可见度数据。没有数据不等于 0%。
- 本站 GA4 和 GSC 只能通过 geo-seosystem 的站点 12 只读，没有写权限。

## 连接与凭据

现在用的连接以平台上的项目说明为准。所有凭据都存在工作区的私密配置里，不写进仓库。

- **Shopify Admin**：SeineShop AI Manager 的长期 offline token，共 29 项权限。2026-12-17 已重新授权并更新原共用私密连接，原 28 项全部保留，新增 `read_delivery_customizations`。决策者在 [YICH-742](https://agent.rifyagency.com:28888/yichuango/issues/YICH-742) 真实读取配送档案和配送自定义成功。有权限不等于批准修改正式数据。
- **GitHub**：账号 piu218，对本仓库有读写权限，没有管理员权限。
- **Oxygen 发布**：专用部署 token，有效期到 2027-12-16。
- **GA4 和 GSC**：通过 geo-seosystem 的站点 12 只读，域名为 seineshop.com，决策者已真实读到数据并完成导出。独立 Google MCP 仍未分配本站资源，GSC 完整用户和 GA4 编辑者的写能力尚未接通。
- **GEOly**：已建立 Seine Shop 项目，`brand_id` 为 `6GtCL7VMi7nTrJozli52-`，只读可达。尚未建立监测提问，也未绑定 Geoly 内的 GA4/GSC。
- **小队共享连接**：Shopify、GitHub、Oxygen 三个原有私密连接已分配四名成员。建设者和技术工程师已补齐 geo-seosystem、SEO、Domain Traffic、Geoly 四项工作区 MCP。平台不支持按小队自动继承，新成员仍须勾选已有连接，不需要重复填写凭据。决策者已复验自身运行，其他成员的私密变量注入尚未逐一运行验证。

## 管理 App 连接与授权范围

- 管理 App 是 SeineShop AI Manager，单店安装在 ps83if-c4.myshopify.com，不对其他店铺安装，不申请公开分发。
- 现在用的 token 来自工作区私密配置。本地 `.env` 里的旧凭据和旧管理脚本只是历史，不再使用。
- 另一个 App，SeineShop Catalog Manager，保持原状，不使用。
- 有权限不等于授权发布商品或修改生产网页。验证先用只读请求。
- 接入的完整过程见 [历史记录](history/project-state-log-2026-11-to-2026-12-17.md#管理-app-连接与授权范围)。
