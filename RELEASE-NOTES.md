## 2026-12-22 — Reviewed candidate batch (products published, specification routing pending approval)

- Publish 15 additional approved candidates after complete source-SKU and image review. Together with the first three products, Shopify now serves 18 products with 2,919 variants and 461 reviewed images. Hold four candidates with missing export evidence and record each excluded source specification privately.
- Keep Chinese text, watermarks, unverified character artwork and certificate images out of public product media. Preserve raw sourcing evidence and certificate findings in restricted storage.
- Create large products in a single draft, append only missing SKUs in bounded batches and read every variant page before publication. Verify native selections, price, stock, primary images, color galleries and private records. Preserve original image file extensions.
- Register stable URLs for the entire batch and include native style and color in strap specification titles. Correct the published wallet translations that incorrectly restricted the phone family.
- Production parent pages and all 54 localized sitemap entries are verified. The additional 2,897 specification routes remain local until this push and production deployment are separately approved. Existing hydration warnings remain unresolved.
- Verify 751 tests, lint, codegen, build, collection filters, source-exposure audit and 89 local specification pages. See the existing product QA for product IDs, publication state and restricted evidence locations.

## 2026-12-22 — Complete source model coverage (Shopify data updated, routing pending approval)

- Correct the earlier single-model import. The three published wallet cases now contain 114, 136 and 376 source-matched variants across 19, 17 and 47 model groups. Preserve all 22 existing variant identities, prices, stock and media mappings.
- Account for all source SKUs. Hold 42 ambiguous or undefined source specifications with recorded reasons. Remaining candidates still require individual checks.
- Add an append-only extension tool with product and translation backups, complete paginated readback and restricted evidence chunks. Require complete source-SKU coverage in the listing validator.
- Register one fixed URL per complete native model group and color, preserving the published paths. Keep single-value compatible models visible. Canonical and sitemap remain on each language's parent product.
- The previous 22 variant routes were deployed from 2c9178b to Production 5557161. This correction's new route code remains local until separately approved and deployed.

## 2026-12-22 — Ring case replacement URLs and card colors (Production 5512386, f9b921d)

