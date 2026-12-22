# 商品评价与在线询价：本地接入验收

## 2026-12-19 跨款询价本地预览

北京时间 12 月 19 日，在基线 `b3749e0` 上通过 `node scripts/inquiry-preview.mjs` 验收。只读核对英文首页的商品卡、数量、加购与 Bulk Buy 同行，点击打开原批购窗。实际加购和询价操作均在隔离预览完成。

- Chrome 模拟 320、390、1366、1440 像素窗口。两行 50 件，修改第一行机型和定制要求后重新导入仍为两行 50 件。第二行加 5 件后重导，逐行显示保留、改量和可选标准款。取消整批保留 55 件。确认恢复第二行原量且勾选另加标准款才得到三行 70 件，重复复制仍为 70 件。第三种规格新增时单独显示商品、规格、货号和数量。原车不随清单变化。
- Chrome 模拟 390 和 1366 像素窗口，合成数据复核指定规格链接、失效链接、快看、详情和批购。第二页第 51 项唯一预填，指定规格停卖不代选，读取失败保留草稿。检查预览构建结果及浏览器请求，未出现结账、诊断和运费操作，未发送写请求。
- Chrome 模拟 390 和 1366 像素窗口，载入白色链接、手选黑色、再载入同一链接。原版保留黑色，修正后商品卡、快看、批购、详情和 8 件核对稿均为白色。18 色中仅白色预填，返回可再选黑色。合成双商品另验第二款的手选颜色、数量 7 和原清单的数量待定及定制要求均保留。
- 预览按商品管理选色，批购读取完整规格。鼠标停留在弹窗出现的位置时保留指定货号，主动移到其他行可预览该行，预填数量不随之改变。店面默认使用原有历史记录、按需读取与分页。预览需要在批购窗超时前读完所有规格页，超时须重试。
- 320 和 390 像素另验三位数数量和金额。只调整预览中原批购表格的列宽与边距，五列表头无溢出。
- Node.js 24.24.0 全量测试 698 项通过，含 15 项清单及隔离测试。另运行 `node --test tests/inquiry-selection.browser.mjs`，两项通过。静态检查有 3 条原有警告。代码生成、构建、集合筛选与构建来源检查通过。构建工具缺少服务端分析元文件，未生成体积摘要。
- 本地工具未新增店面路由或可索引页面，不涉及站点地图。未验证全量商品、真机、完整多语言、真实购物车或接单。没有提交询价、写入店铺或部署。

## 2026-12-16：首页店铺评价征集（本地候选）

