# iPhone Duo 库存与 SEO 验收

## 本次授权和实际写入

用户要求本批每个 SKU 库存设为 100，并符合 Google SEO 与 AI 爬虫读取要求。范围为 iPhone Duo 集合，非全店其他商品。

- 908 商品 / 3,643 SKU 均启用库存跟踪；唯一线上履约地点的 available 均为 100，总计 364,300。
- 使用已授权的 `write_products` 与官方 ProductSet 库存字段，完整保留商品全部现有选项/变体 ID；没有扩展凭据权限、删除变体或改变其他商品。
- 先验证 21 SKU，再处理 907 商品；全部 mutation 无 userErrors。全量独立读回数量及变体 ID 一致，库存差异为 0；最终独立读回确认 3,643 个 SKU 售价及变体 ID 未变。
- 集合 SEO 标题已写入 `iPhone Duo Cases & Screen Protectors`，描述说明真实品类、材质/颜色/规格和普通价/批量询价关系。保留原 handle。
- 该库存数来自用户设定，不能视为供应商库存验证；原采购记录仍保持 supplier inventory 未验证。

## 本地代码候选

- `app/components/SiteSeo.jsx`、`app/lib/seo.js`：集合使用 CollectionPage + 当前页 ItemList；商品补 BreadcrumbList，内容与可见页面一致。
- `app/entry.server.jsx`：HTML 明确声明 UTF-8。
- `app/lib/site-guide.js`、`app/routes/[llms.txt].jsx`：可选公开站点说明，链接到集合、产品索引、支持、政策及 sitemap，不含来源/采购信息。
- `app/routes.js`、`app/lib/locale.js`：llms.txt 作为稳定根资源，不加语言前缀。
- `tests/seo.test.mjs`、`tests/site-guide.test.mjs`：覆盖集合分页及本地化链接、可选说明资源、预览 noindex。
- README 补充用途与检查方式；本记录和 project-state 保存真实完成状态。

没有修改 `.env`、认证、付款/结账、GA4 逻辑或店铺密码。尚未 push、尚未部署代码；线上 llms.txt 仍为 404，新增结构化信息与 HTML charset 需发布后才生效。

## 检查结果

- 42 项 Node 测试通过；lint 0 errors，2 项既有 no-console warnings。
- `npm run build`（含 codegen）通过；存在既有 envFile/React Router future 提示和可选 bundle analysis 缺失提示，应用产物生成成功。
- 集合筛选检查与 `audit-source-exposure.mjs --built` 通过。
- 本地浏览器显示集合、产品及分页；初始 HTML 有主标题、正文、40 个商品链接。第二页内容不同，canonical 保留 cursor/direction 自指。
- 本地 HTML 为 `text/html; charset=utf-8`，llms.txt 为 `text/plain; charset=utf-8`；本机环境保持 noindex。
- 生产初始 HTML 已可索引、canonical 正确、有产品内容与可抓取分页链接；Googlebot / OAI-SearchBot 请求均返回实际内容。
- 读取 31 个英文产品/集合 sitemap 分片，覆盖全部 908 商品 URL + 集合 URL，缺失 0。
- 代表集合/商品 HTML 与本地构建未发现来源域名或私有采购字段。
- 元数据更新后生产第一页仍可能短暂命中既有缓存，第二页及本地已显示新标题；Shopify API 已确认数据更新。

本轮不宣称已收录、获得排名、富媒体结果或 AI 引用。没有 Search Console 收录结果、外部 Rich Results Test 或真实用户 Core Web Vitals 数据；它们不以本地检查替代。

## 依据与证据

