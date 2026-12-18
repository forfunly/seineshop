# 首页导航与落地页本机验收（2026-11-25，北京时间）

<a id="homepage-media-polish-20261216"></a>
## 视频悬停与Blog视觉返修（2026-12-16，北京时间；本地候选）

- **追加：悬停速度返修与尺寸（同日）**：旧实现每次hover／离开及开启声音均重建；现改接近800px准备最多两个持久播放器，桌面静音首帧缓冲后立即暂停，触屏／减少动效不做首帧自动缓冲。悬停立即mute/play，移开pause保留，开启声音复用同iframe；滚离及切后台暂停，封面直到PLAYING才淡出。未公开或提取YouTube媒体源文件。保留工作区同期移除顺播复选框的改动，仍默认顺播且末条停止。
- **真实速度与边界**：首版仅cue的首播3105ms／再次291ms，补首帧缓冲后两条分别293／273ms且同iframe，切片前一条state2／后一条state1，点击后同iframe、muted=false。缓冲在hover前完成；该本机样本不代表所有网络或CWV。ESR公开HTML使用Vidhash widget，公开脚本使用MP4/HLS源；本站仅有YouTube链接，第三方首播网络延迟未宣称消除。
- **本轮验证**：1440英文300px、900日语260px、390德语238px、320德语210px、430日语240px，无页面横溢；手机无hover／预备状态5且time0，实点有声state1，横滑可达第二卡。623/623全量、55相关含sitemap、lint零错误两旧warning、codegen／build／筛选／构建来源审计通过。控制台无error，有YouTube初始化postMessage及allowfullscreen警告，不屏蔽。沿用同日首页lastmod，无URL／元数据变更；地图实际结果见后补。唯一成功创建任务页52已关；ESR新建超时页未保留，其余用户页保留。本机3090，未push／Production。
- 本轮真实Storefront正式域名模拟总图与英日德pages均200／XML UTF-8，首页唯一且lastmod2026-12-16，私有API排除，证据.cache/video-speed-sitemap.log。

- 实看ESR首页Seen on TikTok及ESR Blog：竖屏卡＋下方紧凑商品条、博客标题／分类／全部文章同排和主文章＋侧栏。本站视频标题See it in action，卡宽桌面216／平板200／手机160–180px，实际媒体214×380／198×352／158×281或178×316；去编号、所有YouTube外链、重复长标题、空商品框，未绑定时仅短名称。保留真实商品handle/title/image接口，今后绑定显示40px图＋名称＋站内箭头，不伪造商品或价格。
- 真实Chrome鼠标hover触发一个静音播放器：isMuted=true、state=1；移到标题后iframe=0、两张封面恢复。点击后preview=0、isMuted=false、state=1；第一条仍真实接第二条，末条停止。手机hover媒体条件false、首次iframe=0，实际点击后一个有声播放器。新单测覆盖先mute再play、preview循环不推进下一条及离开清理；保留原Shorts循环兼容和官方结束事件。
- 博客首页最多4篇：桌面只有2篇时等宽双卡避免空侧栏，3–4篇改主文章＋紧凑侧栏；手机主文章＋后续图文列表。无封面使用本站自绘清单插画，不借用ESR素材。完整文章库3／2／1列、16:9封面、12篇分页／分类／搜索和规范URL保留，仅统一轻量卡片视觉。现有2篇实读；4篇首页／8篇列表只用临时DOM样本验布局，未保存或发布测试文章。
- 1440英文、900日语平板、390英文／320德语／430日语首页无页面横溢；完整列表1440封面437×246，320下288×162。实际文字／封面、表单控件及点击播放可见。普通profile出现immersive-translate属性和AITDK的PLASMO-CSUI注入伴随html接管错误；隔离会话html仅lang、无React／资源错误，不加忽略标记、不修改用户扩展。
- 固定候选622/622全测、lint零错误／2既有warning、codegen／build、筛选／构建来源审计通过；最后双卡适配后26项相关回归、lint／codegen／build和来源审计复验。Toolkit非目录UI校验仅部分类型覆盖。真实Storefront正式域名模拟总图＋三语pages共4响应200／UTF-8，首页唯一、真实日期同日2026-12-16；首次网络ECONNRESET重试后通过。URL／正文／发布时间未改。
- 本轮涉及README、RELEASE-NOTES、HomepageContent、homepage数据、homepage-content、youtube-player、messages、homepage.css、journal.css、两测试及原plan／state／本QA；前轮CSP及封面白名单提交一并属于尚未推送候选。未推送、未生产部署；保留其他任务的发布补记、规范脏文件及独有副本，不沿用前轮Production授权。

<a id="page-release-20261216"></a>
## 分批发布候选收口与验收（2026-12-16，北京时间；本地未发布）

- **用户决定与实际范围**：用户OK确认先整理已验收前端改动，未批准push或Production。包括首页／页尾／Blog卡片、导航、Duo分类及普通价数量操作、收藏／图片工具卡片定位、日常随行／充电专区及旧址301。原始来源阶梯自动优惠继续暂缓，不以询价替代最终需求，也不宣称本次启用。首页店铺评价真实保存／审核未验，本次保留代码并使用STORE_REVIEW_SUBMISSIONS_ENABLED=false同时关闭HomeReviewForm及/api/store-reviews的GET／POST；无表单可填，API503且private/no-store/noindex，不调用插件。原商品评价未关闭。无正式视频仍显示真实coming-soon，不伪造播放／商品绑定。
- **固定版本**：复用homepage-alignment副本，不覆盖主目录。验收源码导出到忽略.cache/page-release-check-20261216，仅共享既有依赖、只读既有配置；非第二开发目录，不复制凭据。源码基线283e827，后续同副本d4fe51e提交的用途选品与候选代码逐文件一致；最终再次比对app／tests／scripts／依赖清单／Vite／生成类型，无可执行源码差异。五份并行规范AGENTS及rules下catalog／engineering／git-workflow／seo未纳入本次新增提交。
- **运行时纠正与工程检查**：发现本机默认Node26超出package.json声明，官方HTTPS与SHA-256核验后仅在已有.cache/tooling中使用任务本地Node24.24.0，不改全局Node／系统配置或依赖锁。Node24下619测试全通过、skip0／fail0，lint0error／两旧console warning，单独codegen和build均exit0；代码生成前后源码hash一致。筛选与构建来源暴露审计通过，diff --check通过。保留CLI envFile／Router future和bundle analyzer缺metafile既有提示，不当作完整TypeScript检查通过。
- **HTTP／SEO**：三语各13页面（首页、Duo父／壳／保护、日常、充电、B-20A、all、搜索、cart、wishlist、downloads、Blog），共39个HTML均200／UTF-8、main1／H1 1、title／description存在、JSON-LD可解析、无来源暴露；本机继续noindex。collections及discover两类旧榜单URL三语共12条301直达新区并保留query；三语评价API的GET／POST共6响应均503并禁缓存／索引。初次Node26批量脚本遇ECONNRESET，未记为页面失败或通过；切换支持版本、确认服务就绪并采用独立连接后完整57响应exit0，未对真实写入作自动重试。记录.cache/http-audit.json及http-audit.log。
- **Sitemap**：仅内存索引开关＋正式域名Request、真实只读Storefront，重验总图156子图及三语pages／collections六子图，共7响应200且XML UTF-8；首页唯一、日期2026-12-16，日常／充电各唯一、旧榜单与私有API排除。Node24复验exit0，报告.cache/release-sitemap.json。受保护本机地图与生产地图不是同一验收，未称线上已更新／已收录。
- **真实浏览器与最小交易**：独立Chrome for Testing仅本机公开页，无后台登录／MFA动作。1440首页实点Everyday Carry后tab／panel同步、宽1440无横溢；日语390、德语320首页截图已目视，无横溢，页尾30链接、首页表单不存在。英德390首页、日语390 Duo壳、德语390充电、390商品／购物车共6代表页main1／H1 1、横溢0，读取控制台无error／warn；768德语首页也无横溢。B-20A切白色SKU6630000794B，数量2显示USD38，再减至1仅实际加购一次；原生购物车为白色1／USD19，1440抽屉→Order info及Node24下320完整车→Order info都可达且同价、overlay0。未新增订单、付款、填地址、发通知或提交评价；未继续托管结账，不宣称支付端到端通过。
- **明确保留的风险／范围**：第一次首页观察到既有Shopify metrics上报被CSP拦截两条，后续代表页未见同类；没有放宽CSP或屏蔽错误，不称全站控制台全净。普通持久化／生产React418/423、全站独立双站黑盒、CWV、真实MOQ>1样本、日德全库正文、图搜上传与完整按重运费未闭环。本次只能交付所列本地样本通过，不能说整站1:1完成或零风险。生产须另获授权并在部署后复验。
- **收尾**：远程重取成功，origin/main仍34ea221且已包含于本地；无push／部署／凭据或CI变更。本轮唯一任务页16已关闭，原有及其他任务页面保留，专用浏览器仍有人使用不关闭；候选3091仅监听127.0.0.1／::1。主目录、并行规范、历史资料及有独有成果的副本全部保留。完整文件清单如下，供本次origin/main推送与Production分别审批。

本次候选相对`origin/main`共65文件：

- `README.md`
- `RELEASE-NOTES.md`
- `app/components/BestSellerQuickView.jsx`
- `app/components/FacetedCollection.jsx`
- `app/components/Footer.jsx`
- `app/components/Header.jsx`
- `app/components/HomepageContent.jsx`
- `app/components/HomepageSections.jsx`
- `app/components/IphoneProCollection.jsx`
- `app/components/JournalIndex.jsx`
- `app/components/MarketSelector.jsx`
- `app/components/ProductBulkBuy.jsx`
- `app/components/ProductBusiness.jsx`
- `app/components/ProductForm.jsx`
- `app/components/ProductStickyBar.jsx`
- `app/data/catalog-sections.js`
- `app/data/discovery-navigation.js`
- `app/data/homepage.js`
- `app/entry.client.jsx`
- `app/entry.server.jsx`
- `app/lib/bulk-buy.js`
- `app/lib/business-tools.server.js`
- `app/lib/homepage-content.js`
- `app/lib/homepage.server.js`
- `app/lib/iphone-pro-collection.js`
- `app/lib/sitemaps.server.js`
- `app/lib/wholesale.js`
- `app/lib/youtube-player.client.js`
- `app/locales/messages.json`
- `app/root.jsx`
- `app/routes/_index.jsx`
- `app/routes/api.collection-preview.$handle.jsx`
- `app/routes/api.store-reviews.jsx`
- `app/routes/collections.$handle.jsx`
- `app/routes/discover.$section.jsx`
- `app/routes/image-search.jsx`
- `app/routes/products.$handle.jsx`
- `app/routes/wishlist.jsx`
- `app/styles/app.css`
- `app/styles/footer.css`
- `app/styles/header.css`
- `app/styles/homepage.css`
- `app/styles/journal.css`
- `app/styles/navigation-pages.css`
- `docs/plans/2026-11-25-collection-navigation.md`
- `docs/project-state.md`
- `docs/qa/2026-11-12-product-details-collection.md`
- `docs/qa/2026-11-12-recent-sitemap.md`
- `docs/qa/2026-11-13-reviews-b2b-integration.md`
- `docs/qa/2026-11-25-header-navigation.md`
- `scripts/audit-homepage-data.mjs`
- `storefrontapi.generated.d.ts`
- `tests/bulk-buy.test.mjs`
- `tests/catalog-sections.test.mjs`
- `tests/collection-preview.test.mjs`
- `tests/contact.test.mjs`
- `tests/homepage-content.test.mjs`
- `tests/homepage.test.mjs`
- `tests/iphone-pro-collection.test.mjs`
- `tests/packaging-service.test.mjs`
- `tests/phone-collection-loading.test.mjs`
- `tests/sitemaps.test.mjs`
- `tests/wholesale.test.mjs`
- `tests/youtube-player.test.mjs`
- `vite.config.js`

## 首页追加认证、评价填写、Blog 与YouTube（2026-12-16，本地）

### 最新更正：日常随行与充电专区（2026-12-16，本地候选）

- **最终范围**：用户取消Top Rankings／Trending Products，保留New Arrivals／Best Sellers；后两栏为Everyday Carry（日常随行）／Charging Essentials（充电专区）。下方市场研究与“未擅改推荐”仅为前一阶段历史，不再是当前待执行方案。统一公开商品库，未创建或复制Shopify商品／集合、未改字段定义或市场配置。
- **真实取数**：新品18、Best Sellers18、新两区各18；日常按挂绳／表带／支架，充电按无线充／线材／充电宝三组均衡选取，跳过不可售项，排除与前两区及彼此重复。剔除维修工具／表带针件、手机壳、打气泵／收音机等混入项。真实金额与图片沿用Storefront，不将用途推荐称为市场销量排名。仅本轮读取结果，后续随公开商品变化。
- **完整浏览**：新增规范入口`/collections/everyday-carry`、`/collections/charging-essentials`及`/jp`、`/de`版本；搜索保持用途范围，原生facet／价格筛选／相关度与价格排序／cursor翻页沿用共用集合组件，不暴露未实现的销量或日期排序。首页、导航、发现页同步；旧eu-top-rankings／trending-products的collections和discover入口三语共12条直接301，保留query。
- **本机HTTP／SEO**：首页与新区三语共9页面实读200、UTF-8、唯一main／H1、自指canonical、预览noindex，JSON-LD可解析，无来源品牌泄露；加12重定向共21响应通过。正式域名Request与内存索引开关模拟、真实Storefront只读：总图156子图＋三语pages及collections共7响应200／XML UTF-8，首页与新两区各唯一、日期2026-12-16，旧址／私有API排除；不等于线上地图已更新。
- **浏览器**：1440英文首页4标签／新两区各18与键盘ArrowRight；390英文和320德语首页无横溢；本次恢复后390日语首页3行各18、充电与认证各3、图片正常，900日语4标签切充电及View All通过。德语320新列表两列、数量输入与加购44px、排序标签不逐字折行，213件实际结果（当前只读快照）；英文桌面充电198件。实际德语价格升序、下一页换40件、搜索strap清cursor并保留范围，以及最终降序首件USD108.88已验；未加购／下单／向插件写评价。最终加载后控制台无error／warn。构建过程中旧预览曾请求旧哈希资源404，重启新构建并重新导航后复验，未以该中间状态交付。
- **工程**：精确候选全量614/614、lint0error／2既有console warning、单独codegen、build、集合筛选、构建来源审计均exit0。日志`.cache/everyday-charging-resumed-{tests,lint,codegen,build,filters,source}.log`；真实数据HTTP及地图报告在候选缓存`.cache/everyday-charging-final-http.json`、`.cache/everyday-charging-sitemap.json`。Toolkit首页／loader／facet／重定向VALID；全sitemap验证的旧implicit-any已用HEAD基线对照确认，本轮查询／条目片段VALID，codegen并非全项目类型检查。
- **边界**：日德商品正文缺译、独立黑盒／真实CWV、全站内容对齐仍未完成。评价成功保存／审核公开及正式视频链接与商品绑定沿用待验，不以本次浏览回归宣称通过；此次只收口用户更正的商品栏目。已普通merge远程34ea221及调研归档，保留并行脏文件与冲突前stash，未rebase／push／部署。隔离候选本机3090供审核；专用任务页已关闭，用户及其他任务页面保留，副本仍有独有成果不清理。

本次完整首页候选相对`origin/main`共41文件（含此前认证／评价／Blog／视频／页尾；下方34文件是前一阶段历史清单）：

- `README.md`
- `RELEASE-NOTES.md`
- `app/components/FacetedCollection.jsx`
- `app/components/Footer.jsx`
- `app/components/HomepageContent.jsx`
- `app/components/HomepageSections.jsx`
- `app/components/JournalIndex.jsx`
- `app/data/catalog-sections.js`
- `app/data/discovery-navigation.js`
- `app/data/homepage.js`
- `app/entry.server.jsx`
- `app/lib/business-tools.server.js`
- `app/lib/homepage-content.js`
- `app/lib/homepage.server.js`
- `app/lib/sitemaps.server.js`
- `app/lib/youtube-player.client.js`
- `app/locales/messages.json`
- `app/root.jsx`
- `app/routes/_index.jsx`
- `app/routes/api.store-reviews.jsx`
- `app/routes/collections.$handle.jsx`
- `app/routes/discover.$section.jsx`
- `app/styles/footer.css`
- `app/styles/homepage.css`
- `app/styles/journal.css`
- `app/styles/navigation-pages.css`
- `docs/plans/2026-11-25-collection-navigation.md`
- `docs/project-state.md`
- `docs/qa/2026-11-12-recent-sitemap.md`
- `docs/qa/2026-11-13-reviews-b2b-integration.md`
- `docs/qa/2026-11-25-header-navigation.md`
- `scripts/audit-homepage-data.mjs`
- `storefrontapi.generated.d.ts`
- `tests/catalog-sections.test.mjs`
- `tests/contact.test.mjs`
- `tests/homepage-content.test.mjs`
- `tests/homepage.test.mjs`
- `tests/packaging-service.test.mjs`
- `tests/sitemaps.test.mjs`
- `tests/youtube-player.test.mjs`
- `vite.config.js`

### 同日追加：紧凑评价与批发商选品资料核验（2026-12-16，本地候选）

- **评价区精简**：取消双卡与重复说明，保留一句感谢／反馈用途；星级、姓名、可选邮箱、正文默认可见。姓名／邮箱同排，正文3行；省略官方可选title输入，既有提交仍发送title空字符串，不改服务端或插件契约。
- **构建浏览器**：1440及900评价区400px高，390英文528px／日文552px，320英文569px／德文573px；以上均无整页横溢。手机输入16px、46px高、正文94px，星级44×44；默认不选星，实际点击3星／ArrowRight到4星且提示与亮星同步。手机截图目视通过。
- **前端提交最小回归**：只在隔离本机页拦截fetch，不向插件写入；真实组件发送本地模拟GET＋一次POST，包含rating=4、user_name、user_email、content、title为空及website蜜罐。模拟503 uncertain后保留内容并禁用；再次触发submit仍仅一次POST。随后导航清除拦截。不能据此宣称插件成功保存；真实保存／自动公开仍沿用待验项。
- **选品用途纠正**：用户明确榜单服务于在本站进货／分销的批发商。Top Rankings可以按已注明的目标市场搜索需求排序，Trending Products可以按市场兴趣变化推荐，无须本站销售数据；不得混同搜索兴趣与销量，也不要求必须有销量才做选品。
- **原始资料**：只读核对2026-12-15两份内部工作簿seine-kd-tvcmall-20261215.xlsx与seine-market-20261215.xlsx，原件未编辑／复制／导出；前者含12个表、后者5个表。对应仓库既有选品调研摘要继续归inventory-seo QA，本节仅登记首页应用判断。
- **日本可用范围**：日本市场B6:F13含Semrush月搜量／KD，手机壳246000、挂绳74000、Apple Watch表带49500、支架33100；搜索趋势B6:G43含2025-12-14至2026-12-12的52完整周与近4周均值，可做品类需求选品。跨组指数须按共同参照校准；原表没有逐周原始序列，不将近4周／全年均值差冒充同比或环比。玻璃膜混窗膜须排除，商品匹配须核实际规格。
- **美国／德国缺口**：美国自然词B6:F508为竞品500词Google排名／估算访问，支持研究样本内的选品机会；全球英文B6:K60是全球量，搜索趋势B32:G41也是全球组，均不能当美国当地需求／趋势。德国仅流量来源B12:E12的12.23%访问份额，无具体商品或关键词需求。美国缺本国统一词集／时间窗的需求及变化，德国缺对应商品需求及变化；现有材料只能部分支持三国榜单，不能直接完整填充。
- **本轮范围**：Best Sellers保留；本次只完成数据核验，未将EU标题替换或生成美德日排名、未写后台商品／集合，也未擅改为日常／充电推荐。可后续以明确“搜索需求选品”的口径适配已有日本材料；美德补齐同口径数据后再展示三国切换。供应端1648组分类计数不是各国排名，内部来源不导入前台。
- **验证／交付**：独立候选609/609、lint零错误／2旧warning、单独codegen、build、筛选及构建来源审计通过；Toolkit HomeContent rev9 VALID但提示非完整TypeScript验证。首页日期仍2026-12-16，无新URL；sitemap相关自动回归通过，沿用同日真实数据正式域名模拟证据，不称生产已验。本机3090更新；自建页38关闭，原有标签保留。未push／部署，独有副本保留。

### 同日修订：页尾、评价邀请与持续发文布局（2026-12-16，本地候选）

- **页尾重组**：浅绿brand-mint（实测rgb(232,248,237)）与白色评价区区分；购物／关于服务／支持／资料四组＋品牌/邮箱，第五列不再堆服务长列表。原30个链接及包装新标签行为保留。1440高度731→459px（约37%），390高度1735→1049px（约40%）；900为587px，320德语1085px。手机两列，保留底部导航安全间距，不以缩小旧字号压缩。
- **Blog首页**：最多最新3篇，桌面3列（只有2篇则均分），761–1100px两列，≤760px单列；图片有统一框、商品图contain不裁主体，缺图用品牌图形。标题／摘要各两行，整卡可点。正式2卡1440各668×487、390各366×431；日语390两卡各366×436；320两卡各296×387。
- **未来文章与列表**：沿用分类／搜索／每页12篇分页，`JournalIndex`改3／2／1列及统一16:10封面、两行标题／三行摘要。仅本机DOM注入8篇明确Internal layout样本，首页严格只3卡：1440各448×487／900各417×477／390各342×416；列表8卡各448×530／416×510／342×450，同视口尺寸一致、无横溢。未写正式文章或配置；导航已清除样本。实际点击日语首页分类只剩对应1篇，View All到/jp/blog/，真实列表2卡各358×464，标题／main唯一、canonical正确、无error/warn；已保留原始英文文章正文，未宣称完成翻译。
- **评价吸引力与可用性**：感谢文字、反馈帮助他人及改进服务、品牌理念与表单双卡呈现；无奖励或默认5星。表单从首次SSR完整可见，姓名／正文必填、邮箱／标题可选；手机输入16px、48px高、textarea126px；星级44×44。构建390真实点击3星、ArrowRight到4星，4颗亮且aria提示同步。英390／320、日390、德320及桌面／900代表无横溢。
- **视频简洁预览**：有poster时仅播放图标／序号，不叠重复标题，标题和商品入口在卡下；使用官方iv_load_policy=3。初始YouTube请求0。YouTube播放后品牌及部分UI无法保证移除，不用无效参数或遮挡官方控件。正式视频／商品链接仍空，真实自然播完接播须配置后验。
- **插件契约实查**：最新官方店铺POST字段为rating（整数1–5）、content、user_name必填，user_email/title可选；与商品评价nickname/email不同，现有端到端映射与官方一致。widget配置requireName=false不覆盖此API强制user_name。真实拒绝验证：空content请求返回400 invalid，前后公开店铺评价均0；未写成功评价，不当作保存成功。widget未给出自动公开控制，因此成功保存、审核、公开仍待验，不猜造pending字段。
- **最终工程**：独立候选609/609、lint零错误／两旧console警告、单独codegen、build、集合筛选、构建来源审计通过。首次失败是旧包装测试依赖Footer字面源码；改为三语真实SSR链接target／rel断言后通过，没有删行为要求。Toolkit HomeContent rev8、Footer rev1、JournalIndex rev1 VALID，仍提示无完整非目录组件TypeScript验证。保留CLI envFile／future／bundle analyzer既有提示。
- **SEO与购物浏览**：真实Storefront只读＋正式域名Request内存模拟，总图156子图及三语pages共4响应200／UTF-8，首页唯一且lastmod=2026-12-16，API排除；本机受保护地图继续空索引，不等于生产。未新增URL／改文章正文日期。390商品B-20A共用页尾无横溢、30链接保留、包装target=_blank，地区偏好对话框358×499可打开／Escape关闭；未重复加购、下单或提交真实评价。
- **交付范围**：本轮新增候选为JournalIndex.jsx、journal.css、packaging-service.test.mjs，加原31文件，共34文件相对origin/main。仅本轮文档段落、messages新增键及homepage专用样式纳入；其他Duo／数量／导航／工程规范脏文件保留不夹带。远程重新fetch仍7459ab7，无新远程提交；未push／部署。独有副本及必要配置保留。页26／27在验收结束关闭，其余标签保留。


本次34文件完整清单（含前轮首页提交；不是并行脏文件全量）：

- `README.md`
- `RELEASE-NOTES.md`
- `app/components/Footer.jsx`
- `app/components/HomepageContent.jsx`
- `app/components/HomepageSections.jsx`
- `app/components/JournalIndex.jsx`
- `app/data/homepage.js`
- `app/entry.server.jsx`
- `app/lib/business-tools.server.js`
- `app/lib/homepage-content.js`
- `app/lib/homepage.server.js`
- `app/lib/sitemaps.server.js`
- `app/lib/youtube-player.client.js`
- `app/locales/messages.json`
- `app/root.jsx`
- `app/routes/_index.jsx`
- `app/routes/api.store-reviews.jsx`
- `app/styles/footer.css`
- `app/styles/homepage.css`
- `app/styles/journal.css`
- `docs/plans/2026-11-25-collection-navigation.md`
- `docs/project-state.md`
- `docs/qa/2026-11-12-recent-sitemap.md`
- `docs/qa/2026-11-13-reviews-b2b-integration.md`
- `docs/qa/2026-11-25-header-navigation.md`
- `scripts/audit-homepage-data.mjs`
- `storefrontapi.generated.d.ts`
- `tests/contact.test.mjs`
- `tests/homepage-content.test.mjs`
- `tests/homepage.test.mjs`
- `tests/packaging-service.test.mjs`
- `tests/sitemaps.test.mjs`
- `tests/youtube-player.test.mjs`
- `vite.config.js`

### 同日修订：竖屏顺序播放与关联商品（2026-12-16，本地候选）

- 本模块替代下方旧16:9验收结论；沿用同日首页日期，不新增URL。实看ESR首页Seen on TikTok：横排封面、多张卡片及下方商品区域，初始无iframe/video；实看Mous为横屏，只借鉴其preload=none／按需加载，不把它称为竖屏模板或性能基准。
- 视频改9:16，1440桌面4卡328×583.11、900平板3卡273.3宽、390手机285.48×507.52并露下一卡。单卡下方商品图／名称／站内详情链接采用可选product配置；图片仅本站或Shopify CDN，商品路径按handle生成并跟随语言。未配置时明确显示待补商品，不做假链接／价格。
- 官方YouTube IFrame API首次点击才加载；当前只有一个隐私增强iframe，ended按数组顺序接播，最后停止，开关关闭后不接播；取消／切卡销毁旧播放器，加载失败可显式重试，自动播放受阻显示提示，恢复播放清除提示，页面隐藏暂停。HOME_VIDEOS保持空，四张占位无第三方视频、初始YouTube请求0／iframe0。
- dev本机3088临时React测试容器加载官方文档样例M7lc1UVf-VE：官方SDK及单个youtube-nocookie iframe成功ready，未把样例写入正式配置。随后仅在隔离测试容器mock官方播放器事件，实际组件完成1→2→3→停止、重复ended不跳号、关闭接播、blocked→playing恢复及切换旧player销毁；德语商品链接为/de/products/internal-qa。该内部路径只作渲染验证，不声称存在真实商品绑定／正式片段连续播放验收。
- 独立候选3090：1440英、390日德、900平板均无整页横溢；英日德一个H1、canonical符合本地预览地址，日德商品空态翻译正确。平板Enter操作Next videos后scrollLeft从0到289.5，reduced-motion下正常。构建日语控制台未见error/warn；dev既有nonce提示仍在，不扩大称全站已修。
- 独立候选全量608/608；lint0error／2既有console warning，单独codegen及最终build、集合筛选、构建来源暴露审计通过。Toolkit UI rev6 VALID但仍提示非目录组件未获完整TypeScript验证。没有新增Shopify数据操作／依赖／凭据；正式视频、对应商品及真实视频自然播完接播待资料到齐后验收，未push／部署。页面22／25已关闭，原有标签保留。
- 本轮新文件为app/lib/youtube-player.client.js及tests/youtube-player.test.mjs；加上下方原29文件，当前完整首页候选相对origin/main共31文件。独立验证缓存继续复用.cache/homepage-release-check-20261216，保留已有并行工作及必要配置。

- **同日追加：评价表单默认展示。** 按用户截图反馈，移除展开／收起按钮及open状态，初始SSR即包含可见星级、姓名、可选邮箱／标题和正文；移除折叠态专用样式。桌面1440两列，英／日／德390手机各单列358px、字段齐全且无横溢／展开开关。独立候选63项相关测试、lint（0error／2旧warning）、codegen/build、筛选及构建来源审计通过；Toolkit提示VALID但仍非完整组件类型检查。本轮不新增测试或重复真实评价写入，原审核／保存待验保持。首页仍为同日2026-12-16，无URL变化，sitemap相关回归通过。预览3090已刷新；任务自建page21已关闭，原有标签保留。

本节更新H06／H07／H12的旧空态结论；不回写历史验收。用户已确认实施，并明确跳过MFA、首页改为评价征集。

- **认证**：CLI只读查全量Product／Variant定义，custom.technical_specifications为json、Storefront PUBLIC_READ；公开目录11265件，332件有attributes.Certificate。首页12件运行时只取允许的认证标注，省略raw规格，无值／未公开商品不展示。桌面12卡rail、手机趋势右列3卡，说明为商品规格标注，不宣称审查过证书文件。真实数据审计certified=12 ready；没有修改后台定义／权限或创建集合。
- **评价**：生产B-20A商品评价API200 ready、total_reviews=0且商品页有Write a review；Customerssay店铺读取真实0条。首页改为Write a store review展开星级、姓名、可选邮箱／标题和正文，不展示评分或评价列表。setup真实200且CSRF可用，private/no-store/noindex；POST官方契约、防跨站、长度、脱敏、蜜罐与未知结果防重试均回归通过。浏览器只本地拦截一次503 uncertain，输入保留且再次提交锁定；导航已清除拦截。**没有向插件写入店铺测试评价，真实保存／审核／公开未验。**
- **Blog**：查看ESR当前公开首页，按分类pill、主文章＋右侧列表适配；本站仅2篇真实已发布文章，不伪造侧栏数量。1440两列无挤压，390单列；英／日／德规范链接、标题可读，部分商品／文章正文仍沿用原语言，不称母语内容已完成。
- **YouTube**：底部16:9窗口、合法HTTPS链接校验、点击后youtube-nocookie iframe、多视频切换及站外备用链接；当前HOME_VIDEOS为空，0 iframe／无预加载。1440窗口1360×765，390手机比例亦准确。正式链接与真实播放尚待用户提供。
- **工程**：最新606/606测试、lint0error／2旧warning、build含codegen通过。Toolkit认证GraphQL VALID；UI及loader修正后VALID，但“No components found to validate by TypeScript”不等于完整类型验证。真实认证数据审计12 ready、18新品／18畅销／18分类／10品牌；EU／趋势仍0，不用认证数据填充榜单。
- **范围**：仅英／日／德首页实质更新，无新公开页面；sitemap首页日期2026-12-16，API排除。dev既有nonce告警保留，构建隔离德语390没有新增接管错误；独立黑盒、全部页面与CWV未验。远程7459ab7已合并，主目录及并行成果未覆盖，未push／生产发布；不把本轮4项局部候选称为首页全量1:1完成。

### 最终隔离候选核验与推送范围

- 为核对本轮候选而非依赖并行工作区，从暂存树导出到忽略的`.cache/homepage-release-check-20261216/`，只共享既有根／代发应用依赖。用途为候选源码／构建／浏览器验收，不作第二开发目录；待本次发布收尾按既有缓存／删除规则处理，不自动删除。首次全量因导出不含被忽略的代发依赖而失败，补回既有依赖软链后602/602通过，没有跳过测试或修改实现绕过。
- 独立候选lint0error／2旧warning、build含codegen、筛选检查及构建来源暴露审计通过；评价展开按钮保留键盘焦点／支持收起后，29项相关测试及build、lint／构建审计再次通过。混合工作区此前606/606只是包含并行任务时的证据，与独立602分别记录。
- 独立构建本机3090：1440英语、390日／德各一个main／H1、页面零横溢，桌面12件及手机3件认证、2篇Blog、视频16:9／0 iframe；所读控制台无error／warn。实际Enter展开→Tab到原生rating→ArrowRight选2星，未提交。两篇Blog规范链接本机200；分类实点只显示对应文章。任务自建page20已关闭，原有11–19保留给用户／其他任务。
- 实际源loader配正式域名Request、仅内存索引标志和真实只读Storefront数据：总图156子图，英／日／德pages三分片均200／application/xml; charset=utf-8；首页各唯一，lastmod=2026-12-16，无/api/。报告在忽略`.cache/homepage-final-sitemap.json`，不等于生产已更新。
- 本次push候选包括既有首页9b52732、安全合并远程品牌规则的merge以及本轮认证／评价／Blog／视频提交，目标origin/main。共29个相对远程变更文件，下列为完整清单；其他数量／Duo／导航任务脏文件及其文档段落不纳入。没有push或生产部署授权，待用户本次确认。

