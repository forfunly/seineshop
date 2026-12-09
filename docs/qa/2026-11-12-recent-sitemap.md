# 近期 URL 的生产 sitemap 核对（2026-11-12）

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
