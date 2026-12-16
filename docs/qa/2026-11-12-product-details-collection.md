# iPhone Duo 详情图库与集合页验收

<a id="page-alignment-20261215"></a>
## 本地逐页调整续验（2026-12-15，实施中）

- 用户已批准沿用现有模板，并明确保存的SKU阶梯须启用自动数量优惠；覆盖历史“暂不自动计价”决定。本轮仅接通原生真实quantityPriceBreaks／quantityRule的统一前台支持，**未映射私有来源档、未启用自动折扣**；后台安全验证待用户本人完成，不能算功能通过。
- Duo父／壳／保护类复用成熟机型模板：真实数量932／745／174、品牌facet、主题、排序及默认40（可60／80）分页，英日德UI／FAQ补译。低价排序、60件第二页、ABEEL13款以及日语子类父链已实测；13未分类不丢弃。全库日德商品原生正文缺译仍未通过。
- 购买区商品编号前置、长说明下移、说明／规格锚点提前；PDP／Quick View／Bulk Buy统一MOQ／步长／最大值、真实档价及精确十进制合计。B-20A普通价19×3与原生车57一致；Quick View3件57、Bulk Buy133+2件2565，后者未加购。真实门槛优惠／回档／币种及checkout最终金额仍待接通后验。
- 收藏页快捷按钮原错位被header遮挡，已补共用卡片容器并实点Quick View及Escape回焦；图片下载真实两图、保存与单图启动通过。独立估价车返回12／18固定运费，不等于按重量报价实施。
- 原始读写、历史生产发布记录保留在下方，不作今天新鲜证明。详细逐页判定、30URL SEO／GEO范围、失败返修和构建来源审计归[导航QA本轮模块](2026-11-25-header-navigation.md#page-alignment-20261215)。未push／Production，整批尚未交付。


2026-11-12，北京时间。消费者品牌为 Seine Shop；来源证据及后台导出仅存被忽略的 `.cache/catalog/iphone-duo-2026-11-12/`。

## 数据写入与全量读回

- 908 商品、3,643 SKU。所有 SKU 的 JSON 技术参数与逐页采集的 specifications 完全一致；变体级 `custom.technical_specifications` 已定义为 PUBLIC_READ。
- 908 商品详情页补采完成；另核对两组带 SKU 的场景图。等待真实 `src` 替换懒加载占位图，不用仍可能指向占位图的 currentSrc。
- 203 商品追加 2,099 张商品场景说明图，全部 READY。原有橱窗图保留。908 商品均写入 Storefront NONE 的 `custom.source_scene_images`；其中来源商家的经销授权书仅保存在私有记录，不冒充本站授权。
- 原有两个来源图片 404 的记录继续保留，未编造替代图片；本次新增图片无失败。
- 895 个空商品类型已补齐，合计手机壳 735、屏幕保护 127、镜头保护 40、背膜 5、手机包 1。13 个既有商品追加集合搜索标签，保留原有标签。779 商品补齐真实材质筛选值。
- 读回全部 3,643 SKU：售价与修改前相同，库存跟踪开启，可售数量仍为 100。

## 页面行为

- 商品图库连续读取 Shopify 分页，取消前 20 张限制；默认按 SKU 展示橱窗图，可切换全部照片；纵向缩略图、放大弹窗及下方详情说明图均保留。
- 色彩选项加入各自的商品缩略图。SKU 6601249069B 切换成功，10 张橱窗图；整款可查看 231 张图片。SKU 6601239816B 显示 Blue 参数及 14 张 B 规格专属场景图。
- 集合页使用分类入口、左侧筛选、排序标签、每页 24/40/60/80、网格/列表、可抓取分页链接；主导航新增 iPhone Duo。
- Shopify 未启用原生商品类型 facet；关键词搜索索引当时漏了 4 个已发布屏幕保护商品。因此分类浏览直接读取集合数据再筛选、分页，不依赖搜索索引；127 款按 80+47 分页验证通过。关键词搜索仍为限定 iPhone Duo 标签的 Shopify 搜索，搜索可见性受 Shopify 索引更新影响。
- SKU 参数、图片 alt、普通单价与结构化数据继续使用真实商品数据；采购来源、阶梯价、原始快照不进入前台。
- 390px 商品详情与集合页无横向溢出，集合为双列、筛选折叠。图片弹窗关闭按钮获得焦点，Escape 可关闭。未提交订单或发送询盘。

## 验证

45 项 Node 测试通过；lint 0 错误、2 项既有脚本 console 警告；codegen、build、集合筛选检查及构建来源暴露审计通过。既有 React Router future flag、envFile 弃用及 bundle analyzer 缺少 metafile 提示保留。

Shopify Toolkit 指定 Hydrogen 2026-04 运行；其组件校验返回没有可校验的 Polaris 组件，不能作为 Hydrogen 类型检查通过的证明。实际 GraphQL 使用项目 codegen，交互使用浏览器核验。本地开发有既有 hydration/缺少 PUBLIC_CHECKOUT_DOMAIN 的日志；等待 hydration 恢复后的变体、弹窗与分页交互通过，生产需独立复验。

本记录创建时页面改动仍为本地候选；生产发布结果以项目状态顶部及后续发布记录为准。GitHub 推送尚未授权，未执行 git push。

## Production 发布与复验

- 2026-11-12 使用项目 Shopify CLI 将提交 b444fcd 发布到 Production（production/main/www.seineshop.com），没有执行 git push、覆盖远程变量或启用认证绕过。
- 发布标识：`01m770yqrmdk52peqtkxqqxdzp-d7e83d6aec4307f1a21e`；CLI 验证 completed/routable，正式域名浏览器已显示新布局。
- 正式集合页显示 908 商品，主导航含 iPhone Duo；商品完整图库 231 张、SKU B 切换、21 张公用场景图、放大/关闭与焦点返回通过。
- 集合页与分页的 CollectionPage/BreadcrumbList、详情页 Product/BreadcrumbList、canonical 和 index/follow 正常。构建与线上响应没有采购来源字段或来源域名。
- 31 个英文商品/集合 sitemap 分片覆盖本批 909 个 URL，无缺失。Googlebot、OAI-SearchBot 收到商品内容。
- HTML、robots.txt、llms.txt 均返回 UTF-8；/jp、/de 集合页返回 200，日语页面实际字符正常。产品原文与尚未配置的界面译文仍回退英文，本次不声称全部商品已人工翻译。
- 原 GA4 脚本仍为 1 个，未更改统计配置；未提交订单、发送询盘或修改生产凭据。
- 线上截图：被忽略的 `.cache/catalog/iphone-duo-2026-11-12/production-collection-review.png`、`production-detail.png`。HTTP 证据：同目录 `published-seo-http-audit.json`。
