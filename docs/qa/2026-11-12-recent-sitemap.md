# 近期 URL 的生产 sitemap 核对（2026-11-12）

<a id="variant-links-20261221"></a>
## 2026-12-21 变体链接（北京时间，功能已部署，替代商品未发布）

- 2026-12-22 C 原链接图库补核。上一条的 8 张指当时已导入 Shopify 的图片，未覆盖来源详情图库。本轮仅访问同一来源商品页一次，读取主图库 10 张及 shadow DOM 详情图 49 张，按标准原图 URL 去重为 56 张。排除 5 张含中文和供应商水印的机型表、1 张含中文颜色标签的合照，其余 50 张保留。新增 45 张全部 READY，原五色封面保留；棕 13、黑 8、蓝 10、红 9、紫 10，按颜色写入全部 160 个变体既有 PUBLIC_READ supplemental_gallery。对照完整备份验证变体 ID、SKU、原主图、价格、库存及其他原字段未变，原 source_snapshot 各键保留并追加 image_audits，Storefront NONE。API 全部 userErrors 为空，读回核对五组图库互不混色、全部媒体有归属。A 再确认 DRAFT、0 图、78 变体，所有渠道未发布，保持下架。C 仍为 DRAFT，未发布或提交索引。受限备份和逐图来源、排除原因、媒体 ID 位于 .cache/tooling/c-gallery-*-20261222.json；原描述“两卡槽加一钱夹”与示意图卡位数量存在差异，已私存原文与待核事项，示意图不能证明 32 组机型开孔。未推送文档或部署。
- 2026-12-22 按用户要求暂停上架及搜索提交，目视检查两款全部 8 张商品图。A 商品 9925116100867 的黑、深棕、浅棕 3 张均含中文，已使用 fileUpdate 的 referencesToRemove 从该商品移除，userErrors 为空。读回媒体 3→0，78 个变体图片关联均已清空，变体 ID 与 SKU 保持不变。C 商品 9925120426243 的棕、黑、蓝、红、紫 5 张未见中文，全部保留，160 个变体的图像映射逐项比对未变。两款仍为 DRAFT，未发布。未改价格、库存、原商品或无中文图片，未全局删除 Files 原件。正文没有嵌入图，变体 supplemental_gallery 均为空。删除前后备份存受限、Git 忽略的 .cache/tooling/chinese-image-audit-20261222-before.json 与 chinese-image-audit-20261222-after.json，权限 0600。本机独立预览仍持有旧图快照，不能作为后台移除后的显示证明。A 当前无图，不补无依据的替代图。
- 生产验收补充。PR #27 合并为 ebcd740，官方 CLI 在 Node 24.24.0 下部署并验证成功，Oxygen 资源 5487649。正式站资产 entry.client-D1s7MZtS.js / root-B5Zj6MjX.js 与本次产物一致，部署后远程 main 仍为 ebcd740。三语首页和机型筛选 200，新两款草稿抽样规格地址 404，Storefront 读取返回 null，未启用零价格草稿销售。正式 /sitemap.xml 为 30 子图，商品 12 子图共 2,436 个唯一地址，未包含两款草稿或规格别名。robots.txt、llms.txt、agents.md 均 200 且明确 UTF-8。普通浏览器仍见此前已记录的 React 418/423，未宣称修复。后台 Hydrogen 网页要求本人 MFA，未继续操作，部署成功与版本证据来自官方 CLI 和真实生产资产。
- 2026-12-21 机型联动复验。两款草稿 238 个变体共 320 个单型号入口，含保留组合共 376 个唯一规格地址。分类按单选 Model 匹配，切色带入机型，未复制 SKU。通过原项目 Storefront 只读配置复跑索引与 12 张商品子图，2,436 条，无草稿及别名。712 项测试通过，构建、集合筛选及来源审计通过，原 lint 警告和分析摘要提示沿用。未推送或发布。
- 本机独立预览复用分类筛选与地址解析逻辑、Admin 草稿图与变体，未接交易或完整线上主题。四个机型共 32 个颜色入口 HTTP 检查通过。专用浏览器黑色 18 Pro→17 Pro 变体 ID 相同，切蓝色保留 17 Pro 且变体 ID 改变。草稿兼容性仍需开孔验证。
- 复用 sourcing-check 工作副本，分支 codex/sourcing-check。Shopify Admin 只读核对两款 DRAFT，分别 78 和 160 个规格。按 ID 合并，复查仍为 238 条，无重复。Storefront API 2026-10 查询通过 Toolkit 校验。未改商品或发布状态。
- 使用真实 Storefront 数据与正式域名 Request 在内存执行本地 sitemap 生成器，索引响应 200，英/日/德商品子图 12 张共 2,436 个地址，未见重复地址、两款草稿主地址或其变体地址。本机 localhost 因关闭索引返回空索引。仅已发布主地址入图，防止变体地址与主地址冲突。
- 本地 Chrome for Testing 旧商品选项黑→蓝→绿，SKU、主图和颜色对应，桌面及 500px 窄窗验证。两款草稿各抽一条变体路径，三语真实 Storefront 均 404。使用模拟 Storefront 响应验证 238 个 ID 往返、不可用时拒绝匹配、德语购买表单与相邻颜色链接、旧参数 301、canonical、hreflang 及 Offer。没有真实下单。
- 首轮全量 711 项通过，lint 0 错误及原有 3 条 console 警告。codegen、build、集合筛选和构建来源审计通过，保留 Router、envFile 和构建分析摘要缺失提示。正式上线前仍须验证新商品可见时三语切换、刷新、价格、库存、购物车及正式子图。未推送、部署或提交搜索引擎。