- `README.md`
- `RELEASE-NOTES.md`
- `app/components/Footer.jsx`
- `app/components/HomepageContent.jsx`
- `app/components/HomepageSections.jsx`
- `app/data/homepage.js`
- `app/entry.server.jsx`
- `app/lib/business-tools.server.js`
- `app/lib/homepage-content.js`
- `app/lib/homepage.server.js`
- `app/lib/sitemaps.server.js`
- `app/locales/messages.json`
- `app/root.jsx`
- `app/routes/_index.jsx`
- `app/routes/api.store-reviews.jsx`
- `app/styles/footer.css`
- `app/styles/homepage.css`
- `docs/plans/2026-11-25-collection-navigation.md`
- `docs/project-state.md`
- `docs/qa/2026-11-12-recent-sitemap.md`
- `docs/qa/2026-11-13-reviews-b2b-integration.md`
- `docs/qa/2026-11-25-header-navigation.md`
- `scripts/audit-homepage-data.mjs`
- `storefrontapi.generated.d.ts`
- `tests/contact.test.mjs`
- `tests/homepage-content.test.mjs`
- `tests/homepage.test.mjs`
- `tests/sitemaps.test.mjs`
- `vite.config.js`

<a id="page-alignment-20261215"></a>
## 逐页调整与返修复验（2026-12-15，北京时间；实施中）

- **2026-12-16 暂缓补记：** 按用户要求，Chrome for Testing 登录／安全验证及确实依赖该步骤的动作先不做，不再要求反复验证；自动阶梯优惠接入与优惠购物车／结账一致性验收仍未完成，本轮暂缓。此说明覆盖下表“须用户亲自完成安全验证”的继续条件，不改写12月15日历史观察，不表示优惠验收通过。既有CLI只读恢复另见项目状态顶部；本轮未重试浏览器认证或后台优惠操作，仅核对记录并保留前端成果，未push／部署。

本节覆盖用户已批准的逐页调整及“用已保存SKU阶梯启用自动数量优惠”的最新决定。保留原框架，复用既有首页候选9b52732及本副本；没有整体重做模板。下列结果为主线程本地检查，不能代替独立双站黑盒或Production验收。

| 范围 | 实施与本轮证据 | 判定／剩余工作 |
| --- | --- | --- |
| G01 导航 | 1440英／德语显示语言币种、登录、收藏件数及购物车金额；认证与品牌目录直接展开，窄屏仍保留More。德语1440、768、320与日语390无页面横溢 | 本地代表布局通过；全站菜单分支未逐个重测 |
| H01–H12 首页 | 沿用上述首页候选；修图片intrinsic min-size溢出、≤420px德语长句、平板图片／文案和箭头遮挡。1440三栏、768两栏及320手机独立编排实看；分类与服务栏沿参考限高滚动 | 布局修复通过；EU榜、趋势、认证、店铺评价及完整品牌目录缺真实资料，仍未完整通过 |
| G05 分类 | Duo932父商品、745壳、174保护类；13未归类保留父页。默认40、可60／80；实点低价排序（首价USD0.21）、60件／第二页、ABEEL品牌筛选13款；日语子页父链、主题及FAQ可读 | 已测分支通过；不外推其他全部类别／全库正文 |
| G07 商品详情 | B-20A编号放标题后，移除购买区长说明，说明／规格锚点提前且保留旧锚点；8锚点均存在。切黑白SKU保留合法数量3，非法0禁购并提示 | 本地代表页通过；真实MOQ>1商品浏览器样本未测 |
| G08 数量／金额与批量购买 | PDP／Quick View／Bulk Buy共用原生quantityRule与quantityPriceBreaks；精确十进制合计。Quick View加至3件USD57，Escape回到触发按钮；Bulk Buy实际133黑+2白=135件USD2565，无横溢，未提交此批加购 | 金额算法及已测普通价通过；原生真实优惠样本和来源自动优惠未通过 |
| 自动阶梯价 | 12月11历史全量8963商品／26423SKU来源档已存，但本轮没有完成Admin重新核实。来源JSON继续私有。后台停在账号安全验证，旧CLI管理访问只读返回401；官方Functions套餐限制已查 | **阻塞、未完成**。须用户亲自完成安全验证，再核套餐／应用，接保存数据及真实购物车／结账，每档q-1／q／q+1、减量回档、多SKU归并、币种和异常复验；询价不替代自动优惠 |
| 购物车 | 隔离dev会话只为B-20A白款新增一次3件测试车，商品与原生line／subtotal均USD57；刷新带车状态仍可接管 | 普通价样本通过；未下单、未付款、未完整结账；优惠一致性未测 |
| G09 收藏 | 商品页保存B-20A后列表与刷新保留。复验发现共用卡片容器漏样式，工具按钮绝对定位至页头而无法点击；收藏／图片搜索均补collection-card-grid，收藏页Quick View现可真实点击 | 收藏受影响链复验通过；图片搜索真实识图结果新样本未重跑，不外推账号／跨设备同步 |
| G10 下载 | B-20A真实两图均加载800px；保存列表、刷新保持、点击单图返回“Image download started.” | 已测单图流程通过；不冒称系统下载文件已逐字节检查或批量下载 |
| 评价／询价 | B-20A实际评价API ready、0条，显示真实空态及Write a review；已有询价仍独立可用 | 未新增评价／询价提交，不将旧成功当本轮提交证据 |
| 运费 | 390手机Estimate shipping使用公共测试地址，独立估价车返回Standard USD12／Fast USD18；未改变测试购买车、未写地址簿 | 本轮估价样本通过；固定费率不等于已按内部重量报价上线，地区／重量／特货／结账仍保留既有缺口 |
| 渲染与运行 | 普通持久化上下文发现PLASMO-CSUI扩展注入且有React418／423；隔离dev相同页无此整页接管错误，保留React18 nonce提示。客户端日志增加componentStack而非屏蔽错误 | 隔离构建代表复验见后续记录；不声称生产／所有扩展环境问题已修复，原metrics CSP告警未掩盖 |

### SEO／GEO、范围与证据

- 初始HTML实查30URL：三语（根、/jp、/de）×首页、Duo父／壳／保护子类、B-20A、all、搜索?q=case、cart、wishlist、downloads。均200／UTF-8、一个main／H1、有title与description、JSON-LD可解析、无来源字段／域名；本机强noindex符合预览策略。原始摘要为忽略.cache/alignment-ssr-audit.json。
- 购买页／分类正文与规格在SSR可读；品牌、标题、价格及未有评论不伪造。日德UI主题／筛选／FAQ补译并真实查看；大量上游商品标题／正文仍英文，**目标语言正文质量不通过**。未做全库人工审稿、Rich Results外部工具或CrUX／RUM第75百分位实测，不能给全站SEO／GEO或CWV满分。
- 本机sitemap空索引／子图404是既有预览门控。另使用构建Worker、正式域名Request及仅在内存中的索引测试配置，配真实只读Storefront数据，核总图156子图及三语各collections／pages，共7响应均200／application/xml; charset=utf-8；每语言15集合包含Duo父和两个非空子类，首页各唯一，未出现私有来源。此为本机模拟，**不是生产读回**。后续同步真实2026-12-15分类内容日期，保留较新原生日期，不因重建改日期。
- 失败返修：早期全量9个断言因默认80改40未同步而失败，修正后全量通过；手机hero图片越界、德语长句、平板图文／箭头及收藏按钮错位均先发现再修复复验。审计脚本曾把JSON-LD数组当对象报错，已修诊断逻辑，不记页面缺陷。
- **最终工程检查**：599／599测试、lint零错误／两条既有脚本console警告、codegen、build、集合筛选及源码／构建来源暴露审计全部通过，git diff --check通过。GraphQL经实际codegen；Toolkit商品路由校验VALID，表单校验VALID但提示No components found，不能当完整Hydrogen类型验证。保留既有CLI envFile弃用、React Router future及bundle analyzer缺metafile提示。
- **最终构建浏览器复验**：重启本机3089构建Worker后，隔离会话390手机逐个打开英／日／德首页、日语Duo壳、B-20A及带3件车的/cart，共6页均一个main／H1、横溢0；各次读取console无error／warn，cart保留USD57。此观察未修复普通持久化扩展环境或替代Production检查，也不保证所有异步日志永远为空。
- **最终地图复验**：7个本机正式域名模拟响应均200／UTF-8；Duo父与两子在三语各唯一、lastmod均真实2026-12-15；较新原生日期保留有专门回归覆盖。实际生产总图与子图需获部署批准后重新验。
- 图片搜索上传受Chrome MCP文件路径保护拒绝（工作副本及主目录均被其当前配置拒绝），未绕过保护或伪造文件输入，故真实识图结果卡片本轮仍未验。证据仅保存忽略.cache，不上传凭据／内部原始资料；自动测试、构建、来源审计不能替代未完成的真实自动计价。

**交付状态：整批未通过。** 后台验证、自动优惠实际接入、真实资料／翻译、独立黑盒与生产检查均未完成。未push／部署／改.env／权限／正式商品价或库存；保留副本及本机3088供后续继续，不将部分通过作为全任务交付。


## 当前首页候选（2026-12-15，北京时间；本地，未推送／部署）

用户确认首页H01–H12方案后，在 `codex/homepage-alignment`（基线16ab8d4）隔离实施。下表是主线程实际双站检查及本站交互的范围记录，**不是独立黑盒通过报告**。2仅表示该维度已测，1为部分，0为真实内容缺失；无真实数据时不以静态布局代替内容验收。

| 编号 | 本轮观察／实现 | 结构与位置 | 内容 | 交互／剩余差异 |
| --- | --- | --- | --- | --- |
| H01 | 桌面左分类／中六页轮播／右五服务；1440宽，本站260／816／260、gap12、354高，参考260／808／260（页面滚动条差8px）；首屏纵坐标本站129，参考128 | 2 | 1 | 箭头、圆点、暂停／播放、悬停及焦点暂停、Escape收分类实测；横幅采用本站真实商品图与自有文案，非竞品横幅复制 |
| H02 | 六项购物说明，紧随主视觉 | 2 | 2 | 排名、合作数量、时效等来源承诺改为本站可证实的商品／询价／追踪／支持入口 |
| H03 | 桌面四标签与六卡横排，18新品／18畅销 | 2 | 1 | 实点畅销、EU标签、横排箭头；键盘Right切标签并移焦。EU／趋势无真实集合，仅空态 |
| H04 | 18个图文分类，桌面单排／手机双排横滑 | 2 | 2 | 实际搜索词落点与真实商品图；日语390px前8张可见图片加载成功 |
| H05 | 桌面／手机双排品牌卡，10个实际在售vendor，品牌卡至同vendor搜索 | 2 | 1 | 未宣称授权经销关系；既有View All Brands目录仍无集合，不能记目录完整 |
| H06 | 桌面认证区／手机右列认证独立卡 | 2 | 0 | 认证集合null，无认证徽章或普通商品替代 |
| H07 | 页脚前店铺评价区 | 2 | 0 | 未获本站店铺评价来源，不复制来源商家Trustpilot评价；展示无店铺评价与真实反馈入口 |
| H08 | 四栏导航／联系与订阅设置、结账／手机购物、品牌介绍／法律行 | 2 | 1 | 账户原生订阅设置入口；无本站App／公开社交账号／认证素材，不造相应徽章。实际集合与商品页共用Footer已抽查 |
| H09 | 手机紧凑主视觉、四快捷入口、单行头部及底部导航 | 2 | 1 | 路由均沿用实际页面；宣传文案与品牌素材按本站改写，轮播180px与来源约157px仍有差异 |
| H10 | 手机新品／畅销／EU三独立横排，约3.25卡可见 | 2 | 1 | 新品收藏实点变true；Quick View实际加载规格、价格及360px弹层。EU无数据 |
| H11 | 分类之后、Top Brands之前的品牌询价横幅 | 2 | 1 | 真实询价入口，无虚构授权品牌或品牌合作数 |
| H12 | 手机趋势双列与认证右列嵌入、底部View All | 2 | 0 | 趋势与认证无真实集合，未伪造商品瀑布流内容 |

- **浏览器**：专用Chrome for Testing；EN 1440桌面、JA 390／320手机、DE 320手机／768平板已测；整页scrollWidth等于viewport，320德语长标题原超出3px，收紧字号后上下各余4.66px。开发默认上下文复现既有整页hydration错误；隔离开发上下文仅见React18 nonce属性警告。生产构建本机3089隔离上下文的三语首页、集合／真实商品代表页未出现相同hydration／nonce错误，标签交互实际生效。未修改CSP或加绕过标记。生产构建本机另见Shopify SDK metrics端点被现有CSP阻止，不影响本轮已测UI，不记控制台全净。
- **工程**：595/595测试，lint零错误／两条已有脚本console警告，codegen与build退出0，集合筛选、源码及构建来源暴露审计通过，diff空白检查通过。Shopify Toolkit按2026-04校验新GraphQL通过；JSX验证修复可选href类型后通过，但原生React／Hydrogen组件未被其组件目录验证，不能外推为完整类型检查。构建保留既有bundle分析metafile缺失提示。
- **SEO／编码**：URL仍为 `/`、`/jp/`、`/de/`，唯一H1；首页真实内容日期保持2026-12-15。sitemap测试覆盖三语首页、唯一条目与真实lastmod。本地 `/sitemap.xml` HTTP200、`application/xml; charset=utf-8`，按localhost禁止索引输出空索引，三个pages子地图404符合本地门控；不把它称为生产分片已更新。JA／DE实际浏览器显示正常，商品标题的上游翻译缺口仍存在。
- **边界与收口**：未提交业务表单、加购／结账、付款、后台商品／价格／集合写入；仅隔离浏览器本地收藏产生测试状态。主工作目录并行成果未混入。远程重新fetch后仍为16ab8d4。自建浏览器11／12／13按归属关闭，其余既有或并行任务标签保留；预览服务保留供用户按链接查看。
- **验收结论**：可独立实施的UI与真实商品接入已有本地候选；排行榜、趋势、认证、店铺评价及完整品牌目录仍不满足内容标准，尚未独立黑盒验收，**未达到“全部板块到位”**。未push／上线，保留隔离副本；推送和生产仍分别按根规范授权。

历史摘要（2026-12-02，不代表当前版本）：既有加购链路收口，不再无关重复人工测试。本地已实现7主类/22子类、真实文章归属/分页、详情返回、分类父级导航及手机博客覆盖菜单，最终452/452自动测试及构建通过，独立受影响路径限定通过，尚未发布；手机外观、父类成员与空栏目真实内容仍有缺口。远程177b7e8已安全合并为本地3120665；此前两提交和购物车数量/图片健壮性候选保留待本次明确push/Production授权。生产、本机和历史证据分别记录，不外推全站完成。

## 全站统一验收索引（2026-12-01维护）

这是范围与证据归属，不是本轮新鲜评分或全站完成率；沿用0缺失、1部分/行为不同、2仅已测任务对齐、未验证。每轮黑盒针对未完成或受影响范围重新直接浏览两站，不向其提供下面的实现状态、历史结论或项目文件，不重跑已通过且未受影响的链路。新增发现并入对应编号，独立页面类型再增加编号；不得因当前模板没有对应能力而从范围删掉。

| 编号 | 页面/行为范围 | 最近证据及仍须验证的边界 |
| --- | --- | --- |
| G01 | 首页、桌面/移动导航、分类层级/更多菜单 | 分类入口已发布；父级列表缺完整成员，172链接可达等历史检查不等于逐个当前双站验收。 |
| G02 | 桌面搜索、联想、热门/近期词、无结果 | 12-01热门/联想存在；空态内采购RFQ与本站联系页不同；完整联想点击、近期词仍须实测。 |
| G03 | 移动搜索输入、结果、Back/焦点 | 14:27–14:34德语推荐词真实结果及390px通过；独立输入页/近期词/Back链不同，未全对齐。 |
| G04 | 图片搜索弹层、文件/URL输入、匹配与后页 | URL输入本轮所见缺失；现有本地近似分批比较不等于全库服务；完整真实文件/识图质量另验。错误契约回归不作竞品评分。 |
| G05 | 分类/集合、筛选/排序、分页、网格/列表、返回 | 已有代表集合路径；完整层级与每种状态、父类真实聚合仍未验完，不以搜索1000上限补父集合。 |
| G06 | 畅销、趋势、EU榜、认证、品牌目录/品牌落地/精选品牌 | 11-29公开样本/后续品牌空目录；可信数据和真实授权关系缺口单列，不虚构榜单/品牌。 |
| G07 | 商品详情、图库/规格/参数、数量/询价、锚点/固定栏 | 代表规格跳转/图片区可达；完整图库、全部规格、移动/键盘/动效仍非全覆盖。 |
| G08 | 各入口商品卡、悬停/动效、Quick View、Bulk Buy/加购反馈 | 集合与搜索代表链有证据；首页/专题/品牌卡等分支不能外推，备货/阶梯价必须真实。 |
| G09 | 收藏入口/空态/列表、具体规格、刷新/跨tab/返回 | 12-01空态及详情入口/焦点通过；handle粒度与竞品规格粒度不同，跨模块方案待确认，不宣称账号同步。 |
| G10 | 图片下载详情入口、清单、保存、逐图/批量、返回 | 14:27–14:34本站详情→当前商品两图→Back原SKU通过；竞品本轮最终反馈与完整下载未验，登录策略不同单列。 |
| G11 | 迷你车、加购抽屉、完整车、数量/错误、商品跳转/Back | 12-01代表精确SKU/车图标/完整车通过但仅本地候选；本轮新鲜数量及失败行为另记，未付款/删车。 |
| G12 | 账户/订单/余额、登录/登出回跳、收藏权限 | 11-26等历史登录证据不代替当前双站，安全验证由用户完成；原生余额不冒充积分。 |
| G13 | 批发、代发、采购/定制、会员/联盟/公司信任等业务页面 | 批发联系链已有代表证据；真实采购服务/联盟或资质资料不足不造能力，生产应用与交易另授权。 |
| G14 | 支持/FAQ/联系、配送税费/支付/退款/隐私/条款/知识产权 | 已有多语代表链接与政策返回；内容按本站政策，不把可达当同服务，未全量逐条当前双站。 |
| G15 | 博客汇总/主子分类/列表/标签/正文、商品内链/返回 | 12-02直接发现生产分类/返回缺口，参考树已实点；本地7主类22子类及SEO自动通过，独立浏览器复验进行中；空分类不冒充有文章，仍未生产。 |
| G16 | 配送国家/语言/币种、移动/平板/键盘/辅助技术 | 历史偏好切换及三语代表样本；商品title真实翻译缺口存在，不能以UI翻译代表商品数据。 |
| G17 | 路由别名/错误页、canonical/hreflang、robots/llms/sitemap编码 | 真实响应、生成源及浏览器显示分别验；200/构建/哈希不等于完整索引或收录，错误路径不能加图。 |
| G18 | 新品上新页 | 用户明确暂停；后续实际新品标签聚合再做，不因暂停宣称已1:1完成。 |
| G19 | 公开API/AI指南、优惠活动及其他工具入口 | 已有页面与公开能力不等于参考站私有交易API或真实优惠；新增页面类型继续登记，不猜功能。 |

## 实时双站重新抽样：商品卡与导航（2026-11-30续办）

- 本轮重新从两站首页发现入口；独立验收侧只看浏览器，未读取代码、项目文件或测试结果。竞品首页→Best Sellers（`https://www.tvcmall.com/bestselling`），本站首页→Explore phone accessories（`http://localhost:3078/collections/iphone-18-pro-max`）。颜色按本站主题，不扣分；不同品类样本的结果不能外推为同类全站1:1。
- 竞品首张滚刷卡Quick View有货号、备货时间、数量阶梯价；本站首张碳纤纹壳Quick View有货号、颜色、数量和总价，未显示备货时间/阶梯价：信息覆盖1/2。缺真实业务依据时不补造时效或折扣。
- 两站各单次加购1件：竞品仅核实徽标1，未核实车内商品；本站实际开抽屉，Black、1件、小计USD3.08，关闭回列表。本站动作通过，完整双站等价仍未验证。未结账/付款，未移除测试车。
- 本站Bulk Buy打开四颜色数量表，SKU、单价、分项及合计可见，未提交；竞品本轮单色样本未完成批量操作，记未验证。
- 本站390px集合无横向溢出（390=390），点Gray后打开Quick View却回Black；竞品样本单色，同行为对照未验证。此本站可复现状态问题进入局部修复，不能先记对齐通过。竞品390px模拟仍约1046px布局视口，手机独立布局及精确动效未验证。
- 竞品首页页脚Brand Distributor→`/brands`→Dux Ducis→`/brands/dux-ducis/`有商品；本站More navigation→Brand Distributor→`/collections/brands`显示“No brands in this directory yet”，链路1/2。缺真实品牌数据，不伪造品牌关系。
- 本轮黑盒自建页已关闭；主线程及下一轮新建页分别记录归属，不关闭其他任务页面。尚未全站逐页验收，未推送/部署本轮续改。

### 选色状态局部修复与主线程复验

- 共享商品卡将当前选项传给Quick View，由弹层单一选项状态驱动图库、售价、数量规则、加购参数与同语言详情链接；选择变化只重置图库及数量，不重挂购买区，不丢失当前按钮焦点或在途响应。只在购物车/结账POST在途时锁定购买操作，无关fetcher不锁定。
- 主线程隔离上下文实测英语桌面：卡片Gray→Quick View选中Gray，图片与`?Color=Gray`一致；键盘Enter切Royal Blue，当前按钮保留焦点、图与`?Color=Royal+Blue`同步。关闭后重开以卡片仍选的Gray为准；新空车单次加购读回Gray、1件、USD3.08，Quick View关闭且车抽屉打开，无alert。未结账/付款，未删除测试车。
- 日语390px mobile/touch模拟（实际innerWidth=scrollWidth=390，非仅窗口resize）同路径Gray预览，弹层360px，图与`/jp/products/…?Color=Gray`一致；Esc关闭并返回Quick View按钮焦点。普通窗口resize受Chrome最小500px限制的那次不计390px证据。德语实际浏览器未复测，组件测试覆盖三语链接与规格流。
- 本轮新鲜验证：全量259/259、随后受影响及sitemap26/26通过；lint零错误/两条既有脚本warning；codegen与build退出0，集合筛选、构建来源暴露审计、diff检查通过。codegen不等于全项目typecheck；构建仍有既有bundle分析metafile缺失提示。浏览器仍见开发nonce属性差异警告，不称控制台全无问题。
- 本次不新增/迁移规范URL，规格参数链接沿用既有商品URL及SEO策略，sitemap生成源无新增条目；17项sitemap回归通过。主线程自建47已关闭，其他任务/来源既有页保留。修复仍本地，待独立本轮双站复验，不代表全站对齐通过。

### 独立多规格双站续验及返回缺口

- 黑盒重新从首页发现Apple Accessories→`https://www.tvcmall.com/c/apple-c124015/`，TORRAS卡Blue→Quick View→Purple→View all detail，图/SKU B→D/详情Purple一致，USD29.99；本站碳纤纹壳Gray→预览Royal Blue→`?Color=Royal+Blue`，图/SKU B→C/规格一致，USD3.08。该核心链路2/2。
- 竞品详情新开标签，原卡Blue仍保留；本站同标签进入详情再返回时，重新打开Quick View为Black，未保留原卡Gray：连续性1/2。两站打开方式本身不同，后续先局部恢复本站原历史项的卡选项，不据此声称打开方式已1:1。
- 本站实际Tab到Royal Blue、Enter切色及Esc回Quick View触发器通过；竞品对应键盘完整链路未测。移动UA使竞品转到`https://m.tvcmall.com/c/apple-c124015/`并确认390/390；本站390/390且选色到详情通过，竞品移动完整多规格链路仍未验证。
- 本轮未确认新的导航路由缺失；其他规格维度、更多导航落点和精确动效仍未测，不把未测当缺失或已通过。独立自建三页已关闭，未加购/填表，未读代码或测试。返回状态问题继续局部修复，以上259项结果只对应修复前候选。

### 返回状态续改验证

- 按当前浏览器窗口、列表历史key及URL隔离卡片选择，仅保存规格ID，最多50个历史项/每项100件商品；POP回原历史项恢复，新历史项与新窗口不继承。返回后自动读取真实规格数据，失效ID回退实际默认，不用缓存售价/库存，也不在SSR请求间共享写入。
- 主线程新隔离页54：原卡Gray→Quick View键盘Royal Blue→详情正文及`?Color=Royal+Blue`已加载→浏览器Back，原卡图、`?Color=Gray`及选项恢复Gray，再次Quick View仍Gray。未额外加购；自建54已关闭。
- 稳定候选重新完整执行262/262测试、lint零错误两旧warning、codegen/build、集合筛选、构建来源暴露审计通过；未改变路由与sitemap源。上一条259项是历史中间候选，不替代本次证据。最终独立重新双站结果待续记。
- 最终独立再次直接双站：竞品桌面Blue→预览Purple→详情，回原列表关闭/重开仍Blue；本站390px Gray→预览Royal Blue→详情，Back后原卡和重开预览均Gray，本轮未复现重置Black。该样本的规格传递、状态保留、关闭分别2/2；两站打开方式仍不同（竞品新标签、本站同标签），完整同设备对照及本轮键盘焦点未验证，不扩大为全部1:1。未加购/填表，未读取文件或测试；自建三页已关闭。主线程桌面往返和先前键盘/日语390px证据分别保留，不混称独立同设备覆盖。

范围：只读对照参考站头部和公开落地页；改动限本机。未创建或修改 Shopify 商品、集合、优惠券、账号、正式订单或环境配置，未联系客户。浏览器操作包括一项可逆的访客本地收藏，以及只生成不发送的联系邮件草稿。

| 链路 | 本机结果 | 尚未与参考站等同的部分 |
| --- | --- | --- |
| 搜索框 → 热搜、分类和图搜 | 桌面打开热搜和相机弹窗；用本站真实商品缩略图经相机入口上传，跳至 `/image-search`，命中对应商品。图片在浏览器内比较，不上传；最多 60 张候选。 | 非全量视觉索引，未验证任意实拍照片的匹配质量；搜索和导航未逐帧比对。 |
| 右上角 → 收藏 | 对命中的商品点收藏，徽标加一；从页头进 `/wishlist`，读取并展示真实商品；移除后恢复空状态。 | 仅当前设备，没有账号同步。 |
| 右上角 → 购物偏好、账户、购物车 | 390px 触屏视口无横向溢出，打开购物偏好并读取配送国、语言和币种控件；购物车图标打开抽屉。 | 币种随 Shopify 配送市场，账号用现有 Shopify 托管登录；本次未登录、未下单，未接积分、专用下载清单和跨设备收藏。 |
| 商品栏目 | 新品加入类别导航，精选品牌以实际品牌筛选，品牌目录有搜索与字母筛选；榜单、趋势、认证页保留各自页面信息和同一商品卡实现。无真实集合商品时为空，各路由本机 HTTP 200。 | 没有经核实的排名、认证、分销或品牌运营数据；筛选和卡片基于 Shopify 实际商品，不填参考站商品。首次只读核对趋势页返回 504；续验已成功打开，见下方。 |
| Support Center → 各个落地页 | 七个入口指向不同地址。Chrome 实测 FAQ 从七条按配送主题筛成两条，展开答案；联系表单生成包含测试主题和编号的邮件草稿，未打开邮件客户端。公开目录 API 用本站真实商品 handle 返回 200 和商品数据。 | 联系表单不在站内直接发邮件；优惠券页暂无公开活动。API 与 AI 指南仅支持公开商品查询，不提供参考站的私有客户数据或交易连接。 |

SEO：新增可索引静态页面入口为 `/help/contact`、`/help/faq`、`/help/api`、`/help/why-choose-us`、`/help/ai-assistant-setup-guide`。英、日、德 sitemap 生成测试覆盖这些地址；空优惠券页、图搜、收藏和 API JSON 不进入 sitemap。集合仍按 Shopify 已发布且非空的集合进入对应分片。未启用本机索引，也未发布，因此正式 sitemap 及市场联调待上线授权后验证。

本轮检查：161 项测试，lint 0 错误／2 条已有脚本警告，codegen、build、集合筛选、构建来源暴露审计及 diff 检查通过。浏览器开发模式出现既有 nonce / hydration 警告；上述操作在本机实际交互成功，不以构建或 HTTP 200 替代。

## 续验：桌面溢出菜单、滚动与趋势／榜单

- 参考站首页在 1199px 下，「…」紧跟 Trending Products，面板右对齐、宽 200px，只包含 Certified Products 和 Brand Distributor。菜单和搜索弹层的计算样式没有入场动画；分类弹层约宽 260px，热搜面板从输入区左边缘开始。参考站在向下滚过约 120px 后隐藏页头，向上滚动即显示，过渡为 200ms ease-in-out。本机复验菜单顺序、打开、Esc 关闭；首页滚到 110px 仍可见、500px 隐藏、向上回到 300px 显示。键盘焦点位于头部时保持可见。390px 下抽屉含七个商品栏目，页面无横向溢出。
- 参考站趋势页与 EU 榜单均实际读到结果计数、结果内搜索、40/60/80 条选择及排序；本机从首页进入趋势页，显示 0 项和五个排序选项，提交 `case` 后跳到筛选 URL 并显示「无匹配商品」。390px 下 EU 榜单按 URL 恢复每页 60 和价格升序，无横向溢出。分类来自该 Shopify 集合的筛选项；没有商品时不复制外站分类商品或成交数据。本机两栏都没有商品，不能验证真实排序和翻页效果，也未接外部平台销量或排名、匹配标签。
- 续验不新增公开 URL；本机 `/sitemap.xml` 是 UTF-8 的空索引，符合本机禁止索引，英／日／德分片覆盖由自动测试检查。未发布、未验证正式站。本机仍有既有 hydration 和 nonce 警告；没有把本次验证视为所有页面或动效已逐项对齐。

## 发布门槛复验（2026-11-25，北京时间）

本次仅本机验证和正式域名未登录只读检查；未发邮件、未建订单、未开公开隧道。空栏目按已约定的空状态验收，不把缺失功能或未测操作记作通过。

| 项目 | 证据与判定 |
| --- | --- |
| All Categories、更多、支持菜单 | 三个本地按钮均打开并能按 Esc 收起；菜单分别有 172、2、7 个链接。分类导航抽查 18 个不同地址，均为 200；子分类未全量逐一交互验收。 |
| 搜索、热搜、分类、相机 | 热搜和 17 个搜索分类选项可展开；输入 `iphone` 后联想显示四个真实商品链接；普通结果页查询 `case` 有真实商品。相机弹层可开；上轮以真实缩略图验证命中，当前图搜仍只按最多 60 张候选比对。 |
| New Arrivals | 入口和类别筛选 URL 返回 200；无商品，按空栏验收。 |
| Best Sellers | 入口返回 200，首屏 HTML 有 40 个商品链接；本轮未重做加购交易。 |
| EU Top Rankings、Trending Products | 两个入口均返回 200 并显示 0 项；上轮已验证趋势页提交查询、榜单大小及排序参数回显。缺真实商品时不能验证实物顺序、分页或排名数据。 |
| Certified Products、Brand Distributor、Handpicked Brands | 三个入口均返回 200；分别为空商品、空目录、空商品。无真实品牌/认证数据，未验证非空筛选与卡片。 |
| 配送、语言、币种／购物车 | 购物偏好可打开并显示配送国、语言及随市场确定的币种；购物车可打开抽屉，独立购物车页返回 200。未完成结账。 |
| 账户／收藏 | 本机 `/account/login` 和 `/account/orders` 均为 400，本机账户登录端明确要求 OAuth 隧道；不按提示自动开隧道。当前正式站登录入口 302 至 Shopify，只证明旧生产版本入口可达，不证明候选版可登录或读订单。收藏页 200，上轮实测收藏和移除；目前仅本机存储，不同步账户。 |
| Contact Us／FAQs | 联系表单存在，上轮确认只生成邮件草稿，未接站内发送；FAQ 本轮实测配送主题把七条筛成两条，且能展开回答。 |
| API／Blog & News | API 真实商品 handle 返回 200 且返回值匹配，缺参、未找到分别 400/404；仅公开目录。日志首页、文章、主题页可读；未提供参考站私有 API 能力。 |
| Get Coupons／Why Choose Us／AI Assistant Setup Guide | 三页 200；优惠券无公共活动，Why Choose Us 有说明，AI 指南只使用公开目录，未接私有账户及交易工具。 |

工程：162 项测试通过；lint 0 错误、2 条既有警告；codegen、build、集合筛选、来源暴露审计、diff 检查通过。本地索引 XML 200 且声明 UTF-8，本地 noindex 时不提供分片；英／日／德 sitemap 内容有自动测试，正式候选版未部署因此未实测。开发环境仍出现 nonce 与 hydration 错误，未判为全面通过。结论：未达到全功能发布门槛，未推送或部署。

## 原因排查与补齐（2026-11-26，北京时间，进行中）

- 沿用现有 `app/routes/`、`app/graphql/customer-account/` 和共用导航组件补齐账户入口。账户余额只读 Shopify Customer Account 原生 store credit，不新增积分、数据库或后台定义；图片下载清单使用独立的浏览器本地键，条目仅存真实商品 handle，下载经公开目录中真实 CDN 图片完成；不写入客户资料、不宣称跨设备同步。相关页面 noindex，私有账户路径不加入 sitemap。验证继续使用同一记录，不将旧失败覆盖成通过。
- 隔离浏览器上下文证明整页 hydration 失败来自扩展插入的额外根节点；隔离上下文仅有 HEAD/BODY 且未复现硬错误。React18 开发环境 nonce 属性显示差异另行记录，保留 CSP nonce，不用 suppressHydrationWarning 隐藏问题。

