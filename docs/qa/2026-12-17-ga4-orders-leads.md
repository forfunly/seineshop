# GA4 购买链路核实与询价事件验收记录（YICH-748）

核对时间：2026-12-17（北京时间）。范围：让早报能从 GA4 读到订单数、销售额和询价数。本记录只覆盖本地与只读核查，不代表正式站已上线或已入库。

## 结论

- 正式站现在的 purchase 只可能来自结账自定义像素的浏览器上报。服务端 purchase 链路在正式站未启用。
- 2026-10-01 到 2026-12-16，GA4 里 purchase 为 0，begin_checkout 为 2，都在 2026-12-16。purchase 为 0 的原因还不能确定：可能是这段时间没有完成付款的订单，也可能是像素漏报。区分两者需要对照 Shopify 订单数或下一笔测试单，本任务不读订单。
- 新增 `generate_lead` 询价事件。只在服务端确认提交成功后，由浏览器按现有分析许可上报。

## 服务端 purchase 链路（`app/lib/ga4-orders.server.js`）

数据路径：

1. 结账前，`app/lib/checkout.server.js` 写入购物车属性。`seine_ga_client_id`、`seine_ga_session_id`、`seine_ga_captured_at` 总是在分析许可下写入。签名凭证 `seine_ga_server_proof` 只在 `serverPurchaseReady(env)` 为真时写入。
2. 结账完成时，自定义像素 `scripts/ga4-checkout-pixel.js` 收到 `checkout_completed`。有签名凭证时，只把订单号、凭证和许可回执发到 `/api/ga4-checkout`，不在浏览器发 purchase。没有凭证时，像素直接用 gtag 发 purchase。
3. 服务端路径下，`/api/ga4-checkout` 校验凭证并在订单私有元字段 `seine_analytics.ga4_purchase` 记下许可和匿名 client_id、session_id。Shopify 的 `orders/paid` 通知到 `/api/ga4-orders-paid` 后，校验 HMAC、店铺和主题，再用 Admin API 读订单金额，经 Measurement Protocol 发送 purchase。两者先后不限，缺少许可回执就不发。
4. 去重：`transaction_id` 是 Shopify 订单数字号。服务端用元字段的比较摘要防止并发重复发送；浏览器路径用本地存储去重，并依赖 GA4 对同一 `transaction_id` 的去重。

逐条核实：

| 项目 | 结论 | 状态 |
| --- | --- | --- |
| 服务端 purchase 开关 | 正式站 `POST /api/ga4-orders-paid` 和 `POST /api/ga4-checkout` 都返回 503 `not-configured`，即 `serverPurchaseReady(env)` 为假。缺少的是 `GA4_SERVER_ENABLED`、`GA4_API_SECRET`、`GA4_SERVER_PURCHASE_ENABLED`、`GA4_WEBHOOK_SECRET`、Admin 凭据中的至少一项。具体缺哪项无法从外部区分。 | 已验证 |
| 订单私有元字段定义 | Admin API 查询 ORDER 类型 `seine_analytics` 命名空间下没有定义。服务端路径即使打开环境变量，也会因定义缺失拒绝写账本。 | 已验证 |
| `orders/paid` 通知 | 用 AI Manager 应用查询 `webhookSubscriptions` 为空。后台「通知」页面手动建的通知和其他应用的订阅从这个接口看不到。 | 部分验证 |
| 结账像素是否已连接 | 2026-12-16 GA4 有 2 次 begin_checkout，page_path 是 `/checkout`。这个固定路径只有本仓库像素会写，说明像素在这一天已经连接。读取像素设置需要 `read_pixels` 权限，当前凭据没有。 | 间接验证 |
| 购买金额口径 | 浏览器路径的 value 是商品折后金额合计，不含税费和运费，税费和运费单独上报。币种是结账币种，GA4 报表的 purchaseRevenue 按媒体资源币种 USD 换算。 | 已验证（代码） |
| 分析许可 | 像素只在 `analyticsProcessingAllowed` 为真时发送。访客拒绝或所在地区默认拒绝时，订单不会进 GA4。 | 已验证（代码） |
| 测试单 | 服务端路径排除 `test`、已取消、未付款订单。浏览器路径不区分测试单，用测试网关下单会计入 GA4。 | 已验证（代码） |
| 感谢页未加载 | 浏览器路径依赖 `checkout_completed` 在感谢页触发。买家在跳转支付后没有回到感谢页时会漏报。 | 初判 |
| 拦截插件 | 浏览器路径会被广告拦截插件和浏览器隐私功能拦截。 | 初判 |
| 首发会话过期 | 像素只复用 30 分钟内的 session_id。超过后 purchase 仍上报，但会话归因可能断开。 | 已验证（代码） |
| 运行时限制 | 服务端路径用 Oxygen 的 Web Crypto 和 fetch，单次请求 3.5 秒超时，结果不确定时标为 `uncertain`，不自动重发。 | 已验证（代码） |