## 2026-12-16 用途选品列表替代旧榜单（本地候选）

- 新规范地址为`/collections/everyday-carry`、`/collections/charging-essentials`及日德对应版本。首页／导航内链同步，旧eu-top-rankings／trending-products的collections／discover三语12入口实测直接301并保留query；旧址不入地图。仅真实非空用途查询进入collections分片，lastmod为本日实际内容变更2026-12-16，不推移其他内容日期。
- 最新隔离源码＋真实只读Storefront＋正式域名Request内存模拟：总图156子图、三语pages及collections共7响应200／application/xml; charset=utf-8；新两区各语言各唯一，旧两榜单为0，首页唯一且日期正确，API排除。本机9页面与12跳转共21HTTP响应通过；未改.env或本机索引门控，生产读回仍待部署后执行。详细范围与限制归原导航QA最新更正模块。

## 2026-12-16 首页内容追加（本地候选）

- 认证商品／评价填写入口／Blog／YouTube框架为首页实质内容更新，三语首页唯一规范URL不变，真实lastmod同步为2026-12-16；已有文章地址和正文不改，不因检查伪造文章日期。
- 新增/api/store-reviews为私有no-store/noindex资源，未纳入地图。sitemap回归核对三语首页唯一及新日期；本机3089索引200、application/xml; charset=utf-8、预览门控为空，pages子图404，未开启生产索引或修改.env。正式域名模拟生成结果在下方最终补记，不等于生产发布。

- 最终源loader真实公开数据模拟正式域名：总图156子图及三语pages共4响应均200／UTF-8，首页各唯一、lastmod=2026-12-16，API条目0；未更改.env或打开本机索引。独立候选602/602及build通过；生产读回须发布后执行。

## 2026-12-15 首页编排候选（仅本地，未发布）

- 实质内容更新范围：`/`、`/jp/`、`/de/`，无新增或迁移URL。`STATIC_PAGES`与三语映射保留唯一规范地址；`STATIC_PAGE_MODIFIED['/']`已是本日真实日期2026-12-15，此次不因构建或检查改为请求时间。认证／趋势／榜单空集合及查询链接不进入地图。
- 全量595测试通过，其中原sitemap回归核对三语首页存在、唯一、lastmod为2026-12-15；未新增无证日期。生产构建本机3089实读 `/sitemap.xml` 200、`application/xml; charset=utf-8`，localhost门控为空索引；英／日／德pages分片均404，符合本机禁止索引，并非生产地图验证。
- 英／日／德首页真实浏览器检查、共享页脚集合／商品代表页通过；生产尚无此次候选，正式索引／分片缓存／编码显示仍须发布后核验。首页内容缺口见原导航QA的H01–H12，不以测试通过宣称业务内容已完整。

用户要求将近期更新 URL 全部同步到 sitemap。读取正式 https://www.seineshop.com/sitemap.xml 及全部 108 个子 sitemap，解析 22,011 个条目与 22,011 个唯一 URL，无重复。

## 范围与结果