### 续验与实际修复（2026-11-26）

- 图片下载：以本站真实 Garmin 充电线商品读取 7 张真实 CDN 图片，逐张加载成功；保存后刷新仍在，下载按钮产生真实浏览器下载，移除后存储恢复为空。修复直接带 `handle` 进入下载页未选中商品，以及下载页 loader 的 `product` 字段误触发商品标题/结构化数据；改为专用 `downloadProduct`，下载文件名使用真实图片 ID 避免分页重名。390px 无横向溢出。下载列表不改收藏、客户资料或后台媒体。
- 图搜：实际首批比较 60 张、继续后 120 张；换一张真实商品图片后重新从首批比较，计数回到 60。局部比较数组改为每个候选明确维护距离，消除 Toolkit 的隐式空数组诊断，不通过忽略检查处理。视觉匹配仍是浏览器内的近似图像比较，不宣称等同语义 AI 或一次性全库匹配。
- 搜索联想：补充后页命中、达到数量提前停止、空 cursor/重复 cursor/循环 cursor 的自动测试；不再只搜最初 80 件商品。所有 157 个分类唯一目标已在此前续验中完整请求并确认 200 和主标题；不是逐一真人点击或逐帧动效比对。
- 新品：实读参考页后补上发布日期浏览；只统计本站真实 `publishedAt`，最近 30 个 UTC 日期和指定日期可筛选，保留排序、40/60/80 与分页。空集合仍显示日期区域、分类/备货时间框架及真实空状态，不填外站日期/计数。自动测试覆盖最近日期边界、后页、指定日期和空栏目选中状态；浏览器确认 `release=recent&size=60` 恢复选中项与 Newest。
- 品牌：按真实集合成员生成分类-品牌对应关系和去重计数，增加完整 `#`/A-Z 索引；无品牌的字母禁用，不复制参考站品牌。认证与精选品牌保持各自框架及统一紧凑排序区，不添加虚构认证值。
- 多语言与布局：补齐栏目介绍、联系/FAQ/AI 指南等日德文案，栏目标题不再使用不可翻译的拼接英文。768px 德语的精选品牌和支持中心原来发生文字覆盖，原因是 flex 容器可收缩但子链接溢出；改为平板范围换行，几何坐标复验两个入口不再重叠。390px 日语品牌页、德语新品页和下载页均无横向溢出。
- 市场设置：隔离访客在 390px 从美国/德语/USD 保存为日本/日语/JPY，实际跳到 `/jp/help/contact`，页头读回日本、日语、JPY；没有进入结账或创建订单。
- 生产构建本机预览：仅监听 127.0.0.1/::1 的 3073 端口。隔离浏览器首页没有 hydration/nonce 错误，保留真实 nonce（32 字符），搜索范围面板计算宽 260px、无动画、Esc 关闭；账户弹层新增余额及下载入口。Shopify 分析请求在 localhost 有 CORS 失败，未扩大 CSP 或关闭安全保护来掩盖。开发模式仍有 React18 nonce 提示；构建期间开发 manifest 出现短暂 500，最终构建候选需重新启动预览后复查，不将其算作已修复证据。
- 已用生产构建预览请求 17 个导航/工具目标的英日德版本，共 51 个地址，全部 200 且有主标题，语言分别为 en/ja/de；该项只证明地址/SSR 可达，不替代真实发送、登录和交易。账户余额 query 已通过 Customer API 2026-04 校验；两个 JSX 验证器返回 VALID 但说明未识别可验证的 Shopify 组件，因此不计作完整类型验证。

待完成真实验收：联系表单缺少通用站内收件服务（现有商品询价接口不能伪装成通用留言）；候选版账户 OAuth 必须使用获准的官方 HTTPS 预览并由用户本人完成登录，余额/订单实际读回尚未验证。已提出对应服务信息与临时预览确认，等待期间继续独立回归。不将这些项目或整体“完全一致”标为通过，不推送、不部署未达到约定门槛的候选版。

### 本轮最终独立回归（2026-11-26，北京时间）

- 172/172 Node 测试通过；lint 为 0 错误、2 条既有脚本 console 警告；codegen、生产构建、集合筛选检查、构建来源暴露审计和 `git diff --check` 通过。构建分析器仍有既有 metafile.server.json 缺失提示，构建命令退出 0；未将其隐藏或改成跳过检查。
- 最终构建后重新启动仅本机的 3073 预览：768px 德语品牌页标题已本地化，导航换行后无覆盖、无横向溢出，控制台无错误/警告。开发服务器重新请求同一页面返回 200，确认此前构建时的 500 未持续复现。更多菜单在触屏平板下实际点击展开、Esc 关闭，焦点保持在原触发按钮。
- 在最终构建上实测 Best Sellers → Quick View → Save images to download list → Images Download List：保存 1 个真实商品，下载页读出 7 张图片；跳转后旧弹窗关闭、body 滚动恢复、无错误提示，控制台无错误/警告。此前图片下载已在本机 Downloads 目录读到 8,103 字节的实际文件；测试文件保留，不擅自删除。
- 3073 预览的 robots.txt、llms.txt、sitemap.xml 均 200，实际 Content-Type 含 `charset=utf-8`；浏览器读取没有替换字符。本站本机禁止索引，因此 sitemap 保持空索引，不伪造线上子分片通过。英日德 sitemap 自动测试排除下载、账户余额、收藏、图搜及空优惠活动。
- 最新 fetch 核实远程仍为 `e7a9c0a`，本地 `main` 领先 `42cb6af`，本轮源码仍未提交、未推送、未部署。原有其他任务文档修改和截图均保留，未纳入或覆盖。
- “已通过”仅限上述明确范围。站内联系消息发送、候选版真实账户读回尚未通过；设备收藏不等于跨账户/设备同步，图搜不等于参考站私有图像识别服务，公开 API 不等于其私有交易 API。没有将这些差异标成完全一致，也没有以通过 172 项测试为由越过发布门槛。

### 临时 HTTPS 与原生联系通道核查（2026-11-26，进行中）

- 用户本轮明确允许临时 HTTPS 账户验收；官方命令 `npm run dev -- --port 3074 --inspector-port 9234 --customer-account-push` 仅登记本轮开发回调，不改 `.env` 或生产发布配置。首次与原 3062 服务并行造成系统文件句柄耗尽，已正常退出首次临时 CLI，并停止本任务原 3062 服务后单独重开；未改系统限制。候选版已到达真实 Shopify 登录页，用户自行登录；提醒取消默认营销勾选。
- 联系收件邮箱现有 `steven@seineshop.com`，不是缺邮箱；需要验证的是 Hydrogen 表单到收件系统的传输。Shopify 原生 `/pages/contact` 存在且表单 POST `/contact`，有官方 hCaptcha 保护，不能 iframe 或绕过验证。拟用一条明确 Internal QA、保留示例邮箱的最小联系测试核验正常浏览器提交/验证码流程，可能给店铺联系邮箱产生一封内部测试通知；不联系真实买家、不发送报价或营销邮件、不改店铺配置。未通过前不宣称送达。

- 联系传输实际测试：从候选 HTTPS 页面正常表单 POST 原生 `/contact`，Shopify 返回 HTTP 400 / `Missing CAPTCHA token`；没有发送成功，不关闭或绕过 CAPTCHA。官方主题安全资料要求 `content_for_header` 提供的保护及 `Shopify.captcha.protect`，未找到 Hydrogen 通用发送接口，不能复制内部初始化脚本冒充官方 Headless 接入。原生主题联系页本身可访问，但不等于当前自定义表单已能发送。
- 邮箱域名公开 MX 查询指向飞书；这只说明收件服务，不代表网站持有发信授权。生产首页当前未观察到客服脚本或 iframe，不能将 17TRACK 查询组件当客服插件。测试错误页等本轮标签 40/41/42 已关闭，39 登录标签保留并置前供用户操作，其他任务标签未动。

### 登录后真实补验（2026-11-26，进行中）

- 用户已完成候选 HTTPS 登录，实际返回 `/account/credits`，页头为已登录状态。账户及余额响应 200、`private, no-store`、`noindex, nofollow`。余额 API 实际返回 `Access denied for storeCreditAccounts field`，不是零余额；官方 Customer API 2026-04 明确要求 `customer_read_store_credit_accounts`。用户本轮明确批准只添加这项余额只读权限，不申请交易明细或余额写入；尚待后台配置和读回复验。
- `/account/orders` 实际显示未下单空状态；输入 `Internal QA no such order` 并点击 Search 后保留查询参数、显示无匹配及 Clear filters 入口。无真实订单，不能据此宣称已付款订单及详情验收。390px 实际 viewport 与 scrollWidth 均为 390。
- 为核查获准权限打开本任务后台设置标签 43，当前要求商家登录及 hCaptcha，须由用户本人完成；不是前台买家登录失效。账户标签 39 保留。没有改 `.env`、余额、订单或权限范围外设置。

- 用户已完成商家后台登录。Customer Account API 权限初始余额/交易明细均未选；编辑时 Shopify UI 自动把两项联选，保存前显式取消交易明细，只保留已授权的余额读取。保存后刷新后台读回：余额读取已选、交易明细未选，其余原有项不变；未生成新凭据。此权限按后台说明为本店 Hydrogen 渠道共享，不涉及其他店铺。
- 修复权限根因后真实英/日/德 `/account/credits` 均 200、private/no-store/noindex，均显示真实“暂无可用余额账户”，没有不可用告警。德语 390px 截图及 scrollWidth=390 验证通过；没有通过充值测试制造非零余额，不把空账户读回写成余额消费已验。
- Orders 实际点击 Clear 后 URL 查询清空、两个输入框均为空、恢复未下单状态。资料/地址只读响应 200，非法订单标识 404；日德账户返回正确 lang。已登录账户悬停菜单为 My account/My Orders/Account Credits/My Coupons/Images Download List；实际点击图片下载入口到 `/downloads`，弹层关闭、body 滚动恢复，显示本会话真实空下载列表。My Coupons 仍为无公开优惠活动页面，不宣称提供未实现的私有券分发能力。
- 开发 HTTPS 仍有既有 nonce 属性警告，以及 Shopify 指标上报端点被 CSP 拦截；不扩大 CSP 或隐藏警告。只记录实际功能通过范围，不宣称开发控制台零错误。资料/地址未做新写入，未下单、付款、充值、扣款、发货或发客户通知。
- 联系方案续查：飞书官方发送邮件 API 要求自建应用和用户发信授权，现有邮箱 MX 不代表网站已有授权。已向用户提出仅向固定店铺邮箱发送留言、不读邮件、不向访客自动发信的最小接入范围；尚未改飞书配置或服务端凭据，待明确同意后推进。Shopify 已安装应用清单未见通用表单收件服务，不把 Messaging 营销应用视为通用留言发送接口。

- 用户对飞书接入问题要求先澄清范围，并说明在线聊天插件计划后续接入。这不是飞书发信、凭据或应用配置授权；未实施飞书接入。需明确区分 Support Center → Contact Us 的留言发送与右下角实时聊天，不能把“聊天后续接”扩大为本轮联系表单自动延期，也不能擅自纳入新插件。
- 本轮重新运行全量 Node 测试，172/172 通过。只读权限修复无前台源码变化，临时诊断代码已撤回；文档 diff 检查通过。

### 站内留言发送实现准备（2026-11-26，北京时间）

- 用户明确要求现在实现完整站内发送，而不是延期联系表单；在线聊天仍为另行接入事项。本轮复核远程 main 无新提交，保留全部已有修改。建议专用事务邮件服务向现有飞书邮箱收件，外部服务、密钥和域名配置尚待具体批准，不将开发需求扩大为这些受限操作授权。先完成局部代码与隔离测试，不修改环境配置、不发送真实邮件、不发布。
- 上轮候选实际点击 Sign out 后返回首页、页头恢复未登录入口，退出已验；临时 HTTPS 通道尚待正常关闭和回调清理核验。

- 用户已明确批准接入 Resend，仅向固定店铺邮箱发信，允许创建仅发信密钥与服务端私密配置；具体 DNS 记录和任何费用仍须先列明确认。代码使用固定 `contact@notify.seineshop.com` 发件与现有收件地址，不修改飞书或向访客发自动回复。尚未创建密钥、改 DNS 或环境配置。

- 临时 HTTPS CLI 已正常 Ctrl+C 退出，3074 监听消失；Shopify 后台 Application setup 重新读回仅保留正式 callback/origin/logout，没有临时域名，未手动改生产回调。后续联系页改用仅本机 `npm run dev -- --port 3075 --inspector-port 9235`。
- Resend 登录由用户本人完成；已建立 `notify.seineshop.com` 发信域名，North Virginia 区域，未启用点击/打开追踪或收信。用户进一步明确批准仅新增 TXT `resend._domainkey.notify`、CNAME `rsend.notify → rsend.forge.rmta.net` 与 `send.notify → send.forge.rmta.net`（DNS Only）；不改主域名飞书 MX/SPF/DMARC。实际 DNS 写入待核对后台。
- 初步自动验证：180/180 测试、lint 0错误/2既有警告、codegen、build、集合筛选及来源暴露审计通过。Toolkit 初次指出错误类型收窄、FormData 迭代库及 JSX 数字属性等问题，已修复后第二次返回 VALID，但说明无可做 TypeScript 验证的 Shopify 组件，不计为全项目类型验证。最终代码变化仍须复验。

#### 已批准的 Resend DNS 范围（待实际写入读回）

仅限 Cloudflare `seineshop.com` 下列三条；TTL Auto，CNAME 关闭代理。DKIM 为公开验证公钥，不是私钥。

| 类型 | 名称（相对根域名） | 值 |
| --- | --- | --- |
| TXT | `resend._domainkey.notify` | `p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC4cXpQ0hnwpkPLt+kysuBvDnU7cRcTAms1VepH2ZSWKtST2ee4EpEKpLZzCKv7TLaNrKhak8ylx6SleIgiiFkkDOH51xLE8Zmd/LYl55O7MZbdhgTvnPf/CfxjoTnb5yWbsKouIFlSrwHPgcfuvQTdJBl7YOA/slHvfv0Tclxe5QIDAQAB` |
| CNAME | `rsend.notify` | `rsend.forge.rmta.net` |
| CNAME | `send.notify` | `send.forge.rmta.net` |

不新增页面建议的根 `_dmarc`，不改飞书根域名 MX，不启用 Resend receiving / open tracking / click tracking。Resend domain ID 为 `9bf06192-cd98-4cac-be62-cb005ac159bd`，当前列表 Not Started；API 密钥尚未创建，不得为绕过域名限制改用全权限密钥。

- 用户不清楚管理 `seineshop.com` 的 Cloudflare 账号，要求提供上述配置用于向上级汇报。当前可见账号未确认拥有该域名，未写 DNS、未创建密钥、未修改 `.env` 或 Oxygen 环境变量，未支付/订阅服务。上级只需为本域名添加表中三条；不得用迁移 DNS/修改 NS/替换飞书记录来绕过账号问题。
- 最终局部源码检查：全量 180/180 测试、lint 0错误/2既有警告、codegen（包含独立路由类型生成）、build、集合筛选、来源暴露审计、sitemap 13/13 及差异空白检查通过。构建分析器仍有既有 metafile.server.json 缺失提示，未隐藏。Contact Us 已在原 sitemap 生成源中，英/日/德规范条目各一次，新增私有接口 `/api/contact` 明确排除；没有伪造 lastmod，未部署候选，线上 sitemap 待发布后复验。
- 本机 Chrome 隔离会话读取英/日/德联系页未配置状态，真实 API 返回 503、页面诚实提示暂不可用并禁用发送；390px 日德无溢出、语言正确。开发模式既有 nonce 提示保留。真实提交、重试的浏览器行为、邮件服务受理与飞书收件尚未验，不能由隔离接口测试代替。临时 HTTPS 与后续本机联系服务均已正常停止，3074/3075 无监听。

### DNS 续验与真实发送准备（2026-11-27，北京时间）

- 用户表示上级已完成 DNS 配置并要求继续。实际从系统解析器、Cloudflare 1.1.1.1 与 Google 8.8.8.8 读回三条记录均与批准清单一致，根域名 MX 仍为飞书三条。未访问 Cloudflare、未新增或改写 DNS。
- Resend 正常登录会话保留；点击 Verify DNS records 后开始异步核验，事件出现 DNS verified，但域名整体仍 Pending，不把记录读回当作发信已开通。收信及追踪保持关闭。Sending access 的域名下拉尚未出现目标域名，取消创建，未用 Full access 或 All domains 绕过。
- 本轮拟仅提交一条 Internal QA 留言至固定 steven@seineshop.com，测试姓名 Internal QA、Reply-To qa@example.com、参考编号 Internal QA 2026-11-27，正文含中日德字符。预期只产生一封内部测试邮件，不向访客回复，不改变商品、订单、营销或客户账户；人工重试保持同一幂等键，避免重复邮件。执行和送达结果后补。
- 新鲜检查 180/180 Node 测试、lint 0 错误/2 条既有脚本警告、联系和 sitemap 局部 21/21 通过。当前仅验证原候选，不能替代最新远程整合及最终构建。
- fetch 发现远程 main 已到 f1b4e71（新增 iPhone 18/Pro 集合及导航），本地 42cb6af 与其分歧，且存在旧任务未提交成果。暂不更改前台源码、不盲目 pull/rebase，保留所有本地与远程成果；继续独立 DNS/凭据联调，最终发布前须完成安全整合及复验。

#### 域名、密钥及真实邮件结果

- Resend 异步核验最终完成：整体 Verified、Forge Ready、三条记录 Verified。未开 receiving/tracking，未添加建议的根 DMARC。随后创建 Sending access、仅 notify.seineshop.com 的密钥，保存本机被忽略的 CONTACT_RESEND_API_KEY；原 .env 内容保留，0600，不回显密钥并清空剪贴板。生产环境未配置。
- 在本机 3075 的隔离浏览器会话提交上述 Internal QA，双击只产生 1 个真实 POST。HTTP 200 accepted，submissionId 为 `8c90c18f-e0bd-439f-9e52-cac711d2a56a`；观察到 Sending message…、aria-busy=true、fieldset disabled，随后恢复并禁用提交按钮，结果区域获焦，输入保留。同原始请求体和 ID 手动再试仍 200 accepted，private/no-store/noindex；Resend 列表只有 1 个发送对象，未生成第二封。
- 服务商实际对象 `01a21af8-6318-7a43-94bb-438b06c7428b`：from 为 contact@notify.seineshop.com，to 为固定 steven@seineshop.com，reply-to 只为 qa@example.com，中日德正文完整。但最终状态 Bounced，SMTP 详细原文 `smtp; 550 verify address failed, User not found steven@seineshop.com`。该结果是收件系统拒收，不是页面已送达；已请用户核对飞书地址是否已创建/启用、允许外部来信或提供正确固定邮箱。未探测其他地址、未发自动回复、未改飞书或扩大密钥权限。
- 本轮 codegen（含独立 Router typegen）、生产构建、集合筛选、构建来源暴露审计及差异空白检查通过。构建分析器原有 metafile.server.json 缺失提示保留；开发 nonce 警告仍存在。原候选检查不代表最新远程已整合，不代表收件通过。

#### 收件地址澄清与主线整合约定

- 用户确认现用收件地址为 hello@seineshop.com，并指出详情页仍有旧邮箱。后续统一消费者联系入口与留言固定收件到此地址，不创建邮箱、不改三条 notify 发信 DNS、不替换飞书。此前 steven 地址退信事实保留。
- 本轮先在既有 .cache 保存不含 .env/凭据的源码变更快照和逐文件哈希；以 merge-base、本地实际工作内容、origin/main=f1b4e71 做三方整合。自动合并仅在原文件哈希未变时落盘；冲突逐项保留导航与远程 iPhone18/Pro 功能，不覆盖并行 QA。新文件仍使用既有 app/tests/docs 归属，不新建工作副本；快照不纳入提交、不自动删除。整合不改 Git 历史、不 rebase/reset/push；验证后再准备本地提交与主线祖先关系。

- Recipient correction follow-up (2026-11-27): user confirmed hello@seineshop.com. Next real browser submission uses Internal QA / qa@example.com / Internal QA 2026-11-27 corrected recipient, Unicode body, fixed hello recipient only. Expected side effect is one internal email; no visitor auto-reply, customer/marketing/order write. Prior bounced object stays unchanged.
- Safely integrated 31 remote affected paths using the recorded three-way preview; branch/history unchanged. Retained local header tools and remote phone collection/gallery/cache/series, both sitemap tests and translations. Generated types regenerated with codegen. First integrated check: 188 tests pass, lint 0 errors / 2 existing warnings; added mailbox consistency regression afterward. Public live homepage currently contains both hello and the obsolete address.


#### 邮箱修正与导航续验（2026-11-27，北京时间，本机候选）

- 已统一前台所有联系入口及服务端固定收件为 `hello@seineshop.com`。商品页九个邮件链接均为现用邮箱；源码、公开目录和生产构建扫描旧地址及真实联系私钥均零匹配（313 文件）。原退信证据保留；notify 发信 DNS 不需要因收件邮箱更改而重配。
- 真实联系页重新提交 Internal QA（仅一次内部邮件）：submission `101c3cf7-3720-44ab-9380-5b57d44c4cda`，Resend `01a21b00-a4d1-7505-8233-bab2dcea1db7`。后台再次读回 Delivered（11月27日11:16）、收件 hello、发件 contact@notify、Reply-To qa@example.com，中日德正文正确。实际收件箱位置/显示仍待用户确认，不称已读或完成生产验收。
- 176 个导航目标首轮发现 Apple Pencil、Apple HomeView 两个 404，原因是菜单 family 已有但集合 fallback 注册遗漏。已在原 categories 的 links/children 登记，不写 Shopify 商品或伪造集合。新增 family 注册一致性测试先实际失败、修正后通过；空集合 sitemap 排除覆盖英日德，继续使用原 sitemap 生成源，不伪造 lastmod。
- 最终构建首轮 191/191 测试、lint 0错误/2既有警告、codegen/build、集合筛选、来源暴露审计与 diff 检查通过。180 个路径（原176加两类日德样本）均 200 且含 h1；最慢 iPhone18 Pro 冷请求约12.7秒，保留性能观察项，不当作快速加载已验。
- 浏览器：1440px 空栏目无横向溢出，noindex/follow；更多菜单严格两项 Certified Products / Brand Distributor，Esc 后焦点回 trigger；All Categories ArrowDown 聚焦首项、Esc关闭，保留 iPhone18/Pro 与新增 family 的真实链接。390px 日德空栏目无横向溢出，但发现共用筛选/空状态17项未翻译，已补原 messages 并新增翻译回归，随后重新构建复验。未放宽 CSP 隐藏 Shopify metrics 既有错误。
- 未 push、未部署，生产联系私密变量尚未配置；工作分支祖先关系尚未与远程完成普通合并。并行 QA、截图与所有缓存保留，不删除。

- 翻译补齐后新鲜全量检查：192/192 测试、lint 0错误/2既有脚本警告、codegen/build、集合筛选、来源暴露审计和 diff 检查通过。390px 日语 HomeView / 德语 Pencil 浏览器读回本地化标题、筛选、计数、排序与空状态，截图复核无横向溢出。
- 本机 sitemap.xml 为200/UTF-8有效空索引（预览域名索引保护），因此本机集合/pages分片按保护规则404；不把它们记成线上通过，也未关闭保护或改环境配置绕过。原生成源在英日德自动测试中排除两类空栏目、包含公开联系页，生产分片和实际UTF-8显示待获准发布后验证。robots.txt / llms.txt 本机200并声明charset=utf-8。

- 已将75个明确路径准备为本地提交 `1031165`（含远程已整合文件）；随后普通合并 origin/main=f1b4e71。六个冲突均采用此前已完成三方整合并通过最终验收的候选内容，而不是旧分支内容；合并索引与1031165源码树逐字节一致，未 rebase/reset/强推，未包含三份并行QA及两张历史截图。当前记录补入普通合并提交后，再请求本次 push；生产发布仍单独授权。

#### 本次待批准推送清单

- 目标 `origin/main`；候选包括原导航提交42cb6af、本地功能提交1031165及普通合并783ff8b，另补本节验收清单。相对远程共57个文件，含导航/搜索/功能页、邮箱统一/留言、账户余额、翻译、生成类型、回归和原验收文档；不含 .env、密钥、生产配置、并行QA和截图。生产发布未获本次授权，不随推送自动宣称上线。

- `README.md`
- `RELEASE-NOTES.md`
- `app/components/BestSellerQuickView.jsx`
- `app/components/CatalogSection.jsx`
- `app/components/FacetedCollection.jsx`
- `app/components/GlobalSearch.jsx`
- `app/components/Header.jsx`
- `app/components/HeaderIcon.jsx`
- `app/components/ImageSearchUpload.jsx`
- `app/components/JournalArticle.jsx`
- `app/components/MarketSelector.jsx`
- `app/components/SiteSeo.jsx`
- `app/data/catalog-sections.js`
- `app/data/header-destinations.js`
- `app/data/navigation.js`
- `app/entry.server.jsx`
- `app/graphql/customer-account/CustomerCreditQuery.js`
- `app/lib/collection-filters.js`
- `app/lib/contact.js`
- `app/lib/contact.server.js`
- `app/lib/customer-credit.server.js`
- `app/lib/download-list.js`
- `app/lib/scoped-search.server.js`
- `app/lib/sitemaps.server.js`
- `app/lib/visual-search.js`
- `app/lib/wholesale.js`
- `app/lib/wishlist.js`
- `app/locales/messages.json`
- `app/root.jsx`
- `app/routes/_index.jsx`
- `app/routes/account.credits.jsx`
- `app/routes/account.jsx`
- `app/routes/api.catalog.jsx`
- `app/routes/api.contact.jsx`
- `app/routes/collections.$handle.jsx`
- `app/routes/downloads.jsx`
- `app/routes/help.$handle.jsx`
- `app/routes/image-search.jsx`
- `app/routes/products.$handle.jsx`
- `app/routes/search.jsx`
- `app/routes/wishlist.jsx`
- `app/styles/header.css`
- `app/styles/navigation-pages.css`
- `app/styles/search.css`
- `customer-accountapi.generated.d.ts`
- `docs/project-state.md`
- `docs/qa/2026-11-25-header-navigation.md`
- `docs/rules/business-tools.md`
- `storefrontapi.generated.d.ts`
- `tests/catalog-sections.test.mjs`
- `tests/contact.test.mjs`
- `tests/customer-credit.test.mjs`
- `tests/header-destinations.test.mjs`
- `tests/locale.test.mjs`
- `tests/site-seo-render.test.mjs`
- `tests/sitemaps.test.mjs`
- `tests/wholesale.test.mjs`

- 普通合并后192/192测试再次通过，app/tests/public及生成类型与最终构建候选无差异。实际收件箱显示确认和生产配置/发布/上线验收仍待继续；冷加载性能问题如上保留，不声称整站所有业务均已验完。


### 发布执行与真实入箱确认（2026-11-27，北京时间）

- 用户提供收件箱截图：主题 Seine Shop — Feedback、submission 101c3cf7-3720-44ab-9380-5b57d44c4cda 与本次真实留言一致，中文/日文/德文（含 Grüße）正常；本机至实际邮箱的发送链路已确认，不保存截图中的其他邮件或安全信息。
- 用户明确批准本次推送与生产部署。发布前重新完成192/192测试、lint（0错误/2既有警告）、codegen/build、集合筛选、构建来源暴露审计、diff 检查；源码及生成类型与批准候选一致。
- 已推送584b6d3c8392a32b0e2b885b80759eef9055bd12，git ls-remote 读回 origin/main 同一完整哈希。未包含三份并行QA及两张历史截图，未改CI/CD或商品数据。CLI env list 确认Production handle=production、branch=main、正式域名www.seineshop.com。
- 正式环境新增CONTACT_RESEND_API_KEY已单独提出具体范围确认；等待期间不写生产变量、不把留言未配置版本当成完整发布。Shopify后台提示用户安全验证，已请用户本人完成，不索要或代填验证码。部署与正式域名验收结果后补；此新增证据仅本地记录，未再推送。

- 用户明确批准仅在Production新增现有CONTACT_RESEND_API_KEY，且完成后台安全验证。正常后台Add variable保存成功，刷新变量详情读回仅Production、Make this value secret checked/disabled、值已遮罩；未勾选Preview、不新建或轮换密钥、不改其他变量。正常本机剪贴板传值后清空，不回显或写入记录；浏览器剪贴板读取提示被拒绝，未授予持久读取权限。
- 部署前远程main再次读回584b6d3完整哈希，来源审计通过，app/tests/public及生成类型与批准提交无差异。启动官方CLI Production部署；--force仅允许既有不参与构建的文档/截图差异，未跳过构建或路由验证、不启用客户端source map、不使用env-file覆盖生产配置。

- 官方CLI明确确认Production(handle production, branch main)，部署成功且完成routable验证，部署地址 https://01m8dvcg5d982j1ehhgccgn2ba-d7e83d6aec4307f1a21e.myshopify.dev 。后台导航随后遇Cloudflare安全质询，不绕过或自动解题，独立Deployment ID/Current读回待补；不影响继续正式域名功能验证。
- 正式站最小Internal QA计划：隔离访客从 /help/contact 提交一条，Internal QA / qa@example.com / reference “Internal QA production 2026-11-27”，含中日德正文，固定hello收件，无访客自动回复，不产生订单/评价/营销。仅观察一次真实提交及服务商事件，不自动重发；实际执行结果后补。

- 正式站隔离访客追加最小购物车回归计划：B20A Black数量1，观察Add to cart/抽屉，不点Buy now、不进入托管结账、不付款/下单/发货；保留测试购物车，不执行删除。


#### 正式发布最终读回与验收结果（2026-11-27，北京时间）

- Shopify后台安全质询已自然结束，独立读回 Production/main/584b6d3、Ready/Current，资源5882924、Deployment ID6264446、14:34 GMT+8，与CLI部署一致。未自动解题或放宽安全设置。
- 正式联系页按上述计划仅发送一次：POST200 accepted、private/no-store/noindex，submission `3c9ab560-7190-48dc-883c-103e97aa39f4`；成功区域获焦点、输入保留、发送按钮禁用。Resend对象 `01a21bb8-6f95-73c6-9ce7-31b448c5b111` 于14:36显示Delivered，固定收件hello@seineshop.com、发件contact@notify.seineshop.com、Reply-To qa@example.com，reference及中日德正文一致，没有重复发信或访客自动回复。正式邮件尚未取得用户实际入箱截图，不把Delivered称为已读；此前截图对应11:16本机邮件。
- 正式188个导航/语言/首页/工具页样本全200、含h1、无旧邮箱；两处Apple空栏目可访问且noindex/follow、不编造商品。iPhone18 Pro最慢冷请求约7.2秒，保留性能观察。结果保存在Git忽略的 `.cache/contact-production-routes-2026-11-27.json`。
- 桌面更多菜单ArrowDown聚焦Certified Products，仅Certified Products/Brand Distributor两项，Esc关闭并回More navigation；390px德语/日语联系页无横向溢出、接口配置可用、发送按钮本地化。B20A商品页10个mailto均hello、旧地址0、canonical正常；隔离访客Black数量1真实加购，服务端确认$19，重新访问/cart仍为1件/$19、无溢出且noindex。未点击Buy now/Checkout，未付款/创建订单/发货，保留测试购物车。
- 正式robots.txt、llms.txt、sitemap.xml及英日德collections-1/pages-1共9项200且Content-Type声明charset=utf-8。浏览器XML解析正常，索引135分片、集合代表分片10loc、页面代表分片13loc且联系页各一次；两个空Apple栏目不收录。另读en products-1为500loc。直接浏览器llms文本及日语pages XML无乱码/U+FFFD，日语含/jp/help/contact。未全爬135分片。结果保存在 `.cache/contact-production-resources-2026-11-27.json`。
- 发布后来源暴露审计通过，app/tests/public/生成类型与批准提交无差异；既有Clarity/Bing同步像素被原CSP阻止，不放宽保护、不声称控制台零错误。真实非零余额、付款后订单及整站性能不在已通过范围。
- 本节与项目状态仅本地补充，不自动二次push；并行三份QA、两张历史截图、原缓存均保留。


### 冷读取性能根因与局部优化（2026-11-27，未发布）

- 用户要求查真正原因并优化，同时模拟付款/下单。复用主目录；命令级复用系统已配置HTTP代理fetch成功，HEAD/origin/main均584b6d3，无新副本、不改全局配置，保留并行成果。
- 正式浏览器iPhone18 Pro首访requestStart至responseStart约6.83秒，2274商品、80卡片；后续清浏览器HTTP缓存但命中服务端数据缓存的trace为TTFB704ms、LCP1746ms、CLS0（无节流实验室样本，不是现场分位数）。不能把清浏览器缓存当作清空Oxygen子请求缓存，也不能将该慢请求直接归因于worker冷启动。
- 只读直接调用同版本Storefront API并逐请求计时：10个顺序索引查询（250×9+24）共约2.61MB，随后80张卡片查询；总8413ms。该探针在本机网络，不是Oxygen内部时钟。源码证实完整索引构建阻塞首屏，投影缓存300秒+SWR3600秒，命中快但未命中需重建；页面仍需完整索引以保持19组全量筛选及准确计数，不能截断成首250条。
- 局部方案归属既有app/lib/iphone-pro-collection.server.js：利用官方前/后向游标从集合两端读取，每轮两个别名连接，遇真实ID交集后按原顺序去重合并；不解码/伪造游标，不改UI/筛选接口、缓存时限、账户/购物车和支付。增加源模块回归，覆盖空/小集合、整页边界、2274商品、排序、错误及游标不前进；以同一真实集合全量ID/顺序/筛选输出对比，计时不能代替正确性。
- 付款前只读查验：正式店显示Accepting payments / Can't receive payouts，Manage不可用，未显示测试模式；开发店明确只能测试付款且尚无网关。已集中请求仅开发店测试网关和1个Internal QA测试商品的配置/发布范围，正式店不切测试模式、不扣款、不写正式订单。测试店结果与正式Hydrogen客户订单归属分别记录，不混称验证通过。

