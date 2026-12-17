# 项目状态

这里只写现状，最后核对时间是 2026-12-17。旧的流水记录在 [历史记录](history/project-state-log-2026-11-to-2026-12-17.md)。更新这份文件时，直接改掉过时的内容，不在顶部追加流水账。

## 正式站

- 官网：https://www.seineshop.com。店铺：ps83if-c4.myshopify.com。托管：Oxygen。
- 最近一次 Production 部署：2026-12-17，main 提交 `27dfcbb`，Oxygen 部署编号 5454994。上线内容：PR #15（YICH-756，YICH-740 审查遗留收尾）：站内跨语言跳转不再整页重挂载，Shopify `page_view` 只发一次；日文、德文页输出当前语言词典的 modulepreload；词典下载失败重试一次，仍失败时首屏保持服务端 HTML 不 hydrate，站内跳转改为整页加载；商品页评价区 Suspense 按商品 key，商品间跳转立即显示新商品；本机 loopback 预览不加载 GA，其他非正式域名带 `traffic_type: internal`。
- 部署前在最新 main 上检查：654 项测试 653 通过，唯一失败是已知的代发子应用缺依赖；lint 0 错误；codegen、build、集合筛选、来源暴露审计通过；独立代码审查无阻塞问题，非阻塞项转 YICH-756 后续任务。
- 部署后核对：页面引用的 48 个静态资源全部与本次构建一致（均来自 5454994）；`/jp/`、`/de/` 输出各自词典的 modulepreload，词典与入口 JS 同时开始下载，英文页不预加载；站内从英文商品页跳到 `/jp/` 时页头为同一节点、无英文闪现、Shopify page_view 1 次；商品间跳转新商品 418 毫秒显示，Product 结构化数据 1 份；正式站 GA page_view 不带内部标记。
- 已知遗留（YICH-740 之前就有，未在本次修复）：CSP 拦截 Clarity 的 `c.bing.com/c.gif` 和 Shopify perf-kit 的 `otlp-http-production.shopifysvc.com`。
- 统计口径变化：从 5454385 起，德国访客不同意就不进 GA。Shopify 后台「客户隐私」目前只有德国需要同意，其他欧盟国家、英国、瑞士不需要，是否扩大等 pia 决定。
- 回滚点：上一次部署是 main `84adb4b`，Oxygen 5454385（PR #9，YICH-740）。
- 待办：Clarity 后台遮挡模式未核实（Strict 会整页遮挡），需 pia 确认改为 Balanced 后看一条新回放。
- 正式站开着店铺密码，没有指令时保持开启。

## 已定决策（2026-12-17，pia）

- 定位是综合型货源站，以 3C 为主，之后扩展到个护健康等品类。新增大类要 pia 批准。
- Seine Shop 是店铺品牌，不宣称商品是自有品牌。要不要在页面展示商品的真实厂商品牌，还等 pia 决定。
- 定价不在本项目维护，不改价格，也不推导售价。
- 推送任务分支和开 PR 不需要批准。合并进 main 和部署 Production 由决策者执行。例外见 [Git 工作流](rules/git-workflow.md#分支合并与发布)。
- IndexNow 已接入。商品数据通道（Google Merchant Center 等）暂不开通，规则见 [商品规范](rules/catalog.md)。

## 进行中，未上线

以下是记录里还没上线的工作。接手前先对照远程分支和 PR，确认现在的实际状态。

- **首页改版**：认证商品、店铺评价征集、Blog 和视频区已于 2026-12-17 上线。还缺：店铺评价的真实保存和审核验证，以及商品与视频的精确绑定。详情见 [导航与首页验收记录](qa/2026-11-25-header-navigation.md)。
- **页面逐项对齐参考站**：导航、分类筛选、商品详情页购买区等局部成果已在本地完成。自动阶梯优惠暂缓，因为后台浏览器的安全验证没有完成，pia 要求先不做这一步。
- **技术 SEO 模板修订**：标题截词、摘要兜底、首页三种语言的主题等修复，记录为"本地待发布"，需要核对是否已经进入 main。详情见 [SEO 验收记录](qa/2026-11-12-inventory-seo.md)。
- **商品正文翻译**：日语和德语的商品正文大多还是英文，是已知缺口。

## 已知缺口

- 没有真实用户的性能数据（CrUX）。
- 政策页没有可信的 lastmod。
- GEOly 里还没有监测提问，所以没有 AI 可见度数据。没有数据不等于 0%。
- 本站 GA4 和 GSC 只能通过 geo-seosystem 的站点 12 只读，没有写权限。

## 连接与凭据

现在用的连接以平台上的项目说明为准。所有凭据都存在工作区的私密配置里，不写进仓库。

- **Shopify Admin**：SeineShop AI Manager 的长期 offline token，共 28 项权限，2026-12-17 已核验。新增了配送读写和市场只读。有权限不等于批准修改正式数据。
- **GitHub**：账号 piu218，对本仓库有读写权限，没有管理员权限。
- **Oxygen 发布**：专用部署 token，有效期到 2027-12-16。
- **GA4 和 GSC**：通过 geo-seosystem 的站点 12 只读。
- **GEOly**：已绑定 Seine Shop 项目，可读写。

## 管理 App 连接与授权范围

- 管理 App 是 SeineShop AI Manager，单店安装在 ps83if-c4.myshopify.com，不对其他店铺安装，不申请公开分发。
- 现在用的 token 来自工作区私密配置。本地 `.env` 里的旧凭据和旧管理脚本只是历史，不再使用。
- 另一个 App，SeineShop Catalog Manager，保持原状，不使用。
- 有权限不等于授权发布商品或修改生产网页。验证先用只读请求。
- 接入的完整过程见 [历史记录](history/project-state-log-2026-11-to-2026-12-17.md#管理-app-连接与授权范围)。