- 根据本批导入清单，核对 908 个商品 handle。
- 同时核对 `/collections/iphone-duo`、`/page/order-tracking`、`/support`、`/collections`、`/discover/b20a` 与首页。
- 英、日、德每种语言 914 个预期地址，共 2,742 个，缺失均为 0。
- 旧 `/order-tracking` 及其日、德地址均不在 sitemap；新 `/page/order-tracking` 及对应语言地址均已包含。
- 每种语言的 908 个商品条目均包含数据源生成的 lastmod。静态页面未凭此次核查伪造修改时间。
- 抽查新物流页、iPhone Duo 集合及一个本批商品：正式 HTML 可读取，canonical 自指，robots 为 index/follow。未逐个请求全部 2,742 个落地页。
- 11 项 sitemap 测试通过。

## 处理结论

此前商品数据和路径变更已随动态 sitemap 在生产生效，本轮发现零遗漏，因此没有改写生成器、重复添加条目、伪造 lastmod 或执行无必要的部署。未向 Search Console 重复提交，未声称 Google 已收录。未推送 GitHub。

原始汇总保存在本地忽略文件 `.cache/tooling/recent-sitemap-audit.json`。首次 Python HTTPS 批量读取遇到临时 TLS 连接中断；随后使用证书校验正常的 curl 重试完成全部分片读取，没有跳过失败分片。


## 2026-12-04：GSC 未收录排查及商品 sitemap 本地修复

### 结论与证据范围

- 沿用此前 12 月 3 日读取、数据更新至 11 月 30 日的 GSC 证据：所有已知网址未索引 24,023，其中已发现尚未索引 23,638、已抓取尚未索引 44、noindex 170、备用 canonical 168、重定向 3。已提交范围为已发现 23,638、已抓取 41、已索引 4,250。此处不是 12 月 4 日重新刷新后的收录数；单 URL 检查曾与汇总有延迟差异。noindex／规范替代／重定向需按用途判断，不能全部要求收录。
- 本轮完整、无需凭据的公开 Storefront 2026-04 默认上下文全量读取 9,605 个商品；正式地图 153 分片、28,938 条唯一 URL，三语商品各 9,605、遗漏 0、多余 0、重复 0。此范围不等于 Admin 全库或全部市场可售库存。
- 正式商品第 40–45 分片在三语共 18 份为空。这是上游页数 45 与实际资源不一致，不能据此推断缺商品或详情页不存在。原生成器直接信任该页数。
- 原生 PRODUCT sitemap 的 updatedAt 在未发生对应 Product.updatedAt 变化时随读取改变：B20A 实际日期 2026-11-01T12:02:00Z，原 feed 两次为 12 月 3 日 10:36:38／10:37:12。全量正式三语商品日期均与实值不一致。因此不是仅 sitemap 未刷新，而是引用了不可靠的上游日期字段。
- 多语言结论仍仅限既有抽样：界面已有日德翻译，商品名称、正文、SEO 标题／描述及结构化描述仍回退英文；不能称仅有语言路由，也不能称英文已完成母语 SEO 优化。内容质量是待改善项，尚无证据证明它单独造成全部 24,023 条未收录。

### 本地修复及验证

- 商品清单改读完整 products 游标连接、真实 Product.updatedAt 和 featuredImage；两端并发读取并校验重叠顺序，拒绝异常／重复／停滞／不完整结果，不把部分结果当成功。已售罄公开商品保留。
- 同一店铺清单缓存 300 秒，XML max-age 300 秒；实际清单决定 250 商品一片的数量与条目。原主地图路径和三语前缀保留，退役商品第 40–45 片返回 404。
- 用实际 loader 和公开 Storefront 权限生成并解析全部 135 份候选分片，28,938 条唯一 URL 与正式集合完全相同；三语各 9,605，空片／遗漏／多余／重复均 0，索引引用逐一一致、状态均 200／UTF-8。两次读取间 5 个商品实值更新，逐个重新查询 Product.updatedAt 后全部与候选相符，未将其误算为生成器日期错误。
- 首次真实冷生成约 12.4 秒；同进程缓存命中约 1 毫秒。后者是内部请求／模拟缓存测量，不代表真实 Oxygen 边缘延迟；首次冷读取仍有成本。未部署，实际生产缓存和延迟须发布后核验。
- 新鲜验证：552/552 自动测试通过；lint 0 error、2 个既有 warning；codegen／build、集合筛选、构建来源暴露检查通过。构建仍有既有 envFile／Router future 提示及 bundle 分析摘要缺少 metafile 提示，构建退出 0，不将分析摘要视为已生成。
- 浏览器仅回环端口 3097 展示保存的真实 loader XML；日语第 39 片 105 URL，HTTP 200、application/xml; charset=utf-8、UTF-8、无 parsererror／替换字符，实际截图可读 URL／日期。该检查不是正式域名或完整 Hydrogen HTTP 验收。本任务自建页 13 已关闭、临时服务停止；其他任务标签保留，空闲退出器确认有非空页而保留专用浏览器。
- 审计脚本升级为完整公开商品／正式全地图对账，离线回归涵盖漏语言／空片区分、重复／过期 URL、等价时区日期；输出仅写全新私有报告，不读凭据、不覆盖历史。

