# 全站 SEO 详细规范

网站建设、内容、模板、路由、商品及上线验收涉及本规范时必须读取；适用于整个网站。

## 全站 SEO 规范

- 品牌定位与 Slogan 遵循 [AGENTS.md · 品牌定位与 Slogan](../../AGENTS.md#品牌定位与-slogan)。品牌表达围绕生活场景中的 3C 消费电子及周边；首页与关于等品牌展示场景可自然使用 Slogan，商品、集合及指南仍以本页具体意图与真实信息为主，不将口号批量重复到 title、description、H1 或图片 alt。

### 共享模板与技术验收（2026-12-15）

- 由 PageLayout 提供唯一 main，抽屉和内页使用普通容器。首页可见主标题明确品类，WebSite 与 Organization 使用全站一致的实体标识和已公开的联系方式。
- 商品标题保留有效编辑值，遇导入截词时从真实商品名恢复，避免切断单词和型号。摘要优先采用对应语言的有效编辑稿或商品正文，缺失时使用该语言的商品信息，不追加英语销售模板。未翻译商品单列，不虚构译文或修改后台数据。
- 评分沿用库存 SEO 验收记录，逐项记录样本、依据与通过条件。技术项和内容质量、真实用户性能、收录结果分开核验。不以固定字数、源码前100KB或第三方分数作为 Google 硬门槛。

### 公开智能体说明资源

- `/llms.txt` 保留简要发现入口；`/agents.md` 按公开 Agent Instructions、业务范围、目录浏览、询价流程、交互边界、关键页面、联系和平台说明组织。两者共用 `app/lib/site-guide.js`，不发布仓库 AGENTS.md，不导出全库商品、来源资料或管理接口。
- 资源为稳定根路径，不生成语言前缀；真实页面链接按本站实际路由维护。使用 UTF-8，agents.md 为 `text/markdown; charset=utf-8`，其余为 `text/plain; charset=utf-8`，预览保留 noindex。它们是机器阅读说明，不作为搜索落地页加入 sitemap；页面 URL／可索引正文未变时不改地图日期。上线后实测响应头、浏览器多语言显示及地图排除。
- 只说明已实现的浏览、购物车、Shopify 托管结账和询价能力；商业条款以商品、报价和正式政策为准，不复制参考站的制造商身份、MOQ、交期、接口或承诺。

- 用户要求适用于**整个网站**，覆盖现有页面和后续新增页面、所有模板与组件、前后端代码、路由与信息架构、商品与集合数据、多语言、导航与内链、媒体、sitemap、robots 和部署后的 HTTP 响应。SEO 是全站开发及验收要求，不是单独某个页面的优化任务。
- 以 Google Search Essentials、Google Search Central 的技术要求、电子商务、JavaScript SEO、结构化数据及多语言文档为依据；实施具体功能时查阅相关最新官方要求。参考 TVCMALL 的结构与写法时同时满足本站 SEO 规范，不能复制来源站 canonical、品牌身份或不属于本站的内容与承诺。
- 全站品牌对外统一为 **Seine Shop**；所有页面、功能、前后端业务代码、多语言文案、标题/描述、图片 alt、社交分享及结构化数据不得残留对标网站品牌的任何大小写、空格或连字符写法。品牌替换时同步核对链接、canonical、hreflang 和 Organization 身份使用本站真实信息，不带入来源域名或虚构本站服务。
- 可索引页面通过服务端渲染提供有效的主要内容、标题、描述和链接；检查初始 HTML 与浏览器渲染结果。使用语义化 HTML、清晰的标题层级和有真实 href 的可抓取链接，避免仅靠点击事件或客户端交互暴露重要内容。
- 每类页面按实际内容配置准确、可区分的 title、meta description 和主标题；使用稳定、清晰的 URL、正确的 HTTP 状态码与绝对 canonical。路由迁移时建立合理的永久重定向，避免软 404、重定向链、重复 URL 和模板生成的空白页。
- 错误页或根加载数据不可用时，保留实际错误状态与noindex，不生成canonical、hreflang、分享URL或结构化数据；不得回退到本机地址或猜测生产域名。正常页面继续使用已验证的站点配置。
- 明确不同页面的索引策略：商品、集合和有价值的内容页按业务需要开放；购物车、账户、站内搜索、筛选和排序组合等按用途控制索引与抓取，防止无限参数 URL。分页提供可抓取的分页链接和符合各页内容的 canonical，不能一律指向第一页。robots.txt 的 Disallow 不代替 noindex；需要搜索引擎读取 noindex 时不得同时阻断抓取。预览与测试环境保持访问保护并配置适当的禁止索引措施。
- sitemap 使用有效 UTF-8 XML，仅列出拟索引、公开可访问、返回 200 的规范 URL，排除重定向、404、noindex 及受保护页面。随真实商品、集合和内容变化更新；lastmod 反映页面有意义的实际修改，不伪造为每次请求时间。单文件遵守 50,000 URL 和未压缩 50 MB 上限，超限使用 sitemap index；在 robots.txt 声明正式 sitemap 地址。
- 多语言页面使用实际语言内容、正确的 HTML lang、自指 canonical 和相互对应的 hreflang；语言/地区代码与真实市场配置一致，按需使用 x-default。不可把所有译本 canonical 到同一语言，也不能为没有实际内容的语言或市场批量建页。
- 按页面事实和 Google 支持的类型实现结构化数据，例如 Product、商品变体、Offer、BreadcrumbList 和 Organization；价格、币种、库存、图片、URL 与用户可见内容保持一致。不得虚构评价、评分、折扣、配送或售后信息；按适用的 Google 富媒体搜索要求验证。
- 全站导航、分类和上下文内链帮助用户及爬虫发现重要页面，避免孤立页。商品描述、分类说明和其他内容真实、有用且与本站业务一致，不通过关键词堆砌、批量低价值页或隐藏内容获取排名。图片提供合适的 alt、尺寸及响应式资源，装饰图使用空 alt；重点检查移动端可用性、布局稳定性及 Core Web Vitals，避免关键内容被交互或资源加载阻断。
- SEO 验收同时检查模板代表页和全站 URL 一致性：抓取与索引规则、初始 HTML、metadata、canonical/hreflang、内链、结构化数据、sitemap、状态码、重定向、实际 Content-Type 和多语言编码显示。上线后以真实生产域名复查，按可用权限结合 Search Console 和官方验证工具；本地构建通过不能替代线上验收。记录已验证项、缺口及证据，不把写入规范或 sitemap 提交描述为已收录、已获排名或已完成全站 SEO。


## 商品测评博客与推荐链接

### 博客路径与分类导航（2026-12-09，用户已确认的实施约定）

- 博客首页统一 `/blog/`；主分类 `/blog/<category>/`；子分类 `/blog/<category>/<subcategory>/`；文章 `/blog/<category>/<article-handle>`，不加 `.html`，文章不再嵌套子分类。主题页统一 `/blog/tag/<tag>`。英、日、德沿用无前缀、`/jp`、`/de`。
- 已发表保护壳选购指南归 Product Trend → Top Picks & Recommendations；批发首单清单归 Business Thrive → How To Series。分类由审核后的文章身份映射决定，不根据标题猜测；未归类的其他 Shopify 文章暂保留原规范地址并在 Latest 展示，后续发表时先审核归类。
- 旧 `/blogs/journal`、旧分类／主题／文章地址及单段文章别名直接 301 到最终地址；同步内链、canonical、hreflang、结构化数据与 articles／blog-collections／blog-tags 地图。已知空分类 noindex、不入图，未知分类或错误父子关系返回 404；不因路径变更伪造文章修改日期。
- 当前 React Router 7.16 使用 `future.v8_trailingSlashAwareDataRequests` 保留分类路径末尾斜杠，避免客户端 `.data` 请求丢失斜杠后反复永久跳转；验收必须包含真实点击与服务端 HTML canonical，不只静态路由测试。
- 导航按参考站本轮公开 DOM／CSS 和真实交互适配：Blog、Latest、横向主分类下拉，宽度不足的分类按原顺序收入“…”并侧向展开子类，右侧 Search Blog 实际搜索本站已发表文章。手机使用可展开分类面板；支持触摸、键盘、Escape 和点击外部关闭。本站主题配色与品牌不变，不导入参考站脚本、身份或服务宣称。`q` 搜索结果 noindex、不入地图。

依据用户2026-11-17的要求，后续建设围绕特定商品自动撰写测评文章的能力，并采用 SEO 友好的博客页面模板；本节记录开发要求，不代表自动生成或模板功能已经实现。

- 每篇围绕明确的本站商品及用户实际选购问题组织内容，以可核实的商品规格、功能、使用场景、优缺点及适用人群为依据；没有实际测试证据时不得虚构亲测经历、测试数据、效果、评价或比较结论，并说明分析依据与信息限制。
- 在与正文相关的位置植入对应商品推荐，使用有描述意义的锚文本和真实可访问的本站商品链接；推荐商品与文章主题、规格和选购理由一致，不捏造商品地址或堆砌无关推荐。
- 页面模板服务端输出主要正文及可抓取的商品链接，提供独立的 title、meta description、清晰的标题层级、稳定 URL、自指 canonical、语言标记和合适的图片 alt。按页面事实添加适用的 Article/BlogPosting 与 BreadcrumbList 数据；测评文章不自动等同于符合评分或商品富媒体结果要求。
- 自动生成流程优先复用适用的现有内容写作、SEO 与博客发布 skill，以及项目已有 Journal/文章实现；核实商品事实、推荐链接及模板输出，不批量制造重复或低价值内容。
- 新增、改址或更新文章时执行下方 sitemap 强制维护流程，并验证文章与对应商品的内链、索引策略和实际响应；生成草稿不等于公开发布，公开发布仍须用户明确授权。

## 全部商品的抓取入口

`/collections/all` 及英／日／德对应地址沿用现有公开目录，不另建SEO专用商品清单。页脚提供同语言直达链接；每页最多80个真实商品卡片，首屏以外图片保持懒加载，并保留服务端输出的上一页／下一页实际链接及自指游标canonical。目录有公开商品时规范首页进入pages子地图，游标分页不批量加入地图；无商品的目录不入地图且noindex。索引诊断沿用原sitemap验收记录，区分GSC日期、公开HTTP测量和本地候选，不以缩短分页链保证Google抓取或收录。

## Sitemap 字段完整性与真实更新时间

依据用户 2026-12-02 补充，验收不得仅检查 URL 是否存在，还须检查字段、XML 格式及时间来源。必需节点 `urlset/url/loc`（索引为 `sitemapindex/sitemap/loc`）、命名空间、绝对规范地址、UTF-8 与实体转义必须正确；实际语言替代链接及图片字段按真实资源输出。

- 商品地图数据源（2026-12-04修正约定）：使用完整游标分页的公开 Storefront `products` 清单，同一完整结果计算实际分片数、商品地址、图片和 Product 自身的 `updatedAt`。原生 PRODUCT sitemap 的页数和条目时间已观察到空分片及随查询变化，不作为这两项的可信来源。不以有库存作为收录条件；不改商品发布、价格或翻译。分页错误、循环游标、重复身份或不完整数据不得缓存或输出成成功的部分地图；缓存按店铺隔离且有明确有效期。
- 全量对账复用 `scripts/audit-sitemaps.py`，报告归现有 `.cache/tooling/`，采用带时间的独立 JSON 文件、不覆盖历史、不自动清理；公开商品全集与三语地图逐项比较，记录遗漏、多余、重复、空分片和日期差异。公开 Storefront 视角不冒充 Admin 全库存，也不把地图覆盖等同 Google 收录。证据沿用 `docs/qa/2026-11-12-recent-sitemap.md` 追加日期模块，保留原验收。

- `lastmod` 在协议中是可选项，项目要求有可信页面更新时间的资源应输出，不得在映射过程中丢失；商品、集合及文章优先使用上游真实更新时间。静态页面须建立有证据的实质内容修改时间来源，不能用每次请求、构建或部署时间代替。缺少可信来源时明确登记缺口，暂时省略而非伪造。
- 日期采用有效 W3C 日期／时间格式；页面条目的时间代表该页面实质修改，索引条目的时间代表对应 sitemap 文件修改，两者不得混用。`changefreq`、`priority` 不属于必需字段，Google 不使用这两项，不为凑字段填无依据数值。
- 回归须覆盖真实日期保留、无效日期不输出、各资源映射及规范 URL／语言一致性；生成器测试和生产实际 XML／响应头验收分别记录，不能以规则已写或测试通过宣称线上已完成。
- 列表类页面（博客首页、分类、标签、新品页）的 lastmod 取其所列条目可信更新时间的最大值；任一条目缺少可信时间则整页省略，不以部分最大值代替（2026-12-16）。代码定义的静态页面在 `STATIC_PAGE_MODIFIED` 登记日期，证据为该页自身源文件的 git 实质修改记录，并在对应 QA 列出。政策页 Storefront 无更新时间，维持不输出 lastmod 的登记缺口，不为补字段把 Admin token 放进 Oxygen。

官方依据（核对日期：2026-12-02）：[Sitemaps XML 协议](https://www.sitemaps.org/protocol.html)、[Google sitemap 最佳实践](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)。

## IndexNow

依据 pia 2026-12-16 批准（YICH-729）：页面新增、更新或删除后，通过 IndexNow 通知 Bing 等参与引擎。Google 不支持 IndexNow，仍依靠 sitemap 和 GSC，本流程不改 Google 提交方式。

- **触发源只有 sitemap**：`scripts/indexnow-sync.mjs` 读取正式站 `/sitemap.xml` 全部分片，与上次快照比对；「什么时候算更新」与 lastmod 是同一套规则。推送条件：新增 URL、lastmod 前进、无 lastmod 的页面（政策页）正文文本指纹变化、已移除且实测 404/410/301/308 的 URL。仍返回 200 的移除 URL 暂缓，下一轮复核。不使用 Shopify webhook（文章、页面、翻译无对应主题，且需新增生产凭据）。
- **运行方式**：GitHub Actions `.github/workflows/indexnow.yml`，每 6 小时一次（UTC 第 23 分），可手动触发；仅 `contents: read`，不使用任何 secret，快照存 Actions cache，运行日志保存 30 天的 artifact。仓库为公开仓库，标准运行器不计分钟。修改频率、触发条件或工作流属于 CI 变更，须用户明确批准。
- **密钥**：IndexNow key 按协议公开，维护于 `app/lib/indexnow.js`，由同名路由 `/<key>.txt` 以 `text/plain; charset=utf-8`、noindex 提供。轮换时同时改常量和路由文件名，旧 key 文件保留到新 key 验证通过。它不是 Shopify/Google 凭据，不放 `.env` 或 Oxygen 变量。
- **防误推**：只接受 `https://www.seineshop.com`；首次运行（或快照缺失）只建立基线，不全量推送；任一分片失败或 XML 不完整即中止且不更新快照；URL 总数较上次减少超过 20% 中止；单次候选超过 500 条中止并以失败退出（GitHub 通知即告警）；同一 URL 24 小时内不重复推送；IndexNow 返回 200/202 才记为已推送，其余（含 429）保留旧记录待下轮重试。默认 dry-run，只有 `--submit` 才发送。
- **人工抽查**：`node scripts/indexnow-sync.mjs --url <正式URL> [--url ...] --submit` 只推送指定的正式 URL，不改快照；用于验收抽样，不用于批量推送。
- **验收口径**：以 IndexNow 返回码为准（200 已接收、202 key 待验证），不等于已抓取或已收录。pia 2026-12-16 决定暂不开通 Bing Webmaster Tools。

官方依据（核对日期：2026-12-16）：[IndexNow 文档](https://www.indexnow.org/documentation)。

## URL 变更与 sitemap 强制维护流程

依据用户 2026-11-12 要求，每次新增页面、修改地址或更新页面内容，sitemap 同步是该任务的必做项，不能留到后续单独处理。此规则适用于商品、集合、文章、自定义页面及其真实多语言版本。它规定开发与验收流程，不代表已经新增自动化程序，也不改变生产发布和每次 Git push 的授权边界。

1. **先列明变更 URL**：记录新增地址、旧地址与新地址映射、内容更新地址、语言版本及索引策略。只有公开、可索引、返回 200 的规范地址进入 sitemap；购物车、账户、搜索、私有查询结果、noindex、404/410 和重定向地址不加入。
2. **同任务同步生成源**：沿用现有动态 sitemap 架构。`/sitemap.xml` 是索引入口，页面 URL 写入其指向的对应类型和语言子 sitemap，不把 URL 直接混入 sitemap index，不另造静态副本。自定义路由检查 `app/lib/sitemaps.server.js` 的 `STATIC_PAGES`；Shopify 动态资源核对实际发布状态、资源映射、分页和生成结果，不能仅以后台保存成功作为 sitemap 已更新的依据。
3. **区分新增、改址与内容更新**：新增规范 URL 加入对应子 sitemap；改址时移除旧 URL、加入新 URL，并设置到最终地址的 301 或 308 永久重定向，避免跳转链。内容更新但 URL 未变时保留唯一条目，仅在有可信时间依据且发生实质更新时更新 `lastmod`。不要重复添加 URL，也不要把每次构建、访问或部署时间写成页面更新时间；无可信日期则省略该字段。
4. **同步 SEO 与内链**：更新 canonical、真实语言版本的 hreflang、导航/页脚/正文链接和相关结构化数据 URL；确认 robots.txt 声明正式 sitemap 入口。保持正式 HTTPS 域名、UTF-8 XML、正确转义及去重；超过单文件 50,000 URL 或未压缩 50 MB 时正确分片并更新索引。
5. **发布前验收**：运行 `node --test tests/sitemaps.test.mjs` 和受影响检查。对本批每个 URL 验证“应加入的已加入、应移除的已移除”，并检查状态码、重定向目标、canonical、语言前缀、索引许可及 XML 内容。新增资源类型、分页或过滤逻辑时补充有针对性的回归测试。涉及前台/发布的任务仍须执行工程规范规定的完整验证。
6. **发布后复验**：直接读取正式 `/sitemap.xml` 及受影响子 sitemap，确认缓存已刷新并核对实际 URL 集合；检查新地址 200、自指 canonical、旧地址永久跳转和 UTF-8 响应。若尚未获准上线，记录为“本地通过、线上待验”，不能声称已完成正式 sitemap 更新。
7. **记录与收录边界**：在该任务验收记录中列出 URL 映射、sitemap 分片、验证结果和日期。Search Console 提交状态与页面收录状态分别记录；不要求每次内容修改都重新提交相同 sitemap，不用重复提交代替生成与验证，不把 sitemap 更新描述为保证抓取或收录。

官方依据（核对日期：2026-11-12）：[Google：构建和提交 sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)、[Google：使用 sitemap 索引管理分片](https://developers.google.com/search/docs/crawling-indexing/sitemaps/large-sitemaps)。后续实施涉及标准变化时重新核对官方文档。