- 实际API否决了首版last无before方案（using last without before is not supported）；没有跳过该错误。已改为两个first:250连接，其中尾向显式reverse:true，分别使用API返回的endCursor；尾批翻转回原顺序后合并。原缓存输出类型和时限不变，14项源模块回归通过，真实API性能与输出对比继续。
- 用户进一步批准仅开发店启用官方测试网关、创建/发布1个Internal QA测试商品并模拟成功/拒付/异常；只在seine-shop-dropship-test执行，不改正式店。商品计划1.00、不追踪库存、非实体，无真实扣款/发货，测试记录保留。

### 商品卡 Bulk Buy 条件与接入范围（2026-11-27，本地候选）

- 用户要求调查部分卡片显示原因并实现本站入口。真实参考列表 `/c/iphone-duo-c131202/`：公开商品卡模块调用的条件为同 SPU 的 Items 数量大于 1 且 BulkBuyAvailable 为真，可购买区域还受销售状态约束；不是价格高、数量多或所有多规格商品必然显示。
- 浏览器正反例：Clear Case 6601228819A 悬停无入口；DUX DUCIS Expn 6601228897A 悬停有入口。点击后为六颜色逐行数量/价格/MOQ、总量与加购弹窗；未在来源站加购/提交。内部证据来自公开 GoodsItem/entry/BuyBulk 脚本及真实交互，不导入本站源码。
- 本站没有来源后台的资格开关，不伪造或新增来源字段。按本站现有支持能力映射：同一已发布 Product 至少两个不同 Variant 且有可购买规格时显示；单规格或全部不可售不显示。复用现有 ProductBulkBuy、当前 Shopify 单价及 LinesAdd，不能冒充已接通来源阶梯折扣。
- 修改归属既有共用集合商品卡、批量组件/公开规格接口、bulk-buy helper、主题样式及对应测试。桌面仍按悬停/键盘意图加载已有预览；触屏仅可见卡片按需加载，不对首屏80卡片新增SSR查询。不改商品/库存/价格/凭据/权限/路由。

- 浏览器续验暴露两个真实集成问题：顶层弹窗继承悬停层 pointer-events:none，且所在列表已有 GET 筛选 form，直接嵌入产生嵌套 form，提交退回文档导航而不是 fetcher。最初单独修 pointer-events 不足；改为将批量 dialog 通过 React portal 放到 document.body，与已有 HoverCart 相同，脱离筛选 form/悬停层。共用 modal hook 仅补可延迟挂载的 enabled 参数，其他调用默认行为不变；补回归并重新验证真实单次 POST/焦点/购物车。先前临时预览适配器还曾丢失请求 method/headers，已按官方 MiniOxygen Request 转换修正；该临时配置错误不算业务接口通过或正式故障。


### Bulk Buy、性能与开发店支付最终本机验收（2026-11-27，未推送/部署）

#### 性能实测与边界

- 最终实现是每轮两个独立 Storefront query 的 Promise.all 并发，不是上文试验中的单 query 双 alias；两端 first:250 / reverse:true 使用各自 opaque endCursor。2274条索引仍读取完整数据，共10个索引query+1个实时卡片query，但依赖轮数10→5。检测重复ID、游标停滞和非连续伪交集，不靠截首250条或延长缓存提速。
- `.cache/phone-loader-concurrent-2026-11-27.json` 交错顺序：after5837、before5813、after3000、before3876、after3207、before5593ms。中位 before5593→after3207ms（约43%），第一组无改善；每个样本2274条索引、顺序、全部筛选和80卡片hash均为 `c8472eb5cced23bdacf2f43ef0cff4d496449ad253efa430d70f9fae06451f8a`。如实保留完整方差，不选择性汇报最快样本。
- 最终本机构建整页新索引冷样本TTFB6587ms/总6595ms，随后服务端缓存命中156/161ms，均200/80卡；德语及日语Duo为200/40卡。探针在 `.cache/bulk-candidate-routes-2026-11-27.json`。整页还有根loader/渲染和本机网络开销，不能把API中位直接当整页或Oxygen生产指标；仍有冷延迟波动，生产性能待获准部署后实测。

#### Bulk Buy 逐项结果

- 实际多规格商品 SULADA iPhone Duo，Orange/Red/Black SKU6601249790A/B/C，均USD12.46，实际quantityRule minimum1/increment1/maximum null（本站上限9999）。打开全0时提交禁用；1.5触发德语错误/aria-invalid并禁用，改回整数恢复。最小量/步进/上限及重复ID、全部不可售、前100之外可售均有源模块测试。
- 初始集成发现dialog继承悬停层pointer-events:none；进一步发现外层GET筛选form导致嵌套form，表单退化为文档POST。已将dialog portal到body，表单无form祖先，hook在portal挂载后绑定焦点监听，保留详情页默认行为。CSS指针回归先失败后通过；真实浏览器由空数量的SubmitEvent不被拦截变为正确preventDefault，之后正常fetcher请求通过。没有以原先仅能显示弹窗作为功能通过。
- 临时构建预览首版适配器误传URL而非Request，导致method/headers丢失、POST被当GET；按官方MiniOxygen toMiniflareRequest修正，保留失败记录，未改业务路由。修正后一次原生提交留下3件/$37.38；portal修复后桌面单次POST `/cart.data` 200、路径仍集合、弹窗关闭并开抽屉，累计Orange4/Red2，共6件/$74.76；手机单次POST `/de/cart.data` 后Orange5/Red3，共8件/$99.68。三次购物车写入按各自版本分开记录，未点击结账或支付正式商品，购物车保留。
- 给pending cart补充selectedVariant显示数据，服务端既有白名单剥离客户端价格与metadata，Shopify决定实价。最终手机加购后控制台无error/warn；没有用缺失乐观数据错误当成功忽略。
- 德语390px触屏40卡，只滚动到可见区域加载4个预览，不是40个全发；无需悬停即可显示按钮，页面及dialog无横向溢出。德语、日语弹窗截图人工查看正常，绿色主题、标题/行/粘性合计及按钮可用。
- 日语离线打开显示本地化加载失败，提交禁用；恢复在线点再试行读取3个真实规格，错误消失。Esc关闭并归还trigger。预期的离线网络错误不冒充正常网络无错误。
- 单规格反例：Clear TPU Film（handle `1-set-for-iphone-duo-screen-protector-inside-front-back-cover-clear-tpu-film-transparent`），预览200、1个可售规格、hasNextPage false；已实际加载的卡片只有1个规格，无Bulk Buy。全部不可售及极高MOQ的隐藏规则为单元测试证据，没有伪造在线售罄商品。
- 详情页实际同商品回归：独立body dialog、3规格、全0禁用、Shift+Tab由Close回View cart、Tab回Close、Esc关闭并回Bulk Buy；桌面1280及390px页面无溢出。没有新建路由或改商品/库存/价格/权限/凭据。
- 规格接口实测合法200/非法handle400/不存在404，全部private,no-store/noindex,nofollow；200仅公开购买数据且含真实quantityRule，不含来源私有字段。网络结果不将会话Cookie或checkout token写入QA。

#### 开发店三种模拟支付

- 用户批准后仅在 `seine-shop-dropship-test.myshopify.com` 激活官方测试网关，并仅发布1个 `Internal QA — Checkout simulation — Do Not Fulfill`，Product15548652192017 / Variant68197750112529、USD1.00、不追踪库存、非实体商品；未改正式支付或库存。
- 已在开发店Preferences后台查到访问密码并正常输入实际开发店，不改密码保护，不向聊天/日志/文档写入密码。旧shopifypreview购物车不与实际域共用，因此通过保护后从唯一QA商品Buy it now进入真实开发店checkout。
- 专用保留地址qa@example.com，Internal QA / Do Not Fulfill，无营销勾选、无配送；测试有效期12/29及任意测试安全码。输入格式曾导致前端有效期校验失败，那些未到网关的尝试不算拒付/异常证据。
- 测试卡2（前台说明declined）返回通用付款失败；后台两次授权Failure，展开一条为Test=True、Bogus Gateway: Forced failure、processing_error。测试卡3（前台说明gateway failure）返回通用失败；后台Authorization/Failure，网关返回其测试规则说明。两者均为模拟器的失败路径，不冒充真实银行拒付或正式网关异常已验证。
- 卡1成功：确认页Your order is confirmed、Confirmation #M9IIEUXVL；后台订单 **#1001 / 19079881883921**，唯一QA商品1件、USD1.00，网关测试模式提示；展开Capture为Test=True、Success、Bogus Gateway: Forced success。订单Paid/Unfulfilled/Shipping not required；未发货、无真实扣款，不取消/删除测试记录、不擅自停用网关。保留的失败授权与成功Capture属于同一checkout/订单，不伪造三个成功订单。
- Shopify后台时间以店铺时区显示2:39am；核验日期为北京时间2026-11-27。正式店只读仍显示Accepting payments / Can't receive payouts（无法打款至收款账户），Manage不可用，原因未核实；需商家处理，不擅自更改。开发店结果不等于正式Hydrogen客户付款后订单归属通过。

#### 工程与SEO

- 最终210/210全量Node测试通过，lint0错误/2既有脚本console警告，codegen（含router typegen）及build exit0，集合筛选和构建来源暴露审计、git diff --check通过。新14项完整索引源模块测试含边界数量/排序/筛选/损坏分页/缓存隔离；新增modal portal与pointer回归。证据沿用 `.cache/bulk-buy-*-2026-11-27-final.log`。
- 官方Storefront 2026-04 GraphQL四个operation验证成功，保留既有ProductOption.values弃用警告；纯JS/JSDoc被独立组件validator当TSX推断any等，不计作通过，不加ignore绕过。实际源码测试、codegen及构建是本次适用工程证据，不声称完成全项目类型检查。
- URL未变、sitemap生成源及lastmod无需改。正式 `/sitemap.xml`（135分片）及en/ja/de collections-1代表分片均200、charset=utf-8，各含Duo及Pro规范地址一次，无购物车/账户/规格API。结果 `.cache/bulk-production-sitemaps-2026-11-27.json`，未全爬135分片。候选本机保持noindex，sitemap空索引与robots禁止索引是预览预期；最初误用 `/sitemap/collections-1.xml` 的404不算正确分片证据。候选上线后仍需正式页面及性能复验。
- 正常npm dev/CLI preview会话过期，已停止本任务失效进程；使用同版本官方MiniOxygen构建预览，HTTP127.0.0.1:3077、assets127.0.0.1:9101，未启用公开隧道/改认证。用户截图的设备授权码已过期，旧授权页已关闭，无需再填写。

#### 本次候选文件与发布边界

目标origin/main，以下15文件；不含三份并行QA、历史jpg、.env、缓存、商品或生产配置。完成前再审查本地提交及远程状态；本轮仍须单独批准push与Production部署，不能沿用上轮导航授权。

- README.md
- RELEASE-NOTES.md
- app/components/BestSellerQuickView.jsx
- app/components/ProductBulkBuy.jsx
- app/lib/bulk-buy.js
- app/lib/iphone-pro-collection.server.js
- app/lib/product-variants.server.js
- app/lib/use-modal-dialog.js
- app/locales/messages.json
- app/styles/brand.css
- storefrontapi.generated.d.ts
- tests/bulk-buy.test.mjs
- tests/phone-collection-loading.test.mjs
- docs/qa/2026-11-25-header-navigation.md
- docs/project-state.md

- 收尾：本任务标签32/33/34/44/45/46/47/50/51已关闭；保留21/24/27/35等其他任务标签，专用浏览器未退出。仅本机3077/9101预览正常停止，失效3075/3076 CLI已停止；不删除缓存、截图、商品、订单或购物车。后续获准发布时重新检查远程及构建，不复用过期设备码。


### 本次推送已完成，生产部署待认证（2026-11-27）

- 用户“允许”明确批准15文件提交 `b9cee17c22ec198f9e0cd07801e9dc796a83d257` 推送 `origin/main` 并部署 Oxygen Production。实时 fetch 后远程仍584b6d3，无并发新增；普通push成功，远程完整哈希读回b9cee17一致。
- 发布前重新执行全量210/210测试、lint（0错误/2既有警告）、codegen、build、集合筛选、`audit-source-exposure.mjs --built`及diff检查，全部exit0；生成类型未产生新增差异。生产自动发布未配置，push不等于部署。
- 已调用官方CLI Production部署，未加env-file、不改密钥/变量、不启用客户端source map、不跳过routability。`--force`仅允许已核对的三份并行QA/历史截图差异。CLI登录过期，首次待按键流程已停止，改为输出新设备链接并在专用浏览器打开，用户亲自登录；没有接管日常Chrome。尚无部署成功/Current证据，不声称新功能已上线。
- 本任务新开登录标签53，初始既有21/24/27/35保留。登录交接页暂留给用户，完成后继续并按规定清理。官方Toolkit部署文档搜索成功，首次本地占位skill缺脚本和旧helper不接受--api的失败均保留，最终使用已存在官方Hydrogen helper；未安装依赖或改配置。
- 推送后补充仅在本地QA/project-state，不纳入本次已批准提交，不自动再推送。

- 设备码过期跟进：旧部署进程实际exit1（Unable to authenticate），标签53实测过期提示；实时fetch确认main仍b9cee17。新部署进程等待设备授权，原标签替换为新链接后读回Shopify CLI登录表单；未代为登录，不将新链接生成或网页登录当作CLI认证成功。持久会话续用失败的根因尚未查明，不擅自创建部署令牌或改CI；生产仍未部署。

- 用户要求不新增密钥后：交互auth login仅选择已存在账号，exit0/Current account，但部署仍要求设备授权。新链接替换原标签53后已到确认页，码与当前终端一致；最后“Confirm and log in”由用户本人点击，未代为确认登录。进程持续等待，尚未构建/上传生产，不把确认页当成功。源文件无差异，实时远程b9cee17一致、构建来源审计再次通过；新增密钥、生产变量、CI配置均未发生。

- 再次交接：用户点击旧确认后仍被要求密码/MFA，CLI实际已exit1；完成网页验证回到过期设备页后再换新链接，仍要求网页登录，不能声称网页登录会话已能自动复用。当前部署进程等待，标签53不刷新，要求连续完成登录/验证/确认至成功提示。210/210及全部发布检查再次exit0（bulk-release2日志），远程b9cee17及源码无差异。后台只读生产仍584b6d3/Ready/Current；新建只读后台57已关闭，保留登录交接53和其他任务原页。未新增密钥或配置，尚未部署。

### 生产发布与新规格待响应渲染修复（2026-11-27，北京时间）

- **发布事实**：CLI明确Logged in，首次仅因非交互不能确认Production退出；改成交互确认后，构建、上传及可路由验证成功，exit0。资源5884398、Deployment ID6265908，17:42 GMT+8，Production/main/b9cee17/Ready/Current；部署URL为`https://01m8e658gcy2sq1tyyjqgkepsg-d7e83d6aec4307f1a21e.myshopify.dev`。此前设备码过期记录保留为历史，不再要求用户登录，不新增密钥或改.env/CI/生产变量。
- **生产发现失败**：隔离空购物车，真实SULADA选Orange2/Red1，弹窗3件/USD37.38；单次POST后报`Cannot read properties of undefined (reading 'filter')`，React Router进入500错误页。未重试，直接导航/cart读回Orange2/Red1、合计3件/USD37.38，证明服务端已成功写入而前端待响应渲染失败，不得再次盲点加购。
- **根因**：BulkPurchaseVariants查询缺少selectedOptions；客户端提交的selectedVariant被Hydrogen真实useOptimisticCart直接放到新行merchandise，CartLineItem对缺失字段调用filter。已有购物车只加已有规格可不触发，但加尚不存在的新规格同样受影响；Clarity随后children异常不是本次购物车filter错误的根因。
- **修复与回归**：只在原规格查询补`selectedOptions { name value }`，不隐藏错误、不改商品/库存/售价。真实CartMain、CartLineItem及Hydrogen hook的渲染测试覆盖null cart、空lines及已有Orange新增Red。旧查询先失败并复现同一filter异常（bulk-cart-red日志），修复后11/11相关及211/211全量测试通过；Toolkit 2026-04 GraphQL schema校验成功，生成类型已同步。
- **浏览器复验**：正常npm dev仅监听localhost回环地址。全新隔离会话Cart(0)，小数1.5禁提交，改Orange2/Red1只发1次cart.data POST200，成功关弹窗/开购物车，3件/USD37.38；无filter错误。390px德语在已有车新增Black1，观察到待响应新行及真实颜色，最终4件/USD49.84、单次POST200、无溢出。日语详情页复用入口、390px布局、Shift+Tab留在弹窗及Esc回焦点通过。开发模式既有nonce hydration警告仍存在，不称dev控制台全无错误。
- **构建版独立复验**：停止dev后，codegen及build退出0；复用官方MiniOxygen本机构建运行时127.0.0.1:3077与assets9101，不开公开隧道。以127.0.0.1独立空Cookie会话再次确认Cart(0)，真实接口返回Orange/Red/Black对应selectedOptions，选Orange2/Red1单次POST200；DOM观察明确记录Adding期间两条颜色行，页面未崩溃，随后3件/USD37.38，自动关弹窗并开购物车、无溢出，构建版控制台0error/0warn。未结账、付款、创建订单或删除测试车。
- **发布检查**：211/211、lint0错误/2既有脚本警告、codegen（含独立router typegen）、build、集合筛选、构建来源暴露与diff检查通过。保留envFile弃用、Router future flags和bundle analyzer提示，不称全项目类型检查。日志为.cache/bulk-cart-{red,green,tests,lint,codegen,build,filters,exposure,query-validation,built-preview}-2026-11-27相关文件。
- **正式性能与编码**：iphone-18-pro首次观测TTFB5664ms/总7138ms，随后1718/3072ms及1965/3289ms；均200、80卡、新CSS、正确语言/canonical。探针经过现有代理，不据此宣称服务端冷/热命中或生产提升百分比。正式首页、日德集合200；robots/llms/sitemap及en/ja/de集合分片200/charset=utf-8、135分片索引及代表分片XML解析通过，无私有地址、Duo/Pro各一次。浏览器实际打开robots、llms、sitemap及日德集合分片，无替换字符/解析错误，日语集合文案显示无乱码；未全爬135分片。
- **待批准范围**：仅7文件：README.md、RELEASE-NOTES.md、app/lib/product-variants.server.js、storefrontapi.generated.d.ts、tests/bulk-buy.test.mjs、docs/project-state.md及本QA。三份并行QA与两张历史截图保留不纳入。新修复尚未push/部署，不能标记Production Bulk Buy已通过；须针对本次origin/main推送和Production部署取得批准。
- **本轮收尾**：任务标签53/58/59已关闭；21/24/27/35/55/56及其他任务新增60保留，不退出共享专用浏览器。仅本任务dev及构建QA运行时已正常停止，3077/9101监听清理；不删除缓存、Cookie或购物车。最终全量复验仍211/211、lint0错误/2既有警告，fetch确认远程main仍b9cee17。

### 修复推送、Production部署及正式站复验（2026-11-29，北京时间）

- 用户明确批准本次7文件修复提交c51dad9推送origin/main及Production部署。重新fetch确认远程b9cee17、无并发更新后，普通push成功；ls-remote读回`c51dad954e267fb13b0d0988ddd6d948597fde71`。三份其他任务QA和两张原截图保留，未纳入提交。
- 复用现有CLI认证，无需用户重新登录。交互确认Production/handle production/branch main，官方CLI构建、上传、可路由验证成功并exit0，部署URL：`https://01m8k6kk8dy4agnwj8j0bmtty1-d7e83d6aec4307f1a21e.myshopify.dev`。force仅允许已核对的非构建QA/截图差异；未新增密钥或修改.env、生产环境、CI/CD。不独立宣称后台Ready/Current或部署编号已读回。
- 独立部署域名要求Oxygen登录，不为此再让用户认证，直接正式域名验收。新隔离会话`bulk-production-fix-20261129`初始Cart(0)；从SULADA卡打开Bulk Buy，正式规格接口200且三颜色均有真实selectedOptions。Orange2/Red1显示3件/USD37.38，单次cart.data POST200；DOM观察明确记录Adding阶段Orange/Red两行，未出现原filter异常，随后自动关弹窗/开购物车，服务器数量金额一致、无溢出。
- 390px触屏德语集合已恢复Warenkorb(3)，打开真实SULADA弹窗再加Black1；成功后4件/USD49.84，三颜色/数量正确，无横向溢出、控制台0error/0warn。日语集合lang ja/canonical正确、显示カート(4)、无乱码或横向溢出。保留测试车，不付款/建订单/发货、不改商品/价格/库存。
- 桌面英语只有既有Clarity Bing同步图片CSP拦截；没有再次出现购物车filter或React Router渲染异常，不为同步图扩大CSP许可范围，也不称全站控制台完全无错误。实际单次POST及success状态不等于正式付款验证。
- 当日测试211/211、lint0错误/2既有警告，集合筛选及构建来源暴露审计通过，部署构建exit0、diff空白检查通过。独立codegen/router typegen沿用11月27日已通过证据，不声称11月29日单独重跑。既有envFile/Router future flags提示保留。
- 正式robots.txt、llms.txt、sitemap.xml、en/ja/de集合首分片均200及charset=utf-8（`.cache/bulk-cart-production-text-2026-11-29.json`）；浏览器实际打开robots/llms/135分片索引/日语10地址集合分片，未出现替换字符或解析错误。未全爬135分片，未新增URL或改lastmod。日德390px实际文字显示正常。
- 收尾：仅本任务新建标签5关闭，原1/2/3/4及其他任务页面保留；专用浏览器仍有其他任务，故不退出。不删除任何缓存、Cookie、历史或测试车。本轮发布证据仅补本地原QA和项目状态，不自动再次push或部署。

## 全站页面类型与导航对标：独立公开基线（2026-11-29，北京时间）

- 验收侧只操作 Chrome for Testing 的公开页面，不读项目代码。桌面 1199 × 564；移动 390 × 844 Android Chrome 模拟，非真机。评分 0 = 缺失、1 = 入口或流程不完整、2 = 本行定义的公开任务等价；9 条抽样：0 分 1 条、1 分 2 条、2 分 5 条、未验证 1 条，不代表全站完成率。

| 公开任务 | 对标入口 → 行为 | 正式站入口 → 行为 | 分数 |
| --- | --- | --- | --- |
| 桌面新品 | 页头 New Arrivals → TVCMALL `/newarrivals`，有商品 | 页头 → `/collections/new-arrivals`，0 Group Items | 1 |
| 桌面欧洲榜单 | 页头 EU Top Rankings → TVCMALL `/eu-top-rankings`，有商品与筛选 | 页头 → `/collections/eu-top-rankings`，0 Group Items，筛选无选项 | 1 |
| 桌面搜索快捷词 | 快捷词 → 结果 → 商品详情可见价格与规格 | 快捷词 → `/search?q=iPhone+case` → 商品详情可见价格、SKU；比较同类路径，不是同词或 SKU | 2 |
| 移动机型分类 | 移动 Category → Apple Accessories → iPhone Accessories → iPhone 18 Pro Max | 首页移动菜单 → Apple Accessories → `/collections/iphone-18-pro-max`，有商品卡与排序 | 2 |
| 桌面批发页脚直达 | Footer → Services → TVCMALL `/wholesale` | 页脚未见批发直达；抽样商品页有 Wholesale & customization，不等于本站没有批发功能 | 0 |
| 桌面退换政策可达 | Footer → TVCMALL `/return` 正文 | Footer → `/support#returns` → `/policies` → `/policies/refund-policy` 正文；多两步 | 2 |
| 移动登录入口 | Category 底栏 Account → Sign In / Register | Header Sign in / Register → `/account/login` → Shopify 托管登录邮箱输入 | 2 |
| 移动空购物车 | Category 底栏 Cart → 空购物车页，可继续购物 | Header Cart → 空购物车抽屉，可继续浏览 | 2 |
| 登录后及交易流程 | 未操作 | 未操作 | 未验证 |

- 主任务补证（只读，不计入黑盒分数）：英、日（`/jp`）、德页头分别指向对应 `/collections/new-arrivals`，三者均 200、自 canonical、`noindex, follow`；对应的 `/discover/new-arrivals` 均 200、自 canonical、可索引、列于所抽查的三语 pages 首分片，英语版 HTML 有 24 个不同商品详情链接。未发现两个地址同时出现在所抽查分片；不把首分片检查写成全量 sitemap 核验。旧 discover 列表按创建时间排序，不能把 24 个链接直接当作近期上新；现有集合默认排序与 release 日期筛选均基于发布日，其中近 30 天是筛选口径，默认未强制只显示窗口内商品。
- 英、日、德 `/policies/refund-policy` 当前直达均为 200。公开欧洲榜单无商品、项目中只查到集合入口和模板，尚没有证据支持可接入的欧洲排名来源；待查实际业务数据，不以全店商品冒充榜单。
- 待批准：以真实发布日期统一新品入口与索引规则；补批发落地入口并复用既有询价；退换政策直达；欧洲榜单仅在核实数据依据后接入。此处是基线和实施提议，不是功能已修复、浏览器已复测或生产已发布。未登录、提交表单、加购或结账；验收侧已关闭自建标签 5、6、7，保留共享浏览器其他标签。

### 下一轮抽样队列：页面类型与入口盘点（2026-11-29）

主任务从对标站桌面首页渲染后的页头/页脚和移动首页可提取的链接登记候选，再与本站导航和公开路由分组。下表只表示**发现了入口**或已有可复用候选，不等同于实际点击验收，也不改变上面的 9 条黑盒分数。后续验收逐条点进，检查标题、内容、返回、移动与语言差异；未验证不能当缺失。

| 对标页面类型 | 已观察的对标入口路径 | 本站对照与需要下一轮点验的范围 |
| --- | --- | --- |
| 商品发现、榜单和品牌 | `/newarrivals`、`/bestselling`、`/eu-top-rankings`、`/trending-products`、`/certificate_products`、`/brands`、`/handpicked-brands` | 七个导航栏目均有候选路由。首轮只点验新品与欧洲榜单；其余核验真实数据、商品卡继续访问、筛选和空状态，不把入口可见记为完成。移动首页另观察到新品、畅销与精选品牌快捷入口。 |
| 搜索与分类 | 桌面趋势词 `/list/...`；移动首页 Category `/category` | 本站有快捷词、搜索和移动分类抽屉；下一轮点验手输搜索、无结果反馈、图搜、筛选后返回及分类总览。 |
| 帮助、内容与开发者入口 | `/contactus`、`/faq`、外部 API 文档、`/blog`、`/activitycollection/coupon_deals`、`/why-choose-us`、`/ai-assistant-setup-guide` | 本站已有帮助和文章候选；验证页头与页脚、移动可达性、链接目标和返回。只有实际可用的 API、优惠和指南才算功能实现。 |
| B2B 服务 | `/wholesale`、`/china-product-sourcing`、`/oem-odm-custom-products`、`/bulk-purchasing`、`/tailored-value-added-service`、`/labeling-and-packaging-service`、`/custom-promotional-corporate-gifts-wholesale` | 分开验证能否从入口了解服务、能否进入相应购买或询价渠道。本站商品页现有批发和定制入口不能证明独立服务页等价。没有真实能力或条款的服务不发布。移动首页也显示 Wholesale、Packaging & Labelling 快捷入口。 |
| 公司及合作计划 | `/aboutus`、`/httpprogram`、`/reward`、`/affiliate-program`、`/reliability-media-center`、外部评价平台 | 按实际品牌内容和项目运营状态逐一对照；账户 Credits 不等于积分或联盟计划。没有本站同类公开能力的项目保留为业务决策，不复制第三方承诺或评价。 |
| 售后与政策 | `/paymentsrefunds`、`/return`、`/shippingtaxes`、`/terms`、`/Privacy`、`/intellectual` | 退换直达已进入首批方案；其余逐条对照政策正文、站内可达性、物流入口与本地语言，不照搬对方的买家保护、税务或配送承诺。 |

- 证据边界：桌面和移动入口来自主任务自建 Chrome for Testing 标签 8，已关闭；其他任务标签保留。公开文本直抓对标首页返回 403，未用它判页面缺失。登录后订单、支付、账户、完整结账、登出回跳仍单列待验证，并受测试边界约束。

### 独立黑盒追加：畅销与配送（2026-11-29）

同一独立验收侧仅看公开浏览器页面（桌面 1199 × 564），追加两条，不重跑首轮九条。合计 11 条不同路径：2 分 6 条、1 分 3 条、0 分 1 条、未验证 1 条；仍非全站完成率。

| 公开任务 | 对标路径 | 本站路径及验收结论 | 分数 |
| --- | --- | --- | --- |
| 畅销列表到详情 | 页头 Best Sellers → `/bestselling` → 商品详情有价格和规格 | 页头 → `/collections/best-sellers` → Garmin 充电线详情可见价格、SKU、描述。公开浏览任务等价，未验销量或排序依据，不建议重做。 | 2 |
| 同一入口了解配送与税费并找到追踪方式 | 页脚 Shipping & Taxes → `/shippingtaxes`，同页说明物流、地区时效和关税，提示登录后从 My Orders 追踪 | 页脚 Orders & delivery → `/support#orders` 有结账运费说明及 Track package；页脚也有独立 Order tracking。税费政策正文要另走 Store policies → `/policies/shipping-policy`。建议给配送段直接链接现有政策并保留直达追踪，不复制对标运费或运输承诺。 | 1 |

- 追加未验证：榜单排序依据、实际结账运费与税费、登录后 My Orders、提交追踪号后的 17TRACK 结果。没有登录、提交、加购或业务写操作；验收侧仅关闭自建标签 9、10、11。配送列为后续候选，不扩大首批待批范围。

- 商品栏目数据补查（2026-11-29）：对标 `/eu-top-rankings` 公开说明按欧洲市场近 30 天的近期销量与增长趋势排序；只证明对标的自述口径，未披露公式、国家覆盖明细或榜单 API。本站要用此名，需验证真实区域、统计窗口、销量及增长数据；不能用全店热销替代。另核对本站四个公开目的页：`/collections/trending-products`、`/collections/certified-products`、`/collections/handpicked-brands` 均为 0 项，`/collections/brands` 显示品牌目录为空。不是缺四个模板；暂无内容的入口不算对齐。趋势要有可信信号，认证要能追到对应商品证据，品牌栏目要区分实际销售品牌与授权分销。以上为主任务只读页证，不新增黑盒评分，不扩大首批实施授权。

### 第一批本机候选（2026-11-30）

- 用户已批准前台第一批；新品采用人工精选集合加真实近 30 个 UTC 发布日期。英/日/德 `/collections/new-arrivals` 本地均 200，目前返回 0 个商品链接，英语默认选中 Recent 30 Days；不宣称有货链路等价。未改 Shopify 正式集合成员；旧 `/discover/new-arrivals` 仍返回现有目录，不做空页迁移。新集合 sitemap 资格与列表共用发布日期校验。
- 英/日/德批发落地页和原退款政策路径本地均 200；批发标题三语显示，咨询 CTA 传入批发主题，未提交；退款政策正文沿用 Shopify 提供的内容，不自行翻译政策。批发地址已接入三语 pages 分片生成源。当前 dev 禁止索引，实测索引 XML 200 UTF-8、目录子分片 404；启用索引情况下的三语资格由自动测试覆盖，尚未验真实发布环境。
- 全量测试 217/217、lint 0 错误 2 条既有警告、codegen、build、集合筛选及构建来源暴露审计通过。未推送、部署或验证交易。独立浏览器复验另记。
- 独立黑盒（仅浏览器，不读代码）：英语桌面新品 1 分，默认 30 天及空态正确，无商品可继续；批发 2 分，页脚 → 独立批发页 → 预选 Wholesale Inquiry，浏览集合按钮也实际可达；退换 2 分，页脚一跳到正文。390 × 844 移动仅验证新品入口及空态，未确认筛选当前项。验收代理关闭自开的标签 18；未提交、加购、登录。三语与生产的分数不沿用此英语本机样本。

### 配送与帮助导航续改（2026-11-30，本机候选）