## 询价事件 `generate_lead`

- 代码：`app/lib/ga4-lead.js` 定义参数，`app/lib/ga4-client.js` 的 `sendLeadEvent` 负责发送。联系表单在 `app/routes/help.$handle.jsx`，商品页报价表单在 `app/components/ProductInquiryForm.jsx`。
- 触发：联系表单要等 `/api/contact` 返回 `accepted` 且提交编号一致。商品页报价表单要等 `/api/business-inquiry` 返回 `success` 和 `inquiryId`。失败、校验错误和结果不确定都不上报。
- 去重：用提交编号或询价编号去重。结果不确定后用同一编号重试成功，只计一次。
- 参数只有三项：`form_type`、`form_id`、`page_path`。`page_path` 只取路径，不含查询串和锚点。不上报姓名、邮箱、电话、公司、正文、商品行或询价编号。

| 表单 | form_id | form_type |
| --- | --- | --- |
| 帮助中心联系表单，主题 General Inquiry 或 Product Inquiry | `contact_form` | `contact` |
| 帮助中心联系表单，主题 Wholesale Inquiry | `contact_form` | `wholesale` |
| 帮助中心联系表单，主题 Existing Order Issues 或 Feedback | 不上报 | 不是询价 |
| 包装服务页内嵌表单和弹窗表单 | `packaging_inline_form`、`packaging_modal_form` | `packaging` |
| 商品页报价，服务类型 Wholesale、OEM、ODM | `pdp_quote` | `wholesale`、`oem`、`odm` |

- 许可：沿用 `commerceTrackingAllowed`，需要 Shopify `analyticsProcessingAllowed` 为真且没有 GA 停用标记，和现有 view_item、add_to_cart 一样。
- 内部流量：主机名不是 `www.seineshop.com` 或 `seineshop.com` 时，事件带 `traffic_type=internal` 和 `debug_mode=true`。这覆盖 localhost、127.0.0.1、Oxygen Preview 和开发隧道。事件会进 DebugView；要在报表里排除，需要在 GA4 后台启用「内部流量」数据过滤器，早报也可以按 hostName 排除。
- 和 `form_submit` 的关系：`form_submit` 是 GA4 增强型衡量在浏览器提交表单时自动产生的，不管提交是否成功，也包括搜索等非询价表单。`generate_lead` 是另一个事件名，不会让 `form_submit` 多计，两者不能相加。早报询价数只用 `generate_lead`。

## 早报取数口径

- 订单数：`eventName = purchase` 的 `transactions` 指标。
- 销售额：`purchaseRevenue`，以 GA4 媒体资源币种 USD 计，不含税费和运费。
- 询价数：`eventName = generate_lead` 的 `eventCount`，按 `customEvent:form_type` 分组。
- 按 form_type 分组前，要先在 GA4 后台把 `form_type` 和 `form_id` 注册为事件范围的自定义维度。注册只对之后的数据生效。
- 排除：`hostName` 不是 `www.seineshop.com` 的行。
- 已知偏差：purchase 受分析许可、拦截插件和感谢页加载影响，会少于 Shopify 订单数；浏览器路径会计入测试网关订单。询价数同样受分析许可和拦截插件影响，以后台收到的询价为准。GA4 报表有 24 到 48 小时处理延迟。

## 验证