原始证据（均在 Git 忽略的既有 .cache/tooling 内保留）：

- sitemap-audit-20261204T065050436008Z.json：正式完整对账。
- sitemap-candidate-1796367652045.json：实际 loader 的索引及 135 份 XML。
- sitemap-candidate-validation-20261204.json：逐 URL／日期／索引引用对账及 5 项更新读回。
- sitemap-full-tests-2026-12-04.log、sitemap-build-2026-12-04.log：测试与构建。
- 首次候选读取因无 token 上下文无法读取既有分类 metafield 失败；改用既有已配置公开 Storefront 权限后完整成功，未修改凭据或 .env，未将失败部分当完整证据。

### 收录与内容下一阶段（本轮仅准备，未批量写商品）

1. 先单独批准本次 origin/main 推送，再单独批准生产部署；发布后重新跑完整对账、核验正式响应／冷缓存延迟，确认 GSC 能读到当前主地图。提交 sitemap 只是发现线索，不保证收录。
2. 从 GSC 分别抽取已发现未索引／已抓取未索引 URL，检查实际 URL 状态、Google 选择 canonical、200／robots／noindex、可见正文和站内入口；优先有展示或明确业务价值的商品，避免把正常工具页排除项一并处理。
3. 已按公开目录准备 100 商品种子（充电、线材、保护膜、保护壳、其他配件各 20），存于 product-localization-seed-20261204.json，含真实 ID／handle／三语 URL。仅按类目选取，不虚称销量或搜索优先级；须先与 GSC 状态和真实商品事实交叉核验，再确定正式首批。首个充电样本为 B20A，便于追踪既有证据。
4. 首批补真实兼容机型、材质、尺寸／功率等已有依据、使用限制与场景；英语同时校对，日德翻译商品标题、正文、SEO、结构化数据对应可见文案，核对母语搜索用词及变体标签。不能只翻菜单或机械换关键词；参数缺失不编造，不承诺批量翻译即可收录。
5. 补重要类目／指南到商品的可抓取内链，复核 canonical／hreflang 和真实 lastmod。发布少量有实质改善的代表 URL 后请求索引，大量 URL 依靠更新后的地图；按发布后第 7／14／28 天手动对比抓取／索引／展示。这是建议复查节点，未创建自动任务，也不是收录期限承诺。

当前仅本地候选，未 push／未部署／未向 Google 重新提交，未修改正式商品或翻译，2.4 万未收录没有据此变成已收录。参考 Google 官方 build-sitemap 与 ask-google-to-recrawl 文档；请求重复抓取不会加速，同样不保证纳入结果。


### 2026-12-09 博客规范路径迁移（本地候选，生产未发布）

用户确认不加 `.html`，文章位于主分类下，子分类用于列表与面包屑；本次与响应式分类导航同一任务实施。商品地图算法、商品发布与真实日期来源未改变。

| 旧路径 | 最终路径 |
| --- | --- |
| `/blogs`、`/blogs/journal`、`/blogs/category/latest` | `/blog/` |
| `/blogs/category/<parent>` | `/blog/<parent>/` |
| `/blogs/category/<parent>/<child>` | `/blog/<parent>/<child>/` |
| `/blog/iphone-18-pro-max-case-review`、`/blogs/journal/iphone-18-pro-max-case-review` | `/blog/product-trend/iphone-18-pro-max-case-review` |
| `/blogs/news/how-to-buy-wholesale-phone-cases`、Journal及单段旧别名 | `/blog/business-thrive/how-to-buy-wholesale-phone-cases` |
| `/blogs/tag/<tag>`、旧Journal主题别名 | `/blog/tag/<tag>` |