- 用户暂缓新品页，后续专门上新时统一打 `new-arrival` 标签，再配置新品集合。此前新品实现为保留的本地候选，本轮不计入交付、不写商品或集合；长期页面对标继续。
- 本轮实现：页脚 Shipping & Taxes → `/support#orders` → 原 `/policies/shipping-policy`，同段保留 `/page/order-tracking`；支持中心新增既有帮助页面链接；退换段和 FAQ 退换问题直达 `/policies/refund-policy`；页脚 Contact us → 站内 `/help/contact`，品牌栏仍保留邮箱；Why Choose Us 批发卡 → `/wholesale`。三个旧锚点及 URL 保持，政策正文沿用 Shopify，不新增服务承诺。
- 远程新增博客提交 `4cc279e`，已先以 stash 保存原修改，再快进并恢复；RELEASE-NOTES 顶部冲突保留两侧内容后解决，其他改动自动合并。安全 stash 保留；无关 QA、图片及新品候选均未清理。未进行 push 或部署。
- 新鲜验证：227/227 Node 测试、lint 0 错误 / 2 条既有脚本 warning、codegen、build、集合筛选及构建来源审计通过，diff 检查通过。build 保留既有 bundle analyzer 缺 metafile 提示，未将 codegen 称为完整类型检查。日志 `.cache/support-nav-{tests,lint,codegen,build}-2026-11-30.log`。
- 英/日/德 support、FAQ、Why Choose Us、联系页和两项政策共 18 URL 均 HTTP 200、UTF-8、自 canonical 正确；本机禁止索引，不输出 hreflang，sitemap 索引 200 UTF-8、pages 子分片 404 为预览限制。启用索引的三语页面及政策唯一条目、相互 hreflang 已由 sitemap 测试验证；未修改 URL 或伪造 lastmod，已有 sitemap 生成源覆盖全部地址，无需重复增加条目。生产 sitemap 待发布后复验。
- 独立浏览器复测进行中，结果另记；工程测试不替代黑盒评分，不代表生产已上线。

- 独立英语桌面黑盒：配送说明 → 政策 → 返回 → 追踪、FAQ 配送分支、FAQ 退换分支、页脚 Contact us 四项各 2/2；键盘焦点与返回 1/2：链接有 3px 实线焦点框，Enter 可打开，但返回未恢复焦点，FAQ 分类也重置。已据此将 FAQ 搜索词和分类保存在 URL（`q` / `topic`），返回及刷新可恢复条件，复测中；没有把工程通过替代此发现。验收侧仅关闭25–27。
- 随后再次安全合入远程博客汇总提交 `b057597`，保留两侧发布说明，未覆盖本轮或并行修改；全量227/227与codegen/build/lint/审计在该基线上复验通过。FAQ局部修复另跑受影响验证。

- FAQ URL 筛选修复后的新鲜工程复验：239/239 全量测试（其中三语页脚/帮助渲染21/21）、codegen、build、lint及构建来源审计通过；保留2条既有脚本console警告及现有Blog翻译重复键提示。FAQ分类参数已由共用SEO识别为noindex，canonical不保留筛选参数，未新增sitemap地址。

- 独立英语桌面复测最终结果：FAQ配送分类 → 政策 → 浏览器返回到 `?topic=shipping` 后保留分类及两条问题；输入无结果词 `🦄` 后刷新、进入Contact Us再返回，分类、词和空态均保留，两项各2/2。已展开的问题会折叠，返回焦点落body，焦点恢复仍1/2，不标记全项通过。手机日德未完成：验收侧曾直开错误的 `/ja/support`，正式日语前缀为 `/jp`，该404不作为功能缺失证据。三语HTTP/SSR测试通过不替代移动浏览器验证。验收侧关闭本轮28及此前25–27，保留其他任务页；未提交表单或交易。
- 本轮候选范围：`app/routes/support.jsx`、`app/routes/help.$handle.jsx`、`app/components/Footer.jsx`、`app/locales/messages.json`、`tests/footer-direct-links.test.mjs`、`tests/sitemaps.test.mjs`及原批发相关`app/routes/wholesale.jsx`、`app/lib/contact.js`、`app/routes/policies.$handle.jsx`、`app/styles/navigation-pages.css`、sitemap仅wholesale注册，以及README/RELEASE-NOTES/本方案/本QA/project-state对应记录。新品共享文件仅在后续准备提交时按hunk分离，未把保留候选当成本轮交付；无关QA、图片和新品逻辑不夹带。尚未本地提交、push或生产部署。

### 用户批准推送与独立候选核验（2026-11-30）

- 用户对上轮“推送origin/main，不含新品”的询问明确批注“是”，并要求继续目标。本次批准仅推送已说明的配送、FAQ、联系、批发及退款入口，不包含生产部署。
- 准备提交前将新品专属源码、生成类型及测试恢复到HEAD基线；共享sitemap仅保留wholesale注册及帮助/政策测试。原始差异完整保存在`.cache/support-nav-push-2026-11-30/`和此前Git stash，未删除资料。并行QA及图片不暂存。
- 精确候选新鲜239/239测试、lint0错误/2既有警告、codegen、build、集合筛选、构建来源审计通过；日志归同缓存目录。现有Blog翻译重复键警告保留，不改变博客内容。GitHub HTTPS连接超时，正在核验远程，尚不声称push成功。

### 日德手机补验与下一项修复（2026-11-30）

- 独立验收只看浏览器，390px日语`/jp`与德语`/de`：页脚配送 → 说明 → 政策 → 返回、联系 → 站内表单、Why Choose Us → Wholesale均各2/2。十个页面样本scrollWidth均390px，无横向溢出。链接3px实线焦点框和Enter打开各2/2；返回焦点恢复仍1/2（落body）。未验证完整Tab序、投递或生产。仅关闭自建5/6，初始1–4保留。
- 上批精确16文件已本地提交`7fadad2`，授权推送保持有效。HTTPS fetch先超时，受限重试curl28，无远程核验或push成功证据。暂不执行部署。
- 下一项局部修复：仅在浏览器POP返回到support/FAQ对应历史项时恢复原政策链接焦点；FAQ按需要恢复已展开问题。普通进入页面不抢焦点，不扩大到全站架构。沿用app/lib hooks及现有路由，测试放tests/，URL与sitemap不变，验证后独立浏览器复测。

- 推送执行记录：用户授权范围内普通`git push origin 7fadad2:refs/heads/main`限定25秒仍超时，无成功确认；远程读回也超时，故状态为“上传未确认”，不冒充成功。API只读403限流，SSH严格主机校验失败，不关闭安全校验、不改known_hosts、不改凭据/系统代理或远程URL。

- 返回焦点续改工程结果：新增共用`app/lib/use-policy-return-focus.js`，仅在POP回到记录的精确历史项恢复，最近50项以内、仅内存保存，无客户资料或持久存储。FAQ先展开详情再聚焦；保留用户已设置焦点，修饰键/新标签/取消点击不记录。新增`tests/policy-return-focus.test.mjs`覆盖历史项隔离、普通进入、取消、展开、用户焦点、Strict Mode清理。249/249全量测试、codegen、build、lint0错2既有警告、构建来源审计通过，实际浏览器复测待回报。该续改未提交或push，不夹入已授权的7fadad2。URL/sitemap不变。

- 独立焦点复测（仅浏览器）最终各2/2：英语support Enter进入政策后返回原链接焦点及3px焦点框；英语FAQ分类、两条列表、展开态和链接焦点全保留；普通直入support/FAQ不抢焦点；日语390px代表返回恢复且普通进入不抢焦点。自建7–9已关闭。未宣称全Tab序或生产通过。
- 独立搜索抽样：英语phone case → Apple Accessories → Apply filters → 566结果 → 真实详情SKU101130334A/USD4.42 → 返回保留词/分类/结果数，2/2。无结果zzqv3078nomatch反馈明确，但原空态仅Clear filters且无筛选时无效，1/2。对照公开站的改词建议及RFQ，不复制尚未提供的采购服务。已局部新增同语言Browse collections及Contact Us，保留有实际筛选时的Clear filters，浏览器复测中。无新URL，搜索noindex及sitemap排除不变。

- 焦点+搜索空态最终源码工程复验：249/249测试、lint0错2既有警告、codegen/build、集合筛选、构建来源审计和diff检查通过；三语真实无结果SSR均200、显示同语言分类/联系href，没有空态内无效Clear filters。独立浏览器点击复验另记。新品候选仍完整保存在此前stash及缓存，不导入本轮构建或提交。

### 推送读回与搜索空态最终复测（2026-11-30）

- 前述网络超时是历史尝试。随后普通push成功，远程读回`7fadad2c749a76e8d2c76b9373bed27b00ddd61d`；恢复任务重新fetch确认一致。只消耗上批批准，不包含后续修复或生产部署。
- 独立黑盒搜索最终三项各2/2：英语无结果Browse collections实际到/collections、Contact Us到/help/contact表单；最低价1清除后仅移除价格条件，保留zzqv3078nomatch搜索词；日语390px实际到/jp/collections及/jp/help/contact，语言正确且无横向溢出。验收不读代码，不把同语言href检查替代实际点击。
- 新增焦点与搜索修复单独提交`f5343de`（10文件），249/249测试、lint/codegen/build、集合筛选与来源审计已通过；未push、未部署。黑盒自建5–10均已关闭，初始其他任务1–4保留；不凭重连前ID继续清页。完整Tab序、生产与投递仍未验。

### 帮助、批发、搜索与博客 Production 发布（2026-11-30）

- 本次用户明确授权生产部署。先保留并行QA，ff同步远程博客至76e785c；发布候选全量249/249测试，lint零错/两既有warning、codegen/build、集合筛选及构建来源审计通过，日志`.cache/navigation-production-{tests,lint,codegen,build}-2026-11-30.log`。
- 官方CLI Production/production/main确认，完成构建/上传/可路由验证，exit0；部署地址`https://01m8nke5k0zw9nyds6d3ya2jv1-d7e83d6aec4307f1a21e.myshopify.dev`。后台只读MFA未代填，Deployment ID/Ready/Current未读回，任务页30已关闭；没有新增或修改凭据/变量/CI。发布时应用源码与HEAD一致，force仅为三份非构建QA差异。
- 正式英语support政策实点再浏览器返回恢复链接焦点；390px日语同链路聚焦原配送政策链接，页面宽=390。日语批发咨询实点到/jp/help/contact?topic=wholesale#contact-form且预选Wholesale Inquiry，未投递；德语390px批发正文语言正确且无溢出。
- 正式英语搜索无结果显示分类及联系，实点Browse collections到/collections。实际批发文章三张图片在滚动后均加载成功，四个TOC目标存在、正文SKU链接实点到详情；单次Add to cart成功，/cart读回该透明壳1件/USD1.48；未结账、付款、建正式订单或删车。默认上下文仍见React418/423，独立隔离会话代表页未见同类报错，不称控制台全净。
- HTTP证据`.cache/navigation-production-probes-2026-11-30.json`及`.cache/navigation-production-sitemap-probes-2026-11-30.json`：三语wholesale200及自canonical、FAQ参数canonical归正文、搜索noindex、实际文章200、旧文章301。robots/llms/sitemap与三语pages/policies/articles九分片全部200+UTF-8；wholesale与规范文章入图，搜索排除。浏览器robots/llms正常，日语pages XML无parsererror，字符集UTF-8。未全爬135分片。

### 下一批独立公开黑盒抽样（2026-11-30，英语桌面）

独立验收只读两站浏览器，不读源码，本站为localhost:3078；1199×564。公司/关于我们1/2（本站Why Choose Us只有服务概述，没有真实公司历史/团队资料）；支付说明0/2（政策总览未发现支付入口，不代表不能付款）；隐私2/2、条款2/2（经Store policies正文可达）；品牌目录1/2（空品牌目录，不能完成品牌→列表→详情）。参考实测路径/aboutus、/paymentsrefunds、/Privacy、/terms、/brands及Dux Ducis分类→370 Group Items→真实详情。分数不是全站完成率；移动/生产/政策法律充分性未验。
- 下一步先补现有能力可支持的支付说明与入口；品牌需真实vendor数据核实，公司资料不编造。验收侧已关闭自己页，其他任务浏览器保留。

### 生产独立复验与支付帮助候选（2026-11-30）

- 生产搜索空态：英语分类/联系实点到/collections及/help/contact；日语390px到/jp/collections及/jp/help/contact，三页宽均390，2/2。未单独确认日语生产联系表单正文，未投递。
- 生产FAQ首次独立观察1/2：分类保留，但展开态/焦点未恢复，未保留具体返回调用。主线程随后两次真实往返均恢复成功；独立侧再用两个新标签分别点击和Tab+Enter，先snapshot确认配送政策正文实际加载，再严格navigate_page type=back返回并等稳定，两次分类、展开及焦点均保留，键盘可见3px框，各2/2。首次异常保留为历史单次观察，未复现且原因未定，不据此改hook或声称锁定根因。
- 支付帮助候选：新增英/日/德/help/payment-methods，页脚、支持中心及帮助菜单入口共用registry。只说明Shopify托管结账和实际结账选项，不列举未经核实的支付渠道或买家保护；联系/退款政策使用已有同语言地址。indexableHelpPaths同步sitemap源，三语唯一条目、canonical/hreflang由测试验证；本机禁止索引，生产新地址尚未发布。
- 独立本机黑盒四项各2/2：英语首页页脚及Support Center实点进入支付页；正文联系及退款分别实到表单/政策；日语390px和德语390px正文及两项落点正确，支付页无横向溢出。联系/退款目标未另测溢出，未提交表单或真实交易。
- 主线程新鲜252/252全量测试、lint零错/两既有warning、codegen/build、集合筛选、构建来源审计与diff检查均通过；英/日/德支付页真实SSR200+UTF-8、同语言链接及本机noindex正确。日志`.cache/payment-help-final-{tests,lint,codegen,build}-2026-11-30.log`。代码范围9文件，加项目状态及本QA共11文件；不夹带其他三份QA、图片或新品。
- 品牌仅只读抽样：4件公开商品vendor均SeineShop，不能由此生成真实品牌名单或授权分销承诺；公司历史/团队资料同样待真实资料，不虚构。主线程自建28/30/32/36及独立自建页均已关闭，其他任务初始页保留；3078本机预览保留。

## 商品卡与支付帮助正式发布复验（2026-11-30，北京时间）

- 用户批准本轮push/部署，28a95b5普通push成功；网络超时重试后fetch完整读回HEAD/origin/main一致。正式CLI Production/production/main构建上传和routable验证exit0，部署地址见项目状态；未改凭据/变量/CI/CD。发布前全量262/262、lint0错误/两旧warning、codegen/build、筛选/来源审计通过。
- 正式英/日/德 payment-methods均200、UTF-8、自指canonical；robots/llms/sitemap及en/ja/de pages分片均200且声明charset=utf-8，三个支付路径在对应分片。HTTP证据.cache/quick-view-release-production-probes-2026-11-30.json；不是全站所有分片均已验。
- 黑盒独立浏览器：三语页脚支付入口→对应正文→联系表单/退款政策均实点可达，日德390px布局宽度/滚动宽度均390，各项2/2。未读源码或旧QA，未提交表单或加购；Support Center完整链、语言切换、集合往返未验证，不计通过。
- 主线程新隔离release-final-qa空车，先Black1再Gray1最小实际加购，/cart读回各USD3.08、总2件/USD6.16；未结账、付款、正式订单或删除测试车。第一次同脚本合并选色/开预览发生React批处理，打开Black后按其实际规格提交；不当作网站选色缺陷。随后分开操作，原卡Gray重新打开预览明确SKU6601250934B、Gray、Color=Gray链接，单次提交并读回Gray。
- 默认旧上下文仍有React418/423，隔离代表页未见相同错误；并行快照坐标点击不稳定，后续按已见DOM元素分步操作验证，不把工具异常计为网站故障。新品、真实排名/品牌数据及全站1:1尚未完成。

## 新一轮实时双站差异（2026-11-30）

- 黑盒重新搜索phone case：竞品首张Pixel壳卡hover Blue→Red同步图/标题/SKU且Quick View为Red，支持数量/ADD TO CART；本站搜索首张YIKATU仅基础图片/标题/价格/详情，无选色或Quick View；本站同轮集合碳纤纹壳有增强卡。搜索动作1/2，未测搜索真实加购及返回。竞品/search?keywords=phone%2520case&type=keywords；本站localhost:3078/search?q=phone+case。
- 竞品Apple Accessories→/c/apple-c124015/有子类/商品且TORRAS预览可开；本站/collections/apple-accessories无筛选空结果且仅Clear filters，总分类1/2。实施边界见原计划，不擅自写后台成员或虚构商品。

## 搜索卡与总分类本机候选验证（2026-12-01，北京时间，未发布）

- 实现侧复用共享卡与preview，保留搜索追踪参数/当前选项，SSR首屏不扩展完整variant查询；主线程补既有分类和已发布系列分组入口及普通空集合恢复路径。后台8个Apple子类真实HTTP均200/0商品，不伪造集合商品或自动聚合。
- 29/29受影响组件/实际路由渲染测试通过；全量279/279、lint0错误/两既有console警告、codegen/build、集合筛选和构建来源审计通过；sitemap扩展回归17/17通过。保留envFile、Router future flags和分析器既有提示，不称独立全项目类型检查通过。
- 本机3078只监听::1。英/日/德Apple及iPhone家族200、UTF-8、自指本机canonical，保持noindex，搜索同样noindex。开发sitemap index200但为空，动态分片404为非索引环境保护，不改环境绕过。正式三语collection分片200/UTF-8，空Apple父/家族未入、已发布iphone-18-pro-max在对应分片；改动没有新URL，无可信lastmod不写时间。证据.cache/search-category-local-probes-2026-12-01.json及.cache/search-category-production-sitemaps-2026-12-01.json。
- 上批生产文本资源浏览器补验：robots/llms显示正常，characterSet UTF-8；日语pages XML无parsererror，包含/jp/help/payment-methods。新候选仍需独立重新双站浏览器复验，未再次push或部署。
- 官方Toolkit Hydrogen固定2026-04检索命中legacy选项链接文档；首条仍混入新版cart说明，已按项目版本排除新版API。独立源码validator对FacetedCollection显示VALID但注明无组件类型可验证；BestSellerQuickView及CatalogSection报unknown→Key/SetStateAction，未视作通过，正与HEAD原版对照，不用忽略标记或改用Polaris掩盖。本项目实际渲染回归及构建证据与该独立检查分开记录。
- Toolkit HEAD基线对照已运行：BestSellerQuickView原版同样unknown→Key，CatalogSection原版同样unknown→Key及SetStateAction；当前与基线诊断一致，保留独立检查局限，不修改无关类型绕过。主线程/实现侧另发现两处局部状态保护需补回归，候选尚未冻结，不先提交或声称完成。
- 新鲜黑盒（12月1日）：两站首页输入phone case，竞品Pixel壳卡Red→预览Black→详情SKU660143498E/$1.93；本站YIKATU卡Black→预览Light Purple→详情SKU6601161776C/$2.83；返回并重开均保留原卡颜色，两个样本链路2/2。打开方式仍竞品新标签/本站同标签，不称全等价。分类Apple→iPhone→18 Pro Max可达，导航2/2，但本站父级无商品而竞品有，聚合展示仍未对齐。
- 德语390px本站搜索/预览/同语言详情链接可用、弹层360px无内部横溢出；Enter开/Esc关回原按钮且focus-visible。完整Tab链、竞品移动Quick View及实际加购未测。发现本站动态标题英文残留1/2，已在既有i18n动态pattern修复英/日/德标题，真实search路由回归先确认日德两项失败、修复后10/10通过；最终黑盒重新双站复验中。
- 只读本机三语首页实际href去重抽查555个导航/落地URL，555个均200；英语计数文字样本中158个空商品集合，不把200当页面内容1:1通过。结果.cache/search-category-nav-routes-2026-12-01.json。该HTTP普查与黑盒评分隔离，未下结论称所有路由已等价。
- 父级聚合只读证据：公开Storefront2026-04父handle均null；该访问上下文列出6集合（4个iPhone系列、frontpage、best-sellers）。iPhone18Pro按Apple category_group筛选80个ID且无后页，但未筛选前5件均不在其中，样本含Product9835262607619；分类字段非完整归属，不用它直接补“全部”。search1000上限不能替代父级全商品。下一阶段拟审核原生父集合及准确成员，正式创建/成员追加/渠道发布需要新授权，当前未实施。

### 最终冻结候选复验（2026-12-01，本机，未发布）

- 标题修复后完整281/281、lint0错误/两既有console警告、codegen、build、集合筛选、构建来源审计及diff检查均通过，日志.cache/search-category-release-*-2026-12-01.log。官方组件validator再次仅原有unknown→Key，与HEAD诊断一致；不称全项目类型检查通过。
- 独立黑盒从两站首页重新输入phone case，分别Blue→Red/Green→Black卡选色，预览改Black/Light Purple到真实详情，SKU660143498E/6601161776C对应；返回并重开保留原卡Red/Black，样本2/2。竞品新标签、本站同标签的打开策略差异仍保留，不能把该评分解释为打开策略1:1。
- 两站建立phone case→wireless charger历史，在第二项打开充电器预览后Back→Forward，标题均对应当前词且弹层关闭，无旧商品残留，样本2/2。
- 本站390×844德语：标题已德语，卡Black→Enter预览→Light Purple→/de详情→Back恢复Black；搜索/预览/详情均390/390无页面横溢出，Esc回Schnellansicht按钮且可Enter重开。竞品移动搜索→详情→Back同宽通过；竞品完整移动选色/预览、日语及完整Tab顺序本轮未测，不计双站全覆盖。
- 唯一一次本机加购：原车碳纤纹Black1/USD3.08；新增YIKATU Black SKU6601161776B 1件/USD2.83，抽屉两行各1件/小计USD5.91，差额+1/+USD2.83。未结账付款、未删除测试车。商品名/部分颜色英文两站均有，不据此判本站独有缺口。
- 黑盒自建页和弹出页已关闭，初始其他任务页保留。该轮未读取源码/项目文件/测试结果；结果仅本机候选，不代替发布后复验。父级真实商品聚合仍未完成，目标继续；新品暂停。

## Apple 桌面菜单名称换行（2026-12-03，北京时间，本机候选）

- 正式首页 All Categories → Apple Accessories：1040px 菜单把右侧均分为五列，每列约 138px，iPhone Duo 和三个 iPhone 18 系列名称均换成两行。旧集合提交 `f1b4e71` 已有等宽五列规则；iPhone 集合入口仍在。
- 参考站当前首页分类样式为 260px 分类栏、252px 子列（含两侧内边距）、13px/17px 单行条目，过长时省略。候选沿用本站品牌及现有栏目，只调整 Apple 的桌面菜单空间和列数，保留完整链接文字和手机抽屉。参考站的实际 Apple 展开面板未读到，样式对照不代表整套菜单视觉等价。
- Chrome 本机：1875px 下五列，各约 221px，四个 iPhone 系列均单行且未截断；1280px 下三列，Apple 链接无截断或横向溢出；1000px 下两列，iPhone 系列未截断，Esc 关闭并回焦；312px 下手机抽屉可展开 Apple 分类，系列链接可见，无页面横向溢出。链接和规范 URL 不变。
- 全量测试 282/282，lint 零错误（两条既有脚本警告），构建与 codegen、集合筛选检查、构建来源审计通过；Hydrogen 包分析摘要不可用，构建产物正常生成。构建产生的类型变化和 Python 缓存不纳入提交。未推送或部署。

## 父级成员审计与购物车新一轮（2026-12-01，进行中）

- 上轮b91448a已本地提交14文件，用户尚未批准本批push/部署；本次仅继续独立任务，不将目标自动续跑视为发布授权。首次fetch出现HTTPS低速超时，保留已有提交与三份并行QA/历史图，重试只读获取，不盲目合并或覆盖。
- 正准备公开Storefront2026-04只读成员审计脚本；完整遍历已确认发布系列、按真实Product.id汇总并集/交集与候选证据，不使用search截断结果，不写后台。工具输出仅.cache，不作为已确认正式父类成员。
- 主线程仅检查.env中变量名称，当前未发现可直接调用的Admin凭据变量；未输出值、改.env、寻找/轮换其他token。该结果不说明全机或后台无管理凭据，也不能代替Admin只读确认父集合是否存在/发布。待工具形成准确范围后再决定必要的本人后台检查。

### 本轮授权、只读成员结果与新鲜黑盒（2026-12-01）

- 用户允许推送并部署既有b91448a；执行结果待读回，不夹带新工具。发布前306/306（含25工具单测）、lint零错误两旧警告、codegen/build、筛选/构建来源审计/diff通过。
- 主线程读回.cache/parent-collection-members/audit-2026-12-01T04-52-50-894Z.json，complete=true；四系列iphone-duo 932/4页、18 Pro Max 2429/10页、18 Pro 2274/10页、18 79/1页。5714条成员，Product.id并集5686，Max与Pro交集25，Pro与18交集3，其余0。父handle公开不可读，category_group/compatible_models为ACCESS_DENIED，不当作不存在，不代表全部Apple归属审核；未写后台。工具固定端点、禁止mutation/重定向、完整分页与失败标记、忽略输出目录、官方schema测试已复核。
- 独立黑盒重新对比两站：本站悬浮迷你车Black YIKATU行点入Color=Green且正文Green，P1/1分；完整/cart和德语移动抽屉该行均Black正确。桌面悬浮View cart可到/cart，但点击图标抽屉及390px德语抽屉缺完整车入口，P2/1分。德语车页和抽屉配送税费提示英文，P2/1分。两站390px内容宽同为390。
- 本机原车两行各1/共USD5.91，未加购；竞品唯一新增Red Pixel钱包壳SKU660143498D 1/USD1.93，完整车读回；不结账付款删车。卡→预览→详情规格正确，但竞品新标签/本站同标签仍未对齐，不把样本任务等价2分当作打开策略1:1。数量/优惠/结账/移动卡完整链及全程键盘未测。
- 黑盒已交还浏览器并清理自己的页；重连后标签ID重新编号，主线程重新盘点现存1/3/4/6/17，均视为其他任务页，不按旧ID操作或清理。

### 搜索卡与分类候选正式发布（2026-12-01）

- 普通push b91448ac77d67cbc62465f39e077de1fd0b8cc10成功，fetch读回origin/main同完整哈希；网络首次Empty reply/悬停后先核对远程仍旧提交，再仅命令级HTTP1.1/postBuffer重试，不改全局Git。
- 官方CLI Production/production/main已明确，非交互首次无法prompt未发布；TTY用户既有授权确认后，构建上传、完成及routable验证成功exit0。地址https://01m8qztcgznpkvs9r6fd29ekxt-d7e83d6aec4307f1a21e.myshopify.dev；未改env/凭据/CI/CD/商品/渠道，--force仅允许已核对非构建文档/工具差异，app/public与批准HEAD一致。Ready/Current后台独立编号未读回。
- 生产HTTP及浏览器复验进行中，后续购物车四项局部修复另行开发，不在本次部署内。

- 生产HTTP读回：英/日/德搜索及Apple/iPhone父类、18 Pro Max代表页全部200且HTML charset=utf-8，canonical同语言；搜索/空父类noindex，真实系列index。robots/llms/sitemap及三语collections分片200、charset=utf-8；空父类排除、真实系列在图。另抽查en blog-collections分片200，不把其当商品集合验证。原始证据.cache/search-category-approved-production-probes-2026-12-01.json；浏览器文本显示及交互仍由独立侧复验。

### 购物车及预览详情本机候选（2026-12-01，未发布）

- 实现侧最小修复Header迷你车使用实际selectedOptions生成详情地址；CartMain抽屉增加同语言View cart并关闭抽屉；配送税费独立句子补日德翻译；Quick View三个详情出口新标签并保留规格/追踪。普通卡/车行主链接不变，未扩大查询，不改交易或后台数据。
- 实现先运行新回归，旧代码复现9失败；修复后相关56/56。主线程复核代码、实际渲染测试及红绿日志，重新运行完整316/316、lint0错误两旧警告、codegen/build、筛选/构建来源审计及diff全部通过。日志.cache/cart-navigation-final-*-2026-12-01.log。
- 初次Toolkit默认resolved2026-10不匹配项目，不能据此判断兼容；已要求固定2026-04再次与HEAD基线对照，不绕过检查。独立黑盒继续正式生产及本机分别验证，当前不先声称交互验收完成。

- Toolkit固定2026-04重新6份对照，均resolvedVersion=2026-04；Header当前/HEAD通过；CartMain两版均TS2488 unknown不可迭代，QuickView两版均TS2322 unknown→Key，诊断一致且无新增。不把基线诊断当独立全项目类型检查通过；初次错误版本结果仅保留历史，不用于验收。

### 生产发布后独立黑盒与候选复验（2026-12-01）

- 英语从两站首页搜索phone case：生产Green→Black卡、预览Light Purple，详情SKU6601161776C/USD2.83正确，竞品Red卡/Black预览→660143498E/USD1.93对应，规格链2/2；打开策略生产同标签/竞品新标签1/2。生产Back后恢复原卡Black B、重开也是B，与预览临时C分开。
- 生产Apple→iPhone路径存在但0商品，竞品有商品1/2。生产日语390px Black预览→详情B→Back保留Black，三页宽390；部分商品/规格英文，1/2。德语结果390px无溢出，完整德语预览返回未验。
- 生产原车透明壳1/USD1.48，唯一新增YIKATU Light Purple C1/USD2.83，抽屉两件各1总USD4.31；不结账付款删车。浏览器robots/llms可读，日语商品sitemap可见jp产品地址；该ASCII样本不能替代非ASCII显示。主线程已另读回HTTP charset=utf-8，非ASCII文本显示完整性仍不称全验。
- 本机新候选预览详情真实新标签Green SKU6601161776A，竞品同批Blue也新标签，2/2。日德抽屉→完整车同语言，390/390无溢出；Secure checkout by Shopify仍英文。车图标本站先抽屉而竞品直接完整车，1/2，不因链可达而算等价。迷你车行→精确规格本批未验；原车两黑款各1总USD5.91，未加购。
- 收藏空态竞品GET INSPIRED→首页，本站Browse collections→目录1/2。竞品详情有Add to Wishlist；本站橙壳样本未见商品级收藏0/2，不能扩称所有详情。Recently viewed/Compare未发现可操作入口，未验证。
- 黑盒自建44–55已关，初始及归属不明29–32/43保留；已交还。下一轮重新双站商品详情及车链，不读项目文件/实现提示；采用实际当前标签清单，不信旧编号。

- 继续纠偏：页头cart图标不再preventDefault打开抽屉，保留hover迷你车和cart_viewed；加购成功抽屉路径不改。收藏空态改GET INSPIRED到同语言首页，补独立Secure checkout翻译；先红8失败，修复后相关64/64，官方Toolkit固定2026-04的Header/Wishlist均通过。详情收藏仅只读定位，目前未接现有handle级设备存储，等待新鲜位置/交互证据后局部补齐，不承诺跨设备。

- 进一步纠偏后主线程新鲜完整324/324、lint零错误两旧警告、codegen/build、筛选/来源审计和diff通过；日志.cache/cart-wishlist-final-*-2026-12-01.log。独立新鲜双站浏览器复验尚进行中，不先提交/发布。

- 独立2026-12-01 13:21–13:28新鲜详情证据：YIKATU Black SKU6601161776B无商品级收藏0/2，竞品同类有Add to Wishlist（未点保存）；本站搜索卡点击一次Save on this device后Wishlist0→1，/wishlist有该商品，新增保留。非全站收藏缺失，真实缺口仅详情入口；自建页已关。橙壳仅旧定位URL本轮未重验。

- 详情收藏已最小接入ProductWishlistButton：真实handle/现有useWishlist与toggleFavorite、原生button/稳定标签/aria-pressed、独立状态live区域及设备范围说明；接在购买区域，局部主题样式。回归6/6覆盖实际路由接入、三语、状态切换、variant保持、共享订阅、SSR与storage拒绝，相关68/68。既有Blog重复key警告HEAD本已存在，未改新key绕过；官方固定2026-04新组件零诊断。待独立浏览器最终复验。

### 新鲜双站最终局部结果（2026-12-01，13:30–13:40）

- 本机首页迷你车→YIKATU Black SKU6601161776B/USD2.83，竞品→Red660143498D/USD1.93，均同标签且详情正文对应，2/2。独立空会话两站wishlist空态GET INSPIRED→各自首页2/2，不清旧收藏。
- 390px德语首页图标直接完整车→本机第二行Schwarz6601250934A/USD3.08→Back保留车，竞品Rot D同链，2/2。日德颜色/数量/汇总本地化，但商品title英语对竞品德语不同1/2；本站日德车/代表详情/空态均390/390，竞品德语同宽2/2。
- 本机当前详情收藏pressed/页头1，刷新保持，入口可用性2/2；Black→Green A仍已收藏、计数1，wishlist同商品点回Green。竞品保存Red后切Blue未收藏，wishlist保留Red D，因此规格粒度1/2。不能为本机handle方便实现而算同构，已单独提出跨模块方案等待用户确认。竞品刷新详情按钮未保留状态但wishlist仍有Red，竞品自身不一致也保留，不复制其bug。
- 日语竞品jp入口移动404且模拟超时，日语对照未验，不判本站缺失。德语空态键盘Tab焦点可见/Enter回home，但Back焦点BODY1/2，安排局部恢复。未覆盖完整Tab/Esc/全部焦点。未加购改量删车；两站原车5.91/1.93不变；本站未改收藏，竞品唯一新增Red收藏保留。自建59–63关、初始归属不明页保留。
- 主线程详情收藏接入后全量331/331、lint零错误两旧警告、codegen/build/筛选/来源/diff通过，日志.cache/cart-product-wishlist-release-*-2026-12-01.log。新组件/产品路由当前及HEAD官方2026-04均通过；仍不算此前其它组件基线类型诊断已解决。

