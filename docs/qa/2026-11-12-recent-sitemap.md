# 近期 URL 的生产 sitemap 核对（2026-11-12）

## 同日 1688 候选上架验收

### 当前结果（2026-12-22，本轮继续处理）

- 本批 22 款候选中已有 18 款 ACTIVE 并发布到既有 Hydrogen 渠道，共 2,919 个真实 SKU、461 张经目视审核的合格媒体。其余 4 款未发现明确出口支持依据，保留标题声明和原属性，不冒充已确认或发布。尚未完成的候选详情图也不冒充已审核。下方较早的三款计数为历史过程。
- 新增 15 款共 2,293 个 SKU、358 张合格媒体，逐个分页读回 SKU、选项、价格、来源库存快照、主图及单色图库。来源 166 个未导入规格逐项注明中文图片、角色权利或不明确机型等原因；连同前三款 42 个排除规格，共 208 项。本轮完整范围是 3,127 个来源 SKU，导入 2,919 个，未复制共壳库存。
- 中文及水印图片全部排除。尼龙挂绳的 78 个来源规格中，18 个有精确匹配的合格原图；其余 60 个因只有中文标注图或颜色未定义而暂缓。没有裁去中文冒充原始合格图，没有把另一颜色图片配给缺图规格。认证、工厂及库存照片未作为公开商品图。
- 所有常规价格使用已批准的固定汇率和单次倍率，逐 SKU 单件价等于首档价。不同套装的规格价没有编成数量阶梯。混批和跨规格共享阶梯仍按证据原数保留，未知值未改成确认。未联系商家、下单或修改全店结账。
- 修正已发布钱包款日德正文错误限定 Google Pixel 的文字，使用与实际原生选型一致的描述，并读回逐键相符。挂绳的固定规格标题按 Style、Color 追加，不虚构 Model。公开内容校验扩展到 SEO、译文、图片 alt 与逐 SKU 公开参数。
- 原始功能、公司、链接、采购原价、MOQ、阶梯、库存、税运与交期保持私有。复查 26 个来源及认证相关定义均为 Storefront NONE，未改字段定义。新增商品真实首次渠道发布时间均有读回证据。猫咪拉链款的 REACH/SGS 图片宣传已记为未核实，未取得可核验证书。挂绳证书图含已过期体系证书及其他公司的其他产品 CE 材料，受限保存原件和 SHA-256，不用于公开资质标签。
- 固定规格路由现已覆盖本批全部 2,919 个已发布 SKU，保留最初 22 条已上线地址。其余 2,897 条固定规格地址仍是本地代码，尚待本次 push 和 Production 部署授权。未给未上线试拟地址建立 301。canonical/hreflang 仍使用同语言 SPU 主地址，sitemap 仅收录主地址。
- 正式站 18 个英文主页面均为 200 且 canonical 自指，无检出来源信息泄漏。正式总图和全部 12 个商品子图已解析，共 2,496 个条目，本批三语 54 个主地址各出现一次，规格条目为 0。动态地图生成源随商品发布已更新，无需人工伪造 lastmod。未提交 GSC 或声称已索引。
- 新鲜全量 751/751 测试通过，lint 0 错误及 3 条既有警告，codegen、build、集合筛选和构建来源审计通过。89 个本机规格页面覆盖 18 款、英文切色及日德样本，均为 200，H1 对应完整原生选项，SKU 和同语言 canonical 正确，无检出来源泄漏。浏览器实际切换挂绳 Adjustable 150 cm 到 Wrist 后 URL、H1、选中项和图库同步，规格按钮没有商品图片，390px 无横向溢出。既有 nonce/hydration 错误仍可复现，未列为本轮已修复。
- 受限证据复用 Git 忽略、权限 0600 的 `.cache/tooling/`。本轮汇总为 `japan-batch-final-summary.json`，逐 SKU ID 为 `japan-final-*-complete.json`，完整写入断点为 `listing-*-journal.json`，写入前及译文备份为 `japan-final-*-before-result.json`，逐图原文及排除证据为 `images-*-index.json` 与 manifest，暂缓项为 `japan-batch-held.json`，网页与地图验收为 `japan-batch-pages.json`、`japan-batch-production.json`。前三款完整逐 SKU 记录继续使用 `extension-*-final.json`。采购资料不提交 Git、不进入构建。