官方依据：[Google AI 搜索要求](https://developers.google.com/search/docs/appearance/ai-features)、[Google 电商分页](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)、[Shopify ProductSet](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/productSet)。Google AI 搜索沿用基本 SEO 要求，llms.txt 是额外公开说明，不是必要条件或保证收录的手段。

被忽略目录 `.cache/catalog/iphone-duo-2026-11-12/` 保存库存前后读回、写入结果、`inventory-audit-summary.json`、`seo-http-audit.json`、集合元数据结果和前台截图。

Git：上轮采集成果已保存为本地提交 313ce64；已合并远程 a07e30e 的规则更新。推送候选将包含上轮采集工具/记录和本轮 SEO 改动，目标 origin/main。仓库要求每一次 push 单独批准；Production 部署也需针对本次候选确认。


## 2026-12-15 公开智能体说明资源（本地候选）

- 用户要求按美兰网站格式补齐agents.md与llms-full.txt。现场读取参考站agents.md为200／text/markdown;charset=utf-8；llms-full.txt为404。因此前者按真实章节结构适配，后者在同一事实基础上扩展商品核对、语言和政策说明；没有声称复制一个不存在的参考文件。
- 原llms.txt新增两条发现链接，三资源共用site-guide.js。新根资源路由不本地化，预览noindex；agents为Markdown，其余为纯文本，均UTF-8。只描述真实浏览／购物车／Shopify托管结账／报价流程，不复制制造商身份、接口、MOQ、交期、认证或内部信息。
- 工作副本：`/Users/a1234/.codex/worktrees/agent-guides/seineshop`，分支`codex/agent-guides`，从本次fetch成功的origin/main e7cae5f创建并关联聊天；用途仅本轮实施与验证。主目录其他未提交成果保持。对应变更推送、部署并核验且所有资料有去向后按现行收尾规则清理；当前未发布，保留副本。复用同锁node_modules及独立应用依赖软链接，未复制／修改.env或凭据。
- 新鲜587/587回归、lint零错误／2旧warning、独立codegen与build、分类筛选、构建来源审计通过。Shopify官方Toolkit查询明确2026-04；验证器返回No components found，不将其当作应用功能验证。版本参考：https://shopify.dev/docs/storefronts/headless/legacy/hydrogen/deployments/oxygen-runtime 。
- `npm run dev -- --port 3098`只监听IPv6本机回环；遇共享依赖路径被Vite拒绝。另确认不区分大小写文件系统下Vite静态中间件把小写agents.md解析为根AGENTS.md，开发响应不是新路由且没有charset。因此停止该开发进程，未对外暴露，不能用该响应交付。未修改Vite配置，本轮不宣称开发模式同名冲突已修复。
- 使用本轮dist产物与已有MiniOxygen，在127.0.0.1:3098运行独立HTTP预览，所有配置仅从既有本地配置读入内存、不落盘／回显。真实GET三资源均200、正确Content-Type含charset=utf-8、noindex，公开内容以Seine Shop开头且不含项目规范；/jp/agents.md与/de/llms-full.txt均404。浏览器分别读取新两资源并实际截图目视日本語／Deutsch／破折号正常，无替换字符，内容类型与UTF-8正确。
- 本机sitemap.xml为200／UTF-8且预览门控为空，不能代替正式子地图验证。生成源继续排除机器说明，不变更网页URL／lastmod；现有pages测试补英日德排除断言。上线后仍须检查实际生产三资源、地图与pages子图，以及浏览器多语言显示。
- 所列既有站内公开链接全部HTTP200；/api/catalog现有单商品公开lookup亦只读取验证200，没有新增／修改API，也未宣传未实现的数据feed。
- 主目录忽略的.cache/tooling保留agent-guides-{shopify-docs,toolkit-validation,links,catalog-probe,focused-initial,tests,all-tests,lint,codegen,build,dev-help,local-http}-20261215.*证据；.cache/agent-guides-preview-20261215.mjs为本机临时验证工具，不进前台构建。首次dev失败原文保留会话，未伪称其通过。
- 没有push或Production部署；正式新资源仍待上线后验收。没有商品写入、商店设置、凭据或CI变更。

### 同日修订：取消未发布的 llms-full.txt（当前候选）

- 用户确认取消可选详细版；上文三资源记录保留为历史，以本修订为当前交付范围。删除该路由、详细版生成函数与响应分支，以及两保留资源中的发现链接；撤销其根路径匹配，更新现行规范、README、发布说明和测试。保留 llms.txt 与按美兰结构编写的 agents.md，没有迁入冗长的扩展内容。
- 本轮重新通过585/585全量测试、lint（0错误、2项既有warning）、独立codegen、build、分类筛选和构建来源暴露审计。build仍提示缺少可选bundle分析metafile及React Router未来行为提醒，未造成构建失败。测试覆盖保留资源无取消链接及英日德地图排除；没有新增可索引页面，不改sitemap日期。
- 使用重新构建产物的本机HTTP预览确认：/llms-full.txt为404；/llms.txt与/agents.md均200、Content-Type含charset=utf-8、预览noindex，且无取消资源链接。保留资源正文编码显示沿用此前浏览器验收，本轮未重复浏览器及无关交易检查。开发模式同名AGENTS冲突仍未修复。
- 本轮日志及HTTP结果保存在主目录忽略的.cache/tooling/agent-guides-cancel-full-20261215-*。本轮fetch成功，origin/main仍为e7cae5f；主目录其他任务未动。仅准备本地提交，未推送、未部署；生产实际响应与地图仍待获准上线后核验。