- 焦点续修：复用usePolicyReturnFocus，默认政策白名单不变，wishlist仅显式允许首页标记；同历史项POP恢复且不抢用户当前焦点。新增三语先红3项、相关62/62；主线程最终335/335、lint零错误两旧warning、codegen/build、筛选/来源/diff全部通过，日志.cache/cart-product-wishlist-final-*-2026-12-01.log。独立仅空态焦点复验仍进行中。
- 最终本机英日德wishlist/cart/真实商品详情代表页200、UTF-8、自指规范canonical，统一开发noindex，详情有新收藏按钮、空态有首页标记；开发sitemap空index/子片404保护正常，未改URL、索引资格或lastmod。证据.cache/cart-product-wishlist-final-http-2026-12-01.json。正式三语分片/资源此前本轮读回已验证，未把新候选算线上。
- 只读标题证据.cache/product-title-language-evidence-2026-12-01.json：公开tokenless Storefront2026-04显式EN/JA/DE，真实Product9811418611971三语均同英语title。CartLineItem已有t(product.title)，前台缺真实翻译数据仍未解决；不能由此推断后台没有翻译，不写后台/批量硬编码。

- 独立最后13:47–13:51新空会话德语首页→wishlist空态，Tab/Enter回首页再Back，两站原继续浏览按钮均重新获焦且可见主题焦点框，焦点任务2/2。本站390/390且文本完整；竞品设390但实际布局1025，可靠移动对照未验。自建64/66已关。实测竞品德语按钮INSPIRIEREN LASSEN，随后本机翻译由意译INSPIRATION FINDEN精确对齐并同步回归预期，不改落点或焦点逻辑。

- 德语入口最终措辞调整后，再次完整335/335（.cache/cart-product-wishlist-approved-final-tests-2026-12-01.log）、lint零错误/两旧warning、codegen/build、筛选/来源/diff通过；没有把文件名中的approved当用户新授权。仍需本批push与Production单独明确同意，规格级收藏跨模块方案另待确认。

### 搜索辅助与图片工具本轮调查（2026-12-01）

- 恢复后fetch读回origin/main=b91448a、HEAD=2fcc21b，领先1无远程新增；上一候选及规格级收藏方案均无新批准，未push/部署/改存储。三份并行QA及两图保留。
- 实现侧只读地图：页头250ms联想/term+scope新鲜度；图搜每批60主图、本地颜色边缘比较并手动续扫，文件只内存交接；downloads每页100图、商品handle级列表、逐张CDN blob下载。没有以代码能力边界代替竞品缺口证据。
- 主线程现有受影响18/18单测通过（header-destinations、search-product-cards、site-seo-render）；visual算法测试实际归header-destinations，无独立visual-search.test.mjs，不假设不存在的命令/覆盖。日志.cache/search-download-baseline-tests-2026-12-01.log。
- 三语真实HTTP搜索探针均200且标题商品计数非零：wireless charger 230、德语Kabelloses Ladegerät 77、日语ワイヤレス充電器145。探针仅说明这些字词有结果，不代表UI热词实际落点/召回质量或全部翻译已验；不凭正则类名次数冒充商品数。证据.cache/search-language-readonly-probes-2026-12-01.json。黑盒新鲜双站还在进行。


- 图片loader新回归16项真实route加载+mock Storefront已复核；主线程全量351/351、lint零错误两旧警告、diff通过，日志.cache/image-tools-review-all-tests-2026-12-01.log及image-tools-review-lint-2026-12-01.log。不覆盖真实识图/CDN下载/浏览器。已安装Hydrogen2026.4.7 development/index.js 1987–1998/2214–2218确认HTTP200的GraphQL errors可resolve成{...data,errors}；两个loader仅catch抛异常，现状测试非推荐行为。null collection无errors不当异常，生产发生未证实，未改源码。

### 图片/搜索新鲜黑盒与局部纠偏（2026-12-01）

- 独立13:54–14:08：首页热门/联想入口双方存在2；竞品phone→Matching Keywords→phone charms地址/search?keywords=phone+charms，正文未验；本站phone联想项点后未等完成就返回，不作为失败。两站zzqv20261201nomatch稳定0结果；竞品空态内采购RFQ，本站Contact Us实点到/help/contact站内表单，行为1，不把通用联系代称采购服务；Browse collections本轮未点。
- 相机：竞品首页弹层有拖放及Paste image URL；本站只有文件入口，URL输入0、整体入口1；未上传/识图。本站Esc一次未关闭、Close可关闭回焦点，仅一次观察。Images Download List竞品账户菜单→/login?from=/user/download，登录后未验；本站→/downloads设备本地页面，策略不同1而非功能缺失。
- 详情下载：竞品WEST BIKING Black SKU6341000095A（/details/west-biking-kids-bike-helmet-with-magnetic-goggles-detachable-visor-17-vents-pc-eps-for-mountain-road-cycling-black-sku6341000095a.html）图库旁及More Images有Download Images，实点提示登录。本站/products/b-20a-3-in-1-foldable-wireless-charging-station?Color=Black→#product-photos无下载衔接，1；另到/downloads手填同handle可出两图，点Download image 1一次显示Image download started.，仅启动反馈可用，落盘/文件名/竞品下载未验。未保存删除列表、登录、提交、加购。
- 德语390px：竞品/de/→m.tvcmall.com/de/搜索输入进入/de/search/input；本站/de/原页展开，打开策略1。两站同无结果词均达搜索，本站引导英文、四热门词英文1；移动分类/联系只见目标未点。最终两站390/390无溢出2，仅最终搜索页。自建67/68/69清理，初始页保留，浏览器交还。
- 主线程使用实际当前清单，初始1/3/4/6/17及其他任务45/46全部保留，新建隔离47。专用Chrome for Testing固定资料/9226已核对，启动器复用。修改前后本机德语原生相机各一次实点Escape均关闭并回Bildersuche；未复现黑盒单次异常，不盲改全局键盘处理。新增真实GlobalSearch组件回归确认不阻止原生cancel、打开/Close/回焦点及三语推荐词URL。文案回归先3失败，补六个messages键后7/7；未改GlobalSearch源码。
- 主线程重新加载后德语推荐词/参数均真实译文；390px德语同无结果词引导已德语，页面390/390。保留开发nonce警告，不宣称控制台全绿；详情下载修复及独立后续复验仍进行中。未发布，不更新线上状态。

- 实现侧已补图库旁和More images两处同语言Download Images→/downloads?handle=当前真实商品；URLSearchParams编码，原生链接无点击写入/自动下载，购买规格不变；复用原pdp-service-links，无新增样式或查询。tests/product-image-download.test.mjs先5/5失败后5/5通过，三语/两商品两规格/编码/无副作用覆盖。官方Toolkit固定2026-04仅Analytics.ProductView验证成功，其余非Shopify组件未验证，不称全项目类型通过；结果.cache/product-image-download-toolkit-2026-12-01.json。
- 主线程最终完整363/363、lint零错误两旧警告、codegen/build、集合筛选/构建来源审计及diff通过；.cache/image-search-download-final-{tests,lint,codegen,build,filters,source}-2026-12-01.log。推荐词真实HTTP8项均200/UTF-8且实际h1非零；日语分别1000/145/1000/138、德语1000/77/1000/102，1000是搜索返回的上限标签不代表目录精确总数。证据.cache/search-localized-terms-review-2026-12-01.json。浏览器独立新鲜复测仍进行，不以自动测试代替交互1:1。
- 主线程自建47已关闭；其他任务1/3/4/6/17/45/46保留，不退出其使用中的专用浏览器。下一轮黑盒独占重新盘点，不按旧编号清理。当前未push或部署。

- HTTP复核.cache/image-search-download-final-http-2026-12-01.json：三语产品/下载/搜索九地址200、UTF-8、自指规范canonical及开发noindex；下载另private,no-store，详情各两个当前handle下载链接。开发sitemap空索引200；生产当前/sitemap.xml200。首次误猜/sitemaps/<lang>/pages.xml得到404，仅是探针路径错误，不据此判线上故障；随后从实际index解析得到/sitemap.{en,ja,de}.pages-1.xml，三者200/UTF-8、各15地址且无downloads，证据.cache/image-search-download-real-sitemaps-2026-12-01.json。新候选未上线，不宣称正式详情入口已变。sitemap生成源与索引资格未变，未伪造lastmod。
- 构建exit0仍显示既有React Router v8 future提示及Hydrogen bundle-analyzer对Rolldown的插件告警；未隐藏或绕过，不称全无警告。


### 本轮独立最终局部复验（2026-12-01，14:27–14:34）

- 重新从两站首页发现：竞品WEST BIKING Black SKU6341000095A图库/More Images有Download Images，本次点后短暂加载仍详情，未捕获明确反馈，不沿用旧登录提示，完整流程未验。本站首页→B-20A Black SKU6630000794A，两区域均有Download Images，实点/downloads?handle=b-20a-3-in-1-foldable-wireless-charging-station正文自动出现对应标题/两图/保存及逐图下载操作，无需手填；Back稳定后原黑色SKU正确。入口存在及本站子流程2/2，不当作双站完整下载等价；未下载/保存。桌面无横溢。
- 德语移动：竞品/de/→m站首页→/de/search/input，点a55 tpu→/de/list/a55-tpu.html，正文673条和真实商品；Back回输入页、焦点搜索框且新增近期词，再Back首页。本站/de/首页原地展开，四推荐词已德语；实点iPhone-Hülle→/de/search?q=iPhone-H%C3%BClle，正文1000上限标签/德语引导及真实商品，Back稳定后首页。推荐词导航正文2；打开/返回策略各1，不隐去独立输入页与近期搜索缺口。两站最终页/返回首页390/390，溢出2。未确认本站推荐词返回焦点。
- 未追加英语相机Esc、不上传/登录/下载/加购/表单。无持续开发资源500；竞品首次移动配置超时后成功再验。自建74/75/76已关，原有及其他任务页保留，浏览器交还。

### 当前待授权发布清单（2026-12-01）

- 原本地提交2fcc21b及本轮详情图片入口/搜索翻译候选均未获新push或Production授权。下面仅列待核对文件范围，不代表已经批准；目标origin/main，推送与Production分别确认。原并行三份QA及两历史图片不在范围。
- 本轮候选10文件，按下列清单与原20文件合并共23个不同文件。发布前仍按最终候选重新核对远程和实际diff，不将此清单当未来授权。
- `README.md`
- `RELEASE-NOTES.md`
- `app/components/BestSellerQuickView.jsx`
- `app/components/CartMain.jsx`
- `app/components/Header.jsx`
- `app/components/ProductWishlistButton.jsx`
- `app/lib/use-policy-return-focus.js`
- `app/locales/messages.json`
- `app/routes/products.$handle.jsx`
- `app/routes/wishlist.jsx`
- `app/styles/brand.css`
- `docs/plans/2026-11-25-collection-navigation.md`
- `docs/project-state.md`
- `docs/qa/2026-11-25-header-navigation.md`
- `scripts/audit-parent-collection-members.mjs`
- `tests/cart-navigation.test.mjs`
- `tests/collection-preview.test.mjs`
- `tests/global-search-dialog.test.mjs`
- `tests/image-tools.test.mjs`
- `tests/parent-collection-members.test.mjs`
- `tests/policy-return-focus.test.mjs`
- `tests/product-image-download.test.mjs`
- `tests/product-wishlist.test.mjs`


### 购物车数量新鲜黑盒与图片错误状态（2026-12-01续办）

- 独立14:38–14:52重新从首页进入车：两站hover迷你车→View cart→正文2；竞品完整车有可手输框，本站只读span+加减1。本站YIKATU Black6601161776B一次Increase1→2，行2.83→5.66、小计5.91→8.74；竞品Red660143498D仍1/1.93，未双站同改量。竞品框末尾A后Tab仍1无提示，本站无框，非法值完整校验未验。
- 桌面竞品/order/orderinfo/V26120100068行标题新标签红色SKU正确；本站/cart同标签→YIKATU Black详情6601161776B→Back数量2/8.74保留，打开策略1。本站详情数量1单次加购使同款3/8.49、全车4件/11.57，Esc关抽屉，车图标完整车读回一致；未证明抽屉重开或双站反馈等价。另一黑壳仍1；原5.91→终11.57，竞品1.93不变，不删/减回/结账。
- 德语390px竞品m站车→同标签红SKU→Back1/1.93；本站/de/cart→BlackSKU→Back3+1/11.57，移动导航状态2，两站车/详情390/390无溢出2。商品title仍英语不算完成翻译。自建77/78及明确popup79关闭，原/其他页保留，浏览器交还。
- 实现侧图片错误修复已释放四文件：两个loader拒绝非空errors的部分数据/错误诊断，合法null与空errors保持；图搜按idle+requestId+cursor+category判新鲜，历史/上传隔离，完成cursor防重复计数，失败保留先前结果并同cursor手动重试。主线程相关28/28与限定四文件ESLint通过。红色测试实际复现第三页失败重复首批计数、remount loading消费旧data；不是竞品差异评分。Toolkit固定2026-04两JSXsuccess/零诊断但No components found，不称完整类型通过。
- 主线程浏览器只读错误验证：初始实际页1/3/4/6/17/46保留；首次new_page超时后重新list无新增，第二次创建55。/image-search?after=internal-qa-invalid-cursor真实显示Product images are temporarily unavailable.；/de/image-search同参数显示德语错误；配置390px但最终实测393/393，无页面横溢，不称精确390px对照，保留开发nonce警告。downloads带无效after首次loader错误随后组件主动读首批，正文恢复图片，不能据此声称后页错误流程浏览器通过。
- 本机合成非私人32px PNG测试文件留在忽略.cache/image-search-internal-qa-2026-12-01.png；upload_file因MCP workspace根限制拒绝，未绕过限制或改配置，未上传/识图。故真实文件比较/三页失败重试浏览器仍未验证，只以实际状态回归支持。自建55已关，其余页保留。

- 图片相关63/63受影响回归通过（.cache/image-errors-scope-tests-2026-12-01.log）。一次全量389项中375通过、14失败来自并行cart-quantity新增红阶段，尚未改完，不将其误归图片回归或声称全量通过；待车实现释放后统一重跑。

- 全站范围已归并G01–G19统一索引（仅范围/证据入口，不生成进度流程图或整体分数）；修正本文顶部过期“搜索卡未部署”摘要，当前生产b91448a、本机两提交待批分别列明。新品暂停不从总范围抹去。
- 官方Toolkit本轮search_docs固定2026-04返回现代data-fetching页面，内容含2026-10接口；仅错误语义作辅助，未按它迁移API。实际2026.4.7源码与新增离线schema回归作为当前客户端契约依据，不混用新exports。

### 公司/信任/服务页面类型新鲜盘点（2026-12-01，15:14–15:21）

- 独立仅浏览器，英语1440px，每站实点3个目标页。竞品页脚About & Partnerships→About Us /aboutus正文有公司定位/使命/历史/团队，下级Explore→/teamlist仅见未点；本站首页/页脚/展开Support未见About，Why Choose Us→/help/why-choose-us为兼容/批发/支持内容不是公司介绍。入口0仅限样本，不推断无任何路由。
- 竞品Intellectual Property→/intellectual正文Intellectual Property Policy、侵权类别/投诉资料/处理章节；本站Store policies→/policies列隐私/配送/条款/退款，没有同类独立入口0。未继续查Terms正文，不推断完全无知识产权条款；不复制对方处理承诺或法律邮箱。
- 两站页脚Services→Wholesale正文可达：竞品/wholesale同页采购RFQ，本站/wholesale下一跳/help/contact?topic=wholesale#contact-form与/collections，两个链接本轮未点，流程组织1而非完整等价。Loyalty Program /reward、Affiliate Program /affiliate-program仅见竞品链接未点，不给正文/业务完整缺失分数。未写业务/登录/提交，82/83自建关闭，其余页保留，浏览器交还。
- 主线程只读补证：公开tokenless Storefront2026-04 pages完整一页仅contact与data-sharing-opt-out、hasNextPage=false（.cache/public-page-inventory-2026-12-01.json）。此上下文不是全部Admin页面/市场发布证明，不能断言后台不存在About。公司主体/真实品牌故事/可公开资料与投诉流程仍需商家提供或确认，不能造历史/资质；会员/联盟需真实运营方案，不作空功能1:1交付。


### 购物车直接数量与图片接口候选验证（2026-12-01）

- 实现CartLineItem完整车手输整数qty，blur/Enter复用CartForm协议，pending锁与确认响应隔离，真实quantityRule最小/步长/最大、1..9999校验；无效/未变不写，不把0当移除；不确定/错误提供同语言Check your cart原生重新读取入口、不自动重试。抽屉仍原加减界面，步长/边界与失败核对兼容，未盲改迷你车策略。
- LinesUpdate服务端先读当前车250行与真实规则、验证ID/整数/重复及成员，剔除客户端无关字段、未变不写；还有后页未读到成员时不判定不存在，返回核对状态。Component子行同规则。两种Cart fragment增加原生quantityRule，相应已跟踪生成类型仅新增六处对应Pick，主线程codegen读回；不改schema/价格库存/正式配置。
- 完整车桌面标题安全新标签，<=760px同标签；CSS每视口仅一个可见/可聚焦原生链接，抽屉同标签。新回归旧基线14失败；实现最终相关62/62，主线程全量403/403、lint零错误两旧警告、codegen/build、集合筛选/构建来源/diff通过，日志.cache/cart-quantity-image-final-{tests,lint,codegen,build,filters,source}-2026-12-01.log。保留既有构建/Router提示，不隐藏；codegen不是全项目typecheck。
- Toolkit固定2026-04组件仅CartForm实际验证通过，cart route无可验证组件；图片两route同样无可验证组件，不把success外推全项目类型。此前图片范围63/63、真实错误URL英德提示证据保留；真实文件上传被工具根限制拒绝，完整识图与三批网络失败浏览器仍未验。
- 两个新增消息键Check your cart及整数量规则提示补日德，现有Updating及不确定提示复用。独立黑盒购物车最终重新双站复测进行中，本机403测试不替代实际交互；未push/Production。

### 博客分类层级新鲜黑盒（2026-12-02，北京时间）

- 按用户最新要求，已通过交易链路收口，本轮未新增任何加购、数量修改、表单或后台写入；只查看博客缺失层级。独立验收未读代码、旧QA或实现侧差异。
- 桌面1440×900：参考站首页页脚Blog & News进入`/blog`；本站Journal & guides进入`/blogs/journal`，实际两篇正文卡。入口可达2/2，不代表内部分类完整。参考站实点`/blog/model-compatibility-comparison/`到`/blog/model-compatibility-comparison/apple-models/`，再进入Apple Watch兼容指南详情，面包屑回Apple Models，分页`?page=2`实际显示另一组文章。
- 本站实点`/blogs/tag/iphone-18`到`/blog/iphone-18-pro-max-case-review`正文及比较表可读，但只显示All articles/iPhone18，详情面包屑仅Home/Journal/Case buying guide，不能回原专题。分类层级与返回各1/2，详情仅可读样本2/2；本站仅两篇，未见分页不能据此判分页能力缺失。
- 390×844：参考站自动进入m站德语分类，博客菜单可展开主/子类，但点Apple Models下一跳超时，未验；本站英语专题到详情可达，但缺对应层级菜单。两站所测宽度390/390，不据语言不同宣称三语等价。浏览器Back即时快照处于过渡态，稳定结果未验，不记缺陷。
- 本机旧3078服务连接拒绝，未给本机候选评分。随后已恢复本机服务；不能用生产观察代替本轮实现验收。黑盒自建99/100标签已关，其余任务标签未动。其余参考主分类仅见链接，正补实点证据，不能当成全部已验。
- 新实现与SEO/分页/多语言/真实sitemap验证仍进行中；不把框架、测试或本地合并当生产完成。

- 同日独立补验：参考站6个此前未验主入口及21子类均实点列表。Business Thrive含Marketing、How To Series、Thriving Services、Business Ideas & Tips；Product Trend含Market Reports、Industry Insights、Must Know Series、Quarterly Top Model Rankings、Top Picks & Recommendations；兼容性补验Samsung、Huawei/Honor、Xiaomi、Other；Brand Partnership含Brand Distribution、Customer Success Stories；Inside含品牌员工/更新及其专有HTTP公益；末尾The CEO Blog含CEO Insights、Life Inspirations、Leadership Lessons。Latest实点`/blog/latest`为跨类聚合，无独立子类。均是实际列表观察，不含文章复验或本站新评分；竞品品牌/客户/公益/CEO事实不能迁入本站。自建106标签已关，其他任务标签保留。

- 博客本地候选实现后主线程验证：全量419/419（`.cache/blog-categories-final-tests-2026-12-02.log`），lint零错误两旧warning，codegen/build/集合筛选/构建来源审计均exit0，diff检查通过；固定2026-04 Toolkit查询schema成功，JSX未验证组件不外推类型检查。保留构建分析器metafile/Router既有提示。分类7主22子标题及描述日德翻译全覆盖。
- 三语15个代表HTTP检查：有文分类、空类200/UTF-8，Latest别名301保查询，错父子组合404且无canonical/hreflang/JSON-LD；空类noindex头读回，开发环境所有页仍受noindex保护，输出`.cache/blog-category-final-http-2026-12-02.json`。首轮局部boundary导致404仍有canonical，已移除局部boundary并由root正确处理，本轮最终HTTP及自动渲染均通过，保留初探历史不作为当前错误。
- 真实公开文章只读当前1篇Shopify批发、tags空、hasNextPage=false，非Admin全量；加本地1篇指南，各归经营实操和Apple兼容主题。内部直接调用实际sitemap loader结合公开真数据生成英/日/德9分片，包含有文主/子类、规范两文与原iPhone18专题，排除空类/Latest别名/旧News；字符类型明确UTF-8，输出`.cache/blog-categories-real-sitemap-checks-2026-12-02.json`。这是内部生成验证，不是生产发布证据；本机真实sitemap仍为空保护索引。真实文章不足12条，分页用实际loader/SSR加模拟数据验证，无生产造文。
- 下一未完成入口的独立生产样本：All Categories与All collections可用；Apple/iPhone父类有子导航但0件，iPhone18 Pro Max有2429件/当前40件但缺下一层导航及Apple/iPhone面包屑；Smartwatch与Bands均空，Bands缺Smartwatch父级。仅代表样本1/2，不把空页说成404/路由缺失，也不推断后台原因。自建112/113已关。父集合成员补齐与前端层级分别处理，不以搜索1000上限造聚合。
- 博客候选独立最小复验：桌面1440×900两站真实入口、Business Thrive到How To Series、真实文章正文到面包屑回子类均2/2；Market Reports本机无公开文章、空态明确且父类返回可用，路由/空态2，内容覆盖1。390×844双站宽390无溢出，本机Tab定位分类、Enter展开/收起、Tab主类链接再Enter可用；参考站汉堡打开而本机内联展开，打开策略1。完整双站键盘/Back焦点/分页/手机详情和三语浏览器未验；参考站手机德语与本机英语不外推语言等价。首次本机打开超时，同址重试恢复，不判持续故障。自建114/116已关，无业务写入。
- 只对上述未通过手机菜单补总开关，不重跑已通过正文/分类链或加购。新增实际组件按钮展开/收起、稳定aria-controls/可访问名称回归，相关16/16通过；完整候选复验稍后统一执行，不沿用419为新增菜单的新鲜全量。桌面导航保持原实现；内容不足仍不造文章。手机最小独立复验进行中。

- 手机分类第二次最小观察确认参考站菜单覆盖正文/灰色遮罩，本机仅总开关仍内联，功能2、策略1；只补此未通过项为覆盖面板、遮罩、关闭/Esc回焦点及Tab边界，未重测正文链。自建118/119已关，手机子类双站等价仍未验；最新菜单浏览器复验进行中。
- 集合层级候选：新增纯registry父链及共用面包屑组件，普通集合/phone/集合JSON-LD一致；真实HTTP三页Apple下iPhone、ProMax及Smartwatch下Bands均200/UTF-8，父链与JSON-LD相同且唯一当前页标记。实际快捷入口使用原生facet input，不造新子集合URL；过滤页仍按noindex、canonical及sitemap排除策略处理。
- 真实公开ProMax/Duo均无product_type facet，实际为custom.category_group；首版仅模拟product_type相关445通过未覆盖此契约，已补真实metafield输入回归。公开值ProMax只有Apple Accessories(81)、Cell Phone Cases(1)，Duo只有Apple Accessories(13)，不能当完整Cases/Screen Protectors覆盖，更不能推断2429件完整分类。父类商品聚合及分类数据覆盖继续未解决，未写后台。
- 最终候选主线程451/451、lint零错误/两旧warning、codegen/build、集合筛选、构建来源审计、diff通过，日志`.cache/navigation-release-{tests,lint,codegen,build,filters,source}-2026-12-02.log`。此前419/445保留为对应版本历史，不代替最终候选。集合HTTP输出`.cache/collection-hierarchy-final-http-2026-12-02.json`；未新增可索引URL、不伪造lastmod，sitemap生成源及已有测试保持一致。发布后实测仍待授权和实际部署。

### 本轮54文件候选发布清单（2026-12-02，尚未获本次推送/生产授权）

- 相对origin/main的完整候选为54文件：此前52文件范围追加两条既有博客路由的SSR样式归属，完整包含既有入口/收藏/图片/购物车冻结候选、本轮博客和分类层级及规范记录。排除三份并行QA、两张历史图、凭据、CI/CD；只读父集合工具不写后台。目标origin/main，推送与Production分别具体批准，不沿用旧授权。
- 最终452/452及lint/codegen/build/筛选/构建来源/diff通过，独立受影响路径限定结果和真实数据/外观缺口见下节；不称全站完成。

- `README.md`
- `RELEASE-NOTES.md`
- `app/components/BestSellerQuickView.jsx`
- `app/components/BlogNavigation.jsx`
- `app/components/CartLineItem.jsx`
- `app/components/CartMain.jsx`
- `app/components/CollectionBreadcrumbs.jsx`
- `app/components/FacetedCollection.jsx`
- `app/components/Header.jsx`
- `app/components/IphoneProCollection.jsx`
- `app/components/JournalArticle.jsx`
- `app/components/JournalIndex.jsx`
- `app/components/ProductWishlistButton.jsx`
- `app/components/SiteSeo.jsx`
- `app/data/blog-navigation.js`
- `app/lib/blog-categories.js`
- `app/lib/collection-hierarchy.js`
- `app/lib/fragments.js`
- `app/lib/seo.js`
- `app/lib/sitemaps.server.js`
- `app/lib/use-policy-return-focus.js`
- `app/locales/messages.json`
- `app/routes/blog.$articleHandle.jsx`
- `app/routes/blogs.$blogHandle.$articleHandle.jsx`
- `app/routes/blogs.$blogHandle._index.jsx`
- `app/routes/blogs.category.$categoryHandle.($subcategoryHandle).jsx`
- `app/routes/blogs.tag.$tagHandle.jsx`
- `app/routes/cart.jsx`
- `app/routes/downloads.jsx`
- `app/routes/image-search.jsx`
- `app/routes/products.$handle.jsx`
- `app/routes/wishlist.jsx`
- `app/styles/brand.css`
- `app/styles/cart.css`
- `app/styles/journal.css`
- `docs/plans/2026-11-25-collection-navigation.md`
- `docs/project-state.md`
- `docs/qa/2026-11-25-header-navigation.md`
- `docs/rules/engineering.md`
- `scripts/audit-parent-collection-members.mjs`
- `storefrontapi.generated.d.ts`
- `tests/blog-categories.test.mjs`
- `tests/cart-navigation.test.mjs`
- `tests/cart-quantity.test.mjs`
- `tests/collection-category-navigation.test.mjs`
- `tests/collection-preview.test.mjs`
- `tests/global-search-dialog.test.mjs`
- `tests/image-search-state.test.mjs`
- `tests/image-tools.test.mjs`
- `tests/parent-collection-members.test.mjs`
- `tests/policy-return-focus.test.mjs`
- `tests/product-image-download.test.mjs`
- `tests/product-wishlist.test.mjs`
- `tests/sitemaps.test.mjs`

### 本轮最终受影响验收（2026-12-02）

- 分类独立实点Apple→iPhone→ProMax及面包屑逐级返回首页，Smartwatch→Bands及返回Smartwatch均2/2；父类仍0商品、ProMax2429的真实数据缺口保留，不操作商品卡。自建122/123已关。
- 同轮手机博客曾再次观察样式未加载、普通重载持续，记录保留为未通过版本。主线程全新隔离及默认上下文只读发现当前代码已无旧Close按钮、journal样式在浏览器可注入，但旧nonce/hydration整文档替换仍有日志；初始HTML无Journal stylesheet，仅客户端sideeffect注入。将五个博客页面路由显式SSR links引入同一CSS，移除组件sideeffect，补实际路由links回归。此调整只处理样式归属，不宣称解决nonce根因。
- SSR五个真实页面HTTP200且初始HTML均含Journal CSS链接，带浏览器Accept:text/css的CSS请求返回200/text/css，构建生成独立journal CSS。开发直接fetch无CSS Accept时Vite返回JS模块属内容协商，未拿该请求冒充CSS响应验证。初始链接证据`.cache/blog-ssr-styles-http-2026-12-02.json`及CSS响应头单独保留。
- 最终452/452、lint零错误两旧warning、codegen/build/集合筛选/构建来源/diff通过，日志`.cache/navigation-ssr-final-{tests,lint,codegen,build,filters,source}-2026-12-02.log`。独立最新全新上下文390×844菜单开关下方横铺、灰遮罩、同一开关关闭均2/2，样式异常未复现；未重测Esc/焦点、分类/文章/交易。仍有开关位置较低、分类边框、本站遮罩覆盖页头而参考页头明亮等外观差异，不称像素级等价。自建126/127已关；主线程自建10/11也已关，其他任务标签保留，专用浏览器仍有其他任务页面不退出。
- 全站目标仍active：父集合成员/分类数据、空博客内容、手机细节及其他入口待继续；新品暂停。不因样本通过宣称全站完成，push/Production等待本次明确批准。

## 手机搜索入口与返回层级独立对标（2026-12-02，本轮续办）

- 独立黑盒仅从两站当前首页操作，精确390×844；本站英语、参考站当前会话德语，未算英语双站或软键盘全覆盖。本机3078当前200且仅::1监听。
- 参考站点击搜索进入 `https://m.tvcmall.com/de/search/input`，有返回箭头、最近搜索和热门搜索；本站首页展开 Hot Search 浮层且URL不变。输入界面1/2。两站手输 `phone case` Enter均可到真实结果（仅可达2/2），参考 `https://m.tvcmall.com/de/search?keywords=phone+case`，本站 `/search?q=phone+case`。
- 参考结果浏览器Back返回独立输入页，输入为空、最近出现真实搜索词；本站返回首页，输入为空且建议关闭。返回层级1/2。两站推荐词可达2/2；联想展示部分相似但交互不同1/2。参考返回箭头未实点，不能判其与本站Esc等价。
- 黑盒本任务页128/129已关闭，初始其他任务页保留；未操作商品卡或购物车、未提交业务表单。此处为本轮原始观察，不据旧QA或代码推断。实施侧正在复用既有搜索补手机独立输入/最近词/安全返回；当前不称修复或上线。

- 实施后独立重新双站390×844：首页搜索进入独立输入页、phone case Enter实际结果、浏览器Back空框且最近词保留、页面箭头返回各自首页均2/2；本机德语直达/Zurück可用2/2。桌面1440×900页头搜索/分类/相机布局无明显重叠，仅外观样本2/2。英语竞品、软键盘、完整焦点仍未验；本任务133/134/135已关闭，初始页保留，无交易操作。
- 仍有真实差异：本站输入页保留完整页头/页脚、Search标题及ALL分类，参考为顶部紧凑搜索栏，本站输入宽度较窄，布局1/2。此项未修复，不把主链通过算像素级1:1；后续优先补该未完成展示，不重验已通过加购。
- 页面返回明确安全适配：参考新空白标签直达输入页后箭头退about:blank、有404历史则退404；本站只使用可信同标签同语言站内来源，无凭据回同语言首页，不照搬外站/空白退转。
- 主线程最终471/471测试；lint零错误两旧警告、codegen/build、集合筛选及构建来源审计均exit0。证据 `.cache/mobile-search-final-{tests,lint,codegen,build,filters,source}-2026-12-02.log`；三语实际HTTP200、UTF-8、noindex、自指canonical及输入表单已读回 `.cache/mobile-search-final-http-2026-12-02.json`。本机sitemap为既有保护空索引，三语实际loader XML测试排除输入utility且保留公开内容；未改env，未部署，不称正式sitemap已更新或收录。

### 手机输入页布局本轮重新发现（2026-12-02）

- 独立黑盒从当前首页进入，390×844：参考德语输入栏约y10、实际文本宽约227px；本站英语控件约x48/y293/296×46、文本宽约145px，完整页头/导航和约y649开始的页脚占空间，布局1/2。两站最近/热门类内容存在2/2，非词量或完整行为等价。
- 输入phone后，参考纵向关键词替换最近/热门；本站最近词保留且展开关键词与商品图文，展示1/2。本站ALL可展开，参考当前输入栏无分类控件，组成1/2。参考×实点清空后恢复最近热门，本站原生×未可靠命中，不判故障；动效时长、软键盘、历史删除及同语言双站未验。
- 未进入结果、未操作商品；自建136/137已关闭。实施侧将限定手机输入路由优化外壳和关键词呈现，不重开已通过搜索往返/加购。当前尚未修后验收，不能套用旧2/2。

### 页脚服务入口新鲜抽样（2026-12-02，1440×1000）