| 商品主页面 | Product ID | SKU 数 | 合格图片数 |
| --- | --- | ---: | ---: |
| [geometric-nine-card-wallet-case](https://www.seineshop.com/products/geometric-nine-card-wallet-case) | `9950565957891` | 114 | 38 |
| [linear-embossed-folio-wallet-case](https://www.seineshop.com/products/linear-embossed-folio-wallet-case) | `9950577066243` | 136 | 31 |
| [cat-tree-embossed-folio-wallet-case](https://www.seineshop.com/products/cat-tree-embossed-folio-wallet-case) | `9950592008451` | 376 | 34 |
| [multiknot-crossbody-phone-strap](https://www.seineshop.com/products/multiknot-crossbody-phone-strap) | `9954897821955` | 4 | 10 |
| [wide-woven-crossbody-phone-strap](https://www.seineshop.com/products/wide-woven-crossbody-phone-strap) | `9954899558659` | 4 | 6 |
| [printed-ribbon-beaded-phone-wrist-strap](https://www.seineshop.com/products/printed-ribbon-beaded-phone-wrist-strap) | `9954900771075` | 13 | 28 |
| [three-card-plain-wallet-phone-case](https://www.seineshop.com/products/three-card-plain-wallet-phone-case) | `9954953953539` | 306 | 49 |
| [pebbled-wallet-stand-phone-case](https://www.seineshop.com/products/pebbled-wallet-stand-phone-case) | `9954954510595` | 42 | 20 |
| [soft-touch-plain-wallet-phone-case](https://www.seineshop.com/products/soft-touch-plain-wallet-phone-case) | `9954987475203` | 360 | 41 |
| [floral-tassel-wallet-phone-case](https://www.seineshop.com/products/floral-tassel-wallet-phone-case) | `9955023028483` | 180 | 31 |
| [cat-zip-wallet-crossbody-phone-case](https://www.seineshop.com/products/cat-zip-wallet-crossbody-phone-case) | `9955024666883` | 260 | 29 |
| [burgundy-modular-phone-strap](https://www.seineshop.com/products/burgundy-modular-phone-strap) | `9955003957507` | 4 | 14 |
| [iridescent-floral-wallet-phone-case](https://www.seineshop.com/products/iridescent-floral-wallet-phone-case) | `9955030925571` | 360 | 16 |
| [paw-print-wallet-phone-case](https://www.seineshop.com/products/paw-print-wallet-phone-case) | `9955033645315` | 310 | 14 |
| [embroidered-denim-wallet-phone-case](https://www.seineshop.com/products/embroidered-denim-wallet-phone-case) | `9955036037379` | 80 | 26 |
| [small-floral-crossbody-wallet-phone-case](https://www.seineshop.com/products/small-floral-crossbody-wallet-phone-case) | `9955039281411` | 280 | 38 |
| [zip-wallet-crossbody-phone-case](https://www.seineshop.com/products/zip-wallet-crossbody-phone-case) | `9955041509635` | 72 | 14 |
| [adjustable-nylon-crossbody-phone-strap](https://www.seineshop.com/products/adjustable-nylon-crossbody-phone-strap) | `9955073786115` | 18 | 22 |

以下保留同一任务历史，当前状态以本节当前结果为准。

- 用户已批准本轮 22 款候选上架，并明确本轮及以后按固定 1 USD = 7 CNY。规则并入商品规范，新增只读 `scripts/check-sourcing-listing.mjs`，复用既有精确小数乘法，逐档只乘一次 2.5、除以 7、按美分向上取整。规格价格区间不转换成数量阶梯。
- 两组验收测试合计 26/26 通过，`git diff --check` 通过。lint 为 0 错误及 3 条既有 console 警告。程序通过不代表候选已逐款通过或上线。
- 连接历史与当前状态分开。此前两次官方 CLI 授权回调超时；用户再次确认 Authentication succeeded 后，本次 CLI 成功退出并真实读回目标店铺、USD 和所需读写权限。未改 `.env`、未使用其他应用凭据。三款已 ACTIVE 并发布到既有 Hydrogen 渠道，后续只读再核对均为已发布。未更改全店结账配置。
- 22 款原详情文本已按低频保存，包含原始响应、SHA-256、详情 HTML 和图片 URL。主图库旧审核与详情图库分开记录，尚未逐张完成详情图审核，不把保存 URL 说成图片已审核或已上传。宽版挂绳已补齐全部 13 个真实来源 SKU，角色图案排除；另四款复测仍缺明确出口属性，保留标题声明与缺口，未伪造确认结果。
- 原始资料仅在本副本 Git 忽略、权限 0600 的 `.cache/tooling/japan-source-descriptions.json`、`japan-selection-strap-full.json`、`japan-export-recheck*.json`。`japan-listing-preflight.json` 是写入前历史试算，其未授权、未写入标记已过时。当前写入结果以 `listing-*-journal.json` 和 `listing-*-readback-result.json` 为准。客户端业务日期为 2026-12-22，主机时钟不同，未把主机时间冒充采集业务日期。
- 全店 11,143 条商品已完成来源去重，22 个候选未匹配到既有 source_urls。现有来源及认证字段类型兼容、Storefront NONE，未更改字段定义。恢复后使用 HTTP/1.1 重新 fetch 成功，HEAD 与 origin/main 均为 `f9b921d`。该条为最初写入时的状态，后续生产版本见本节发布记录。
- 已发布几何九卡钱包壳 `9950565957891`（6 SKU、38 图）、线条压纹钱包壳 `9950577066243`（8 SKU、31 图）、猫树压花钱包壳 `9950592008451`（8 SKU、34 图）。逐 SKU 价格、库存、图片、原生选项及私有字段读回相符，英日德文案已写入。采购原始 MOQ 与消费者首档单件价分别保存。照片按设计展示，开孔未独立实测，不宣传无证据性能。
- 本地增量登记三款 22 个固定规格地址，并显式启用原生机型与颜色标题联动。未改旧商品登记或 SKU，没有对未上线试拟地址建 301。规格 canonical 与 hreflang 继续指向同语言主地址，sitemap 只收录已发布主地址。正式规格路径须待本次代码批准部署后验收。
- 首次渠道发布时间直接保存 Shopify 返回的真实事件值。客户端业务日期为 2026-12-22，主机与平台事件时钟不同，原值保留，不伪改成客户端日期。
- 本轮 743/743 全量测试、lint（0 错误、3 条既有警告）、codegen、build、集合筛选与构建来源暴露审计全部通过。66 个本机三语规格地址均为 200，标题对应原生型号颜色。浏览器 Pixel 10a 深绿切红时固定网址、标题、SKU 和图库对应，390px 下无横向溢出。原有 nonce/hydration 警告仍存在。
- 正式三款英日德共 9 个主页面均 200、canonical 自指、UTF-8 正常，未检出来源链接与供应商身份。正式 12 个商品子图逐一解析，每款仅英日德各一个主地址，无规格地址。动态生成源随 Shopify 发布自动更新。受限证据为 japan-production-check.json 与 japan-local-routes.json。
- 用户明确批准本次 13 文件推送及生产发布，提交 `2c9178b8ec0a136fca259d66c0805b9750589963` 已推送到 origin/main，并再次 fetch 读回两者一致。官方 CLI 已完成构建、上传及 routability 验证，部署 `5557161`。正式规格页引用 entry.client-Dxra1JWF.js 与 root-h-CP_LHd.js。原 22 个规格的三语共 66 个正式地址已全部核验通过，标题、SKU 和 canonical 相符。后续补记不包含在已批准推送中。

- 用户纠正后，原单机型限制已从当前规则移除。原位追加三款完整明确规格，九卡 114 SKU／19 型号组／6 色，线条 136 SKU／17 型号组／8 色，猫树 376 SKU／47 型号组／8 色。保留既有商品及 22 个变体 ID，旧价格、库存、选项和图片逐项比对不变。未重建商品，未改其他商品或全店结账。
- 来源共 668 SKU，已导入 626，暂缓 42。三款“其他型号咨询／备注”分别 6／8／8；九卡和线条含异常 Pixel 5 XL 标签分别 6／8；九卡另 6 个组合型号名称被截断。逐 source SKU 原文和原因只在私有字段及受限证据，不进入公开资源。来源共壳维持原一个组合型号、一个 SKU 及其数量。
- 新工具 `scripts/extend-sourcing-listing.mjs` 默认 dry-run，写入前备份，按缺失 SKU 增量创建，分页读回每个变体。采购条款及原文写入既有私有分段，compareDigest 防覆盖。完整快照已按 SHA-256 还原相符，626 个逐 SKU 来源映射、库存、技术字段及颜色图库全部核验。证据为 Git 忽略、0600 的 extension-*-before.json、extension-*-final.json 和 japan-extension-evidence-readback.json。
- 本地登记 626 个固定规格地址，新增 604 个，原 22 个网址字符串保持不变。明确采用完整原生型号组，不生成拆开的机型别名。单型号仍显示 Model。详情通过完整 optionValues 与 adjacentVariants 展示，已在浏览器确认猫树 47 型号、8 色全部可达，不受 250 变体预览上限影响。切至 Samsung Galaxy S24 / Galaxy S25 时 H1、页面标题、SKU 和 URL 对应同一共壳规格，随后由薄荷绿切至红色，仍选中该组合机型，URL 和标题更新为 Red，图库从 3 张切为红色 4 张，390px 无横向溢出。照片仅说明款式颜色，未独立实测全部开孔。
- 本轮 745/745 测试通过，lint 0 错误及 3 条既有警告，codegen、build、集合筛选、构建来源暴露审计通过。89 个本机页面覆盖全部 83 个型号组并含 6 个日德样本，均 200、H1 对应原生型号颜色、SKU 正确、canonical 指向同语言主地址、无检出来源泄露。浏览器仍复现既有 nonce/hydration 错误，本轮未修复。新路由代码尚未推送或生产部署，正式新规格网址与生产 sitemap 复验仍待本次批准后执行。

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
- C 款黑色组合规格的地址为 `/products/geometric-wallet-stand-case-for-iphone-18-pro-17-pro-black-ss-w02-bk-02`。17 Pro 和 18 Pro 分类入口指向同一地址、变体及 SKU。商品选型保持一个共壳选项，不提供拆分机型按钮。用户随后指出商品尚未上线，已按其明确要求移除试拟的单机型及旧组合别名，不设置 301。最初保留跳转的本地提交 `4f7082b` 已由本轮修正替代，仅留本地历史，未推送或部署。核对全表共排除 125 个与最终地址不同的试拟地址，A 款登记内容逐字节未变。
- 服务端真实路由测试覆盖当前规格、切色链接和加购变体，并验证试拟别名在英文、日文、德文请求下返回 404，且不带重定向目标。实际 SiteSeo 组件渲染验证英文、日文、德文每页只有一个 canonical，指向对应语言的 SPU 主地址。规格地址不入 sitemap，已发布商品主地址沿用动态地图生成源。生产复验结果见下方。
- 本轮在既有工作副本合并远程 `9efa89c`，保留原有图库验收文档。Node 24.24.0 下本轮修正后全量 718 项测试通过。lint 零错误、3 条既有警告。codegen、build、集合筛选和构建来源暴露审计通过。构建仍提示既有分析文件缺失，不影响构建退出结果。
- 前轮后台只读核验已确认店铺身份，C 款为 DRAFT，50 张媒体、160 个变体，正式价格与可售库存均为零。A 款仍是 DRAFT，0 张媒体、78 个变体。未改价格、库存、机型参数或原始来源记录。
- 按用户明确批准，修正版整理为单独提交 `9a11ed4` 并普通推送至 `origin/main`。错误候选未上传。后续按用户明确要求清理其本地分支引用、两条本地提交和仅属于错误候选的松散对象，保留修正版及采购证据。已核对 31 个远程分支及标签引用均不包含被清理的提交。Oxygen Production 部署成功。正式首页静态资源与构建产物一致，德语首页由专用浏览器读回正确 canonical 和 UTF-8 排版。构建来源暴露审计在部署后通过。
- 正式英、日、德共 15 次路径抽查均为 404，无 Location 和 canonical。其中包括 C 款主地址、黑色最终组合地址、两个试拟单机型地址及一个试拟旧组合地址。正式产品 sitemap 有 12 张，2,436 个不重复产品地址，均为 UTF-8，未包含 C 款。后台在部署后确认 C 款和 A 款均为草稿，没有发布渠道。上述结果为代码部署后、商品发布前的历史验收。


#### C 款 Shopify 渠道发布验收

- 按用户明确要求将商品 `9925120426243` 设为 ACTIVE，仅发布到 Hydrogen 渠道 `216530551043`。Shopify 原生渠道发布时间为 2026-12-22 16:02:45 北京时间。发布前后逐项比较 160 个变体，价格、库存、SKU 和图片值未变。未建立与原生时间重复的字段。
- 发布后首次抽查部分地址仍返回 404，复测 18 项全部符合预期。三个语言的商品主地址和黑、蓝规格共九项返回 200，均有对应语言的商品主地址 canonical。三个试拟别名在三个语言下共九项返回 404，无跳转。
- 专用浏览器验证黑色 `SS-W02-BK-02` 切到蓝色 `SS-W02-BL-02` 时网址、图片和 SKU 一起更新，canonical 维持商品主地址。页面显示 $0.00 和售罄，购买按钮禁用。未进行加购或结账。开孔兼容性仍未独立实测。
- 发布验收时，12 个正式商品 sitemap 子图只包含 C 款三个语言的商品主地址，当时未提交 Google 收录请求。报告保存在受限缓存 `.cache/tooling/c-release-http.json`。
- 2026-12-22 北京时间复核：C 款主地址分别在英、日、德 `products-4.xml` 分片。GSC 读取主 sitemap 的记录显示 2026-11-12 提交、2026-12-16 上次读取，状态成功。未重复提交主 sitemap。
- GSC 网址检查显示英文主地址未收录，Google 无法识别该网址。为该主地址请求编入索引两次，均收到 GSC 提示“提交您的索引编制请求时出现了问题。请稍后重试。”未确认请求入队，也未请求收录规格地址。
- 英文首页从 New Arrivals 点击商品卡片一次即可打开主商品页。商品页 Request a quote 打开询价表单，默认带入当前规格，初始化接口返回 200，Submit inquiry 按钮已启用。未提交测试询价，未核验本款询价入库。
- 2026-12-22 北京时间，此轮获准按当天人民币中间价换算并四舍五入至整数美元，三个档位均为 USD 4。只更新 C 款 160 个 SKU 的 Shopify 基础售价和私有采购摘要。读回逐 SKU 核对售价、原库存及销售策略，未设置数量折扣。生产美国会话初次读到旧价，复测主链接及黑、蓝规格均显示 $4.00、售罄，未出现采购摘要字段或来源链接。英文商品子地图主链接及更新后的 lastmod 已核。未重发代码或变更网址。
- 2026-12-22 北京时间，用户授权使用已采集库存，逐一将 C 款 160 个来源 SKU 对应到 160 个 Shopify 变体及其原线上履约地点。采用并发校验写入，读回逐项核对，售价及库存策略不变。公开主链接及黑、蓝规格复验显示可订购及可加购，未生成购物车或订单。现有店面凭据可读可售状态，但访问商品库存数量返回权限错误。现有页面未显示逐 SKU 库存件数，未调整权限或结账规则。
- 2026-12-22 北京时间，按用户改定的规则在美元基础上向上取整到美分，复核 160 个基础售价一致，库存与库存策略未变。保留原有描述并追加公开档位说明，后两档通过询价确认，无自动折扣。英、德、日主地址及黑蓝规格验证显示三个档位，未出现私有来源资料。三语商品 sitemap 继续仅含主地址，HTTP 200 且 lastmod 已更新。德语和日语商品正文无旧翻译，当前凭据缺少翻译写入权限，沿用英文，未改权限。


## 2026-12-22 阶梯价与规格按钮

- 范围仅为商品购买区展示和相应测试。复用现有工作副本及公开描述报价，不增加后台字段定义，不读取私有来源数据，不更改原生价格、库存、渠道或结账配置。来源布局核对了既有参考站商品页及从其首页进入的手机壳页。实际颜色选项包含 48px 缩略图，本站按用户明确要求使用纯文字颜色与机型按钮，保留图库。
- C 款购买区显示 1–499 件 US$4.48、500–9,999 件 US$4.29、10,000 件起 US$3.73。前台严格解析完整公开报价区块，格式不兼容或范围错误时退回原生价格区。原功能描述及详情底部报价保留，三档价格没有在业务代码中硬编码。
- 批量按钮打开当前 SKU 询价并带入该档起始数量，不修改加购数量或自动提供结账折扣。Chrome for Testing 实测蓝色 SS-W02-BL-02 的 10,000 件询价已预填 10000，购物车数量输入仍为 1，没有提交询价或订单。
- 已实测黑色切蓝色、蓝色切 iPhone 17，URL、SKU、选中值、颜色主图对应，选项内图片为零。三语新价格标签均正确，明确保留 USD。1380px 桌面和 390px 移动视口无横向溢出。顺带修正相同图片在原生与补充引用中重复显示，以及评价与询价组件同级 key 重复。
- 本轮 725 项测试全部通过，lint 无错误，保留原有 3 条 console 警告。codegen、build、集合筛选和构建来源暴露审计通过。构建仍有原有 Router、envFile 和分析摘要缺失提示。浏览器仍可见既有 nonce/hydration 警告，未声称全站控制台无错误。
- 未更改 URL 注册、canonical、hreflang 或 sitemap 生成源。浏览器英德 canonical 仍指向同语言商品主地址。localhost 的 sitemap 返回空索引属于预览禁止索引门控，未将它当作生产地图验证。全量 sitemap 测试通过，生产发布后仍须复验实际页面及商品子图。未提交 GSC、未 push、未部署。
- 本机预览为 http://localhost:3094/products/geometric-wallet-stand-case-for-iphone 。用户可审核预览，生产发布需要本次明确授权。验证日志保留在受限且 Git 忽略的 .cache/tooling/c-tier-ui-*，截图通过浏览器直接展示，文件保存被浏览器工具路径限制拒绝，未绕过。


### 同日截图对齐修订

- 最新续令取代本节原先的纯文字颜色方案。已在专用浏览器访问参考站的手机壳页，截图圈注 1 阶梯价、2 颜色、3 机型，对照本站改前截图。参照页具体地址仅留在本机受限核对记录，实测阶梯卡 55px、数量 12px/15px、价格 14px/18px、间距 6px，颜色框 48px、内部图片 40px，机型按钮 32px、水平内距 12px、圆角 4px、间距 8px。颜色选中橙框、机型选中橙色轮廓按实测复现，界面字体采用同一系统字体栈。没有复制来源价格、优惠或服务承诺。
- 本站三档改为 1+、500+、10,000+ 紧凑横排，保留 USD 及真实的单 SKU 询价说明。机型置于颜色前，仅显示真实支持的 Apple 品牌选项。32 组机型可展开和收起，长文本保留完整 title 与可访问名称，末尾共壳规格直接访问会展开并显示选中项。两档批量价仍打开询价并预填档位数量，未改结账折扣或基础价格。
- 取消 Selected option / All photos 入口。当前颜色主图、缩略图、放大图和详情区图片使用同一已登记颜色图库。五色逐一浏览器实测为棕 13、黑 8、蓝 10、红 9、紫 10，各图片 alt 与所选颜色相符，颜色 URL 和 SKU 对应。后台 50 张媒体未删除，也未重新写入 Shopify。
- 桌面实测控件尺寸与上列一致，390px 移动端颜色框同为 48px，五色可在一行显示，页面无横向溢出。机型展开后共 32 个选项，末尾共壳规格直接访问正常，图库保留棕色 13 张。英德日新标签已核对，开发服务器重启后新增翻译正确显示。开发热更新期间出现一次 AsideProvider 上下文错误，完整重新加载后恢复，既有 nonce/hydration 警告仍未处理，不宣称全站零错误。
- 新增真实 ProductForm 服务端渲染测试，验证机型在颜色前、机型无商品图、颜色仅有对应缩略图和正确链接，另测三语单一图库和详情图不混色。730 项测试通过，lint 仍为 0 错误及原有 3 警告，codegen、build、集合筛选及构建来源审计通过。最终字体栈修订后已完整重跑同一套检查，730 项通过且来源审计通过。
- 沿用本节 sitemap 与 URL 边界，未新增 URL 或修改 lastmod。截图直接在聊天展示，未绕过浏览器工具对截图文件路径的限制。保留本机预览标签供审核，任务中新开的参考页收尾关闭。此修订未推送或部署，旧提交 c3d8e57 的待审批范围须按新候选重新列明。

### 同日生产发布验收

- 用户明确批准本轮推送与生产发布。`c3d8e57`、`d78bbd6` 已普通快进推送到 `origin/main`，独立 fetch 读回最终完整哈希 `d78bbd6caccd54786cc861d3ad70211f4ffa6f01`。从最新远程 main 的干净 detached 检出部署，未修改主目录或其他任务。
- 发布前重新执行全量测试 730/730、lint（0 错误、3 条既有警告）、codegen、build、集合筛选和构建来源暴露审计，全部通过。官方 CLI 确认 Production / production / main，完成构建、上传及 routability 验证，退出 0。Oxygen 为 `5510982`，线上首页反复读回 `entry.client-C3x5vRqG.js` 和 `root-CR1Iqup5.js`，与构建一致。部署后再次 fetch，main 未变。
- 正式蓝色组合地址显示三档 US$4.48 / US$4.29 / US$3.73，图库 10 张，颜色框 48×48px，机型按钮高 32px，阶梯卡高 55px。点击黑色后 URL、SKU SS-W02-BK-02、黑色 8 张图库对应，旧双入口消失。点击 10,000 档打开黑色当前 SKU 询价并预填 10000，普通数量仍为 1，未提交询价或订单。桌面截图已在聊天展示。
- 英德日规格页面可达，canonical 分别指向同语言 C 款主地址。德语和日语新机型、颜色标题显示正确，日文阶梯与询价说明正确。390px 英德日页面均无横向溢出。日德原商品正文缺译仍保留，不宣称全页完成翻译。
- 正式 /sitemap.xml 可解析，共 30 个分片，其中 12 个商品子图均读取解析。C 款只出现英德日 3 个商品主地址，没有 ss-w02 规格地址。未更改地图源或伪造 lastmod，未额外提交 GSC。robots.txt、llms.txt、agents.md 均为 200，实际 Content-Type 明确 charset=utf-8，浏览器读取日文正常、无替换字符。
- 正式浏览器仍可见本轮前已存在的 React hydration 418/423 错误，界面恢复后本轮颜色切换和询价预填可操作。另出现一条资源 404，具体资源尚未定位，不宣称控制台零错误。库存、基础价、后台商品和结账配置未改。新建线上验收标签已关闭，既有本机审核标签保留。受限采集证据和配置仍在原位置，本轮副本因包含必要私有记录与本地发布验收补记而保留，未删除。
- 本节与项目状态为发布完成后补记，尚未进行第二次 Git 推送。

### 同日规格标题联动

- **生产补验**。用户本轮批准后，`f8a5889` 已推送到 main 并由官方 CLI 部署到 Production `5511248`，构建、上传和可路由验证成功。发布时重新运行 735 项测试、lint、codegen、集合筛选和构建来源暴露审计均通过。正式首页资源为 `entry.client-Cco6a8Cq.js` 和 `root-CHVGUVhE.js`，与本机构建一致。正式主地址、黑色 Pro Max、红色 Pro、德文红色 Pro、日文黑色 Pro Max 初始 HTML 返回 200，标题对应完整原生组合与颜色，主地址保留通用品名。12 个商品 sitemap 子图只列 C 款三语主地址。robots.txt、llms.txt、agents.md 响应明确 UTF-8，浏览器读取日文正常。390px 无横向溢出。原有 hydration 错误和日德品名缺译保留，此补记尚未二次推送。下方本地候选状态为发布前历史。
- 用户确认仅增加 C 款机型与颜色的标题联动。使用原生 selectedOptions 的完整 Model 和 Color，保留共壳组合及原品名的 Wrist Strap 功能用语，未从 URL 猜机型、未改 Shopify 后台标题。已登记规格地址的 H1、浏览器标题、分享标题与 Product JSON-LD 名称同步；商品主地址及其他商品保留通用或编辑标题。
- 本机初始 HTML 实测黑色 Pro Max 组合、红色 Pro 组合以及德日规格地址返回 200，H1、title 与所选组合对应，canonical 指向对应语言 SPU 主地址。主地址 H1 和 title 保持原值。URL、hreflang 与 sitemap 生成源均未变，预览 sitemap 继续受 noindex 门控而返回空索引，未伪造 lastmod，生产子图仍须发布后复验。
- 本轮全量 735 项测试通过，lint 为 0 错误与原有 3 警告，codegen、build、集合筛选、构建来源暴露审计通过。补充真实路由 loader 对完整机型、颜色标题及不改后台品名的断言后，9 项路由测试再次通过。
- 浏览器从黑色 Pro Max 组合切红色，再切 Pro 组合，URL、H1、浏览器及分享标题对应。390px 下页面 scrollWidth 与 innerWidth 均为 390，长标题无横向溢出。新增 loader 断言后完整重跑 735 项测试仍通过。既有日德商品品名缺译仍存在，标题当前沿用英文商品信息，不宣称已完成本地化。既有 nonce/hydration 警告未处理。新增标题功能尚未推送或部署，需针对本次候选另行批准。


### 同日三款引用商品替代核查

- 用户本轮明确授权已找到替代款写入、上传合格图片及上架。指环款原 Product `9764698849539` 返回空记录，原 SKU 搜索也无结果，保留只读证据后建立替代 Product `9932528091395`。原功能原文留在受限历史，未沿用无依据的 PC 材质或 iPhone 18 兼容描述。
- 已发布主地址为 [指环支架手机壳](https://www.seineshop.com/products/ring-kickstand-protective-iphone-case)。78 个实际 SKU、6 色、28 张媒体均已读回，库存逐采购 SKU 对齐。供应商规格表存在缺失组合，没有补成理论组合。主页面 200、canonical、自语言主地址、三档客户价格、当前颜色相册及启用的加购按钮已核对。未点击结账或创建订单。
- 来源链接、公司、常规阶梯报价、原币与汇率、数量门槛、库存、税运和交期条件、混批状态及采购与 Shopify 身份映射均保存到既有私有字段。图片审核排除厂房照片与含中文的证书展示图。证书原件仅保存在受限缓存，没有公开上传证书，也未宣称已通过认证。
- 原后台与写入前后证据在 Git 忽略且权限为 0600 的 `.cache/tooling/three-case-*`。以 `three-case-ring-final-readback.json` 和 `three-case-ring-image-audit.json` 为本轮读回与逐图入口。认证私有字段与来源字段仍为 Storefront NONE。混批与跨规格共享阶梯按各自证据独立记录。
- 本地新增 78 个固定规格地址和实际机型、颜色的标题联动。蓝色 17 Pro Max 地址实测选择 `SS-R03-BL-17PM`，Variant `50938808598787`，H1、title 和蓝色图库相符，canonical 指向 SPU 主地址。没有新增 iPhone 18 规格。旧已发布引用地址当前正式站仍 404，本地 301 指向替代款主地址并清除旧型号、颜色参数，保留语言和营销参数。尚未推送或部署，不把本地规格地址当作线上地址。
- 738 项测试、lint（0 错误和原有 3 警告）、构建、集合筛选和构建来源暴露审计通过。另执行 codegen 与本机旧地址 301 复验，见本轮受限日志。正式 `/sitemap.xml` 与全部 12 个商品子图均可解析，新款英文、日文、德文主地址各出现一次，未列入规格地址。生成源按已发布商品自动更新，无需手工伪造日期。
- 日德译文已准备，官方接口因缺少 `write_translations` 返回 ACCESS_DENIED。网页后台也进入 Shopify 二次验证，未重试验证或扩大凭据权限。前台当前回退英文。原有 hydration 缺口未在本轮修复。
- 磁吸款部分图片存在中文背景、中文宣传字及供应商水印，少数干净图片对应旧机型，且尚无准确旧商品链接可映射，未发布。菊花翻盖款尚无满足目标机型的替代，未发布。没有为补齐数量上传不合格图片或覆盖其他商品。

- 用户截图指出首页把不同机型逐 SKU 展开成相同颜色缩略图。正式页复现 100 个按钮，本地共享商品卡已按当前机型保留其他选项、每色一个按钮，C 款实测 Brown、Black、Blue、Red、Purple 共 5 个，无横向溢出。预览读取上限改为 250，保留 250 以上商品的详情入口；没有颜色选项时不展开规格图。23 项预览回归及 738 项全量测试通过，codegen、build、集合筛选和来源暴露检查通过，lint 保留 3 条原有警告。用户已批准本轮 main 推送和 Production 部署，规格路线与首页修正一同发布，Production `5512386` 已成功发布，提交 `f9b921d`。正式首页资源 `entry.client-CZ6JhX_j.js` 与 `root-BltE5GkH.js` 和构建一致，随后再次读取仍一致。首页实测 5 个颜色，Blue 选中后 SKU `SS-W02-BL-01`，桌面和 390px 均无横向溢出。蓝色指环规格 H1/title 正确，canonical 为主地址，仅两张蓝色图。德语旧引用 URL 实测 301，保留语言和营销参数，清除旧规格。旧 hydration 418/423 仍可复现。

- 生产批量只读核验 78/78 规格地址返回 200、对应 SKU 与主 canonical 均相符，证据 `.cache/tooling/three-case-production-routes.json`。12 个商品 sitemap 子图均解析通过，只含英日德各一个指环款主地址，不含其规格地址，证据 `three-case-production-sitemaps.json`。部署后再次获取远程发生网络错误，初次推送后已读回 HEAD 与 origin/main 均为 `f9b921d`，稍后线上资源仍为本轮版本；不能将缓存远程状态视为最新远程复核。发布验收补记暂为本地修改，未进行未经单次批准的第二次 push。受限采集证据仅在本副本，不能清理副本。