- 英、日、德保留原语言前缀，查询参数在旧址301中保留，最终页面返回200；目录结尾 `/` 与文章不带 `/` 统一。未分类的其他Shopify文章保留其旧规范身份，不在本次臆测归类。
- 使用真实公开Storefront数据调用本地生成器，读取三语9张博客地图：articles各2条、blog-collections各5条、blog-tags各1条。列表仅为首页、Business Thrive／How To Series、Product Trend／Top Picks & Recommendations；没有空类、搜索、旧址或重复条目。原始报告`.cache/tooling/blog-real-sitemap-20261209.json`。这是真实数据生成验收，不是生产XML已更新。
- 本地合成正式域名请求验证三语博客子图仍由总索引指向；全目录分片计数沿用已验证商品生成器，本轮未重新宣称生产135子图已迁移。英文／日文／德文HTTP共42项检查包括新地址200、自指canonical、旧址直接301、query保留、合法空类及搜索noindex；报告`.cache/tooling/blog-http-check-20261209.json`。受保护的localhost索引状态不当作生产索引许可。
- 初轮真实浏览器发现默认React Router把尾斜杠从SSR location与`.data`请求中移除，分类点击产生重复202跳转响应。已在现有配置启用`future.v8_trailingSlashAwareDataRequests`，复验初始HTML保留`/blog/`，客户端使用保留斜杠的数据请求，实际分类点击与搜索能加载正确文章；没有通过去掉canonical校验或跳过301规避。
- 文章真实`updatedAt`来源不变，不以改址／构建时钟更新文章日期。canonical／hreflang／结构化数据／作者链接／首页卡片／页脚及帮助入口同步。
- 生产待本次push及独立发布授权后，复查正式旧址跳转、三语新址、总图及9张博客子图缓存；不重复GSC提交代替验收，不保证收录。

- 本轮最终验证569/569、lint0error／2原有warning、codegen/build、集合筛选、构建来源审计及diff检查通过；scope清单与浏览器结果见原导航QA“2026-12-09 博客导航与路径迁移”。本轮保留既有nonce警告及构建分析metafile缺失提示，不改为无警告结论。

### 2026-12-09 抓取入口优化（本地候选，未推送／未部署）

用户要求继续推进最初GSC问题，先完成可逆的代码优化；本轮没有新增push／生产部署授权，没有改Shopify实际商品、翻译、发布状态或凭据。

- GSC抓取统计上次更新2026-12-07：过去90天www主机50,183请求、裸域42请求，平均响应348ms；两个主机均“没有问题”；200显示100%（界面四舍五入，其余响应各小于1%，不能解释为零错误），发现64%／刷新36%，HTML76%／JSON23%。不是完全不抓或已证实服务器过慢，不把本机外网测时替代Google统计。索引报告仍为12月4日，提交范围已收录7,642／发现未索引20,233／抓取未索引50；这轮本地修改不能追溯归因为该报告增长。
- 代表URL：德语`/de/products/07ce0004-shockproof-motorcycle-phone-mount-holder-bike-handlebar-waterproof-navigation-stand-6348000156a`。实际URL检查显示“已发现、尚未编入索引”，来源含总sitemap及对应日语页，上次抓取／用户canonical／Googlecanonical均“不适用”；未点请求索引或验证修正。公开HTTP抽查该页及德语鞋垫商品均200、index/follow、自指canonical、lang=de，H1仍英文；不能外推所有商品，也不能把尚未抓取解释为Google已判低质量。iPhone18分类也在发现未索引样本中，其公开HTML含79个商品链接，不能笼统归因为所有分类没有链接。
- 已证实的目录弱点：正式`/collections/all`初始HTML仅8个唯一商品链接，分页已有真实href；页脚没有直达全部商品；三语正式collections子地图均不含这个目录。此次每页改为80，前三图eager／其余lazy，保留原生双向游标分页和商品URL，页脚新增已有翻译的All products。按此前9,605个公开商品、只沿此目录遍历计算，由1,201页降至121页；并非整个站点实际点击深度或Google必走路径。
- sitemap同任务同步：目录有商品时三语规范首页进入现有pages子地图，可信本次页面修改日2026-12-09；游标页不批量入图。空目录noindex／不入图。真实公开目录调用本地生成器，总索引135子图，三语pages各19条，均包含一次对应全部商品URL，UTF-8／lastmod正确。只重验总索引和3张受影响pages子图，没有声称本轮重做135张全量商品对账或已正式生效。
- 自动验证：576/576通过；lint 0error／2既有console warning；codegen、build、集合筛选、构建来源暴露审计均退出0。保留envFile／Router future及bundle分析metafile缺失提示，不称零告警。Shopify AI Toolkit按Hydrogen2026-04核对getPaginationVariables；组件校验未发现受支持组件可查，因此不替代真实项目构建和SSR测试。
- 真实本机三语首页及下一页共6次HTTP均200，每页80个独立商品链接、两页无重叠、自指canonical正确；本机保持noindex。HTML约421–459KB（80卡片），保留lazy图；本机测时不当生产性能基准。真实浏览器英文Load more累加至160卡片；德语390px手机无横向溢出，新增Alle Produkte入口可见且指向本语言目录。现有nonce mismatch仍出现。手机快速预览并发请求出现500，响应为本机Miniflare “The script will never generate a response”；失败的代表接口单独本机重试及正式域均200，未查清并发根因，也不称快速预览稳定性已解决。本轮不以该结果推断Google线上抓取被同一错误阻断。
- 下一阶段：发布获准后验证正式三语目录、分页和总图／pages子图实际响应；从GSC继续抽样并优先补商品母语标题、正文、SEO和规格证据，检查真实分类归属／指南内链。按同口径跟踪新抓取和收录变化，不反复提交地图、不保证期限或全量收录。