- 独立仅浏览当前两站：参考Services→Sourcing同标签至 `/china-product-sourcing`，页内客户类型/品类/六步流程，Deep Supplier Network可展开；Services→Packaging & Labelling新标签至 `/labeling-and-packaging-service`，五类包装、Retail-Ready Packaging展开六种包装、Labelling Made Easy切换流程均URL不变。本机页脚Services只有Wholesale，两个对应入口未见，均0/2（仅入口，不推断隐藏路由或实际能力）。
- 未点击采购/包装需求提交或后台操作，本站资质/供应链规模/包装履约能力尚无本轮业务证据，不复制来源承诺。本站现有商品级OEM仅支持讨论包装与标签，不能当作来源完整采购/履约服务已实现。后续须核实本站可提供的实际服务、范围与内容，不能用空泛通用页顶替。自建138/139/140已关闭，原9页保留。

### 手机紧凑输入页最终限定验收（2026-12-02）

- 实现手机路由handle限定外壳，不变普通页面DOM；首行箭头/共享输入/单清空/相机，保留真实scope隐藏值与说明、原桌面功能。非空时仅当前真实关键词列表与结果入口，不借商品数伪造关键词；清空不导航、不记历史，恢复最近/热门并回输入焦点。
- 首轮修后独立发现文字左缘裁切、双清空及相机遗漏，未当通过；根因静态面板继承popover圆角/overflow滚动裁切，限定手机取消圆角裁切，不用padding掩盖。只该页关闭原生WebKit清空，保留显式Clear；恢复已有相机弹窗入口，不新造图搜服务。
- 最终独立当前双站390×844：Recent/Hot及Suggested matches文字完整2/2、phone输入后单一×2/2、实点清空恢复/本站焦点2/2、相机可见可聚焦2/2、两站scrollWidth390等于视口2/2。本站相机打开真实上传弹窗，Esc关闭回焦点；参考未开文件选择器，完整打开流程等价未验，不上传。未重测结果往返、商品卡或加购；自建143/144已关，初始9页保留。日德手机/761px/软键盘/动效未扩测，限定通过不等于像素级全站1:1。
- 主线程最终483/483全量测试、lint零错误两旧警告、codegen/build、集合筛选及构建来源审计均exit0，diff通过。日志 `.cache/mobile-search-compact-final-{tests,lint,codegen,build,filters,source}-2026-12-02.log`；三语初始SSR/HTTP200、UTF-8、noindex、自指canonical及CSS实际200已读回 `.cache/mobile-search-compact-final-http-2026-12-02.json`。普通首页无紧凑marker；本机sitemap既有保护空索引，内部三语XML排除utility测试通过，不宣称正式sitemap已更新。未改env/密钥/CI或后台。

### 当前累计候选文件清单（2026-12-02，手机布局收口）

- 相对当前 `origin/main` 累计62文件；包含此前博客/导航/购物车/图片等已验本地候选及手机输入两轮，排除三份并行QA、两张历史图、凭据与生成缓存。当前仍未推送或Production，后续授权针对本清单及实际提交。

- `README.md`
- `RELEASE-NOTES.md`
- `app/components/BestSellerQuickView.jsx`
- `app/components/BlogNavigation.jsx`
- `app/components/CartLineItem.jsx`
- `app/components/CartMain.jsx`
- `app/components/CollectionBreadcrumbs.jsx`
- `app/components/FacetedCollection.jsx`
- `app/components/GlobalSearch.jsx`
- `app/components/Header.jsx`
- `app/components/IphoneProCollection.jsx`
- `app/components/JournalArticle.jsx`
- `app/components/JournalIndex.jsx`
- `app/components/PageLayout.jsx`
- `app/components/ProductWishlistButton.jsx`
- `app/components/SiteSeo.jsx`
- `app/data/blog-navigation.js`
- `app/lib/blog-categories.js`
- `app/lib/collection-hierarchy.js`
- `app/lib/fragments.js`
- `app/lib/mobile-search.js`
- `app/lib/seo.js`
- `app/lib/sitemaps.server.js`
- `app/lib/use-policy-return-focus.js`
- `app/locales/messages.json`
- `app/routes/blog.$articleHandle.jsx`
- `app/routes/blogs.$blogHandle.$articleHandle.jsx`
- `app/routes/blogs.$blogHandle._index.jsx`
- `app/routes/blogs.category.$categoryHandle.($subcategoryHandle).jsx`
- `app/routes/blogs.tag.$tagHandle.jsx`
- `app/routes/cart.jsx`
- `app/routes/downloads.jsx`
- `app/routes/image-search.jsx`
- `app/routes/products.$handle.jsx`
- `app/routes/search_.input.jsx`
- `app/routes/wishlist.jsx`
- `app/styles/brand.css`
- `app/styles/cart.css`
- `app/styles/journal.css`
- `app/styles/search.css`
- `docs/plans/2026-11-25-collection-navigation.md`
- `docs/project-state.md`
- `docs/qa/2026-11-25-header-navigation.md`
- `docs/rules/engineering.md`
- `scripts/audit-parent-collection-members.mjs`
- `storefrontapi.generated.d.ts`
- `tests/blog-categories.test.mjs`
- `tests/cart-navigation.test.mjs`
- `tests/cart-quantity.test.mjs`
- `tests/collection-category-navigation.test.mjs`
- `tests/collection-preview.test.mjs`
- `tests/global-search-dialog.test.mjs`
- `tests/image-search-state.test.mjs`
- `tests/image-tools.test.mjs`
- `tests/mobile-search-layout.test.mjs`
- `tests/mobile-search-state.test.mjs`
- `tests/mobile-search.test.mjs`
- `tests/parent-collection-members.test.mjs`
- `tests/policy-return-focus.test.mjs`
- `tests/product-image-download.test.mjs`
- `tests/product-wishlist.test.mjs`
- `tests/sitemaps.test.mjs`

### 2026-12-02 FAQ／帮助中心新鲜发现与实施依据

- 独立黑盒未读项目文件／代码／旧验收，重新从两站首页实点。桌面1440×1000、手机390×844；参考首页页脚FAQs→`https://www.tvcmall.com/faq?id=0`，本机Support Center→FAQs→`http://localhost:3078/help/faq`，基础入口／搜索／分类／问题／联系结构2/2（不是搜索功能验收）。
- 参考Taxes & Customs→`/faq?id=6`→税费问题`&cid=42`；Security & Privacy→`/faq?id=8`→个人信息问题`&cid=50`。本站六主题缺两类，入口0/2。退换参考六题，本站一题导政策，深度1/2。政策正文与Back分类／展开／焦点本站已读回2/2，不能算打开策略等价：参考桌面政策新标签、手机问题全屏答案带返回，本站同标签政策／页内答案，1/2。
- 黑盒未验证FAQ搜索、全部分类、本站隐私正文及完整手机同语言对照，未提交联系表单、未登录或加购。保留其起始145–153，自建154／155及政策156已关，157归属未知保留。后续浏览器重连ID已变化，不能按旧ID清理。
- 主线程仅通过本机实际SSR只读复核三份当前政策：shipping-policy税费／清关章节；refund-policy申请／运费／检查与退款章节；privacy-policy信息收集／用途／披露及Shopify关系章节。原始HTML存忽略.cache，不导入业务或提交。隐私额外浏览器脚本误选首个main（车抽屉），未取得正文，不能把该次脚本算视觉验收；自建42已关闭，起始31–41全部保留。
- 适用基线FAQ／registry／政策焦点／sitemap62/62。主线程问题query noindex回归先红（此前question被索引），添加仅FAQ路径条件后SEO及sitemap24/24；query规范化到同语言FAQ且仅规范路径入三语sitemap。该阶段尚非完整FAQ升级验收，页面实现由原实现智能体继续。
- 当前仍本地，无本轮push或Production授权；三份并行QA及历史两图保留且不纳入本批。

- FAQ实现已冻结：原6主题键保留，新增taxes/privacy，8主题14题、退换6题；稳定question深链；手机原生dialog／Escape及安全Back（无可信本次列表来源时替换到同语言列表）、桌面政策noopener新标签；无JS仍SSR展开对应details。仅FAQ路径question强制noindex，非FAQ同名参数不扩散影响。
- 主线程新鲜全量501/501；lint exit0仅两旧脚本console警告；codegen/build exit0（保留Router future、envFile与分析器metafile既有提示，不称完整类型检查）；筛选及构建来源审计、diff通过。日志为`.cache/faq-final-{tests,lint,codegen,build,filters,source}-2026-12-02.log`。
- `.cache/faq-final-http-2026-12-02.json`记录三语12个代表query：实际200、text/html charset=utf-8、自语言规范FAQ canonical、noindex；退换6题、未知问题无dialog。实际sitemap.xml 200／application/xml charset=utf-8仍为空保护索引；新鲜sitemap实际生成器24项联合SEO回归保持规范FAQ唯一入三语分片、topic/question不入，未更改生产配置，不称正式sitemap已更新。
- 独立下一联系页桌面1440实点：双方联系入口及主要栏目、Explore FAQs→FAQ→Back均2/2；参考Give Feedback是带评分／邮箱／意见的独立弹窗，本站页内预选Feedback，1/2。手机联系、追加当前FAQ及其手机/键盘未验：独立客户端截图／设备切换／list持续不返回，自建161/162关闭未获返回，当前主线程可见contactus及本机contact#contact-form映射为43/44。两页归属已定位但尚未关闭（等待其客户端重试），其他初始31–41保留。该工具问题不是功能失败或通过的证据。
- 提交前远程复核本次网络helper挂起，终止仅其PID后重试HTTP1.1／20秒低速门限exit128；不改持久配置，不push／Production，origin/main最后成功核实仍177b7e8，后续上传前重新检查。

- 后续同客户端恢复：本轮双站FAQ追加复验已完成，不再沿用上条临时工具阻塞当当前结论。桌面英语1440、手机390（参考自动德语移动站、本站英语，不判同语言文案等价）。税费参考4题、本站1题，隐私参考2题、本站1题，入口／展开2、内容覆盖1；退换双方6题，结构／首题操作2。桌面双方政策新标签且真实正文可读2；手机问题关闭／返回保留分类2、Tab→政策／Enter及列表问题回焦点样本2，无横向溢出。手机政策同标签→Back均恢复答案层，但本站焦点落Back to FAQs、参考落原政策链接，1；仅局部修此项。未截图像素级、全键盘或全部答案遍历，不称全站完成。
- 同一黑盒报告已关闭自建161／162及163／164／165，最终只剩其初始标签；主线程额外自建48仅测390px隐私问题直达：原生:modal真、尺寸390×844、scrollWidth390；Escape安全回privacy列表且原问题链接聚焦，已关闭48。该直达检查不是政策Back焦点通过证据。专用浏览器仍有其他任务页保留，不执行close-if-idle。
- 用户最新确认两项包装／贴标真实能力及新增入口基础排版要求，已先写入business-tools／engineering原归属和原计划；黑盒下一轮独立看当前帮助／服务代表页的分区与响应式，不读代码／旧QA。采购寻源未由本次标注确认，无新发布授权。
- 手机政策Back焦点局部修后：hook只读暴露匹配POP历史key／URL的政策目标，FAQ原生showModal打开前一次性临时autofocus；不放宽通用防抢焦点守卫。新增回归红阶段4失败、修后主线程全量505/505及lint/codegen/build／来源审计、diff通过，日志`.cache/faq-focus-final-*-2026-12-02.log`。主线程自建52，390×844实际隐私问题→Privacy Policy真实正文→Back，modal恢复且activeElement的data-policy-return-focus=/policies/privacy-policy，width=scrollWidth=390，随后关闭52；其他任务49–51未动。额外CSP遥测拒绝提示未修改或宣称解决。该样本收口，不重开无关FAQ／加购。


### 2026-12-02 帮助布局／包装服务与真实lastmod续办（本地）

- 支付桌面目录／三分区／70ch／CTA与手机纵排：独立当前双站基础布局2；WhyChoose首屏CTA、三理由、相关服务／联系分区桌面2，手机正常样本无溢出，但短暂裸样式稳定性仍1。没有把内容覆盖称作完全等价，不重测已通过政策Back或加购。
- 包装服务当前候选 `/labeling-and-packaging-service`：真实参考已直接打开，含主视觉、包装分类／卡、标签区、双流程、页内和弹窗表单／FAQ。本站使用已确认品牌包装打样生产与标签打印粘贴，基础图形明确示意而非案例；三包装需求展开并不等于参考五类19款，不虚构填数。完整材料分类、附件上传／公司电话字段、案例视频等仍不等价或缺资料；黑盒新轮尚待报告。
- 主线程1440结构截图与390新隔离检查：服务hero双栏／手机单列，四步4列／手机2列，页面无横溢；手机modal352px、无重复ID、关闭按钮初始焦点、Esc回触发通过，无实际留言发送。普通上下文样式0的hydration回退已观察；新隔离9样式正常，未据此证明根因或生产无故障。此前nonce告警仍保留。
- 三语HTTP新页200／text/html;charset=utf-8、正确lang／标题／自指canonical及本机noindex、显式SSR stylesheet均读回。站内页脚／批发关联已实现。真实内部生成pages／articles六分片及153项索引用公开Storefront只读数据和正式索引设置执行，XML UTF-8；新包装日期2026-12-02，真实Shopify文章修改时间2026-11-30T02:03:12Z，未把发布日期当修改时间。原生ARTICLE资源无blog身份，重复handle跳过日期匹配。其他日期未知页不造值。
- 日志：`.cache/packaging-http-check-2026-12-02.json`、`.cache/packaging-real-sitemap-2026-12-02.json`及六XML。首次原生日期查询title误放interface被拒，改为schema支持的fragment后真实200；业务最终查询只需handle／updatedAt且固定schema验证通过，不把200且含GraphQL errors算成功。
- 新版仍未push／Production；原三份并行QA／历史两图不纳入，凭据、CI、后台与正式商品未修改。源审计与最终全量结果待当前运行完成再补，不套旧证据。

- 最终新鲜主线程检查：529/529，lint退出0（两条既有脚本console warning），codegen／build／集合筛选／构建来源暴露／diff均退出0，日志`.cache/packaging-final2-*`。六份真实生成XML由XML解析器核对urlset命名空间、绝对规范地址、唯一URL和4项语言替代通过；不是153分片全爬或正式生产验收。包装手机最后阅读／页脚新标签／桌面展开局部修后仅相关5/5先通过，独立最新结果仍待回传。

#### 当前完整上传候选清单（2026-12-02，待逐次批准）

相对最新origin/main=177b7e8的既有8笔本地提交与本轮FAQ／帮助布局／包装／sitemap共78个文件；不是仅本轮新页。未包含三份并行QA、两张历史截图、.env或CI。逐次push仍需用户明确批准，Production另批。

```text
README.md
RELEASE-NOTES.md
app/components/BestSellerQuickView.jsx
app/components/BlogNavigation.jsx
app/components/CartLineItem.jsx
app/components/CartMain.jsx
app/components/CollectionBreadcrumbs.jsx
app/components/FacetedCollection.jsx
app/components/Footer.jsx
app/components/GlobalSearch.jsx
app/components/Header.jsx
app/components/IphoneProCollection.jsx
app/components/JournalArticle.jsx
app/components/JournalIndex.jsx
app/components/PageLayout.jsx
app/components/ProductWishlistButton.jsx
app/components/SiteSeo.jsx
app/data/blog-navigation.js
app/data/faq.js
app/lib/blog-categories.js
app/lib/collection-hierarchy.js
app/lib/fragments.js
app/lib/mobile-search.js
app/lib/seo.js
app/lib/sitemaps.server.js
app/lib/use-policy-return-focus.js
app/locales/messages.json
app/routes/blog.$articleHandle.jsx
app/routes/blogs.$blogHandle.$articleHandle.jsx
app/routes/blogs.$blogHandle._index.jsx
app/routes/blogs.category.$categoryHandle.($subcategoryHandle).jsx
app/routes/blogs.tag.$tagHandle.jsx
app/routes/cart.jsx
app/routes/downloads.jsx
app/routes/help.$handle.jsx
app/routes/image-search.jsx
app/routes/labeling-and-packaging-service.jsx
app/routes/products.$handle.jsx
app/routes/search_.input.jsx
app/routes/wholesale.jsx
app/routes/wishlist.jsx
app/styles/brand.css
app/styles/cart.css
app/styles/journal.css
app/styles/navigation-pages.css
app/styles/packaging-service.css
app/styles/search.css
docs/plans/2026-11-25-collection-navigation.md
docs/project-state.md
docs/qa/2026-11-25-header-navigation.md
docs/rules/business-tools.md
docs/rules/engineering.md
docs/rules/seo.md
scripts/audit-parent-collection-members.mjs
storefrontapi.generated.d.ts
tests/blog-categories.test.mjs
tests/cart-navigation.test.mjs
tests/cart-quantity.test.mjs
tests/collection-category-navigation.test.mjs
tests/collection-preview.test.mjs
tests/faq-navigation.test.mjs
tests/faq-state.test.mjs
tests/footer-direct-links.test.mjs
tests/global-search-dialog.test.mjs
tests/help-page-layout.test.mjs
tests/image-search-state.test.mjs
tests/image-tools.test.mjs
tests/mobile-search-layout.test.mjs
tests/mobile-search-state.test.mjs
tests/mobile-search.test.mjs
tests/packaging-service.test.mjs
tests/parent-collection-members.test.mjs
tests/policy-return-focus.test.mjs
tests/product-image-download.test.mjs
tests/product-wishlist.test.mjs
tests/shopify-blog.test.mjs
tests/site-seo-render.test.mjs
tests/sitemaps.test.mjs
```


### 2026-12-03 页面入口优先（本地候选，未发布）

- 新鲜参考首页页脚实见About Us `/aboutus`、Sourcing `/china-product-sourcing`、Intellectual Property `/intellectual`及Feedback动作入口。About实页含公司事实、团队等深层内容；本站无相应证据，不复制历史／团队／合作方。当前只承诺入口与真实落点，不称内容深度等价。
- 本站新增 `/help/about-us`、`/help/intellectual-property`、`/help/sourcing`、`/help/feedback`，三语依原locale规则；支持页及交叉导航同步。页脚补这四页和原FAQ、WhyChoose、收藏、图搜、下载直达入口，保留原包装新标签及市场选择。信息页分区／卡片／明确主操作；反馈用既有保护表单且Feedback预选，采购只咨询及逐单确认，不宣称评分系统／全品类采购履约完成。
- SEO：公司与知识产权为信息页，正式设置下index及互惠hreflang；咨询／反馈为utility noindex、不输出hreflang且不入sitemap。两信息页lastmod为本次真实内容2026-12-03，旧日期未刷新。真实公开API结合正式设置内部生成索引与六pages／articles XML成功，三语pages每份18条；XML解析核对两新增唯一地址、日期及四语言替代、两utility排除。文章原真实时间保留。日志`.cache/entry-real-sitemap-2026-12-03.*`；非生产部署、非全分片爬取。
- 自动：536/536全量，lint退出0／两旧console warning，codegen／build／筛选／构建来源审计／diff退出0。新入口与SEO相关回归57/57；最初新测试错误要求noindex utility输出hreflang，已按既有正确策略改断言，未放宽业务实现。日志`.cache/entry-{final-tests,lint,codegen,build,filters,source,regression-fixed}-2026-12-03.log`。保留既有CLI／分析器提示，不称全项目typecheck。
- 浏览器主线程自建78／79查看参考后已清；黑盒自建80／81自行收尾，其他既有tabs不动。当前独立入口报告待收，已通知完成当前观察即收口，不扩测交易。
- 本轮完整上传候选替代上一节78文件计数：同一清单再加 `app/data/header-destinations.js`，共79文件；原8笔提交加本轮所有候选，未含并行三QA／两图／凭据／CI。未获本次push与生产具体批准，未执行。

- 实际本机12个三语新落点HTTP200／UTF-8／单h1／自指本机配置canonical／noindex验证通过，本机sitemap仍空保护索引且XML／UTF-8正确，证据`.cache/entry-http-check-2026-12-03.json`。首试urllib继承代理得到502，禁用仅该次本机请求代理后连通；随后断言误将正式域名当本机canonical，读回明确为http://localhost:3078并修验收预期，没有改.env／生产。正式域名canonical已由正式设置SSR回归覆盖，生产仍待验。

- 最终黑盒报告：英语桌面1440×1000从当前双站页脚实点About／IP／Sourcing／Feedback，4类入口均可达，按入口项2/2；参考反馈弹窗、本站独立Feedback页仍不等价，公司与采购页结构精简，未提交／交易。其报告自建197／198已清（工具连接标识曾改变，不把早期编号用于关闭其他页）。主线程自建82隔离上下文用emulate实测390×844，德语About与Feedback两代表width=scrollWidth=390、8样式，About三分区与卡片单列、反馈预选Feedback正常并截图检查；resize单独请求被Chrome限制到500，未把该样本冒充390。82已清，其他任务页保留，既有nonce hydration告警仍在，未称根因修复或生产稳定性通过。
- 提交准备fetch挂起超过一分钟，确认仅本次52795 git-remote-https后SIGTERM，父命令明确网络中断并完成指定stage；未改持久Git配置，未push。最后可证origin/main仍177b7e8，推送前需重新fetch核实。当前暂存30文件（原29+header-destinations），完整候选79文件；并行文件未暂存，未擅自commit夹带或发布。

- 2026-12-03用户明确批准上述累计79文件候选普通push至origin/main；仅推送，不含生产部署。并行三QA／两历史图继续排除。用户同时清除持续目标，本轮不另建或恢复目标。上传结果待远程实际哈希读回，不把授权当上传成功。


## 2026-12-04：下单前 Order info 核对（本地候选）

2026-12-09续办：用户批准本次推送及Production部署。新鲜全量552/552、lint零错误两旧warning、codegen、build、筛选与构建来源审计通过；未将并行sitemap QA与旧图片纳入候选。物流原件/213单元格全文归docs/logistics，根规范要求先读。用户完成Shopify安全验证后，后台只读确认已有Standard12/Fast18 USD、100.01免邮、重量0lb起无上限；国际继承配送。现有真实商品6630000794A×1三份独立一次性估算cart美/德/英分别USD12/18、EUR11.21/16.81、GBP9.35/14.03。最小另建Buy now cart带Internal QA备注，商品→Order info→托管checkout，美国公共样本地址/Internal QA姓名、邮箱和支付留空/取消营销，实际显示两种运费；未提交最终订单，不发邮件、不支付。原生weight0与技术毛重0.267kg不一致；支付后台Accepting payments但Can't receive payouts，均留待具体业务处理，不当作已证实断链原因。详细计费缺口和地址验证范围并入物流README，不按批次另建QA。

用户要求本聊天按参考流程复刻，取消另开聊天，并撤销商品价格修改。本轮仅改前台流程，未改商品价格、库存、店铺运费或生产 checkout 配置。

- 已实现 Buy now／购物车结账 → `/order-review` → Shopify 托管地址、配送、支付。独立 Buy now 购物车通过签名 HttpOnly session 映射，最多最近三个上下文；原购物车保留。页面响应 private/no-store/noindex，公开头部 SEO 标记同样 noindex，不携带 checkout URL、购物车私有 ID 或客户身份到核对页 loader 数据。
- 对照实际 Order info 增加四步骤、Item No. or Title 筛选、SKU／MOQ、Gross／Volume／Price／Quantity／Amount、总毛重／体积重、备注、包装去标识请求、保存反馈及 Proceed to Checkout。批量 SKU 追加最多20行，逐项精确匹配公开 SKU、可售状态和数量规则，忽略客户端报价；写后读回，未知／重复映射、警告或网络不确定不显示成功。真实重量仅用已公开技术规格，不推算不存在的数据。
- 最小真实测试位于独立浏览器上下文：SKU 6601161776A，数量1→2，备注 `Internal QA — order review, no payment / 日本語 / Deutsch`，包装勾选；保存、刷新、英／日／德切换均读回一致。Bulk Buy 实际追加 6601161776B ×1，显示2种3件、小计8.49美元；原购物车仍为空。进入真实 Shopify checkout 后返回，备注、包装和数量保留、按钮可用。没有邮箱、地址、支付或最终订单提交；仅留下未付款测试购物车。
- 独立黑盒双站检查：四步骤、商品6列、备注／包装展示与读回2/2，桌面1440主体布局2/2；500窄屏无页面溢出，商品表格内部横滚。独立发现的按钮对比度已修为白字／深绿。主线程再用真实390×844移动模拟核对日、德页面（width=scrollWidth=390），修正德语标题与管理链接挤出；键盘Tab可进入批量入口并有焦点轮廓。实际日语截图确认文字显示。来源站自建标签由黑盒关闭；主线程任务标签27、28完成后关闭，其他任务标签保留。
- 新鲜验证：全量 `node --test tests/*.test.mjs` 552/552；lint零错误、两个既有脚本console警告；`npm run codegen` 和 `npm run build` exit0；`node scripts/audit-source-exposure.mjs --built` 通过；`git diff --check`通过。Toolkit 2026-04官方搜索已用，组件validator未覆盖普通React组件，不能当行为验证。构建仍有既有bundle分析文件缺失提示；开发浏览器仍观察到根Layout既有nonce hydration警告，记录为未解决的共用层问题。
- sitemap源保持核对页不进入公共列表，生成器测试覆盖三语索引及pages XML排除。实际本机 `/sitemap.xml`200、application/xml;charset=utf-8，因预览域名门控为空；本机pages分片404符合该门控，不冒充生产分片实测。生产新路由、索引和结账尚未发布与验收。
- 同工作区并行出现独立 sitemap分页修改，原生产／其他QA修改与截图均保留。本轮仅适配 `tests/mobile-search.test.mjs` 的空商品查询替身，恢复全量检查；不将并行sitemap业务修改归为本轮成果。

仍有明确差异：Shopify地址／配送／付款页布局保留平台实现；参考站订单信息中的临时Order No.、订单后续页的申报比例／运费申报、Transaction Fee及发票控件未复刻，本站没有对应已确认业务能力，不虚构编号、手续费或申报承诺。包装为需确认的请求。没有把本轮称为整个付款流程完全1:1。

本次候选文件范围（未提交、未push、未Production）：`app/components/CheckoutForm.jsx`、`app/components/SiteSeo.jsx`、`app/lib/checkout.server.js`、`app/lib/order-review.js`、`app/lib/order-review.server.js`、`app/lib/fragments.js`、`app/lib/sitemaps.server.js`中私有核对页排除注释、`app/routes/checkout.jsx`、`app/routes/order-review.jsx`、`app/locales/messages.json`、`app/styles/cart.css`、`server.js`、`storefrontapi.generated.d.ts`中本轮查询类型；`tests/order-review.test.mjs`、`tests/sitemaps.test.mjs`中本轮排除测试、`tests/mobile-search.test.mjs`空商品查询替身；README／RELEASE-NOTES、本方案／业务工具规范、本QA和项目状态中本轮小节。任何推送均需逐次明确批准，混合文件只提交本轮对应段落。


### 2026-12-09 手机购物车与结账续查（本地候选）

- 生产390px移动触摸/iPhone UA：样本Add to cart成功，抽屉Continue to Checkout到Order info但抽屉仍遮挡核对页；手动关闭后实际进入Shopify地址/配送/支付页。该样本原生0重量仍显示当前配送选项，不能认定0重阻断当前结账。未填邮箱/卡，不勾营销，未点Pay now。
- 局部修复：Aside.Provider随完成导航的history key关闭侧栏；加购mutation不变history key，保留成功抽屉。没有更改Shopify返回的checkout URL或新增Shop Pay绕过参数；此前偶发Shop错误本轮未复现，根因仍未知。
- 本机3078（仅::1）：390px触摸，加购抽屉成功打开，抽屉→Order info后expanded overlay为0，下一步可用，width=scrollWidth=390；正常cart→真实托管checkout→后退返回核对页按钮可用。Buy now独立purchase cart仍为1件，原保存cart保留。
- 新鲜验证：相关30/30、全量552/552测试，lint 0 error/2既有warning，codegen、build、集合筛选、built来源审计、diff检查通过。Toolkit版本2026-04；其验证器未检查原生React组件，不能替代应用测试。既有nonce hydration提示保留。
- 未改正式商品重量/价格/库存/运费/支付设置；未push/部署，待本次具体授权。物流成本与后台限制细节仅归本地被忽略的docs/logistics/quote-notes.md，不进入公开仓库。未新增/改址可索引页面，sitemap来源无需变更。


## 2026-12-09 博客导航与路径迁移（本地候选）

- 用户已确认路由方案，并补充要求直接参考公开代码提高精度。现场读取参考站`/blog/`的导航DOM、已加载blog-layout CSS、实际悬停下拉及“…”子菜单；确认其横向菜单按宽度溢出，一级向下展开，更多分类侧向展开且空间不足时反向。未取得其XML sitemap结构，仍不声称已核实其地图排列。
- 本站用现有React组件适配同样的导航顺序、56px栏高、14px菜单字、200px起的浮层、240px搜索及轻阴影，按真实翻译宽度测量收入“…”；用本站品牌与绿色变量。鼠标下拉、触摸按钮、普通分类链接和键盘均可操作；键盘ArrowDown进入子类，Escape逐层关闭并返还焦点，Tab保持原生顺序，外部点击关闭。
- 手机390×844触摸：分类按钮、全部主／子类、滚动面板和真实搜索可达；打开后锁背景并按可用高度限制面板，关闭／导航后解除锁定。桌面1100／1440与手机390页面未见横溢，日文及德文菜单本轮实际显示正常。
- 实测点击Product Trend → Top Picks & Recommendations后进入新地址、只显示保护壳指南、面板自动关闭；Search Blog提交wholesale后仅返回已发表首单文章，并为noindex。迁移后的批发正文仍显示原首单清单增强模板，日文保护壳页返回正常，文章页也使用共用导航。
- 真实点击发现并修复尾斜杠数据请求循环，另修复路由切换后已销毁菜单的ResizeObserver回调访问空ref；已加入组件销毁保护，再次导航／调整视口复查。静态569项首次通过并未作为替代真实点击的结论。
- 本轮为同一实现者直接双站观察与实测，不冒充“未读源码的独立黑盒”验收。仅此导航范围已实测，未重验无关支付／购物流程，也不宣称整页内容编排与参考站全部等同。
- URL映射、三语42项HTTP及9张真实数据地图验收见原recent-sitemap QA本轮小节。生产版本仍是原路由，待本轮逐次push与生产发布授权；主目录并行结账诊断改动不属于博客候选。

### 本轮验证结果与候选范围

- 最后源码检查：569/569全量测试、lint零错误／2条原有脚本warning、codegen、build、集合筛选、构建来源暴露审计及`git diff --check`通过。日志归`.cache/tooling/blog-*-final-20261209.log`；真实HTTP42项及真实数据9张地图另存JSON。Toolkit按2026-04检索并运行validator，返回组件不在其Polaris验证范围，未把该结果冒充应用验证；应用由实际构建／测试／浏览器验收。
- 既有本机nonce hydration警告仍可见；本轮修复菜单销毁回调后，以键盘进入How To Series、实际载入单篇首单文章及再次切换手机视口，未再现空ref异常。独立视觉黑盒及生产正式域名仍待复验，不能称整站无警告或生产迁移完成。
- 收尾fetch后本地主线与origin/main仍为63cc8c6，无本轮push。本轮拟提交以下37个文件中的**博客相关差异**；messages及已修改文档须按段／hunk拆分，不能夹带并行结账诊断或历史未提交成果。

- `app/components/BlogNavigation.jsx`
- `app/components/Footer.jsx`
- `app/components/JournalArticle.jsx`
- `app/components/JournalIndex.jsx`
- `app/components/LatestArticles.jsx`
- `app/components/SiteSeo.jsx`
- `app/data/blog-navigation.js`
- `app/data/header-destinations.js`
- `app/data/journal.json`
- `app/lib/blog-paths.js`
- `app/lib/blog-categories.js`
- `app/lib/journal.js`
- `app/lib/seo.js`
- `app/lib/shopify-blog.js`
- `app/lib/sitemaps.server.js`
- `app/locales/messages.json`
- `app/routes/blog.$articleHandle.jsx`
- `app/routes/blog.$categoryHandle.$entryHandle.jsx`
- `app/routes/blog._index.jsx`
- `app/routes/blog.tag.$tagHandle.jsx`
- `app/routes/blogs.$blogHandle.$articleHandle.jsx`
- `app/routes/blogs.$blogHandle._index.jsx`
- `app/routes/blogs.category.$categoryHandle.($subcategoryHandle).jsx`
- `app/routes/blogs.tag.$tagHandle.jsx`
- `app/routes/help.$handle.jsx`
- `app/styles/journal.css`
- `react-router.config.js`
- `tests/blog-categories.test.mjs`
- `tests/journal-routes.test.mjs`
- `tests/shopify-blog.test.mjs`
- `tests/sitemaps.test.mjs`
- `README.md`
- `RELEASE-NOTES.md`
- `docs/rules/seo.md`
- `docs/project-state.md`
- `docs/qa/2026-11-12-recent-sitemap.md`
- `docs/qa/2026-11-25-header-navigation.md`

- 本任务参考／验收标签24、27已关闭，其余已有及其他任务标签保留，专用浏览器仍被使用未退出。本机3010预览服务保留供用户审核，应用内打开预览返回queued，不声称已在用户窗口显示。

### 本轮发布隔离（2026-12-09，已获用户确认并部署授权）