- The replacement ring kickstand case is published in Shopify with model-specific variants and reviewed color galleries.
- Register one stable specification URL per actual variant and use its native model and color in the specification page title.
- Restore the previously published ring case reference through a permanent redirect to the replacement parent page. Remove obsolete model and color selections.
- Keep canonical, language alternates and sitemap entries on the published parent product. This routing and shared card update was deployed to Production 5512386 from f9b921d. German and Japanese product translations require Shopify verification and translation write access.
- Shared home, collection and search card swatches show one button per color while retaining the selected model. Read up to 250 real variants so the 160-variant wallet case exposes all five colors without repeated model thumbnails.
- Verification is recorded in [the existing product QA](docs/qa/2026-11-12-recent-sitemap.md#同日三款引用商品替代核查).

## 2026-12-22 — Model and color titles (Production 5511248, f8a5889)

- On registered geometric wallet case variant pages, generate H1, document and share titles from the complete native model group and color. Preserve wrist-strap wording and the original Shopify product title.
- Keep the parent product title, URL mapping, canonical, language alternates and sitemap policy unchanged. Other products keep their existing editorial titles.
- This title update was released to Production 5511248. Existing product translation and hydration gaps remain.

## 2026-12-22 — Volume prices and compact product options (Production 5510982, d78bbd6)

- Show verified customer volume prices beside the unit price, with quantity ranges, explicit USD currency and English, German and Japanese labels. Read the existing public pricing section without exposing procurement records.
- Bulk tiers open an inquiry for the selected SKU with the tier minimum prefilled. Cart quantities and Shopify checkout prices remain unchanged.
- Latest screenshot review replaces text-only colors with 48px thumbnail controls. Models use 32px text controls before colors, a compatible-brand selector and an expandable list. Volume prices use 55px cards with measured typography, spacing and selected borders.
- Use one gallery for the selected color without scope switches. Detail images follow the same registered color mapping. Keep all backend media and download data. Deduplicate identical gallery URLs and use distinct review/inquiry keys.
- Local verification is recorded in [product URL QA](docs/qa/2026-11-12-recent-sitemap.md#2026-12-22-阶梯价与规格按钮). Released to Oxygen Production 5510982 with source d78bbd6. See the production checks in the same QA record.

## 2026-12-22 — Shared model URLs for the geometric wallet case (local candidate)

- One fixed URL per color and shared model group, with `iphone-18-pro-17-pro` ordering. Model categories and color changes link to the same Shopify variant URL.
- Register only the final URLs for the unpublished geometric wallet case. Earlier proposed combined and individual model aliases are unregistered, with no migration redirects.
- The shared model remains one product option, SKU and inventory pool. Canonical and language links use the parent product. Only published parent products enter sitemaps.
- This code does not set prices, stock or publish products. Production verification is pending.

## 2026-12-21 — Variant links (production code, unpublished replacement products)

- Phone filters link to individual model names while shared cases keep one Shopify variant across those links. Original combined links remain valid.
- PR #27 merged as ebcd740 and deployed to production. Replacement products remain drafts, so their live model URLs return 404. See the production verification in the linked QA record.
- Registered variants now use a single product URL segment with the permanent store SKU. Exact legacy option links redirect to the registered variant. Existing unregistered products keep their option links.
- Canonical and language links point to the parent product. Only published parent products enter product sitemaps. See [local checks](docs/qa/2026-11-12-recent-sitemap.md#variant-links-20261221). Drafts remain unpublished.

## 2026-12-18 — Contact URL consolidation (Production 5466568, 0b35a78)

- English, German and Japanese empty contact pages now redirect to the matching help form. Only the form remains in page sitemaps.
- Verified all three loader responses with a wholesale query, sitemap output, 682 tests, lint (three existing warnings), codegen, build, filter checks and source audit. Production checks confirmed all three 301s, preserved query parameters, working form destinations and one canonical entry per language sitemap.

## 2026-12-18 — Search fixes (Production 5464200, 0d30097)

- IndexNow was manually disabled after [run 5](https://github.com/forfunly/seineshop/actions/runs/50244258880). Keep it disabled. When enabled, runs defer excess changes after 500 URLs. Manual samples still reject overflow.
- Product JSON-LD names over 150 characters use a shorter phrase. Product titles, URLs and sitemap dates remain unchanged.

## 2026-12-17 — Shopify market synchronization (released 2026-12-18, Production 5464011)

- Country selection and shipping estimates use Shopify's current available countries. Newly opened markets require no code allowlist update; closed-country and tampered-currency submissions are refused before cart/session changes. Old session countries fall back to Shopify's available default.
- Request context now passes the verified country to Hydrogen's top-level buyer identity option. English/Japanese/German routes are unchanged. No new URLs, sitemap entries, freight prices or product weights are introduced.
- Shopify Markets separately saved and verified as US/CA/JP/DE; Mexico removed under the user's instruction. Released at 8d69681.

# 速度优化第一批与 GA 按地区征求同意（2026-12-17，YICH-740，任务分支，未合并、未部署）

- 商品页评价改为流式后加载，首字节不再等评价接口；评价失败只影响评价区。带评价的 Product 结构化数据随评价一起输出在页面正文里，爬虫仍拿到完整 HTML。
- 首页只等待商品区和轮播图三张分类图，分类图、品牌、认证商品和博客改为流式后加载；博客只查最新 6 篇；分类图、品牌和轮播图用长缓存。
- 翻译表按语言拆分：浏览器只下载当前语言的词典，英文页不下载；翻译里的固定正则移到函数外。
- 本机预览数据只在 `npm run dev` 里动态加载，生产服务端包不再包含它。
- 首页轮播第一张和商品主图加 `fetchpriority="high"`，规格色块图补上宽高。
- 接回 GA 同意逻辑：打开 Shopify 隐私横幅，GA 默认 denied，同意后才加载并发送 page_view，撤回后停止；页脚恢复 Cookie 设置入口；删掉 head 里写死的 GA 代码。
- 验证结果和前后测速对比见 PR。

# 首页评价恢复与 YouTube 提前准备（2026-12-17，本地候选，未发布）

- 恢复首页直接展开的紧凑评价表单及原Customerssay代理；一条真实内部提交已在Store Reviews读回Unpublished，审核设置未改，未公开评分。
- 保留YouTube嵌入，SDK／iframe并行，桌面首页主要资源加载后空闲准备前两条；手机按需，悬停／点击复用播放器。本机已缓冲悬停343／271ms，不承诺100倍或所有网络即播。
- 641/641、lint零错误两旧warning、codegen/build及筛选／来源审计通过；1440／390日语／320德语及实际日语触屏播放通过。首页真实内容日期及三语sitemap同步，Production仍待本次单独授权。

# IndexNow 与 sitemap lastmod 补齐（2026-12-16，本地候选）

- 新增公开 IndexNow key 文件路由、`scripts/indexnow-sync.mjs` 和每 6 小时运行的 GitHub Actions 工作流：只推送 sitemap 中新增、lastmod 前进、政策页正文变化或已下线的 URL，首次只建基线，设有 24 小时去重、500 条上限和收缩保护。
- sitemap 补齐博客首页/分类/标签、新品页及 7 个静态页的可信 lastmod；政策页仍不输出（Storefront 无时间字段）。未改商品数据、页面内容或 Google 提交方式；未 push、未部署。

# 首页认证、店铺评价征集、Blog 与视频框架（2026-12-16，本地候选）

- 悬停速度及尺寸返修：接近板块时准备最多两个播放器，桌面静音缓冲首帧后暂停；悬停立即播放，移开暂停且保留，点击有声不重建。缓冲后两条真实视频悬停约293／273ms；未缓冲首播仍受YouTube网络影响，不承诺所有网络即播。桌面300px／平板260px／手机210–240px，320–430手机无横溢且点击有声播放。623测试、lint／codegen／build／筛选／来源审计通过；尚未push／部署。

- 同日视频精简：移除下方“Play videos in order”文字及复选框，保留默认顺序接播、末条停止；两条视频不再渲染空的底部操作栏。YouTube内置频道／品牌界面未声称隐藏，彻底去除需要原始视频文件和本站播放器。本轮本地修改，未push／部署。

- 视频与博客视觉返修（覆盖下方旧大卡／频道入口／三列首页方案）：视频标题改为See it in action，桌面216px／平板200px／手机160–180px小卡，去编号、YouTube外链、重复长描述及空商品框；未绑定时保留短名称，可配置真实商品的小图／名称／站内链接条。鼠标悬停静音循环预览、移开恢复封面，点击有声顺序播放；手机点击播放。博客参照ESR实页，首页改左主文章＋右侧最多3篇紧凑列表，分类与全部文章同排；手机上下排列，完整文章库仍3／2／1列、16:9封面和12篇分页。622项测试、lint／codegen／build／筛选／来源审计通过，手机与真实播放证据归原导航QA；本轮未push／部署。

- 最新更正：保留 New Arrivals／Best Sellers，后两栏改 Everyday Carry（日常随行）／Charging Essentials（充电专区），桌面标签与手机对应位置同步。两区各18件真实可售商品，跨区去重；完整列表支持范围内搜索、原生筛选、价格排序与翻页。旧榜单／趋势集合及发现入口按语言直接301至新区，三语规范地址及sitemap同步。320px商品卡购买行重排以保持44px加购目标。独立614/614及lint／codegen／build／筛选／构建来源审计通过；仍为本地候选，未push／部署。下方市场榜单建议为已被替代的历史记录。
- 分批发布收口：真实店铺评价保存／审核未验，本次通过共用开关同时关闭首页表单与店铺评价API；GET／POST明确503、private/no-store/noindex且不调用插件，保留原实现待验，既有商品评价不变。来源自动阶梯优惠继续暂缓，不以普通价测试代替优惠验收；本条覆盖下方历史“表单默认展示”的发布范围。Testing登录／MFA暂停；未push／部署。

- 同日精简：评价改短品牌介绍＋紧凑直接表单，姓名／邮箱同排、正文3行、省略可选标题且API仍传空title；手机保持16px输入／44px星级。独立609/609及lint／codegen／build／筛选／来源审计通过。批发商市场选品资料已核：日本支持搜索需求，美国仅机会样本，德国缺商品需求；Best Sellers保留，三国榜单本轮未生成、未部署。
- 实查商品和 SKU 元字段，发现公开技术规格中的 `attributes.Certificate`；全量公开目录11265件中332件有标注。首页选12件，展示实时价格／图片及认证标注，手机展示3件，点击查看真实商品规格；未把标注称为独立证书审核。
- 复核 Customerssay 商品评价已在生产接入，目前公开评价0；按用户最新要求，首页改为默认完整展示的店铺评价征集表单（不再点击展开／收起），接入已有服务端私钥代理，支持星级、姓名、可选邮箱和正文（API可选title传空值），不展示虚构评价。真实新店铺评价保存和审核公开仍待业务验收。
- 底部 Blog 改为统一封面／标题／摘要卡片：最多最新3篇，桌面3列（现有2篇均分）、平板2列、手机1列；完整文章列表同步统一卡片，保留分类、搜索及每页12篇分页。使用本站真实文章与三语规范链接；视频按最新要求改为9:16竖屏卡片：桌面4张、平板3张、手机滑动；点击才加载单个隐私增强播放器，结束后顺序接播、末条停止，可关闭接播。每卡下方预留商品图／名称／站内详情链接区域，跟随当前语言；已接入用户提供频道的2条正式Shorts及竖屏封面，标题区增加频道入口；2卡桌面居中、手机滑动，后续投稿需更新配置。视频下方商品区保留，准确商品链接待绑定。
- 页尾恢复浅绿色，重组四组导航及品牌／邮箱区，保留30个链接；桌面和手机实测高度分别约缩短37%／40%。评价区增加感谢、反馈作用与品牌理念，完整表单默认显示，评分不预选；字段按Customerssay店铺评价官方契约核对，实际成功保存仍待验。
- 本轮不改凭据／字段权限／商品或集合，不推送、不部署；首页真实修改日期同步到2026-12-16，私有评价接口不入地图。详细证据归原导航和业务评价 QA。

# 逐页对齐与购买数量规则（2026-12-15，实施中，本地未发布）

- 保留现有框架和绿色主题，补宽屏导航语言／账户／收藏／购物车信息；修首页图片约束、手机德语及平板图文与箭头遮挡。
- iPhone Duo父类、手机壳及保护膜子类复用成熟机型分类页，提供真实品牌筛选、排序、40／60／80分页、主题深链及英日德说明；同步真实内容日期和动态sitemap。收藏与图片搜索卡片修正快捷按钮定位。
- 商品页编号前置、购买区精简、说明／规格锚点前置。商品页、Quick View及Bulk Buy统一原生MOQ／步长／上限、真实完整阶梯及精确十进制合计。
- **自动阶梯折扣未完成**：用户已要求用后台保存的SKU阶梯；当前只接通原生阶梯前台支持，后台安全验证未完成，未映射来源数据或启用实际优惠。榜单／认证／店铺评价资料、日德原生正文及生产验收仍有缺口，不作为整批通过交付。
- 逐项结果归原导航／商品详情QA；未push、未部署，未改凭据、商品价、库存、来源字段权限或正式商店配置。

# 首页板块与响应式编排（2026-12-15，本地候选，未推送／发布）

- 补齐桌面分类栏、六张轮播、五项服务、六项购物说明、商品四标签、18个真实图文分类、10个在售品牌及认证／店铺评价区域；手机独立商品横排、双排分类／品牌、品牌询价横幅、双列趋势／认证区和底部导航。保留Seine Shop配色及真实商品品牌，新增英／日／德文案。
- 共用页脚调整为导航、联系／订阅设置、结账／手机购物、品牌介绍和法律行；沿用真实页面与账户订阅流程，不制造App、认证徽章、社交账号或店铺好评。
- 欧洲榜单、趋势、认证商品及店铺评价缺本站依据，当前是明确空态，未达到完整内容对齐；品牌目录既有空数据入口也保留为待办。没有改后台商品、价格、集合或生产配置。验收详见原导航QA，不代表全站1:1完成。

# 技术 SEO 模板修订（2026-12-15，本地待发布）

- 三语首页突出手机壳、充电器及采购用途，补充与 WebSite 关联的 Seine Shop 商家信息，更新首页真实内容日期。
- 修复已知商品 SEO 截词和英文销售后缀。统一主体地标，将抽屉放在正文之后，保留导航链接，修正多语言菜单键盘焦点。
- 沿用 Shopify 当前公开内容。未翻译商品、真实用户体验和上线后的索引变化仍须独立核对。

# 公开智能体说明（2026-12-15，本地候选，未发布）

- 参考美兰公开 agents.md 的章节结构，以 Seine Shop 真实选购、询价、政策及语言入口补齐 `/agents.md`。现有 llms.txt 增加发现链接；按用户决定取消未发布的 llms-full.txt 及其入口。
- UTF-8、稳定根路径及预览 noindex，机器说明不入页面 sitemap，不公开仓库规范或内部资料。生产构建本机HTTP及浏览器显示已核；生产尚未发布。

# Bulk Buy 布局复核与卡片规格换行（2026-12-14，本地候选）

- 实测双站后调整：660px右栏与500px中央图片同步300ms滑入，阶梯展示区在商品信息与规格表之间；规格行悬停／选择更新图库，最多6图、箭头与计数，商品编号可复制。
- 卡片颜色规格由单行横滚改自然多行；真实8规格在宽屏两行、320px手机三行，无横向溢出，选择第三行仍更新图片和SKU。
- 后台保存的历史阶梯数据与前台原生阶梯未接通。12月14日只读复核priceLists仍为0、私有来源定义仍NONE；本候选没有启用折扣或改商品价，不能称阶梯结账已对齐。验证及发布状态以原导航QA本轮记录为准。

# Bulk Buy 右侧采购抽屉（2026-12-11，本地候选，未发布）

- 共用卡片／商品页入口，右侧660px面板、中央500px图库、逐规格数量和Modify All；显示购物车已有数量，保留键盘关闭与回焦。
- 阶梯价格只读Shopify真实数据；本次样本尚无数量折扣，不虚构折扣。一次最小加购已读回2规格共3件／$16.62，未下单付款。
- 集成远程后584/584回归、lint零错误两旧警告、独立codegen/build、集合筛选及构建来源审计通过；候选尚未push或部署。

# 商品卡布局与加载优化（2026-12-11，已部署 Production）

- 宽屏五列及统一卡片/方图比例，标题两行；数量、加购和Bulk Buy同排，手机两列及触摸尺寸已核。
- 响应式图片的桌面五图样本字节减少45%，合并悬停与Quick View重复请求；不长期缓存价格库存。
- 发布候选579/579回归及构建等检查通过；5758e31已推送并Production发布，正式五列／同排控件已核；未承诺整站100倍。

# iPhone 17 Pro Max 集合入口与桌面菜单（2026-12-11，本地候选）

- 接入真实机型集合、Apple导航、三语文案及基于公开商品的类别sitemap；复用现有筛选和分页。
- 所有桌面分类面板统一为iPhone面板尺寸，子类单行并按空间调整列数。
- Shopify数据已分批发布1660商品/7225 SKU，余项仍在处理；本候选尚未推送或部署。

# 全部商品抓取入口（2026-12-09）

- 全部商品目录由每页8个增加至80个真实商品，保留三语、服务端分页链接、自指canonical和图片懒加载；页脚补同语言直达入口。
- 目录有公开商品时规范首页加入现有pages子地图，空目录保持noindex且不入地图。抓取与收录仍需发布后的GSC数据验证；没有批量请求Google索引。

# 博客分类导航与规范路径（2026-12-09，本地候选，未发布）

- 按已核实的参考导航结构适配横向分类下拉、自动“…”溢出、侧向子菜单、博客搜索及手机分类面板；菜单支持英／日／德、键盘和触摸。
- 博客统一 `/blog/`，文章使用 `/blog/<主分类>/<文章名>`，主／子分类保留结尾斜杠，主题改为 `/blog/tag/<主题>`；旧址直接301，内链、canonical、hreflang、结构化数据和三语地图同步。
- 修复真实点击验收发现的末尾斜杠数据请求循环：启用当前框架官方选项；空分类／搜索继续noindex。没有推送或生产发布，不代表Google已收录。

# 结账技术诊断（2026-12-09，本地候选，未发布）

- 每次结账提交增加诊断编号，串联前台提交、服务端处理阶段、失败类别与跳转准备记录；失败提示、核对页加载错误及结账中的错误页显示编号。无JS提交也有服务端编号。
- 增加同源、白名单及限频的故障接收端；记录运行错误、未处理拒绝、渲染／路由错误和20秒等待，不自动重试结账。记录不含联系资料、订单备注、购物车／结账私密标识或原始异常文本；日志失败不阻断购买。
- 使用Oxygen runtime logs，不新增外部服务／配置；平台保留期与正式部署后的日志可读性仍需独立确认。Shopify／Shop外域到达及支付结果不由本站日志推定。维护入口与验收并入README和原导航QA。

# 购物车抽屉导航（2026-12-09，本地候选，未发布）

- 修复抽屉结账后仍遮挡 Order info：共享侧栏在导航完成后关闭，普通加购保留抽屉反馈。未修改运费、商品重量或支付配置；此前一次 Shop 跳转错误本轮未复现，不称已修复。

# 商品 sitemap 清单与真实日期（2026-12-04，本地候选，未发布）

- 从完整公开 Product 清单生成非空分片，使用真实 Product.updatedAt，校验游标完整性并缓存；移除上游多报的 18 个空分片，保留三语全部商品 URL。
- 增加可重复的全量对账脚本及回归；当前 9,605 公开商品／135 候选分片／28,938 URL 对账通过。此修复不代表 Google 已收录；多语言商品内容改善仍待后续批次。

# 订单信息核对（2026-12-04，本地候选，未发布）

- Buy now／购物车结账增加 Order info 核对步骤：SKU、MOQ、毛重／体积重、数量、备注和去除本站包装标识请求；保存失败阻止跳转，读回后沿用 Shopify 托管地址、配送和付款。
- 同页商品筛选及按 SKU 批量追加；直接购买购物车与原购物车分离，三语和私有页面索引／缓存保护同步。未改商品价格、运费配置或生产结账配置。
- 托管结账的布局、发票／申报与参考站仍有差异；本次不宣称整个付款流程完全复刻。验收见原导航 QA 的本轮小节。

# 页面入口与真实落点（2026-12-03，本地候选，未发布）

- 页脚／帮助导航新增公司介绍、知识产权、采购咨询、反馈四落点，已有FAQ、WhyChoose、收藏、图搜、下载增加直接入口；保留原入口与市场选择。
- 三语信息页具备标题、分区、卡片和真实操作；采购可行性逐单确认，反馈复用受保护联系表单，不冒充已完成评分系统或全品类采购履约。
- 公司／知识产权规范地址与真实内容日期同步sitemap；采购咨询／反馈为noindex工具页，不入sitemap。未推送或部署，完整参考页深度与后续交互仍未等价。

# 帮助页排版、包装贴标服务与sitemap日期（2026-12-02，本地候选，未发布）

- 支付帮助补桌面目录／限宽三分区／明确CTA，WhyChoose补首屏主操作、理由／服务／联系分区；手机重排。独立基础布局已核对，手机偶发样式消失稳定性仍待定位。
- 包装贴标新增三语独立服务页、页脚／批发关联、需求展开、标签说明、两套四步流程、需求弹窗及既有真实联系表单、FAQ。内容限用户已确认能力；不造材料种类、MOQ、价格、交期、案例或附件上传能力。
- sitemap补新规范地址及可证静态内容日期，严格W3C校验；从原生ARTICLE sitemap匹配唯一文章真实修改日期，重复handle不猜配，不以发布日期／部署时钟冒充更新时间。真实内部三语XML已读回，生产仍待部署与复验。

# FAQ主题与手机答案层（2026-12-02，本地候选，未发布）

- FAQ增加税费与海关、安全与隐私主题，退换拆为6个独立问题；共8主题、14题，英／日／德内容依据本站已发布政策，不复制竞品业务承诺。
- 增加稳定问题深链、手机原生全屏答案及安全列表返回；桌面政策安全新标签。问答筛选／问题状态保持noindex，规范FAQ地址与sitemap唯一条目不变。
- 主线程501/501、lint零错误两旧警告、codegen/build、筛选／来源审计通过；三语实际SSR／HTTP与索引规则已核验。独立浏览器已恢复，分类／展开／桌面政策新标签及手机问题返回限定通过；手机政策Back焦点经局部修正及390px实际往返复验通过（修后505/505及lint/codegen/build/来源审计通过），税费／隐私问答覆盖仍不足，不能称完全对齐。未推送或部署。

# 手机搜索紧凑布局（2026-12-02，本地候选，未发布）

- 仅手机输入页采用紧凑返回/输入栏、单一清空和相机入口，关键词列表替换最近/热门区；普通页面DOM及桌面保留原行为。
- 修正静态联想面板继承圆角滚动裁切、重复原生清空；不修改搜索结果商品卡、后台或交易。
- 最终483/483、lint零错误两旧警告、codegen/build/筛选/来源审计通过；独立390px标题/清空/相机入口/无溢出限定通过。完整图搜流程、软键盘与动效未验证，不称全站1:1；发布另行确认。

# 手机搜索输入页与返回层级（2026-12-02，本地候选，未发布）

- 手机搜索入口进入同语言独立输入页，复用现有预测查询、分类范围及真实结果；仅保存设备内真实搜索词，不新增搜索服务或后台数据。
- 补输入页最近搜索、分类切换草稿保留和安全返回；无可信站内入口时回同语言首页，不照搬参考站直达后退空白页的行为。
- 三语初始HTML、noindex、自指canonical与sitemap排除已验证；全量471/471、lint零错误两旧警告、codegen/build/筛选/来源审计通过。独立手机导航复验另记，未推送或部署，不称全站1:1完成。

# 分类父级导航与手机博客菜单（2026-12-02，本地候选，未发布）

- 普通集合、机型页与集合JSON-LD统一现有导航父链，补Apple/iPhone、Smartwatch等父级返回；不更改商品或集合成员。Pro Max/Duo只使用当前集合真实筛选项提供下一级入口。
- 仅修独立复验指出的手机博客分类打开策略，增加分类总开关、可访问展开状态及稳定控制目标；已通过文章链不重复人工验证。
- 父集合商品为空及博客空栏目内容不足仍未解决，不把UI层级补齐称作全站1:1完成。最终452/452自动测试、lint/codegen/build及构建来源审计通过；集合HTTP/父链与结构化数据一致，独立父级返回及手机菜单覆盖/遮罩/同开关关闭限定通过。手机外观与真实分类数据仍有缺口，推送和生产部署另行确认。

# 博客分类层级与路由（2026-12-02，本地候选，未发布）

- 当前优先级改为博客及其他缺失页面层级；已通过且未受影响的加购链路不再重复人工检查。
- 本地安全整合远程Journal文章归并，保留既有规范URL及全部未提交候选；补7个主分类、22个子分类、真实文章归属、12条分页、详情父子/专题返回和移动分类导航。
- 无文章分类保持明确空态、noindex且不纳入sitemap；不复制竞品文章、公司事实或品牌合作信息。419/419自动测试、lint/codegen/build及来源审计通过，三语代表HTTP及真实数据内部sitemap验证通过；独立分类/返回及手机菜单限定复验通过，不代表已上线、内容覆盖完整或全站1:1完成。

# 购物车直接数量输入与商品跳转（2026-12-01，本地候选，未发布）

- 完整购物车支持手输整数数量，按真实规格的最小量、步长、最大量及本站数量上限校验；Enter／失焦防重复提交，失败或结果不确定时提供核对购物车入口，不自动重发。
- 服务端验证当前购物车成员及数量规则；桌面完整车商品标题新标签打开，手机及抽屉保持同标签，保留真实规格与语言。
- 原生结账和商品价格／库存未变；独立双站最终交互复验仍须另记，不以测试数量宣称全站完成。

# 图片工具异常与分页状态（2026-12-01，本地候选，未发布）

- 图搜和下载查询显式处理接口返回的 GraphQL 错误，不将失败或不完整响应显示成正常空列表。
- 图搜后续批次失败时保留已完成的匹配与比较计数，并从失败游标手动重试；更换图片或分类隔离旧响应。
- 不新增识图服务、全库索引或批量下载能力；本项是现有流程健壮性修复，不作为竞品功能差异评分。

# 详情图片下载入口与搜索翻译（2026-12-01，本地候选，未发布）

- 商品图库旁及 More images 区域直达当前商品的同语言图片下载页，不再要求访客自行寻找入口并手填商品标识；不自动保存列表或下载、不新增登录要求。
- 补齐日德搜索推荐词及结果页引导；链接提交的搜索词与可见译文一致。
- 图片 URL 搜索、移动独立搜索输入页、空态内采购询价及完整下载行为仍有差异或未验证；不以本轮局部入口补齐宣称全站1:1。

# 商品卡选项与快速预览续改（2026-11-30，已部署 Production）

- 修复卡片选择非默认颜色后打开 Quick View 回到默认规格的问题；快速预览中的选项、图片、价格、数量限制、加购规格与详情链接使用同一选项状态。
- 从详情返回原列表历史项时恢复该卡选色；只暂存当前窗口内有界规格ID，不缓存售价或库存，不串到新历史项或其他商品。
- 每轮独立验收重新对照两站当前页面，不读源码或旧验收推演缺口；新品仍暂缓，颜色保留本站主题。没有真实品牌、备货时间或阶梯价依据的部分不虚构补齐；不代表全站已1:1完成。

# 支付帮助入口（2026-11-30，已部署 Production）

- 新增英、日、德 Payment Methods 帮助页，支持中心、帮助菜单和页脚可直达；说明 Shopify 托管结账、结账中实际提供的支付方式、付款未完成或状态不明时的联系路径，并链接既有退款政策。
- 新规范地址 `/help/payment-methods` 通过帮助 registry 纳入三语 sitemap；不改支付接口、正式后台、政策正文或品牌数据。

本页下列11月30日的帮助导航、批发、焦点、搜索和博客候选已随 `76e785c` 部署 Production；原条目保留当时措辞，实际发布及复验见项目状态和原导航 QA。上方支付帮助和商品卡续改已随 `28a95b5` 部署 Production；正式域名验证及未测范围见项目状态和原导航QA。

# 政策返回焦点与搜索空态（2026-11-30，本地候选）

- 从配送或退款政策返回原支持页/FAQ历史项时，恢复原链接焦点；FAQ同时展开对应问题。普通进入与筛选变化不触发恢复，用户已聚焦其他控件时不抢焦点。
- 搜索无结果时提供浏览商品分类及站内联系入口；只有有筛选条件时才显示空态内的清除筛选。

# Blog 汇总页直接显示 Shopify 文章（2026-11-30，本地候选）

- 访问 `/blogs` 及其已有语言版本时，最新的 Shopify 文章与本地 Journal 指南按发布日期合并显示；没有封面的文章仍有可点击的标题和内容卡。既有 News 列表、正文地址、跳转和 sitemap 条目保持不变。

# 配送与帮助导航续改（2026-11-30，本地候选）

- 支持中心补齐现有帮助页面入口，配送段直达配送政策和包裹追踪；退换说明及 FAQ 直达退款正文，页脚联系入口打开站内表单。FAQ 搜索及分类写入 URL，刷新或从政策返回后保留条件。
- 新品页按用户决定暂缓，后续正式上新后按统一标签配置集合；本轮不操作商品或集合。已有新品前台候选保留，不计入本轮交付。

# Shopify News 博客详情与导航（2026-11-30，本地候选，未部署）

- 官网从 Shopify Storefront API 按博客和文章 handle 读取 Shopify 发布的文章；News 旧版 `/blog/<handle>` 链接 301 到 `/blogs/news/<handle>`，保留语言和查询参数，本地 Journal 保持原路线。
- 桌面与移动导航增加 Blog 入口；现有 `/blogs` 汇总页继续连接 Journal 和 Shopify 博客。英、日、德 sitemap 纳入 Shopify 可读的文章及博客列表，不加入跳转别名。
- 生产部署后须从官网导航和 News 列表点击实际文章，并验收正文、旧链接 301 和 sitemap。未重复发布文章。

# 批发入口与退换政策直达（2026-11-30，本地候选）
- 三语页脚新增批发服务页入口，可选择无 SKU 咨询或浏览商品后询价；退换入口直达原退款政策。无正式商品、价格、库存或政策内容变更。

# 批量加购待响应渲染修复（2026-11-27，本地候选，未发布）

- 正式部署后发现新规格加购的待响应购物车渲染崩溃，后台写入实际成功；补齐规格接口的真实 selectedOptions，不以隐藏报错绕过。
- 新增实际 Hydrogen 乐观购物车/CartMain 渲染回归，覆盖未建车、空车及已有规格的购物车；旧实现复现同一 filter 异常，补齐接口后通过。正式站修复发布与验收另行记录。

# 商品卡批量加购与集合冷读取（2026-11-27，已部署，发布后发现加购渲染缺陷）

- 共用集合商品卡补齐 Bulk Buy，多规格且存在可购规格时展示；复用详情页批量弹窗、当前单价及 Shopify 购物车。手机无需悬停，按可见卡片加载。
- 批量弹窗独立于列表筛选 form，修复鼠标命中与嵌套表单提交；保留键盘焦点循环及 Esc 归还。
- 批量数量校验读取实际最小量、步进和上限；保留缺货禁用、分批加载、错误重试与不确定结果防重复提交。没有虚构阶梯优惠。
- 大集合全量索引改为双向游标并发读取，不截断商品与筛选，不延长数据缓存。真实 API 对比和开发店付款证据续写原导航 QA；不等于生产已提速或正式店已付款。

# 首页导航与功能页续验（2026-11-27，本地候选，未发布）

- 补齐 Apple Pencil / Apple HomeView 导航空栏目注册，未添加商品；补齐集合筛选及空状态的日德翻译和回归检查。仅本地候选，未发布。

- 按用户确认统一导航、页脚、商品详情、文章及询价备用链接到 `hello@seineshop.com`；固定留言收件地址同步，增加跨入口一致性回归，避免回退到旧邮箱。
- 发信域名已验证，域名限定的仅发信密钥仅存服务端；本机真实留言投递到新地址，Resend 显示 Delivered。旧地址退信证据保留，实际邮箱显示仍待用户确认；未配置生产环境或部署。
- 安全整合远程 iPhone18/Pro 集合、图库、缓存和系列菜单；保留本地搜索、账户及帮助功能，不覆盖并行验收记录。

## Contact form candidate — 2026-11-26 (not deployed)

- Added same-origin, server-side contact submission to the fixed support inbox, English/Japanese/German pending/error/accepted states and unchanged-message retry idempotency. No email-app launch is required.
- Added input/body validation, session CSRF, honeypot and bounded per-worker rate protection. Provider acceptance is not claimed as confirmed inbox delivery.
- Resend integration is authorized; actual sending-domain DNS, restricted key configuration and real receipt validation remain separate gates. No production release or online-chat integration is included.

- 补齐真实商品图片下载清单与原生账户余额入口；下载清单与收藏独立且仅保存当前设备，账户余额不冒充积分。联系表单由原邮件草稿升级为站内提交，服务受理与实际投递分开验收。
- 图搜可按每批 60 张继续比较，更换图片重置结果；分类联想继续读取后续商品页，并检测分页停滞或循环。新品按实际发布时间提供最近 30 天、单日筛选和分页；品牌目录提供真实分类及完整字母索引。
- 修复下载直达链接、下载页误用商品 SEO、栏目多语言标题和文案回退，以及 768px 德语导航文字重叠。颜色仍沿用本站主题；没有更改商品、后台定义、凭据或生产配置。
- 当前验收证据和真实业务依赖见 [首页导航 QA](docs/qa/2026-11-25-header-navigation.md)。未将页面可达或工程检查等同于全功能验收通过。

# 集合导航与 iPhone 18 Pro 桌面布局（2026-11-25，本地预览）

- All Categories 使用左侧分类、右侧分栏标题和已登记系列；桌面和手机共用名单。iPhone 18 Pro 系列入口仅在本机显示，待集合发布验收后纳入公开菜单。
- 修正筛选栏误用抽屉固定定位的样式；桌面左侧筛选、右侧五列商品，手机两列且筛选可展开。
- 完成 iPhone 18 Pro 分类入口、筛选和排序排版，合并已知颜色别名。新增导航栏目接入真实新品列表，其余未接数据的栏目显示空状态。集合同步维护站点地图和语言版本。
- 商品详情读入 Shopify 补充图库；真店草稿已核对 26 SKU 和 286 张图片，正式前台部署及该商品发布仍单独审批。

# 集合页共用商品卡与动效（2026-11-25，本地候选）

- 所有正式集合页及 `/collections/all` 共用同一商品卡、网格、设备本地收藏和 Quick View；沿用原收藏存储，保留各页筛选、排序与分页。首页、搜索和不可下单的离线预览保持不变。
- 桌面爱心和 Quick View 图标滑入并淡入，过渡 300 ms，Quick View 晚 100 ms；浮层不挤动商品网格。键盘聚焦立即显示，触屏无需悬停，系统减少动态效果时不播放滑动。外观继续使用 Seine Shop 主题。
- 本机验收覆盖 Best Sellers、iPhone Duo、iPhone 18 Pro Max 和 All Products 的英、日、德页面；浏览器验证动效、触屏、减少动态效果、键盘焦点、规格预览与隔离访客加购。未进入结账或创建订单。154 项测试、lint（2 条既有警告）、codegen、构建、筛选检查和来源暴露审计通过。

# Best Sellers 集合页排版对齐（2026-11-24，本地候选）

- 仅 `/collections/best-sellers` 及其语言版本使用紧凑双栏目录布局：左侧分类按对标顺序排列并读取 Shopify 实际筛选值和计数；右侧同排标题、结果内搜索、每页数量与视图切换，下一排为排序。支持分类即时多选及长筛选项展开。
- 商品卡新增设备本地收藏与独立 Quick View。预览按需读取商品图、SKU、备货信息、可售规格和数量规则；沿用现有购物车和托管结账流程。不添加未接通的促销、视频或批发价筛选，也不显示虚构阶梯价。
- 悬停修正：爱心与预览图标纵排；桌面卡片下方浮层覆盖下一行而不挤动网格，包含数量、购物车图标、可复制 SKU 和规格缩略图。普通单价保持黑色；不展示未接通的批发价。悬停补丁已核验本机 SSR、真实预览数据接口及工程检查；专用浏览器调试端口无响应，新浮层的浏览器加购与截图复验待补。
- 视觉对齐 Seine Shop：左栏、搜索、排序、视图切换、悬停控件和 Quick View 使用本站绿色主题、圆角、表单及焦点样式；保留双栏布局与悬停交互，不改商品、价格或购物车逻辑。
- 上一版的本机桌面与 390px 验收：分类双选、价升序和翻页、弹窗与 Escape 焦点归还、隔离访客购物车数量及规格读回。未进入完整结账或创建订单。英、日、德集合返回 200，正式 sitemap 及三个现有集合分片包含原规范地址；新增预览资源不加入 sitemap。
- 视觉调整后重跑：154 项 Node 测试、lint（0 错误 / 2 个既有警告）、codegen、生产构建、集合筛选检查和构建来源暴露审计通过；本机集合返回 200，正式 sitemap 及英、日、德集合分片仍包含原规范地址。专用 Chrome 调试端口仍无响应，桌面悬停、键盘焦点、触屏和弹窗的视觉复验待补。本轮未修改正式商品、配置或部署。

# 商品图库交互对齐（2026-11-18，本地候选）

- 桌面悬停左侧缩略图即横滑切换主图，移除独立 Zoom 按钮；桌面鼠标移入主图时显示取景框，右侧同步预览局部大图；点击主图可打开大图预览，支持翻图、缩放、左右旋转与复位。手机图库支持横划与计数。保留 Shopify SKU 图源、原封面及键盘操作；未更改商品数据或上线。

# 错误页SEO修复与正式账户补验（2026-11-18，本地修复待发布）

- 移除错误页或根SEO配置缺失时的本机canonical回退；仅保留标题和noindex，不生成分享URL、语言替代链接或内容结构化数据。正常页面SEO保持原有配置。148项测试及本机实际404页面复验通过，此项尚未推送或上线。
- 正式站现有登录态下姓名修改/恢复、退订/再订阅及Shopify后台读回通过，地址及空订单读取正常，非法订单404；日德390px账户页无横向溢出。当前正式会话购物车为空，不将此前临时预览购物车视为当前正式会话状态。测试地址未删除，付款订单仍待授权的测试方案。

# 客户账户资料与邮件偏好（2026-11-18，Oxygen Production）

- 提交 `7ecfcd5` 已发布到正式域名，后台Production为Ready/Current，Deployment ID6155709；公开页面、账户未登录保护、UTF-8及代表sitemap复验通过。正式登录后的操作证据仍以此前临时预览为准，付款订单尚未验收。

- 账户页读取真实邮箱与邮件营销状态，新增独立订阅/退订，支持待确认状态；修改姓名后从 Shopify 读回，不将登录或保存资料视为营销同意。单字姓名及清空可选姓名可保存，业务错误或结果不确定不会显示成功。
- 账户页及数据响应 private/no-store/noindex；资料与地址提交验证同源，订单详情区分错误地址/不存在与接口故障。结账前重试已登录客户的购物车身份关联，失败时保留购物车并提示重试。
- 未新增数据库、凭据或依赖，未修改支付配置；真实登录后姓名保存/恢复、地址保存、订阅/退订及后台读回通过；托管结账识别同一客户通过，未付款或进行正式订单验收。详见[客户账户 QA](docs/qa/2026-11-17-customer-account.md)。

# Oxygen Production analytics release — 2026-11-17

- Commit `0452ef4` is deployed to the existing Shopify Oxygen Production storefront at www.seineshop.com. Clarity project `zey8gxj9j0` is enabled only in Production, with consent gating, private-route exclusion and text masking. Live tag/SDK requests returned 200 and collection requests 204; refusal, refresh persistence, regrant and cart exclusion were checked. Dashboard recordings/heatmaps are still awaiting processing.
- GA4 browser product-view/cart events are included. Server delivery remains disabled pending access to the original GA4 resource; the checkout pixel remains unconnected. One isolated production cart addition verified USD19/one item and one add_to_cart event, without checkout/payment/order creation. Optional Bing cookie synchronization remains blocked by CSP; the Clarity collection endpoint succeeds.
- [Production evidence and remaining limits](docs/qa/2026-11-03-analytics-consent.md#clarity-oxygen-production-发布验收2026-11-17).

# Historical local analytics candidate — 2026-11-17

- Extended the candidate with a consent-controlled Clarity loader and a merchant-owned project (`zey8gxj9j0`). Private routes, global privacy control, initial text masking and stop/regrant handling are covered. Production remains disabled.
- Prepared GA4 Measurement Protocol cart delivery and a paid-order pipeline with signed final checkout consent, HMAC-verified notifications, authoritative presentment money and a private order CAS ledger. Browser/server event ownership is exclusive. Configuration, ledger definition/permissions, updated backend pixel, production connection and real GA4 ingestion remain separate pending work; no credentials or live order definitions were created.

- Added GA4 product-view and successful cart-addition events, using Shopify permission, actual quantities/prices, and replay deduplication. Regular/sticky/sample/bulk entry points share the same action receipt. GA4 continues to generate session starts automatically.
- Added anonymous session handoff for saved-cart checkout and Buy now, bounded tag reads, preserved business attributes/cart cookies, and recovery after returning from external checkout. Checkout is disabled during pending cart updates.
- Prepared the checkout-only custom pixel for begin checkout, payment-info submission and purchase, with literal Shopify subscriptions, discounted merchandise value, separate tax/shipping and order-ID deduplication. **Seine Shop GA4 Checkout** is saved as an unconnected draft; production activation and deployment remain pending separate approval.
- Added focused mapping/consent/error/deduplication tests and an isolated local browser receiver that sends no Google purchase hits. See [analytics verification](docs/qa/2026-11-03-analytics-consent.md#ga4-六事件本地候选验收2026-11-17). Real Shopify test payment and production GA4 purchase receipt remain unverified.

# Local cleanup — 2026-11-17

- Removed unused starter `ProductImage` and `MockShopNotice` components and the notice's exclusive CSS. Removed unused direct declarations for `graphql-tag`, `react-router-dom`, and `eslint-plugin-jest`; GraphQL tooling retains its transitive `graphql-tag` dependency. Existing package versions and platform-specific lockfile metadata are preserved.
- No public route, visible page content, indexing rule or sitemap entry changed. Dormant consent code, preview catalog data, historical screenshots and local caches are retained. Local changes only; no production deployment.
- Verified 99 tests, lint (zero errors/two existing warnings), codegen, production build, collection filters, source-exposure audit and an offline dry-run clean install. Existing tool deprecation/future-option and bundle-analyzer warnings remain. No browser or production verification was performed for this unused-code cleanup.

# Local candidate — 2026-11-13

- 2026-11-16 live QA correction: inquiry submissions include the product title read from Shopify on the server, as required by Sectionly. Browser-supplied titles and prices remain untrusted. Internal QA may run with minimal unpublished/unpaid test records under the repository rules; push and production release still require separate approval.

- 2026-11-16 local follow-up: real customer login, test-store connection, reuse of the existing B20A draft, mapped-product listing and persisted history were verified through an approved official HTTPS preview. TLS metadata is restored before session/same-origin checks only for the official development proxy, and the signed loopback bridge remains development-only. The test-store restriction is visible before sign-in. External customer-shop OAuth and actual order/fulfillment operations remain unavailable; no production deployment.

- 2026-11-16 local workspace addition: product Dropshipping mode and the customer account menu link to a localized private workspace. Customer identity, restricted login returns, signed loopback requests, encrypted test-store connections, CAS task storage, draft import history and recovery are implemented. Two private SHOP definitions and the local service address are configured; a signed read-only check returned successfully. Actual customer-login/import end-to-end verification remains pending. Order eligibility is tested in code; actual procurement/fulfillment, external shop OAuth, tier pricing and private attachments remain unavailable. No push or production deployment.

- 2026-11-16 test-store addition: independent Shopify development app and recoverable draft importer. One real B20A draft with two variants/two READY images was imported and verified in the free test shop; repeats reuse the same ID. Private mappings use app-owned fields/metaobjects; no source-product changes, channel publication, stock quantities or orders. This server tool does not yet provide website customer-shop connections or order/fulfillment synchronization.
- 2026-11-16 local addition: **Estimate shipping** below wholesale purchasing, address/region selection and Shopify fixed-rate estimates for the chosen SKU/quantity. The entry was renamed from More Shipping Options to describe its actual action, with Japanese/German translations. Estimates use separate carts, preserve the shopper's cart, clear on input changes and expose no cart/address identifiers. Real USD 12/18 rates and the configured free-shipping threshold were read back; no order or notification was created.
- 2026-11-16 local addition: Bulk Buy beside product options, localized paginated variants, independent quantities/subtotals and one multi-line Shopify cart action. Server validation rejects duplicate/invalid lines and strips client prices; uncertain writes are not automatically retried. The full three-mode plan is approved; automatic tier prices, private inquiry attachments and the merchant dropshipping service remain in development.
- Work in progress: three product purchase modes, customization steps and a one-item standard sample cart action. Bulk buying and fixed-rate shipping estimates are implemented locally. Actual tier pricing, file attachments and a separate dropshipping management system remain incomplete. Current dropshipping inquiry is an interim local draft, not a completed integration. See the [full flow plan](docs/plans/2026-11-13-reviews-b2b-integration.md#三模式完整流程方案).

- Quote entry moved beside the unit price with a visible outlined button; quantity tiers follow the price. Inquiry layout now uses a product summary, service selector, required requirements, paired contact fields with required email and phone/WhatsApp, optional sample link/destination, and persistent cancel/submit actions. Attachments use email because the app's public Headless contract provides no upload endpoint.
- Reviews retain the details navigation/image-section placement, with a compact count heading, clear write button and native radio star selection. See [updated layout QA](docs/qa/2026-11-13-business-layout.md).
- Customerssay product rating link below the title, published reviews after detail images, rating filters/pagination, and a review form with optional photos. Real zero-review and unavailable states are distinct; Product schema includes only actual published ratings.
- Sectionly B2B online quote dialog shared by the first-screen, Wholesale, OEM and ODM buttons. Carries current SKU and quantity, supports additional variants, reads current MOQ/fields, checks ownership, and preserves an immutable request on retry.
- English, Japanese and German UI, mobile layout and modal keyboard navigation. Server credentials, CSRF and private submission data stay out of public product HTML.
- Local read-only app integration verified. Real review/photo submissions, inquiries/draft orders/notifications, production credentials, push and deployment remain unverified or unauthorized. See [QA](docs/qa/2026-11-13-reviews-b2b-integration.md).

# SeineShop update — 2026-11-01

This release replaces the starter storefront with the current SeineShop headless shopping experience. All existing application source and assets are included; credentials, dependencies, compiled output, deployment logs and private procurement archives are excluded.

## Storefront and navigation

- Fresh green visual system, responsive header and footer, category mega menu with consistent icons.
- Uppercase initial in the header wordmark and original shopping-bag favicon with an uppercase S.
- Shared header/footer country, language and currency selector, flags, responsive modal and unique accessible field IDs.
- English, Japanese and German storefront routes. Market currency uses Shopify data; no manual frontend exchange rates.

## Products and catalog

- Image gallery, variant selection, quantity controls, current-price totals, Shopify buy-now flow, payment marks and sticky purchase bar.
- Shared wholesale quantity tiers, quote requests, OEM/ODM requirements and Steven contact entry points.
- Product descriptions split into readable paragraphs; imported definition-list attributes merged into grouped specification tables, retaining fallback rich content.
- Best-seller collection and configurable filtering/sorting, grid/list modes and pagination connected to Shopify catalog data.

## Search and shopping cart

- Global predictive search with debounce, images/prices and localized URLs. The header adds a category picker, quick searches, scoped collection results and merchandise navigation with empty-state pages until matching collections have products.
- Local header navigation update: icon panels, browser-side image matching, shared device wishlist, distinct catalog presentations and help destinations. The follow-up aligns desktop overflow, scroll-direction header visibility, search panel placement, and trending/ranking result controls. See [header navigation QA](docs/qa/2026-11-25-header-navigation.md) for test evidence and gaps; not yet released to production.
- Search result filtering and sorting through native Storefront capabilities and Search & Discovery configuration.
- Redesigned 520px desktop cart drawer and full-width mobile layout, product cards, compact quantity controls, remove links and clear subtotal/checkout actions.
- Discount and gift-card inputs in collapsible panels; invalid discount feedback and a useful empty-cart state. No invented free-shipping thresholds or promotions.

## Editorial and SEO

- Reusable editorial template with article navigation, comparison sections, product cards, structured article metadata and related links.
- Shared title/description output, commerce-focused homepage and category metadata, readable product snippets and localized homepage text.
- Canonical/hreflang links, social metadata, JSON-LD and noindex rules for utility/filter views.
- Standard XML sitemap index/shards without XSLT dependency, plus a separate human-readable sitemap management view.
- Explicit index homepage route prevents injected framework default metadata; localized homepage aliases remain available.
- Global GA4 measurement ID updated to G-BKLZMJ9EP7.

## Validation and boundaries

- Production builds, source-exposure audits, checkout/market/SEO/sitemap tests and targeted lint checks are part of release verification.
- Browser checks covered desktop/mobile product tables and cart, quantity/amount changes, empty cart, invalid discount feedback, and checkout link generation. No payment was submitted.
- Live verification checked homepage, Japanese homepage, collection, product, cart and search metadata, including utility noindex behavior.
- Packaging verification found a missing Best Sellers menu translation; Japanese/German entries were added without changing pricing or checkout behavior.
- Some Shopify Toolkit isolated validations report pre-existing JavaScript/JSDoc and DOM iterable typing limitations. These are distinct from the passing application build and targeted lint checks.
- This repository contains code, not a backup of Shopify products/orders/settings. Shopify configuration and actual inventory/fulfillment remain external.

## Published — order tracking (2026-11-12)

- Added localized `/order-tracking` with official 17TRACK results, validation, delayed loading, retry and external fallback.
- Added support/footer entry points, page metadata and sitemap discovery.
- Verified 48 tests, lint, code generation, production build and source exposure audit. Local browser checks cover desktop/mobile, Japanese and provider Not Found response using its public sample number. Published to Production as `17a5b3d` after explicit approval; live tracking, localized metadata, sitemap and cart display verified. No Git push.

- Tracking URL updated to `/page/order-tracking` with localized 301 redirects from prior routes; links, canonical metadata and sitemap synchronized and verified in production (2026-11-12).

# 搜索商品卡及分类落点续改（2026-12-01，已发布 Production）

- 搜索商品结果复用集合增强卡：选色、Quick View、真实数量规则及加购；详情链接同时保留搜索追踪参数与当前选项。首屏查询不扩大，完整规格按需加载；文章、页面结果及搜索筛选/分页保持。
- 大类页面补既有子类与已发布系列的分组入口，iPhone 家族可直达现有系列。没有商品且没有筛选时显示真实空态和浏览入口，不再提供原地清除按钮；筛选无结果仍可清除。
- 不修改后台集合成员、不编造商品，不代表空集合已补货或全站1:1完成。新品暂停，配色沿用本站。

- 经本轮明确授权，b91448a已推送并部署Production；官方CLI构建上传及routable验证成功。正式英日德搜索/分类代表页200、UTF-8/canonical正确，空父类保持noindex且不入集合sitemap。浏览器发布后复验另记原导航QA，不代表全站完成。

## 购物车入口与预览详情续改（2026-12-01，本机候选，未发布）

- 页头迷你购物车商品链接保留实际行规格，不再落到默认颜色。
- 抽屉增加同语言完整购物车入口；日德语配送税费提示补齐。
- 仅Quick View详情出口改新标签，保留规格和搜索追踪；普通卡片与购物车主链接不变。
- 父级成员审计工具仅公开只读，报告不代表正式父类成员审核；不改商品、价格、渠道或配置。

- 页头购物车图标改同语言完整购物车直达，保留hover迷你车及加购抽屉反馈；收藏空态GET INSPIRED回同语言首页，日德安全结账提示补齐。

- 商品详情购买区域增加Add to Wishlist，与现有商品handle级设备收藏、页头计数及收藏页共用状态；规格切换保留，三语按钮及选中状态可访问，不增加后台或跨设备承诺。

- 2026-12-02博客样式续修：五个实际博客页面通过路由links在SSR head声明共享Journal CSS，不再仅靠组件客户端sideeffect注入；既有nonce/hydration告警仍单列，未扩大本轮修复。