原始证据沿用私有`.cache/tooling/`：gsc-crawl-stats-20261209.json、crawl-http-20261209.json（修改前正式公开HTTP）、catalog-crawl-http-20261209.json（修改后本机真实HTTP）、catalog-crawl-sitemaps-20261209.json（真实数据本地生成器）、catalog-crawl-tests-20261209.log、catalog-crawl-full-tests-20261209.log、catalog-crawl-lint-20261209.log、catalog-crawl-codegen-20261209.log、catalog-crawl-build-20261209.log、catalog-crawl-source-audit-20261209.log。未创建自动定时任务。

### 2026-12-22 共壳组合网址调整

- 用户确认 C 款使用 `iphone-18-pro-17-pro` 固定组合命名，并要求上架及核对 canonical。此次本地候选只调整 C 款的 160 个规格网址，不改变 A 款的映射和草稿状态。
- C 款黑色组合规格的地址为 `/products/geometric-wallet-stand-case-for-iphone-18-pro-17-pro-black-ss-w02-bk-02`。17 Pro 和 18 Pro 分类入口指向同一地址、变体及 SKU。商品选型保持一个共壳选项，不提供拆分机型按钮。用户随后指出商品尚未上线，已按其明确要求移除试拟的单机型及旧组合别名，不设置 301。最初保留跳转的本地提交 `4f7082b` 已由本轮修正替代，尚未发布。核对全表共排除 125 个与最终地址不同的试拟地址，A 款登记内容逐字节未变。
- 服务端真实路由测试覆盖当前规格、切色链接和加购变体，并验证试拟别名在英文、日文、德文请求下返回 404，且不带重定向目标。实际 SiteSeo 组件渲染验证英文、日文、德文每页只有一个 canonical，指向对应语言的 SPU 主地址。规格地址不入 sitemap，已发布商品主地址沿用动态地图生成源。正式 sitemap 与新地址仍待本次发布后验收。
- 本轮在既有工作副本合并远程 `9efa89c`，保留原有图库验收文档。Node 24.24.0 下本轮修正后全量 718 项测试通过。lint 零错误、3 条既有警告。codegen、build、集合筛选和构建来源暴露审计通过。构建仍提示既有分析文件缺失，不影响构建退出结果。
- 前轮后台只读核验已确认店铺身份，C 款为 DRAFT，50 张媒体、160 个变体，正式价格与可售库存均为零。A 款仍是 DRAFT，0 张媒体、78 个变体。未改价格、库存、机型参数或原始来源记录。
- 当前等待用户选择 C 款是否先以售罄状态公开展示，以及按项目规则确认本次代码推送。没有执行商品发布、Git push 或生产部署，不能将本节视为已上线。机型兼容性仍只有既存来源声明，开孔未完成独立核验。