为避免并行结账诊断进入生产，使用 `/Users/a1234/.codex/worktrees/blog-release/seineshop` 固定本轮博客提交，仅用于验证、构建及Production发布；已检查既有主目录及旧sitemap受保护副本，后者不覆盖。复用同锁依赖及既有.shopify关联，不复制或修改.env／凭据。发布后核对远程包含、全部修改及忽略资料，证据保存在主目录.cache/tooling；满足条件后申请删除，不自动清理。

## 结账技术诊断（2026-12-09，本地候选）

用户要求补齐可用于后续结账故障定位的记录。本轮仅增加诊断及错误提示；不改商品、运费、支付、分析许可或托管结账流程，不引入外部服务、数据库、依赖或凭据配置。

- 维护规则先并入工程规范；读取项目状态／Git／工程／SEO／README／RELEASE-NOTES，使用当前Hydrogen 2026.4.7／React Router 7.16.0。官方Toolkit已查询2026-04 Oxygen runtime logs，组件校验明确未覆盖普通HTML／fetcher.Form，不把工具success当作组件行为验收。
- 新增每次提交的随机诊断编号，服务端验证后串联received、固定阶段、失败类别及redirect_prepared；无JS、非法Origin、格式错误及核对页加载异常也有服务端编号。前台提交、20秒仍等待、运行错误、未处理拒绝、路由／渲染错误及BFCache返回经同源资源端写入runtime logs。错误提示显示编号，重试等待不会显示上一次响应的旧编号。
- 隐私与可靠性：只记录有限枚举、随机编号、时间、耗时及安全错误类别／状态／已知上游代码；不记录邮箱、地址、备注、私有购物车／结账标识、完整URL、原始异常文本／堆栈。接收端限制同源JSON／1KiB及每worker120条每分钟、每编号8条；限频为best-effort。日志失败不阻断结账，等待不自动重试、不解锁重复提交。全局监听仅关联最长5分钟内的活动提交，不能据此认定因果或支付结果。
- 本机故障注入使用独立Chrome for Testing上下文与实际构建Worker，未创建新购物车：商品Buy now隐藏数量设0，服务端422、前台错误与日志均为编号c36e4120-4164-4ee1-a160-e10234740d72，准确定位validate_selection；表单恢复可用。一次TypeError注入产生runtime_error／同编号，仅含TypeError，无原始异常文字。
- 真正20秒等待实测：仅暂停本机checkout.data网络请求，日志waiting耗时20008ms，按钮保持disabled，只提交1次；恢复后服务端同编号进入校验并422。最新构建390×844手机再测“已有422→再次提交并等待”：新编号c03b1c09-7dd9-4baa-99f1-32407a05fe70与上次f14e92fb-3ebb-400e-8451-8dd6fbb0f061不同，页面、submit、20006ms waiting三者一致；width=scrollWidth=390，仍只有1次请求。没有自动重试或真实订单／付款／通知。
- 本机标准dev／CLI preview触发已有CLI登录等待，未要求用户重新登录或改凭据；改用项目既有本地Oxygen preview配置，仅127.0.0.1:3084，实际GET资源405、POST报告204、结账失败422均已读回。默认应用内Node受macOS原生绑定签名限制，使用已有可加载原生模块的Node24运行检查，未安装依赖／改系统。主工作区有并行博客／历史QA修改，本轮不夹带。
- 最新构建真实路由错误测试：仅将本机checkout.data的fetch拒绝为TypeError，页面进入Oops／500并显示dd781864-bc77-4e5b-9184-1a93ae871b5c；浏览器submit／route_error与服务端204接收日志同编号，错误类别TypeError，消息／堆栈未进入结构日志。390手机width=scrollWidth；该次无服务端结账action调用或业务写入。任务新建标签40已按规则关闭，其他已有标签保留。
- 本轮最新全量569/569、lint0error／2既有脚本warning、codegen、build、集合筛选、构建来源暴露审计与diff检查通过。首轮4个并行博客测试失败后其实现更新，最新全量已通过；不将首轮失败隐去或改成诊断测试失败。检查日志归现有.cache/checkout-diagnostics-{tests,focused,lint,codegen,build,filters,source,toolkit}.log，运行日志归.cache/checkout-diagnostics-preview-local.log；生产日志保留期／可读性及正式站部署仍待发布后核验。
- 新资源/api/checkout-diagnostics含private/no-store/noindex及显式UTF-8，GET405；既有地图测试验证所有API不入地图。本轮不变更可索引页面／规范URL／sitemap日期。
- 本轮18文件候选：app/components/CheckoutForm.jsx；app/entry.client.jsx；app/root.jsx；app/lib/checkout-diagnostics.js、checkout-diagnostics-client.js、checkout-diagnostics.server.js、checkout.server.js、order-review.server.js；app/routes/checkout.jsx、order-review.jsx、api.checkout-diagnostics.jsx；app/locales/messages.json；tests/checkout-diagnostics.test.mjs；README.md；RELEASE-NOTES.md；docs/rules/engineering.md；本QA；docs/project-state.md。混合文档只纳入本轮段落；用户已回复“允许”批准本次推送及Production部署，正在执行；生产日志须发布后另验。


## 商品卡布局与加载优化（2026-12-11，本地候选，未发布）

- 当日参考页面 https://www.tvcmall.com/c/iphone-duo-c131202/：宽屏五列、1440px以下四列、1240px以下三列；数量60×28、加购44×28与Bulk Buy高28同排。1920px参考卡约265×364、方图247×247。
- 本站最终本机实测1920px五列、卡265×364、图247×247；1440px四列、1240px三列；标题两行。桌面采购行三个控件同y且高28。390px德语两列，三个控件同y且高44，无横溢；长翻译在按钮内换行。真实Bulk Buy读取3个变体，Escape关闭并回焦触发器。未创建购物车或写入商品、订单。
- 同五张真实图片在1920px/DPR2从800px改为560px，响应体合计426127→234350 bytes，减少45.0%；只代表该样本图片字节，不代表整页提速倍数。悬停后打开Quick View前后均1次预览GET，消除第二次读取。进行中请求按窗口/语言隔离，完成/失败移除，15秒超时，回访重读当前价格库存。新增回归覆盖并发合并、失败重试、完成后新读、语言及窗口隔离。
- 新鲜578/578测试；lint零错误/两个既有console警告；独立codegen、build、集合筛选、构建来源审计通过。普通专用浏览器仍见既有根html hydration418/423及Shopify遥测CSP拦截，本轮未改根布局/CSP，不宣称修复。未测出整站100倍，不承诺此倍数。
- npm run dev尝试后因CLI登录等待未完成响应而停止；复用已有Codex runtime及.cache/bulk-buy-preview-2026-11-27.mjs运行当前构建，预览http://127.0.0.1:3077，仅本机监听。未修改凭据、依赖、系统配置。无商品内容、URL、canonical/hreflang或sitemap源变化，不伪造lastmod。保留已有并行QA、规则与entry.client诊断，不夹带提交；未推送/部署。

## 桌面所有分类沿用 iPhone 菜单尺寸（2026-12-11，北京时间）

- 桌面 All Categories 共用原 Apple 面板宽度和高度上限，左侧切换分类不改变面板大小；右侧按可用宽度自动调整列数，子分类名称单行。手机抽屉及集合链接不变，无新增或变更的规范 URL。
- 本机英文预览在 1875、1280、1000、800px 下逐一切换全部 16 个分类：同一宽度下面板尺寸一致，无越出窗口、换行或截断。390px 手机抽屉可打开，页面宽度与视口同为 390px。


## 17 Pro Max 集合接入与分批商品发布（2026-12-11，北京时间）

- Native collection 489284567299 已读回1660商品/7225公开SKU及三个原渠道；源数据和旧SKU差异见项目状态。旧2草稿图库缺项仍保留，未为凑数发布。Excel同步至1294行。
- 机型注册复用既有Cases/Screen Protectors筛选、排序、分页和SEO；Apple子菜单新增真实系列入口和日德文案。动态地图只按已公开且非空的真实类别生成子路由；新系列地图回归已覆盖。
- Windows全量测试的既有平台阻塞已修复：Python命令按平台选择，URL转本机路径，esbuild导入边界统一路径分隔符；补回测试使用的3个现有命名组件导出，无业务逻辑改写。新系列使原4系列测试断言失效，改为核对全部实际系列。全量594/594通过。
- 发布候选检查、真实本机子类和sitemap结果以本轮日志及下方补记为准；未push或Oxygen部署。

- 本轮交付检查：594/594测试、lint零错误/两条既有警告、codegen、build、集合筛选及构建来源审计通过。构建仍有既有包分析器提示，不称包分析报告成功。
- 本机Chrome刷新显示1660 Group Items/首屏80商品且无来源品牌泄露。正式源Storefront数据经当前候选地图生成器实测英/日/德各返回200，系列父/病例/保护膜共9个规范URL均在地图；仅在内存启用索引进行验证，未修改.env或生产配置。本机常规地图入口因本机noindex为空，不将其空数组计为资源通过。生产代码未发布，正式站子路由及XML部署后仍需复验。
- 本次推送候选文件（其他未提交的采集监督工具、README/工程规范段落、缓存和生成物保留，不夹带）：
  - `app/components/Header.jsx`
  - `app/components/CartLineItem.jsx`
  - `app/data/collection-navigation.js`
  - `app/lib/iphone-pro-collection.js`
  - `app/locales/messages.json`
  - `app/styles/header.css`
  - `tests/cart-navigation.test.mjs`
  - `tests/cart-quantity.test.mjs`
  - `tests/global-search-dialog.test.mjs`
  - `tests/image-search-state.test.mjs`
  - `tests/mobile-search-layout.test.mjs`
  - `tests/product-image-download.test.mjs`
  - `tests/product-wishlist.test.mjs`
  - `tests/sitemap-audit.test.mjs`
  - `tests/tvcmall-import.test.mjs`
  - `tests/sitemaps.test.mjs`
  - `tests/parent-collection-members.test.mjs`
  - `tests/iphone-pro-collection.test.mjs`
  - `docs/qa/2026-11-25-header-navigation.md`
  - `docs/project-state.md`
  - `RELEASE-NOTES.md`

### 商品卡Production发布（2026-12-11）

- 登录由用户本人完成；已授权候选5758e31正常push至origin/main，ls-remote独立核对一致。官方CLI明确Production／production／main，干净隔离候选构建、上传及可路由验证exit0，部署地址https://01m9j8vvzd3mcsbb8kxwwv0k10-d7e83d6aec4307f1a21e.myshopify.dev。部署后构建来源审计PASS；未使用force。
- 正式1920px五列、卡264.8×363.7；数量、加购及Bulk Buy同y且高28px。德语390px两列、width=scrollWidth=390，长翻译与同排控件已目视。既有React418/423仍见，未称修复。
- 英／德集合与robots／llms／sitemap响应UTF-8已核。总图156子图；/agents.md不存在，未新增该资源。日语规范前缀为/jp，错误探测/ja是404，不能作为日语功能失败。商品URL和地图源不受本次卡片样式影响。详细HTTP结果在.cache/tooling/card-production-http-20261211.json。

### 采购抽屉本机验收（2026-12-11）

- 1920px面板x1260/w660、图库x728/w500、间隔32、底栏80px；390px图库y64/h260、标题y340，无重叠和横溢；数量按钮44px、底栏80px。图库按真实SKU图片前缀筛选、可切换与预览。
- 一次加购结果由服务端购物车读回：Sapphire1／Orange2，共3件$16.62；页头Cart(3)，重开抽屉In cart分别1／2。Modify All2令6规格共12件$66.48，仅观察未提交；Escape回焦。
- 样本零quantityPriceBreaks，展示真实1+基础价及无数量折扣说明。价格不作为购物车信任输入，不配置折扣／商品价格。批量暂存输入与实际选购数量验证分开，未应用的文字不会触发原生数量校验阻断加购。
- 主目录最终583/583、lint0错误两旧warning、独立codegen/build、集合筛选／来源审计及diff检查通过。集成远程候选584/584、lint0错误两旧warning及独立codegen通过；复用隔离副本，排除entry.client诊断与其他规则／历史QA；新增抽屉尚未push或部署。

- 集成候选build、集合筛选及构建来源审计通过。正式日语/jp/集合200／UTF-8／自指canonical，专用浏览器日文显示正常；商品介绍仍有既有英文，未写商品翻译。

### 新抽屉待推送清单（2026-12-11）

- 新鲜集成候选584/584、lint0错误两旧warning、codegen/build、集合筛选、构建来源审计及diff检查通过。真实最小购物车验证沿用本轮唯一一次结果，不重复加购。
- 日语390px实测卡片选择第二规格后打开抽屉：SKU 6601249790B、数量1，其余0；图库与标题分离、页宽390、底栏80px，日文显示正常。德语桌面卡片入口／Tab在模态内／Escape回焦通过；未改商品翻译。
- 正式总图156子图与三语collections子图已检查HTTP、XML和UTF-8；本次没有商品URL／可索引内容变更，不更改sitemap源和日期。
- 任务新建参考8及登录／正式验收9标签已关闭；保留本机审核7，其他已有标签1–6保留。隔离副本和本机预览保留供新增候选审核。
- 候选仅以下13文件；目标origin/main，新增抽屉尚未push／Production部署：

- `app/components/BestSellerQuickView.jsx`
- `app/components/ProductBulkBuy.jsx`
- `app/components/ProductForm.jsx`
- `app/lib/bulk-buy.js`
- `app/lib/product-variants.server.js`
- `app/locales/messages.json`
- `app/styles/brand.css`
- `storefrontapi.generated.d.ts`
- `tests/bulk-buy.test.mjs`
- `README.md`
- `RELEASE-NOTES.md`
- `docs/project-state.md`
- `docs/qa/2026-11-25-header-navigation.md`

### 实际阶梯价格全量核验（2026-12-11，北京时间18:39）

- 用户明确要求检查现有商品，不能以样本代替全店结论。复用已保存CLI店铺认证及用户本人完成的后台安全验证，只执行只读GraphQL／页面检查，无商品／折扣／定义／凭据变更。
- Admin全量分12个互斥ID范围读回11,270商品（11,265 ACTIVE／5 DRAFT），原始页逐ID去重与总量独立对账一致；8,963商品（8,958 ACTIVE／5 DRAFT）有后台私有来源阶梯价，归一化后26,423条SKU阶梯记录、148,703条价格区间，8,813商品存在随数量下降的单价。SKU记录是来源字段记录数，不冒充当前全部在售SKU逐一映射验收。
- 原始值有扁平／逐SKU混合结构及三种命名格式；首轮只识别部分结构的计数不采用。正确归一化结果complete=true、12范围全完成；没有用抽样外推，也没有宣称这些历史采集价已重新与来源站实时比价。
- Shopify原生priceLists全量0；5个渠道AppCatalog的priceList全部null，无后续分页。后台Catalogs和Discounts均为空状态。公开Storefront全量11,265商品／28,684规格，匿名买家上下文quantityPriceBreaks均0；此公开结果本身不作为B2B后台未配置的唯一证据。
- 商品来源字段custom.sourcing_record及source_snapshot分段定义的Storefront权限均NONE；已有来源阶梯数据不等于购物车／结账已启用阶梯价格。当前f5af0a7抽屉读取原生quantityPriceBreaks，尚未接通这些私有来源记录和真实批发结算；不能称完整阶梯定价已对齐。
- 结论更正为“已保存阶梯数据，但未配置／启用实际阶梯计价”，不是“商品没有阶梯数据”。本轮不只修改前台显示冒充结算折扣，不新建价格表或改商品价。原始页与脱敏汇总仅保存在发布副本被忽略.cache下；未push／部署。
- 证据：.cache/stored-tier-normalized-20261211.json、.cache/tier-pricing-reconciliation-20261211.json、.cache/public-quantity-price-audit-20261211.json及existing-native-price-lists-result.json。旧采集记录仅是历史价格，不保证当前实时一致。

### 抽屉与规格换行二次对照（2026-12-14，北京时间，本地续改）

- 修改前重新打开两站真实集合页面。1920×1000：参考右栏x1260／660×1000，图库x728／y250／500×500，间距32；顶部padding24／24／16，标题下商品信息，阶梯横排y131、高51.5，表格y198.5，底栏y920／80。正式站仍为x550／y106.4／820×787.2中央弹窗，新抽屉未发布。
- 本地旧候选面板宽度已一致，但图库含缩略图导致整体564高、主图y218；标题／单价提示使表格下移到y242.3。参考图库随右栏一起滑入（300ms／ease），鼠标经过规格行才切换该规格图库、最多6图，使用箭头和计数。参考关闭本轮观察为立即销毁，不额外臆造退出时长。
- 参考商品卡规格容器flex-wrap:wrap，32×32规格、右／下间距6px、圆角4px；本站是单行overflow:auto。按用户补充改自然多行，悬浮扩展不改变基础卡片比例；手机维持完整可操作布局。
- 实施范围：共用卡片换行、抽屉标题／表格／图库／滑入布局及三语，复用真实原生阶梯读取与已有购物车流程。今天原生只读结果仍priceLists=0、5个catalog.priceList=null且分页完整。私有历史来源字段不直接公开，不改商品、定义、折扣、凭据或结账计价；自动阶梯结算仍为单独待解决的数据流。
- 浏览器开始已有标签1–6；本任务新增7（参考）、8（正式）、9（本机）。保留9供用户审核，结束时只关闭7／8。已有3077服务已停止，复用原发布副本预览脚本重启。

- 最终视觉读回：本地1920×1000面板[1260,0,660,1000]、主图[728,250,500,500]、阶梯区[1284,131,612,51.5]、首行y252／高49、底栏[1260,920,660,80]；参考相应主图／阶梯／底栏一致，表头本地53／参考53.8，表格边框折叠位置仍约0.5px差异，不宣称全项像素完全相同。
- 真实8规格商品6601250238：1920卡片规格y738.9／776.9共两行；320px三行y583／621／659，scrollWidth-clientWidth=0，页面宽320；点击第三行Light Tan，主图及SKU为6601250238G。按内容自然扩展，不固定为最多三行。卡片购物车和Bulk Buy仍同一行。
- 实际动效逐帧：本地panel x1920→1260，gallery x1388→728，差532恒定；CSS300ms／ease，与参考逐帧两者同步一致。两站鼠标经过第二规格均切至该SKU并显示1/6，本站复制按钮返回Copied。Shift+Tab仍在模态内，Escape关闭并回到原Bulk Buy入口；减少动效animation=none。
- 日语与德语390×844最新候选：图片[95,64,200,200]、商品标题y300／高40、底栏[0,764,390,80]、横溢0，真实语言显示正常。参考站390设置后实际layout viewport扩张到1025以上，不能把其桌面缩放当有效手机适配；本站保留手机全宽可滚动布局。
- 最终584/584回归、lint零错误／两既有warning、独立codegen／build、集合筛选与构建来源暴露审计通过。新增公开lead_time读取后，原测试的“禁止所有metafield”与业务不符，改为只准该单一公开字段，同时继续禁止来源／客户／凭据字段；没有跳过检查。既有构建分析器缺metafile及Router提示保留，未宣称旧hydration问题已修复。
- 今日只读priceLists／字段定义查询分别保存为.cache/native-price-lists-20261214.json、pricing-fields-20261214.json；原始私有数据不进Git。实际阶梯价仍未接通，不改正式价格／折扣／定义／凭据。后续需审核SKU映射及历史价有效性、独立公开售卖阶梯定义与Shopify实际结算支持方案；不能直接开放私有sourcing_record或只在前台打折。
- 正式sitemap.xml仍156子图；三语collections及blog-collections六分片200／application/xml; charset=utf-8、XML无解析错误，各语言iphone-duo唯一；无URL／索引内容更改，不修改生成源或lastmod。本轮未实际加购、下单或付款，沿用此前未受影响交易证据。
- 开工fetch已成功且origin/main=5758e31；收尾fetch HTTP2失败，命令级HTTP1.1／固定地址重试低速超时，未改持久Git配置。当前不能把旧引用冒充收尾实时远程状态，推送前须重新获取。完整候选仍13文件，包含上方清单，不含.cache、凭据、CI/CD或商品数据。
- 本轮重新读取Sectionly官方Headless指南：其现成组件负责询价，不会自动接管自建商品价格或结账权限，不能将现有安装视为阶梯结算支持。参考／正式任务标签7／8已关闭，审核9与原有1–6保留；专用浏览器仍有其他任务页面，不退出。

<a id="homepage-shorts-20261216"></a>
## 正式 Shorts 接入（2026-12-16，北京时间；本地候选）

- 用户提供频道 `https://www.youtube.com/@SeineShop/shorts`，公开频道及播放页确认2条视频属于Seine Shop、可嵌入，按频道顺序接入 `gRttqXTVlhE`（手机壳，34秒）、`vmogFvW0pBE`（三合一充电器，48秒）。使用官方对应ID的竖屏封面；白名单只扩展匹配该ID的frame0.jpg，商品图仍限本站／Shopify，CSP仅增加i.ytimg.com图片域。
- 桌面当前2卡各320×569居中，手机390下285×508、横滑露下一卡；首次无iframe、点击只加载一个隐私增强播放器；第一条真实自然播放结束已接第二条，持续仅1个iframe；第二条播完恢复2张封面，iframe与播放卡均为0，未循环回首条。1440桌面／390英文与320英德日手机无横溢，手机箭头44px，播放圆按钮54px。修复真实封面导致播放按钮被last-child样式拉宽的问题，手机标题／频道入口分行，箭头44px。官方Shorts实测会无ENDED直接循环，因此保留官方结束事件并补自然播放尾部回绕检测；离开页面清理监听／定时器。
- 全量621/621、lint零错误／2既有warning、codegen／build／集合筛选／构建来源审计通过；Toolkit CSP校验通过，非目录UI未获完整TypeScript检查。真实Storefront正式域名模拟总地图与英日德pages子图共4响应200／UTF-8，首页唯一、lastmod仍为同日2026-12-16。视频只维护显式配置，不宣称自动同步频道。
- 两条公开描述没有可精确核对的商品SKU或站内链接，商品区保留待绑定；不猜款。播放后的YouTube官方品牌／控件不能保证隐藏。本轮代码尚未push或部署，不沿用前一批发布授权。


### 首页评价恢复与 YouTube 提前准备（2026-12-17；本地）

- 用户要求恢复消失的评价板块；根因为 fe6b586 共用开关关闭了表单和API。复用原紧凑直接展示表单与Customerssay接口，不改凭据或商品评价。官方Headless及完整v1契约已重读，后台Store Reviews手动审核已只读确认。
- 最小内部测试计划：经本机表单仅提交一条“Seine Shop Internal QA”，评分3、无邮箱／图片，内容明确注明内部接口验证。预期只在本店Customerssay Store Reviews保存未发布，不触发邀评／真实客户通知，不公开评分；读回实际状态，测试记录保留不删除。未修改审核配置。
- 用户最新决定保留YouTube嵌入、不要求隐藏品牌；继续优化SDK／iframe并行和桌面空闲提前两条准备，手机／省流／减少动效保留按需行为，不承诺100倍。后台Files VIDEO筛选无素材，只作只读事实，不再依赖原片。

- 实际结果：本机3093通过现有表单提交一次，成功提示后在Customerssay Store Reviews读回“Seine Shop Internal QA”、3星、完整测试正文、2026-12-17、Unpublished；无邮箱／媒体，不改审核、不公开或删除记录。此前仅商品评价测试存在，本条确认为店铺评价链路。
- 视频：旧正式页到达视频区后首次iframe等待3308ms，已缓冲hover样本613ms；新候选在滚动到视频区前已有两播放器state2，hover为343／271ms、mute=true、同iframe。该样本不是冷缓存对照实验，不作为倍数提升结论；优化点是提前准备及减少串行等待。390日语实际点击state1/muted=false；320德语卡210px，390卡238px，页面横溢0，保留9:16。
- 评价布局：1440桌面板块400px高，390日语552px、320德语573px；双列联系字段、16px输入、44px星级／按钮，三语SSR均200且有表单，截图目视通过。没有重开无关交易链路。
- 新鲜验证：641/641全量，lint0错误／两旧console warning，codegen/build、集合筛选及构建来源审计通过；首次全量仅首页日期旧预期失败，修正后通过。普通本机总图200且空索引、子图404为预览保护；同一构建在回环内部模拟正式请求、读取真实Storefront后总图156分片及三语pages各19项均200／UTF-8，首页各唯一、lastmod2026-12-17、无评价API。日志归.cache/review-video-*20261217*。
- 常规npm run dev因既有CLI认证等待终止，不继续MFA；复用既有本机Oxygen预览脚本和现有只读配置，未修改.env／凭据／CI。已fetch并快进b1038df，保留所有并行文档及同步前stash。任务新增35／36／43已关闭（失败new_page未保留标签），用户／并行页保留；3093本机预览供审核，内部地图3094结束后停止。尚未push／Production，旧线上仍无评价板块。
- 本次候选文件：app/components/HomepageContent.jsx、app/lib/homepage-content.js、app/lib/sitemaps.server.js、app/lib/youtube-player.client.js、app/routes/_index.jsx；tests/homepage-content.test.mjs、tests/homepage.test.mjs、tests/sitemaps.test.mjs、tests/youtube-player.test.mjs；README.md、RELEASE-NOTES.md、docs/project-state.md及本QA。既有部署补记和并行规则不纳入本次提交。

<a id="market-sync-20261217"></a>
## 市场同步与智能体连接复验（2026-12-17）

用户要求先完成不依赖补充业务资料的修复，暂时跳过订单 #1001。本轮不推算承运费率、税费、法律主体资料或商品重量，不写正式商品、订单及配送费率。

- Shopify 后台已将父市场保存为 United States, Canada, Japan & Germany，移除 Mexico。原 International 子市场保持加拿大、德国、日本。真实 Storefront 及智能体 Admin 查询均读回四国，没有墨西哥。
- 网站候选取消硬编码国家名单，每次请求从 Shopify localization.availableCountries 读取一次，供页面、提交校验及运费估算共用。国家和币种校验通过后才更新既有购物车及偏好。修正 Hydrogen buyerIdentity 的配置层级，关闭国家的旧会话回退到可用默认国家。
- 浏览器实点加拿大配 CAD，保存后正确进入 /jp/，页面 lang=ja；德国配 EUR，保存后进入 /de/，390px 视口的 scrollWidth=390。模拟旧页面提交 MX 返回 422，德语显示明确错误。持有真实签名旧 MX 会话的本地只读请求回退 US；带有效防伪标识的 MX 运费估算请求返回 400 invalid，不创建购物车。
- 普通本机 sitemap 为空属于既有预览防索引。相同构建在仅监听回环的内部代理中模拟正式域名请求，使用真实 Storefront：总图 156 个分片，英文、日文、德文 pages 子图各 19 项，英文首张商品子图 250 项，均为 200 和 application/xml; charset=utf-8。未改 URL、地图生成源或 lastmod。
- App 新版本 seineshop-delivery-read-20261217 已 Active。用户完成身份验证后执行安装重新授权，保持非到期 offline token，更新 Bemo 原 Seine Shop Shopify 共用私密连接。真实读回店铺 ps83if-c4.myshopify.com、应用 SeineShop AI Manager、29 项 scopes；deliveryCustomizations 查询成功并返回空列表，原 28 项均保留。Admin GraphQL 2026-10 查询经官方 Toolkit schema 校验通过。
- [YICH-739](https://agent.rifyagency.com:28888/yichuango/issues/YICH-739) 第 6 轮及 [YICH-742](https://agent.rifyagency.com:28888/yichuango/issues/YICH-742) 第 7 轮由决策者自身运行完成。新授权配送读取、本站 GSC/GA4 和专属 Geoly 只读查询成功。GSC/GA4 使用 geo-seosystem siteId=12；独立 Google MCP 没有本站资源，未验证 GSC/GA4 写入。Geoly 项目无监测数据，不等于可见度 0%。
- Shopify、GitHub、Oxygen 共用私密连接已在 UI 确认分配四名成员；建设者及工程师补齐四项本站 MCP。决策者运行确认这些 MCP 分配已可见，但平台 CLI 不能查私密 API 分配，其他成员的变量注入未逐一运行。未通过实际商品写入、Git 推送、PR 合并或生产部署测试写权限。
- 最终源代码检查为 646/646 测试通过，lint 无错误、两条既有 console warning，codegen、React Router typegen、build、集合筛选及构建来源暴露审计通过。独立 Toolkit UI 校验有缺少仓库类型上下文的限制，不把构建通过称为完整 TypeScript 检查。普通旧会话的 React 418/423 历史问题不在本轮宣称修复；本轮新隔离会话操作未见同类错误。
- npm run dev 被 Shopify CLI 登录要求阻塞后已停止，改用现有 MiniOxygen 运行构建 Worker。代理最初未传递原始主机名，导致 Single Fetch 防伪校验拒绝；补齐本机代理的 x-forwarded-host 后通过，不修改生产校验或设置绕过。
- 已同步保留远程 a3199d3 的文档重写和历史归档。本轮未 push、未合并 PR、未部署。副本保留待本次授权与收尾，不删除主目录或其他任务成果。

本次候选共 16 个文件：AGENTS.md、README.md、RELEASE-NOTES.md；app/lib/context.js、app/lib/markets.js、app/lib/markets.server.js、app/lib/shipping-quote.server.js、app/locales/messages.json、app/root.jsx；docs/project-state.md、docs/rules/git-workflow.md、docs/rules/shipping-pricing.md、本 QA；storefrontapi.generated.d.ts；tests/markets.test.mjs、tests/shipping-quote.test.mjs。没有凭据、依赖或 CI 配置。


### 市场同步发布前复核（2026-12-18，北京时间）

- 用户明确授权将提交 `7a8991b` 推送到 main 并部署 Production。复用原 `shopify-settings-sync` 副本，不改主目录的未提交成果。
- 远程 main 已前进到 `3ea1293`，通过普通 merge 合入候选，保留已上线的语言切换、统计和内容安全策略修复。发布说明冲突保留双方条目。相对远程仍是原来的 16 个文件。
- Node 24.24.0 下全量 680 项测试全部通过。lint 没有错误，有 3 条现有 console 警告。代码生成、React Router 类型生成、构建、集合筛选和构建来源暴露审计通过。没有改依赖、凭据、CI/CD 或系统配置。
- 桌面应用内置 Node 的签名限制曾导致原生模块加载失败。切换到已有独立 Node 后通过，未修改检查规则。构建仍有既有 bundle analyzer 缺少 metafile 提示，不影响构建退出结果。
- Shopify CLI 登录已失效，已请求用户本人恢复登录。正式站此时仍引用 Oxygen `5455605`。生产部署及线上市场验收尚未执行，不把本地结果记为上线通过。

### 市场同步生产结果（2026-12-18，北京时间）

- 用户恢复 Shopify CLI 登录后，候选已推送至 origin/main。远程独立读回 `8d696810ca9cbbaa66fa3ea6bbe3edcb9d0f231e`。从最新 main 的干净检出执行 `hydrogen deploy --env production`，CLI 确认 Production、production、main 并返回部署成功。正式域名资源为 Oxygen `5464011`。
- 数分钟后复查，正式站仍引用 `5464011`，`entry.client-LtzrCvuf.js` 与 `root-_Wj326xl.js` 均与本机构建一致。再次 fetch 后 main 仍为 `8d69681`。构建来源暴露审计再次通过。回滚点为 main `3e7d32b`、Oxygen `5455605`。
- 生产隔离会话显示 CA、DE、JP、US，初始 US 配 USD。加拿大选项联动 CAD，保存日语进入 /jp/，lang 为 ja；日本选项联动 JPY；德国联动 EUR，保存德语进入 /de/，lang 为 de。
- MX 配 MXN 和 CA 配 USD 的同源偏好提交均返回 422。运费 GET 返回四国，使用其有效防伪标识提交 MX 返回 400 invalid。只验证拒绝路径，没有创建购物车、订单、支付或发送通知。生产签名的历史 MX 会话未重新构造，沿用单元测试及原本地证据，不计为新增生产实测。
- HTTP 覆盖英文、日文、德文首页，以及英文集合、商品、购物车和搜索，共 7 个页面；均为 200、UTF-8，lang 和 canonical 正确。浏览器检查日文桌面、德文手机。390px 视口的 scrollWidth 为 390，德语设置弹窗宽 358px，文字、币种和操作显示正常。没有重开完整交易链路。
- robots.txt、llms.txt、agents.md 均为 200，Content-Type 含 charset=utf-8。实际打开 agents.md，浏览器报告 UTF-8，日文和破折号正常，没有替换字符。资源没有中文内容，不凭空添加中文样例。
- 正式 sitemap.xml 共 153 个分片。抽查英文、日文、德文 pages 子图各 19 项，英文首个 products 子图 250 项；XML 无解析错误、均为 UTF-8，URL 属于正式域名，没有账户、购物车、搜索、llms.txt 或 agents.md。未新增或迁移 URL，不改生成源和 lastmod。本次不是全分片或全库正文审核。
- 一次由 agents.md 返回手机英文首页时看到 React 421 可恢复错误。正文随后存在，刷新后未复现，页面有 90 个商品链接。原因未定位，不称既有问题或已修复。国家和币种验收通过，不宣称全站控制台零错误。
- 未改变商品、价格、库存、配送费率、生产环境变量或店铺密码。主目录的未提交成果和其他任务副本保留。本轮新建的浏览器页面均已关闭，专用浏览器因仍有其他页面而保留。
- 本段和项目状态的生产结果为上线后本地补记，尚未第二次 push。副本保留这两份记录和检查日志，不清理独有成果。