- 同日复核官方店铺POST：rating/content/user_name必填，user_email/title可选；现有映射一致。widget通用requireName=false不覆盖店铺API契约。真实空content拒绝请求400 invalid，前后读取均0；不把此拒绝测试或mock当成功保存。自动公开设置仍无法确认，真实成功创建／保存／审核／公开未验。评价区感谢与品牌邀请、默认完整表单及无预选星级已改；390键盘3→4星、16px手机输入及44px星级通过，详见导航QA本轮。
- 已核实Customerssay商品页生产接入：B-20A评价资源200／ready／0条，SSR有Write a review；插件不是仅安装未接前台。官方/store-reviews与featured只读均0条。
- 按用户最新要求，首页提供店铺评价表单，不展示现有评价。官方契约参考[Headless文档](https://app-next.customerssay.ai/headless/docs)：POST /store-reviews使用rating、user_name、user_email、title、content；复用既有服务端私钥代理，浏览器只请求本站/api/store-reviews。setup真实200且CSRF可用；新增接口private/no-store/noindex，不进地图，不回传供应商用户数据。
- 最小字段投影／1–5整数／必填与长度／Origin／CSRF／体积限制／蜜罐及既有限流已测。未知网络结果只提交一次，UI保留填写并锁重试，不误报成功。浏览器本地mock POST的uncertain验收已通过并由导航清除，没有向插件新增评价或通知客户。
- 只读widget-settings未返回可确认的审核／自动发布设置；因此未执行可能直接公开的店铺测试评价。真实创建／保存、审核与公开尚待核实，不把mock或商品页历史写入证据当本轮店铺写入成功。没有改凭据、应用配置或生产代码，未push／部署。

日期：2026-11-13，北京时间。范围：本机 main 与专用 Chrome for Testing；开发服务 localhost:3000，构建预览 localhost:3001，仅本机访问。未公开发布。

## 实现与页面位置

- 标题下、价格上只放一行平均评分/评价数量入口；真实零评价显示 No reviews yet，不伪造星级。点击滚动至完整评价区。
- 详情图后、批发定制区前显示完整评价，详情导航增加锚点。支持评分筛选、分页、写评价和最多 6 张 2 MB 图片；视频不在本期范围。
- 首屏 Request a quote 和底部 Wholesale/OEM/ODM 共用在线弹窗；带入当前规格与数量，可增加同商品其他规格。当前所选为 White、数量 10 时，弹窗确实带入对应 SKU 与数量。
- 两条私有资源接口不加入 sitemap。商品规范 URL 和英/jp/de 版本不变，继续使用原动态商品 sitemap 生成源和 Shopify updatedAt，不伪造模板部署时间为商品 lastmod。

## 官方资料与真实读取

已实际读取 [Reviews 指南](https://docs.sectionly.ai/zh/reviews/headless)、[Reviews 完整契约](https://app-next.customerssay.ai/headless/docs)、[B2B 指南](https://docs.sectionly.ai/zh/b2b/headless)、[B2B 完整契约](https://b2b.sectionly.ai/headless/docs)和官方嵌入表单资产；没有安装未公开的 React 包。

用户单独批准本机两把开发私钥的创建和保存；只向 Git 忽略的本机 .env 追加两个变量，没有修改生产配置、旧密钥或其他值。B2B 权限为 config:read / products:read / inquiries:write，有效期 1 天；Customerssay 后台没有期限选项，本轮未另设期限。创建后未将密钥返回聊天、截图或提交，剪贴板在保存后清空。

真实只读 API 返回 200：

- Customerssay 代表商品 B-20A 当前已发布评价 0 条，平均评分 0；界面使用真实空状态。设置 requireName=false、requireTitle=false、requireFeedback=true、allowPhotos=true。评分与邮箱依接口契约必填。
- B2B defaultMoq=1、fields=[]；该商品 isQuotedProduct=false、hidePrice=false、showInquiryForm=false，专门报价商品列表为空。本期按用户确认接通网站既有通用询价入口，不启动应用的隐藏价格/隐藏购买按钮规则，不改变零售购买权限。
- 本机 Worker 的两个 setup 接口与评价列表均可读取真实配置。运行时不支持 fetch redirect:error，已改 manual 并拒绝 3xx，防止重定向泄露私钥。

## 自动验证

- npm run lint：0 错误，2 项既有脚本 console 警告。
- node --test tests/*.test.mjs：62/62 通过，其中新增业务工具行为测试 14 项，覆盖 MOQ/字段/数量、规格归属、CSRF/Origin、流式体积上限、幂等重试、错误脱敏、私人评论字段、图片归属及不跟随重定向。所有业务写入测试均拦截 fetch，不连接真实写接口。
- npm run codegen、npm run build：退出 0。独立 react-router typegen 已执行；CLI 内置 typegen 探测信息与 Rolldown bundle-analyzer/metafile 警告仍存在，应用产物生成成功，没有更改依赖或绕过检查。
- 集合筛选与构建来源暴露审计通过。
- 对仓库文件及客户端产物执行实际两把新私钥的精确匹配检查：0 命中；不输出密钥值。

## 浏览器与行为

- 1440×1000 桌面、390×844 手机无横向溢出；评分行未阻挡价格。英、日、德新增区域/表单可打开，日文特殊符号显示正常。
- 首屏直接打开询价；White + 10 正确带入；可添加 Black；读取实际 MOQ；错误聚焦、Tab/Shift+Tab 保持在弹窗内，Escape 关闭并回到原入口。共用图库弹窗也可打开关闭。零售购物车确认 White × 10、总价 USD 190，结账链接指向 Shopify 托管结账；没有点击继续结账。
- 本地临时拦截测试：询价第一次返回未知结果，表单锁定；第二次重试的 operationId 与 payload 逐字一致，显示本地测试编号。评价未知结果后第二次提交被阻止。拦截已通过页面刷新清除，截图没有测试成功状态或虚构评价。
- 同一专用浏览器的普通页面有扩展注入 PLASMO-CSUI/DIV 导致 hydration 警告；隔离的本地验收上下文只有 HEAD/BODY，构建预览无控制台警告/错误。未修改用户扩展、持久账号或系统配置。
- 构建预览初始 HTML 包含完整评价区域，零评价不输出 AggregateRating；不包含 businessCsrf/businessVisitor 或提交令牌。预览返回 noindex，正式域名未改。预览 /sitemap.xml 返回 200 和 application/xml; charset=utf-8；生产索引许可未开启的本机商品子 sitemap 按现有保护返回 404，该次显式探测产生一个预期资源 404，不是页面运行异常。另只读核对现有生产 sitemap 索引及英/日/德 products-1 子 sitemap，均为 200、UTF-8；代表商品原有三语言规范地址仍在，未混入业务 API 地址。此核对不代表本轮功能已发布。

## 截图

以下均为本机真实界面，不是生产截图，不包含凭据或模拟买家评价：

- [商品首屏两个入口，桌面](2026-11-13-reviews-quote-entry-desktop.jpg)
- [询价弹窗，White / 10](2026-11-13-b2b-inquiry-desktop.jpg)
- [详情图后完整评价区](2026-11-13-reviews-section-desktop.jpg)
- [商品首屏两个入口，手机](2026-11-13-product-entries-mobile.jpg)

## 边界与后续

未获准执行真实评价/图片上传、询价、草稿订单或通知测试，所以真实写入、审核后展示、图片存储域名/代理、草稿订单异步结果与通知均待验。单元测试不能代替这些真实结果。未实现视频、持久化跨刷新询价草稿、可信顾客身份验证标记或完整 B2B 价格/账户权限体系。

B2B 开发密钥一天后失效；正式上线前需要单独批准并配置生产凭据。当前仅本地实现和只读接入，未 push、未部署、未改变店铺密码或执行完整结账。现有未提交的旧发布方案/进度文件和截图保留，不混入本次提交，也不自动删除。