- `node --test tests/ga4-lead.test.mjs`：8 项通过。
- `node scripts/ga4-lead-mp-debug.mjs`：4 组负载在 Measurement Protocol 校验端点 `/debug/mp/collect` 返回 200，`validationMessages` 为空。用非法事件名对照，校验端点返回 `NAME_INVALID`，证明它确实在校验。该端点不入库。
- 本地没有联系表单的发信密钥，无法在浏览器里完成一次真实成功提交，所以 DebugView 端到端截图留到 Preview 或正式站验收。

## 12-16 真实订单未进 GA4 的定位（YICH-751）

核对时间：2026-12-17。来源：GA4 站点 12（只读，媒体资源时区 America/Los_Angeles）、Shopify `shop.ianaTimezone`（America/Los_Angeles，与 GA4 一致）、仓库代码。未读订单、客户数据。

GA4 12-16 正式站 `www.seineshop.com` 结账相关事件（不含 localhost、127.0.0.1）：

| 时间（PT） | 会话 | 事件 |
| --- | --- | --- |
| 04:34–04:36 | San Jose，Mac，Chrome，direct，新用户 | add_to_cart，/order-review 浏览 |
| 13:23–13:38 | Pointe-Claire（加拿大），Windows，Chrome | 8 次 add_to_cart，/cart、/order-review 浏览，没有提交 |
| 17:50 | Shanghai，Windows，Chrome，google organic，老用户 | /order-review 浏览 + form_submit（提交去结账），**没有 begin_checkout** |
| 21:55、21:58 | San Jose，Mac，Chrome，direct，新用户 | /order-review form_submit + **2 次 begin_checkout**，之后**没有 add_payment_info、没有 purchase** |

近 30 天 begin_checkout 只有上面 2 次，add_payment_info 和 purchase 都是 0。没有其他主机名（结账域名、shop.app 等）的电商事件。

候选原因（订单下单时间未知，两个候选不能互相排除）：

1. **像素收到了结账开始，但购买事件被丢弃或没触发**（对应 21:55 会话）。旧版像素在下面两种情况下会整笔放弃 purchase，且不留痕迹：`checkout.order` 为空（Shopify 文档把它标为可空）；任意一行缺 variant id 或价格。另外 `checkout_completed` 只在感谢页（或首个追加销售页）加载成功时触发一次。没有 add_payment_info 与快捷支付（PayPal、Shop Pay、Apple Pay 等）路径一致，`payment_info_submitted` 在这些路径下不一定触发。状态：初判。
2. **下单会话从未让像素发送任何事件**（对应 17:50 会话或其他非站内路径）：结账内分析许可为否、当时像素尚未连接，或订单不是经站内结账产生（草稿订单 / 发票付款 / 后台手动 / 其他渠道）。状态：初判。

区分需要的订单字段：下单时间（到分钟，PT）、销售渠道 / source name、支付网关、是否测试单、是否来自草稿订单、是否有追加销售页。

已验证：

- 后台像素 174522627 上次读回的源码 SHA256 是 `af37890…`，对应提交 `3945896` 的版本，不含服务端回执分支；仓库当前版本是 `0eaaa0b…`。正式站服务端未就绪时购物车不会写入 `seine_ga_server_proof`（`checkoutServerAttributes` 返回空），所以两个版本在正式站都走浏览器 gtag 直发，回执分支不是这次漏报的原因。
- 两个版本对 purchase 的门控相同：分析许可、币种、行项目、`checkout.order.id`、本地去重。

本次像素改动（需要决策者把新源码贴到后台像素 174522627 才生效）：

- `checkout.order` 为空时仍发 purchase，`transaction_id` 用 `chk-` 加结账 token 的 SHA-256 前 32 位，token 本身不发出。
- 某一行无法映射时只跳过该行，不猜它的金额，purchase 仍计 1 笔；其他两个步骤保持原来的严格校验。
- 走了以上兜底的 purchase 带 `tracking_note`（`order_id_missing`、`partial_items`），以后可在 GA4 里查到是哪种情况。
- purchase 的本地去重改为按结账 token，同一结账先无订单号、后有订单号也只计一次。
- 有服务端凭证但没有订单号时，改走浏览器 purchase，因为服务端无法核对订单。
