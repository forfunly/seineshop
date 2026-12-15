# 公开智能体说明：本地候选（2026-12-15）

- 已补agents.md与llms-full.txt，现有llms.txt增加发现链接；按美兰真实agents结构及本站实际能力编写，未发布。
- 原始应用587/587及lint/codegen/build/来源审计通过，构建产物本机HTTP／UTF-8浏览器显示已核。开发模式存在Vite同名AGENTS静态文件冲突及共享依赖路径限制，未称修复；生产需独立部署后复验。
- 隔离副本`/Users/a1234/.codex/worktrees/agent-guides/seineshop`保留（codex/agent-guides，e7cae5f基线）；主目录既有成果未动。详情并入[SEO QA](qa/2026-11-12-inventory-seo.md)。下一步为本次范围推送授权，Production另行授权。

# 项目连接状态与授权记录

## 当前本地：Bulk Buy 布局二次对照与规格换行（2026-12-14，北京时间）

- 复用bulk-buy-release副本。重新实测正式中央820px弹窗与参考660px全高右栏；候选已调整为500×500中央预览、32px间距，与右栏同步300ms／ease滑入，标题／阶梯横排／规格表／80px底栏位置按实测适配。悬停规格切图、最多6图／箭头计数、复制编号、键盘关闭回焦已核；有真实公开备货时间时才展示。
- 卡片规格改自然换行；真实8颜色在1920px两行、320px三行，第三行Light Tan选中后主图与SKU均为6601250238G；页面／规格区横溢0。日德390px抽屉无横溢、图片与标题不重叠、底栏80px；减少动效时animation=none。
- 584/584、lint零错误／两既有warning、codegen、build、集合筛选／构建来源审计通过。没有重复真实加购／结账。生产总图156子图及三语collections分片200／UTF-8，当前集合各唯一；本轮无URL或索引内容变更，不伪造lastmod。
- 今日Admin原生只读复核priceLists=0，5个catalog.priceList=null且分页完整；来源字段仍Storefront NONE，变体无自定义定价定义。12月11全量8963商品来源阶梯数据是历史记录，尚未映射公开价格与结账；候选仅显示原生真实价格，不启用历史折扣，不改字段权限或商品价。
- 本地新候选连同f5af0a7共13文件，详细清单见原导航QA。未push／Production；本轮开工fetch成功，收尾再次fetch因HTTP2及低速超时未成功，推送前须再获取远程，最后已核对origin/main=5758e31。保留副本及本机3077审核页，未删除或覆盖主目录成果。


## 阶梯价格实际配置核验（2026-12-11，北京时间18:39）

- 只读全量核对11,270商品：8,963商品（8,958 ACTIVE／5 DRAFT）已保存来源阶梯价，26,423条SKU来源阶梯记录；不是没有数据。原生价格表0、5个渠道目录均无priceList，后台Discounts为空，公开28,684规格的匿名上下文阶梯返回0。结论是“已存数据，未启用实际阶梯计价”。
- 新抽屉f5af0a7只读原生quantityPriceBreaks，未接后台来源记录与结账阶梯折扣，不能标记完整阶梯定价对齐。此轮未改商品／折扣／字段权限／凭据，未push或部署；历史来源价未重新逐SKU实时比价。详细全量证据沿用header-navigation QA和发布副本.cache中的tier-pricing-reconciliation-20261211.json。

## 当前生产：商品卡布局与读取优化（2026-12-11）

- 已授权5758e31已普通push origin/main并独立读取远程确认；官方CLI Production／production／main构建／上传／可路由验证成功。部署地址https://01m9j8vvzd3mcsbb8kxwwv0k10-d7e83d6aec4307f1a21e.myshopify.dev。正式五列卡片264.8×363.7及同排按钮已核；德语手机两列无横溢。
- 发布前579/579、lint0错误两旧warning、codegen/build、集合筛选及来源审计通过；部署后审计再PASS。45%仅为五张样本图片字节下降，不是整站100倍。既有hydration418/423未修复。
- 新Bulk Buy右侧抽屉另为本地候选，待最终集成核验和本次push许可；隔离副本bulk-buy-release保留，内有尚未发布成果。详细证据沿用header-navigation QA。

## iPhone 17 Pro Max 分批上架（2026-12-11，北京时间）

- 原来源快照3558组/16970 SKU已采集；本轮通过官方Toolkit 2026-10校验操作并读回全店11238商品/28576 SKU，按精确SKU对账，不重复创建既有商品。
- 首批1628商品/7094 SKU及重新用当前Chrome核价采集的32组/131 SKU，均已原生写入、完整批次核验并发布到在线商店、Headless、Hydrogen三个原有渠道。集合iphone-17-pro-max已读回1660成员及三渠道发布，公开7225 SKU；逐SKU为来源记录USD普通价、库存100，原始链接和完整记录保留后台私有字段，相关定义Storefront NONE。
- 旧2草稿/13 SKU仍不发布：全字段复核首项媒体46张/预期47张，需补图并重验。既有来源SKU仍缺7806项，1597个旧商品组曾发现缺变体，尚未完成全系列上架，不把已扫完队列当作全部完成。32组的新来源记录单独保留并建立覆盖映射，不覆盖原快照。
- 本地已接入现有机型集合模板、Apple导航、三语及动态sitemap注册；桌面分类菜单共用iPhone尺寸。浏览器初验HTTP200、80张卡片及真实集合数。代码尚未推送/部署，数据发布不等同Oxygen代码发布。
- 原Excel集合行529、批次至1294已更新并由保留ZIP各部分的现有流程读回；反映1660已发布、2草稿及余项。当前分支已保留原修改并合并远程94c7302；推送仍须本次明确确认，生产部署分别确认。


## 当前本地：结账技术诊断（2026-12-09，北京时间）

- 用户要求补齐后续可回查的结账故障记录。新增随机诊断编号、结账／核对服务端阶段日志、前台错误及20秒等待的同源接收端；失败表单／核对加载错误／结账活动错误页显示编号。记录不含联系资料、备注、私有购物车或结账标识及原始异常；报告失败不阻断结账，不自动重试。
- 独立本机构建Worker已验证422错误编号与日志一致、runtime_error可达、真实20秒waiting、恢复请求后同编号，以及390手机重试新编号／无溢出／单次提交。只注入无效数量或暂停本机请求，未新增真实购物车或下单。全量569/569、lint0error／2旧warning、codegen/build、筛选及构建来源审计通过；详见原导航QA与README诊断入口。
- 候选18文件；用户本聊天已回复“允许”，明确批准本次推送origin/main及Production部署，正在执行。共享工作区并行博客／其他QA保留，混合文档仅提交本轮段落。生产部署后的日志实际读回／平台保留能力待验，不承诺长期保存、自动告警或捕获Shopify／Shop外域详情。


## 当前博客候选：路由与分类导航（2026-12-09，北京时间，本地未发布）

- 用户已确认分类路径方案，并要求按参考站公开代码精准适配。复用主目录，开工fetch核实main基线63cc8c6，保留历史QA／图片及并行结账诊断成果；本轮没有新建工作副本、改凭据、push或部署。
- 已实现 `/blog/`、主／子分类、主分类下文章、主题页与旧址直接301；导航按公开DOM／CSS参数实现横向下拉、自动“…”、侧向子菜单、真实博客搜索、英日德及手机面板。映射及证据见原导航QA与sitemap QA本轮小节。
- 真机浏览器操作发现并修复 React Router 默认丢失末尾斜杠导致的客户端301循环及SSR canonical不一致；开启已安装7.16支持的官方future选项。后续以实际点击、三语HTTP与真实数据XML复验，不能仅依赖静态测试。
- 只完成本地候选，正式域名尚未迁移，生产仍以以下部署记录为准。待本轮验证归档后逐次申请博客范围push；生产另行授权。


## 当前续办：订单核对发布与物流报价归档（2026-12-09，北京时间）

- 当前聊天用户明确批准订单核对候选“允许推送并部署”，随后要求归档物流报价并排查配送断链；商品价格修改仍撤销。报价原件／完整213单元格转录及维护入口归 `docs/logistics/`，根规范新增任何物流任务先读规则；成本不进入前台。
- 用户完成专用浏览器Shopify安全验证后，后台及真实一次性cart核查显示美／德／英均有运费，托管checkout美国地址实际显示USD12／18，未复现该样本缺费率。现有父市场范围、免邮、原生重量0与技术重量差异、付款可收款但不能收到结算款等完整证据在物流入口及原导航QA；未付款、未最终下单、未改后台费率／商品。
- 本轮新鲜552/552、lint零错误两旧警告、codegen/build、筛选、构建来源审计通过。官方CLI确认Production／production／main对应正式域名；订单核对尚待本次提交／推送／部署及线上读回，不能沿用旧上线证据。


## 当前本地候选：订单信息核对（2026-12-04，北京时间）

- 用户要求当前聊天复刻下单流程；已取消另开聊天、撤销价格修改。Buy now／购物车结账先到私有 Order info 核对，再进 Shopify 托管结账；新增SKU／MOQ／公开重量、数量、备注、包装请求及批量SKU追加。未改商品价格、运费或生产店配置。
- 独立上下文真实未付款购物车：数量保存、批量追加、备注和包装读回、三语刷新、checkout跳转及返回通过；原购物车保留，未填邮箱／支付／下单。桌面1440和实际390日德显示已核；552/552、lint零错误两旧警告、codegen/build、来源审计和diff检查通过。详见原导航QA本轮小节，含共用层nonce hydration旧警告和平台流程差异。
- 本地实现未提交／推送／部署。当前共享工作区另有并行sitemap修改、旧QA与截图，保留并隔离候选段落；下一步需明确本次 `origin/main` 推送范围与授权，生产发布另行确认。托管checkout布局、参考申报／发票与手续费控件仍不同，不称全流程1:1。



## 当前本地候选：商品 sitemap 全量对账及修复（2026-12-04，北京时间）

- 正式公开默认 Storefront 全量 9,605 商品，三语各 9,605 全部在地图，153 分片／28,938 唯一 URL，未发现商品地图遗漏；18 空片为上游页数过多，商品 feed 时间不等于真实 Product.updatedAt。GSC 24,023 未索引仍沿用 12 月 3 日读到的历史状态，不能认定已解决。
- 本地改为完整公共商品清单／真实日期／250 每片／300 秒缓存；135 候选子图全部通过，URL 集合与正式相同、空片／遗漏／重复 0，5 个读取期间更新商品已独立读回。冷生成约 12.4 秒，内部缓存约 1 毫秒不代表生产延迟。552/552、lint 0 error／2 旧 warning、codegen/build、筛选及构建来源审计通过；浏览器回环 XML UTF-8 已验。完整证据和首批 100 商品翻译种子方案并入原 recent-sitemap QA。
- 未写正式商品／翻译，未 push／未部署；与共享工作区订单核对候选分开审查。需分别批准本次 origin/main 推送与生产部署，上线后复验正式地图及 GSC；不能承诺全部收录。



## 本次推送批准（2026-12-03，北京时间）

- 用户针对上一条完整79文件候选推送至origin/main明确回复“确认”。仅批准本次普通push；生产另行确认，不扩展到其他并行文件、凭据、CI或后台写入。当前准备远程复核及本地提交，上传结果随后读回记录。
- 用户已清除持续目标，不自动恢复或另建目标；本轮仅执行已经确认的推送收尾。沿用刚完成的536测试及构建等验证，不重复人工加购／发送／已通过入口。


## 当前入口优先续办（2026-12-03，北京时间，本地候选）

- 用户确认先补各页面入口。新增help/about-us、help/intellectual-property、help/sourcing、help/feedback及三语真实落点；页脚／帮助交叉导航可抓取，已有FAQ／WhyChoose／收藏／图搜／下载直达入口补齐。页面使用基础分区与卡片，反馈复用原保护表单且预选Feedback，不冒充评分功能；采购仅咨询及逐单确认，不扩大未确认能力。
- 公司介绍与知识产权两页纳入三语pages sitemap并记真实内容日期2026-12-03；采购咨询／反馈noindex且排除sitemap。真实公开Storefront内部生成索引及六代表分片成功，两新页三语XML解析／唯一规范URL／lastmod／四项语言替代已核对，不是生产更新或全153分片验收。本机索引保护与环境不变。
- 本轮536/536自动测试、lint零错误两既有警告、codegen／build／集合筛选／构建来源暴露检查通过。独立黑盒直接实点当前双站4类入口均可达（入口项2/2），桌面基本分区已观察；反馈仍独立页而非参考评分弹窗，内容深度不等价。主线程额外德语390公司／反馈两代表width=scrollWidth=390、8样式／单列及Feedback预选正常；没有重测加购／政策往返／发送。
- 完整候选相对origin/main为79文件（含原8笔本地提交及本轮未提交成果），精确清单沿用原导航QA并补header-destinations。三份并行QA及两历史图保留排除。提交准备fetch因网络持续挂起，仅终止本次git-remote-https；最后可证origin/main仍177b7e8，不声称最新远程已核实，推送前须重新fetch。尚无本次具体push／Production批准，未上传发布。目标工具仍返回旧blocked且不提供resume动作；已尝试恢复但create_goal拒绝unfinished，不伪称面板active，不妨碍用户本轮已批准开发继续。


## 当前续改：博客分类与后续路由优先，已通过交易链路收口（2026-12-02，北京时间）

- 当前完整候选相对origin/main为78文件，涵盖既有8笔本地提交及尚未提交FAQ／帮助排版／包装／真实lastmod；清单已并入原导航QA，不纳入三份并行QA和两张历史图。旧54／62／69文件计数仅为历史。尚无本次具体push或Production批准。

- 当前最终自动验证529/529、lint零错误两旧警告、codegen／build／筛选／构建来源／diff通过。包装初轮黑盒桌面基础等达标，但390步骤断词、流程开关两行、页脚打开策略与桌面展开差异已局部修，等待受影响最新复验；表单字段／材料目录仍未等价。源码与真实日期生成已经落地，不能把候选当生产。

- 最新续办已fetch成功，`origin/main=177b7e8`无新增，HEAD仍015cbc5领先8提交；此前网络超时仅为历史。新增包装贴标服务候选：三语独立页面、页脚／批发关联、包装需求展开、标签说明、两套四步流程、需求弹窗及复用真实联系表单、FAQ。没有具体包装材质／19款／客户案例证据，不复制或伪造；附件明确走邮件，不冒充上传。独立包装黑盒进行中，当前不称1:1已完成。
- 支付及WhyChoose基础排版已补。独立新鲜1440／390评分：支付桌面／手机2，WhyChoose桌面2、手机正常布局2但稳定性1（短暂样式消失）；未重复政策往返或加购。主线程新隔离390服务页样式9张、页面宽度390、四步2列，需求弹窗352px／Esc回触发按钮通过；普通上下文曾整个文档hydration回退后样式0，未锁定具体注入来源，不称已修复。仅主线程自建55／56／57已清理，其余任务页保留。
- sitemap真实lastmod已进一步补：固定2026-04 schema确认Article无updatedAt，而原生ARTICLE sitemap有真实修改时间；只读真实响应当前唯一文章时间2026-11-30T02:03:12Z。生成源按全量路径与原生条目handle均唯一才映射，重复／无匹配不猜；分页失败不冒充完整结果。FAQ／支付／WhyChoose／批发／包装仅本轮有实质编辑的静态页记录2026-12-02，其余无可信日期仍省略；严格W3C日期校验。本机保护空索引保持200／UTF-8／noindex；正式设置下真实公开数据内部生成153分片索引与三语pages／articles六分片200／UTF-8，包装唯一规范地址及文章真实时间均已读回。这不是生产上线或全153分片验收。

- 最新FAQ候选已本地补8主题／14题（退换6题）、三语税费／隐私真实政策摘要、问题query深链与手机全屏答案／安全返回、桌面政策新标签。主线程501/501、lint零错误两旧警告、codegen/build／筛选／来源／diff通过，12个三语HTTP代表200／UTF-8／正确canonical／noindex；sitemap仍本机保护空索引，实际生成器测试仅FAQ规范地址唯一入三语分片。独立客户端恢复后，税费／隐私入口展开、退换6题、桌面政策新标签及手机问题返回已限定通过；税费／隐私内容仍仅1／1题，参考4／2题；手机政策Back焦点差异已局部修复，主线程390实际Privacy Policy正文→Back恢复原政策链接焦点；修后505/505及lint/codegen/build/来源检查通过，不称全站1:1已完成。当前累计候选至少69文件（含尚未提交FAQ，基础排版／业务规则补充后待重新计数），未push／Production，原三份并行QA／历史两图保留不纳入。
- 独立联系页新鲜桌面仅入口／主要栏目、联系页→FAQ→返回通过；Give Feedback参考独立评分弹窗，本站页内预选Feedback，1/2，属于后续未完成交互，不重复已通过联系导航或提交表单。用户已明确确认品牌包装打样／生产及标签打印／粘贴，业务事实并入business-tools；采购寻源未由该标注确认。新增入口基础排版纳入工程交付门槛，下一轮先检查帮助／服务页结构，不以文字堆积冒充完成。
- 本轮开始fetch成功且无远程新增；提交准备再fetch连接挂起，终止仅本次git网络helper后HTTP1.1低速重试明确exit128超时，最后可证origin/main仍177b7e8，不能把旧引用当当前远程验证。未更改持久Git配置或生产；推送前必须重新获取远程并逐次确认。

- 最新手机布局收口：输入route handle限定紧凑外壳，手机首行返回/输入/清空/相机，纵向关键词替换最近热门；修正静态面板圆角滚动裁切和双清空，普通页恢复原Fragment不加wrapper。主线程最终483/483、lint零错误两旧警告、codegen/build/筛选/来源审计及diff通过；独立双站390px标题/状态完整、单清空及恢复、相机入口可聚焦、无横向溢出均2/2。本机相机弹窗/Esc回焦点通过，但参考未开文件选择器，不算完整图搜流程等价；日德手机、761px、软键盘/动效未扩测。三语SSR/HTTP及utility sitemap规则通过，未部署。
- 页脚服务新鲜抽样发现Sourcing、Packaging & Labelling两个入口缺失；仅据当前页脚评分0，不猜隐藏路由。本站实际服务范围/资质/履约资料待核实，现有商品级OEM咨询不能冒充参考完整采购服务。保留为后续缺口，不造页面承诺。当前本地累计候选约62文件，替代下方54/60文件旧批次数字；每次push和Production继续等待具体批准，未借自动续跑发布。

- 最新续改手机搜索：独立三语 `/search/input`、设备最近真实词、分类草稿保留及安全返回已本地实现；主线程471/471、lint零错误两旧警告、codegen/build/筛选/来源/diff通过，三语SSR/HTTP与utility sitemap排除已验。独立当前双站390px入口→输入→真实结果→Back空框/最近词→页面箭头回首页均2/2；桌面页头仅外观样本通过，无交易复验。输入页仍有完整页头/页脚与较窄输入框，和参考紧凑栏不一致（1/2），后续继续此未完成展示；英语竞品、软键盘、完整焦点未验。不称全站完成，当前新增候选未push/Production；并行QA及历史图保留。

- 最新本地验收：博客7主/22子及详情分类返回、分类页Apple/iPhone与Smartwatch父级导航、手机博客全宽覆盖菜单已通过限定独立双站检查。Journal样式改五个路由SSR stylesheet链接，避免仅客户端注入；最终452/452、lint零错误两旧警告、codegen/build/筛选/构建来源及diff通过。手机样式异常在最新全新上下文未复现，仍有栏目开关位置、分类边框及遮罩覆盖页头的外观差异，不称像素级1:1或全站完成。原nonce/hydration既有告警未宣称解决。
- 当前完整候选相对origin/main为54文件（此前入口/收藏/图片/购物车候选加本轮博客与分类层级/规范记录）；完整清单沿用原导航QA。未push或Production；三份并行QA、历史两图、凭据和CI/CD均排除。下一步提出本次具体推送与生产确认；等待期间可继续未完成且不依赖发布的页面工作，不重开已通过链路。
- 用户明确要求停止反复检查已通过链路，优先升级博客及其他入口内部的页面分类、子类、列表、详情与返回路由；目标已按此重设为 active。基础加购已有生产验证，本轮不再实际加购或改数量。新品页继续暂缓；规格级收藏等跨模块方案尚未批准，不夹带实施。
- 本轮 fetch 发现 origin/main 新增 177b7e8，已安全合并为本地 3120665，保留此前两笔本地提交和全部未提交/并行成果；相关博客、sitemap及导航自动检查41/41通过。该远程提交把真实批发文章规范URL归至Journal，不能覆盖退回旧News地址；远程上传不是生产部署证据，本轮未发布。
- 独立黑盒直接实点两站：首页博客入口均可达；参考站兼容性主类→Apple Models子类→列表→详情→面包屑返回可达，本站仅All articles/iPhone18专题，详情不能沿面包屑回原专题。本机旧3078服务当时连接失败，不将其算成候选页面验收；现已重启仅本机预览供后续受影响项复验。其余参考主类仅见链接，继续只读核实，不从历史或代码推断缺口。
- 当前实施归属仍是原导航计划和QA、Journal组件及博客路由：补主题树、真实文章归属、移动分类导航、父子面包屑、分页/空态和同步SEO。无文章分类不编内容，noindex并排除sitemap；不写后台、不改凭据或发布配置。候选尚未完成，不称已上线；每次push与Production分别确认。
- 博客实现已本地落地7主类/22子类、12条分页、旧专题与父子返回，空类noindex；主线程全量419/419、lint零错误/两既有警告、codegen/build/集合筛选/构建来源审计及diff通过。官方Toolkit固定2026-04新查询schema通过，JSX无实际可验证Shopify组件，不称完整类型通过；构建保留既有分析器及Router提示。独立博客浏览器复验进行中，不把自动测试当视觉对齐完成。
- 三语分类代表HTTP200/UTF-8、Latest别名301保查询、错父子组合404且无canonical/hreflang/JSON-LD已读回。公开Storefront只读当前一篇批发文章、hasNextPage=false，加本地一篇指南；实际sitemap loader结合真实公开数据内部生成的三语9分片包含已发布归属分类、排除空类和旧别名，文本类型charset=utf-8；本机真实sitemap仍为空保护索引，不修改.env或部署配置。内部生成不等于生产已更新或收录。
- 下一独立样本发现生产分类目录父类空而机型子类有商品、子类面包屑缺父级、机型下一级入口缺失。只读排查现有注册表支持的前端层级，父集合真实成员仍待单独业务授权，不以截断搜索或虚构成员补齐。
- 博客及此前未提交候选已安全本地提交5887e7b（31文件），与既有两提交及合并提交共领先origin/main四笔，尚未push/发布。独立桌面经营主/子类及详情返回2/2，空类路由/反馈2而内容覆盖1；390px菜单打开方式1，已仅针对此差异补手机分类总开关和可访问展开状态，相关16/16通过，未重复已通过文章/加购链。分类父级UI下一项已按现有计划交实现侧，博客手机最小复验进行中。

- 2026-12-02分类接口只读核实：Pro Max/Duo当前实际分类facet为`filter.p.m.custom.category_group`，并非product_type；快捷入口实现必须复用真实facet/input，不能只用模拟product_type样本判真实站完成。正在补此局部契约差异，此前445/445及构建是小修前证据，修后再验受影响项。未修改后台或字段定义。

- 最终当前候选：手机博客菜单改覆盖面板/遮罩及关闭回焦点，集合父链与JSON-LD/真实分类facet衔接已补；451/451、lint零错误两旧警告、codegen/build/筛选/来源/diff通过。真实集合HTTP父链一致，分类数据覆盖仍不足；独立手机菜单及分类UI受影响验收尚待最终报告，不称全站对齐或生产已更新。

## 历史续改：两笔候选待批准，购物车与图片接口验证（2026-12-01，当时状态）

- 既有b91448a已获准push及Production部署，见下节；新候选已本地提交2fcc21b17231f6b97ab3d0fc30ea9f60d564f673（20文件）与0012b56（图片入口/搜索翻译10文件），合并23个不同文件；已询问但用户尚未明确批准本次push/Production。恢复后fetch读回origin/main仍b91448a，本地领先2，保留所有并行QA/历史图；不把目标续跑当批准。已局部修复迷你车实际规格链接、抽屉完整车入口、日德配送税费提示和Quick View详情新标签；普通卡片/车行链接策略不变。进一步按新鲜证据把页头图标改完整车直达、收藏空态GET INSPIRED回首页、补安全结账翻译；加购反馈抽屉保留。
- 新回归旧版先9失败，修复后相关56/56；主线程依次完整316/316、324/324、详情收藏及焦点补齐后最终335/335、lint零错误两旧警告、codegen/build、集合筛选、构建来源审计、diff通过。Toolkit固定2026-04，Header当前及HEAD通过；另两组件与HEAD保留同样unknown类型诊断，无新增，不称独立全项目类型检查通过。
- 独立黑盒已确认生产代表选项/加购和本机车图标直达、迷你车实际SKU、空态回首页与390px布局；但发现收藏应按规格而本站仍按handle，已提跨模块方案待用户确认，未擅自改共享数据流。日德商品title公开三语读取均英语，真实翻译缺口仍保留。空态返回焦点已局部修复，独立最终两站Tab/Enter/Back均恢复原按钮，本站390px无溢出；竞品可靠390px布局未验，不计全覆盖。德语按钮按新实测INSPIRIEREN LASSEN对齐。新只读工具25/25及实际完整JSON已核验，只是候选成员审核材料，不写后台。原三份并行QA和历史图片全部保留。

- 本轮继续图片/搜索：独立新鲜双站发现商品详情图片下载衔接缺失、日德搜索词/引导遗漏；已局部补图库与More images的当前商品下载页原生链接及六个翻译键，不自动下载/写列表。新增16项loader、7项搜索组件/文案、5项详情回归，主线程最终363/363、lint零错误两旧警告、codegen/build/筛选/来源/diff通过；图片入口/翻译候选已本地提交0012b56，黑盒14:27–14:34确认本站详情→预载当前商品图片页→Back原SKU、德语推荐词→真实商品结果通过，390px无溢出；仅局部样本，不把完整下载/移动搜索打开返回策略算对齐。Esc单次未关闭在主线程两次重验未复现，保留原生dialog而非盲改。移动独立输入页、URL图搜、页内采购RFQ和完整下载仍未对齐或未验。

- 下一轮复用原两智能体：黑盒重新直接核对购物车数量/反馈/返回，不读项目材料；实现侧修复已安装Storefront客户端resolved-errors导致图片工具假空结果及图搜后页失败回退初始批的状态风险。该健壮性修复不作为竞品缺口打分，不写后台、不改收藏结构或发布配置。原并行QA与历史图保留。

- 当前后续候选（未提交/未发布）已补完整车手输qty、真实原生规则/服务端成员校验、桌面标题新标签/手机原标签和图片GraphQL错误/后页重试状态。主线程403/403、lint零错误两旧警告、codegen/build/筛选/来源/diff通过；独立新鲜购物车复验进行中，不称全站完成。公司介绍与知识产权独立入口也有新鲜缺口，但缺商家主体/政策资料，不虚构历史、资质或投诉承诺。

## 当前发布：搜索卡、分类入口及标题已部署 Production（2026-12-01，北京时间）

- 用户明确允许推送并部署既有14文件b91448ac77d67cbc62465f39e077de1fd0b8cc10；GitHub首次连接失败，命令级HTTP1.1/postBuffer重试普通push成功，fetch读回HEAD与origin/main完整哈希一致，未改持久Git配置。官方CLI明确Production/production/main，构建上传及routable验证成功exit0；部署地址https://01m8qztcgznpkvs9r6fd29ekxt-d7e83d6aec4307f1a21e.myshopify.dev。首次非交互提示失败没有发布，随后TTY确认重试成功。后台独立Ready/Current编号未读回，不虚构。新工具与后续购物车改动未夹带此发布；正式浏览器验收进行中。
- 搜索结果复用增强卡，保留tracking与真实选项；原生按需preview数据，不扩大首屏查询。已补弹层所属历史保护和恢复ID待响应链接防误跳，两项新回归先红后绿。分类复用现有子类/已发布系列入口，无筛选空集合不再原地Clear；没有写后台商品或集合。
- 独立实时双站已实测搜索选色/预览/详情/返回、分类入口、德语390px代表与局部键盘2/2；父级聚合列表仍不同。其发现德语标题英文残留，已补三语动态规则；最终再次双站确认桌面规格/历史与390px德语标题/往返/焦点通过，单次新增Black1/USD2.83使原车USD3.08→USD5.91。竞品新标签/本站同标签、完整移动双站选色链、日语及完整Tab仍有差异/未测，详见原QA。新品暂停，颜色仍本站。
- 标题修复后最终重跑完整281/281、lint0错误/两旧警告、codegen/build、集合筛选、构建来源审计及diff检查均通过，日志为.cache/search-category-release-*-2026-12-01.log。Toolkit独立组件unknown类型诊断与HEAD原版相同，不算独立全项目类型检查通过；实际SSR/组件回归分别保留。
- 只读成员工具已完成并本机复核，25测试通过；四系列成员5714条、Product.id并集5686件，重叠28条。两父handle公开不可读，证据字段权限拒绝，不代表后台不存在或字段缺失，不代表完整Apple归属审核。报告在忽略.cache，仅内部工具与测试未发布；未写Admin/渠道。
- 只读调查确认父handle在公开Storefront上下文为null，category_group映射漏系列商品且search有1000结果上限；父级全部商品聚合不视为完成。建议先审核原生父集合/准确成员，任何正式创建、成员追加或渠道发布均需具体新授权，当前未写入。
- 三语开发页面200/UTF-8/noindex；开发sitemap空索引与分片404为保护。正式三语集合分片200/UTF-8，排除空Apple/iPhone父集合、保留真实系列；URL/生成源规则不变，未伪造lastmod。三份并行QA、历史截图及缓存全部保留。

## 当前发布：商品卡选色及支付帮助已部署 Production（2026-11-30，北京时间）

- 继续用户已批准的全站页面类型、导航路由、商品卡、动效与加购对齐；每轮独立验收重新直接比较两站，不读代码/项目记录/测试结果，不从旧缺口推演。颜色本站，新品暂缓。复用主目录及原导航QA/计划，不碰三份并行QA与历史图片。
- 本轮修复卡片选Gray后Quick View回Black：当前选项、图库、价格、数量规则、加购及本地化详情链接一致；英语桌面键盘切色与日语390px/Esc回焦点通过，空车单次加购读回Gray、1件、USD3.08，未结账付款。独立同类多规格双站核心链路2/2，续发现从详情返回丢卡选色；已局部按窗口/历史项保存规格ID，主线程新隔离桌面往返恢复Gray通过。最终独立重新双站确认本站390px返回及重开均Gray，未再现重置；竞品桌面原卡Blue同样保留。不同打开方式、完整同设备对照及全站其余页面仍有未对齐/未验证项，不称全站完成。稳定候选重新全量262/262、lint零错误两旧warning、codegen/build、筛选/来源审计通过；开发nonce警告及构建分析提示保留。
- 用户本轮明确允许推送并部署；八文件提交`28a95b5caaa3d406896d06842c1ef3e09f7e2900`普通push成功，随后fetch读回HEAD/origin/main完整哈希一致。官方CLI Production / production / main 构建、上传及routable验证成功退出0；部署地址`https://01m8pf7f1dfc39acd3dkhn9eey-d7e83d6aec4307f1a21e.myshopify.dev`。同时发布此前`2451fae`三语支付帮助。未改.env、凭据、生产变量、CI/CD或正式商品；force仅允许三份非构建并行QA差异。后台独立编号及Ready/Current未读回，不据此虚构。
- 发布前重新262/262测试、lint零错误/两旧warning、codegen/build、筛选和构建来源审计通过。正式三语支付页200/UTF-8/自指canonical；robots、llms、sitemap及en/ja/de pages分片200、charset=utf-8且支付地址已入分片。独立浏览器确认三语页脚→支付正文→联系/退款可达，日德390px无横溢出；Support Center完整点击和语言切换未验。
- 主线程正式全新隔离会话从Cart(0)执行两次最小加购，读回Black1/Gray1、各USD3.08、小计USD6.16；第一次将两次DOM点击合并导致先打开Black预览，未把该自动化顺序当网站缺陷；分开操作后原卡Gray重开预览为Gray，详情链接Color=Gray。未结账/付款/删除测试车。默认旧上下文有React418/423，独立上下文代表页未见同报错，不称全站无错误。集合详情往返仍待本轮独立复验。
- 继续目标的新一批搜索卡及分类导航仅本地开发，未再次push/部署；新品仍暂停。后续提交须逐次新授权，三份并行QA和历史图片保留。

## 当前：帮助、批发、搜索与博客改动已部署 Production（2026-11-30，北京时间）

- 用户明确要求把之前改动生产部署。先fetch并快进合入远程4个博客相关提交至`76e785cf245d6504ffd7990234456c8f0873142c`，原三份并行QA、历史图片及新品缓存保留。未改商品、配置、凭据或CI/CD。此前获准的两提交已推送至`00aa162`，不再按未推送处理。
- 全量249/249测试、lint零错误/两条既有警告、codegen、build、集合筛选和构建来源暴露审计新鲜通过。官方CLI确认Production / production / main，构建、上传及routable验证成功退出0；部署地址`https://01m8nke5k0zw9nyds6d3ya2jv1-d7e83d6aec4307f1a21e.myshopify.dev`。force仅允许非构建的并行QA差异；发布时app/public与HEAD无差异。后台只读遇本人MFA安全验证，未绕过；独立Deployment ID和Ready/Current未读回。
- 正式域名英/日/德wholesale、support、FAQ、搜索与实际Shopify博客200且UTF-8/canonical正确；旧文章链接301到规范地址。英语及390px日语support政策返回恢复原链接焦点；日语批发咨询进入同语言表单且预选Wholesale Inquiry，德语390px批发页无溢出。博客三张真实商品图加载成功、4个目录锚点目标存在，正文商品链接实点到详情；单次加购后购物车读回1件/USD1.48，未结账/付款/正式订单，测试车保留。
- robots/llms/sitemap及英日德pages、policies、articles九分片均200并声明charset=utf-8，wholesale及规范文章已入对应分片、搜索未入；浏览器robots/llms及日语pages XML正常UTF-8、无解析错误。未全爬135分片；默认旧浏览器上下文仍出现React418/423，独立隔离会话代表页未见相同报错，不称全站控制台无错误。继续在原导航QA记细项。
- 新品仍暂缓。新增三语支付帮助及导航已按用户本次授权推送，提交`2451fae24d96c282bc892eda908d8de0f1c0de6d`；2026-11-30续办fetch再次核对本地与origin/main一致，尚未生产部署。该提交此前252/252测试、lint/codegen/build、筛选和来源审计通过；独立黑盒正文/入口/联系退款/日德390px四项各2/2，不作为后续改动的新鲜验证。生产FAQ首次单次异常在主线程与独立点击/Enter受控往返复测均未复现，保留历史观察而未盲改hook。品牌目录仍空，抽样4件vendor均SeineShop，不能冒充真实品牌；公司资料不足。隐私/条款正文可达已通过。新push/部署分别确认。

## 历史：帮助导航已推送，焦点与搜索空态修复仅本机通过（当时状态）（2026-11-30，北京时间）

- 用户批注“是”批准的上一批16文件已普通推送；本轮重新fetch确认origin/main为`7fadad2c749a76e8d2c76b9373bed27b00ddd61d`。此前HTTPS超时、只读API限流与SSH主机校验失败属历史尝试，不再代表当前上传状态；未改凭据、known_hosts、代理或远程配置。
- 已推送范围为英/日/德批发页、配送/退款政策直达、联系表单入口、Why Choose Us批发跳转及FAQ分类/搜索URL保留，包含wholesale sitemap注册。独立浏览器桌面与390px日德代表路径通过；不是全站完成率，也不是生产已发布。
- 后续10文件修复已本地提交`f5343de`，尚未获得本次push授权：政策返回恢复链接焦点，FAQ恢复展开态且普通进入不抢焦点；搜索无结果新增同语言分类/联系入口，只在实际存在筛选时显示空态清除按钮。完整249/249测试、lint零错误/两条既有警告、codegen/build、集合筛选及构建来源审计通过。独立浏览器英语及日语390px代表复测各2/2，证据见[导航QA](qa/2026-11-25-header-navigation.md)。未验证完整Tab顺序、生产或本轮表单投递。
- 新品继续暂缓，未修改正式商品标签或集合；原候选保留在`.cache/support-nav-push-2026-11-30/`及安全stash，不直接恢复覆盖本轮搜索实现。并行QA与历史图片不纳入提交。本机预览`http://localhost:3078/support`；下一步单独确认修复及记录的push，生产部署仍需另批。

## 最近已核验生产：Bulk Buy 渲染修复已推送并发布 Production，正式站空车复验通过（2026-11-29，北京时间）

- 用户本次明确“允许”7文件提交`c51dad954e267fb13b0d0988ddd6d948597fde71`推送origin/main及Production部署。fetch确认远程仍b9cee17后普通push成功，ls-remote读回完整c51dad9；未包含三份并行QA及两张历史截图。复用现有CLI登录，无需用户再次登录，未新增密钥或改.env、生产变量、CI/CD。
- 官方CLI交互确认Production/production/main，完成构建、上传和可路由验证，exit0；部署地址`https://01m8k6kk8dy4agnwj8j0bmtty1-d7e83d6aec4307f1a21e.myshopify.dev`。独立部署域名需要Oxygen登录，未要求用户为验收登录，直接在正式www.seineshop.com完成真实验证；本轮未读回后台部署编号或Ready/Current标记。
- 正式全新隔离空Cookie会话Cart(0)，规格接口真实返回selectedOptions；Orange2/Red1单次cart.data POST200。DOM观察确认Adding期间两条规格行正常，成功后自动关弹窗/开购物车、3件/USD37.38，无filter渲染异常、无横向溢出。390px德语已有车再加Black1成功，4件/USD49.84、弹窗关闭且无控制台错误/警告。未结账、付款、建正式订单、删购物车或更改商品数据。
- 当日复验211/211测试、lint0错误/2既有脚本警告、集合筛选、构建来源审计、diff检查通过，部署构建exit0；沿用此前已通过的codegen/独立router typegen证据，不称今日单独重跑codegen或全项目类型检查。桌面正式站仅保留既有Clarity Bing同步图被CSP拦截，未扩大许可范围；不称全站控制台完全无错误。
- robots/llms/sitemap及en/ja/de集合分片实际200并声明charset=utf-8；浏览器打开robots、llms、135分片sitemap索引及日语集合分片正常、无乱码/解析错误。日语集合390px语言ja、canonical正确、无溢出，保留4件测试车。未全爬135分片。发布证据续写[原导航QA](qa/2026-11-25-header-navigation.md)；本条仅本地补证，不自动第二次push。

## 历史：Bulk Buy 已发布，正式加购渲染缺陷已定位，修复尚未发布（2026-11-27，当时状态）

- 提交 `b9cee17c22ec198f9e0cd07801e9dc796a83d257` 已推送并实际发布。官方 CLI 完成构建、上传、可路由验证并退出0；后台资源5884398、Deployment ID6265908，17:42 GMT+8，Production/main/b9cee17/Ready/Current。部署地址 `https://01m8e658gcy2sq1tyyjqgkepsg-d7e83d6aec4307f1a21e.myshopify.dev`。CLI已成功登录，不能继续按下方历史“等待登录”处理；未新增密钥、修改.env或生产变量。
- 正式全新隔离空车中，真实SULADA商品选Orange2/Red1显示3件/USD37.38，单次提交后页面出现filter渲染异常。未重复提交，直接进入/cart读回两规格、3件、USD37.38，说明服务端已写入，失败在待响应前端渲染。根因是BulkPurchaseVariants未查询selectedOptions，而Hydrogen把selectedVariant直接作为新行merchandise，CartLineItem.filter因此收到undefined。该路径也可能影响已有购物车新增尚不存在的规格，不仅是首次建车。
- 本地仅补齐真实选项字段，增加实际useOptimisticCart/CartMain渲染回归；旧查询先复现同一TypeError，修复后11/11相关测试、211/211全量测试通过；lint0错误/2既有警告，官方Toolkit Storefront 2026-04 schema校验通过。codegen/build/集合筛选/构建来源审计通过；dev真实空车加购及390px已有车新增颜色均成功，日语详情页入口及Esc回焦点通过。独立MiniOxygen构建版全新空车再次单次POST200、3件/USD37.38，观察到待响应规格行，控制台0错误/警告。修复尚未再次推送或部署，后续须独立批准本次7文件范围；正式旧版不能标记Bulk Buy完全通过。
- 正式性能探针：iphone-18-pro三次TTFB5664/1718/1965ms，总7138/3072/3289ms；经现有代理，不能判定服务端冷/热命中或据此宣称生产提升百分比。英日德代表集合200、canonical正确；robots/llms/sitemap及en/ja/de集合分片均200且charset=utf-8、XML解析有效，135分片未全爬。原证据位于.cache/bulk-production-release-probes-2026-11-27.json。

## 历史：Bulk Buy 与冷读取优化已推送，Production 部署等待 CLI 重新登录（2026-11-27，当时未部署）

- 用户本轮明确回复“允许”，批准已说明的15文件提交 `b9cee17c22ec198f9e0cd07801e9dc796a83d257` 推送至 `origin/main` 及随后 Oxygen Production 部署。重新 fetch 确认远程无新提交，普通 push 成功，`ls-remote` 读回完整哈希一致；未包含三份并行 QA 与两张历史截图。
- 推送前新鲜复验：210/210 Node 测试；lint 0错误/2既有警告；codegen、build、集合筛选、构建来源暴露审计与 diff 检查均退出0。保留 envFile/Router future flag 及构建分析器提示，不称全项目类型检查通过。日志在本机 `.cache/bulk-release-*-2026-11-27.log`。
- 已启动官方 CLI `hydrogen deploy --env production --force --no-json-output`，force仅允许非构建的并行文档/截图差异；未改生产变量、凭据或 CI/CD，未跳过构建/路由验证。CLI 认证过期，当前停在新的设备登录流程，已打开专用 Chrome for Testing 的 Shopify CLI 登录页，要求用户亲自完成登录/安全验证；未代填密码或验证码。首次停在按键打开浏览器的流程已终止，不使用旧设备码。
- 后续用户反馈设备码再次过期，已核实旧CLI进程以认证失败退出、浏览器仍为过期码页面。实时fetch确认HEAD/origin/main仍b9cee17。旧流程没有继续使用；当前重新启动同范围部署并在原标签53替换新授权链接，CLI仍等待授权、页面为登录表单。一次独立auth login非交互检查因需选择账号退出，不计为认证成功。尚未定位原持久会话不可续用的具体原因，不归因为用户操作，也不改密钥或安全设置。
- 用户明确要求加快并禁止新增密钥。已按官方CLI交互选择现有账号（Current account返回成功），但实际Production部署仍要求设备授权，故不能把账号选择当作有效认证。新授权在原标签53正常到达“Confirm and log in”确认页，显示码与当前部署终端一致；终端保持等待，最后确认交由用户本人，未新增密钥/变量或CI配置。正式源文件与已推送提交无差异，远程完整哈希再次读回b9cee17，构建来源审计复验通过。
- 后续用户点击旧确认后，实际页面又要求密码/MFA；旧设备授权已失效，并非CLI已成功。用户完成本次网页安全验证后回到过期码提示，才在原标签53换新链接并保留同一次部署进程；新链接仍要求网页登录，故先前“网页登录后不再登录”的预期未成立，不再据此承诺授权完成。重新复验210测试、lint/codegen/build/集合筛选/来源审计全部exit0、源码无差异、远程仍b9cee17；后台只读确认生产仍584b6d3/Ready/Current。只读后台标签57已关闭，53留给用户完成本次完整登录，其他任务页面不动。
- **尚未取得部署成功证据，Production 仍按旧版处理。** 后续待用户完成认证，再继续实际部署与正式域名 Bulk Buy、购物车、性能及文本编码验收；本条为本地补充，不自动第二次 push。原候选验收及开发店测试证据见下方与[原导航 QA](qa/2026-11-25-header-navigation.md)。

## 上一阶段：Bulk Buy 与冷读取候选已本机验收，开发店模拟支付已完成（2026-11-27，北京时间，当时未发布）

- 当前 HEAD/origin/main 仍为 `584b6d3c8392a32b0e2b885b80759eef9055bd12`，Production 仍为此前导航/留言版；本轮候选尚未推送/部署，需要本次具体授权。复用主目录，保留三份并行 QA、历史截图及缓存。
- 共用集合商品卡补 Bulk Buy，按多规格且存在可购规格展示，不伪造来源后台开关或阶梯折扣。真实浏览器发现并修复悬停层 pointer-events 继承及嵌套筛选 form，批量 dialog 现 portal 至 body；补数量规则、Hydrogen 待提交显示数据及延迟挂载焦点监听。
- 桌面与390px触屏真实多规格加购成功，单次 POST、SKU/数量/金额一致，成功后关闭弹窗并打开购物车；英日德、键盘焦点循环/Esc、单规格隐藏、离线失败及恢复重试已验。210/210测试、lint（0错误/2既有警告）、codegen/build、集合筛选和来源暴露审计通过；官方 GraphQL 校验通过并保留既有弃用警告，纯JS组件validator不计为类型检查通过。
- 冷读取根因是2274商品完整筛选索引的10轮串行分页，现为5轮两端并发，保留全部索引/顺序/筛选及缓存时限。三轮交错真实API对比中位5593→3207ms，完整输出hash一致；首组无改善，本机整页冷样本仍6587ms、缓存命中156ms，不等于生产已提速或所有冷延迟均消失。
- 用户已批准范围内，开发店唯一 Internal QA 商品（Product15548652192017）与官方测试网关已使用；已从后台找到并正常使用访问密码，未改密码保护。测试订单 **#1001 / 19079881883921**，USD1.00、Test=True、Paid、Unfulfilled；卡1 Capture Success，卡2/3均有失败授权记录，无真实扣款/发货，记录保留。不代表正式 Hydrogen 付款订单归属已验。正式店只读显示 Accepting payments / Can't receive payouts，需商家核实打款状态，未改正式支付设置。
- 本轮浏览器任务页已关闭，本机3077/9101预览及失效CLI进程已停止；其他任务浏览器页和全部资料保留。CLI旧设备授权已过期，已停止那次登录与失效CLI进程，使用官方 MiniOxygen 的仅本机构建预览验收，不建立公开隧道，不改凭据；用户无需填写旧授权页。完整范围及限制续写[原导航 QA](qa/2026-11-25-header-navigation.md)。

## 上次发布：导航功能与站内留言已发布 Production（2026-11-27，北京时间）

- 本会话批准推送、生产部署，以及仅 Production 新增私密变量 `CONTACT_RESEND_API_KEY`。已通过正常后台保存并读回仅 Production、Secret、值遮罩，未改其他变量或创建/轮换密钥。用户亲自完成安全验证。
- 本地与远程 main 核对为 `584b6d3c8392a32b0e2b885b80759eef9055bd12`。官方 CLI 部署与可路由验证成功，后台 Production/main/584b6d3 为 Ready/Current：资源 `5882924`、Deployment ID **6264446**、2026-11-27 14:34 GMT+8。正式域名 `https://www.seineshop.com`；部署地址 `https://01m8dvcg5d982j1ehhgccgn2ba-d7e83d6aec4307f1a21e.myshopify.dev`。
- 正式联系页真实提交一封 Internal QA，submission `3c9ab560-7190-48dc-883c-103e97aa39f4`，服务商对象 `01a21bb8-6f95-73c6-9ce7-31b448c5b111` 于14:36 Delivered 至 `hello@seineshop.com`，中日德正文读回一致；不等于用户已读。用户此前截图确认的是11:16本机候选邮件实际入箱，两封证据不混用。商品页及共用联系邮箱已统一，未接入在线聊天。
- 发布前192/192测试、lint（0错误/2既有警告）、codegen/build、集合筛选及来源暴露审计通过。正式188个路由样本全部200/有h1/无旧邮箱；桌面菜单键盘与390px日德联系页正常，真实单件加购后购物车读回1件/$19，未结账/下单，测试购物车保留。
- 正式 robots.txt、llms.txt、sitemap索引和英日德集合/pages代表分片共9项均200并声明charset=utf-8，浏览器XML/日语联系地址及多语言显示复核正常；空栏目排除、公开联系页纳入。未全爬135个分片。iPhone18 Pro冷请求约7.2秒仍作性能观察，既有Clarity/Bing像素CSP限制未放宽；非零余额、真实付款订单仍未验，不称全部业务无缺口。
- 发布后证据续写原[导航验收](qa/2026-11-25-header-navigation.md)，仅本地补充，不自动再次推送；三份并行QA、历史截图与缓存保留。

## 历史：导航与邮箱候选已推送，等待生产私密变量授权（2026-11-27，北京时间）

- 用户截图已确认 Internal QA 留言实际入箱，submission 与服务商对象一致，中日德显示正常。
- 用户本轮明确批准推送及 Oxygen 生产部署；发布前新鲜192/192测试、lint/codegen/build、集合筛选与来源审计通过。已推送 `584b6d3c8392a32b0e2b885b80759eef9055bd12`，实时远程main读回一致；CLI确认Production/main/https://www.seineshop.com。
- 生产尚未部署：已另行询问仅在Production新增现有 `CONTACT_RESEND_API_KEY` 私密变量的授权，未收到答复前不写入。Shopify后台出现安全验证，已保留本任务标签14等待用户本人完成；未代填、未索要验证码。CLI env push已只读检查，具有bulk replace/明文diff行为，不用于仅新增私密变量，避免覆盖其他变量或泄露密钥。
- 本条及用户收件证据仅本地补充，未二次推送。三份并行QA、两张历史截图和原缓存保留。部署/生产域名/真实线上留言验收待上述步骤后继续，不将Git推送当上线。

## 历史：现用邮箱已统一，真实留言投递成功（2026-11-27，北京时间，本机候选）

- 用户确认现用邮箱为 `hello@seineshop.com`，指出详情页残留旧地址。已统一 app 中导航、页脚、详情、文章、帮助、询价备用及留言固定收件；新增一致性回归测试。旧退信证据保留，不改历史记录中的原地址。
- 昨日三条 DNS 只验证 `notify.seineshop.com` 发信域名，没有创建或替换飞书邮箱，收件地址纠正无需重配。域名 Verified / Forge Ready、密钥 Sending access 且仅该域名，本机私密配置生效；不读邮箱、不自动回复访客、不装聊天插件。生产私密配置尚未写入。
- 在整合后的生产构建本机预览，通过真实联系页向 hello 提交一封 Internal QA；submission `101c3cf7-3720-44ab-9380-5b57d44c4cda`，Resend 对象 `01a21b00-a4d1-7505-8233-bab2dcea1db7` 于后台显示 11月27日11:16 Delivered。from/to/reply-to 及 Unicode 正文读回正确；已请用户确认实际邮箱中显示，不将投递事件当作已读证明。
- 远程 `f1b4e71` 的 31 个路径已与当前工作内容安全三方整合，保留 iPhone18/Pro、导航、图库、缓存和双方测试；原代码快照在 Git 忽略缓存，未删改历史。已准备本地提交并通过普通合并纳入远程祖先，合并后的源码树与已验候选完全一致，未 push/部署；原并行 QA/截图保留。
- 最终源码复验 192/192 测试、lint 0错误/2既有警告、codegen/build、集合筛选及来源审计通过。补齐 Apple Pencil/HomeView 两个原404的空栏目及17项日德翻译；180个导航与语言样本全部200，手机与键盘代表操作通过。本机实际商品页全部九个邮件链接均 hello、390px 无溢出；app/public/dist 旧邮箱和真实联系私钥扫描均 0 匹配。整合后 iPhone18 Pro 集合 200，首次冷请求约21秒需后续性能观察。完整范围及历史见[导航 QA](qa/2026-11-25-header-navigation.md)。

## 历史：旧固定收件邮箱被飞书拒收（2026-11-27，北京时间，未发布）

- 三条已批准 DNS 经多个公开解析器读回一致，根域名飞书 MX 保留。Resend 域名 `notify.seineshop.com` 已实测 Verified、Forge Ready；收信/点击及打开追踪未启用，未改 DNS 或邮箱配置。
- 已按本会话授权创建 `Seine Shop contact form` 密钥：Sending access、仅 `notify.seineshop.com`。通过本机剪贴板直存获准的 `.env` `CONTACT_RESEND_API_KEY`，不回显，保留原配置字节、0600/Git 忽略，随后清空剪贴板。未配置 Oxygen 生产环境，未创建全权限或跨域名密钥。
- 浏览器真实 Internal QA 留言双击只产生一次 POST，200 accepted；忙碌时 fieldset 禁用、受理后按钮禁用、焦点归还结果区域、输入保留。原内容/原 submissionId 再试仍 accepted，Resend 列表只出现一封，幂等未重复发信。
- 真实投递 **未通过**：邮件 `01a21af8-6318-7a43-94bb-438b06c7428b` 被标为 Bounced，SMTP 原因为 `550 verify address failed, User not found steven@seineshop.com`。实际 from/to/reply-to 和中日德正文读回正确。已请用户让飞书管理员核对地址创建/启用及外部收信，或提供正确店铺收件地址；不猜换地址、不读邮箱，不把 accepted 当送达。
- 本轮原候选180/180测试、lint 0错误/2既有警告、codegen/build、集合筛选与来源暴露审计通过。远程 main 新增到 `f1b4e71`，与本地导航候选分歧；只做只读合并预检，未覆盖本地或远程，不继续在旧基线修改前台。最终整合与回归、实际入箱和生产部署验收均未完成，未 push、未部署。详见[原导航 QA](qa/2026-11-25-header-navigation.md)。

## 历史：导航联系表单站内发送准备（2026-11-26，北京时间，未发布）

- 用户明确要求完整站内发送，批准 Resend 仅向 `steven@seineshop.com` 发信、仅发信密钥及服务端私密配置；不替换飞书、不读邮箱、不发访客自动回复、不接聊天插件。已由用户完成 Resend 登录并建立 `notify.seineshop.com` 发信域名；未开追踪/收信，尚未验证域名、创建密钥或改环境变量。
- 用户进一步批准仅新增三条子域名 DNS 记录，具体公开记录见[原导航 QA](qa/2026-11-25-header-navigation.md#已批准的-resend-dns-范围待实际写入读回)；主域名飞书 MX/SPF/DMARC 与网站解析不在授权范围。用户不清楚目标域名的管理账号，要求转交上级配置清单；未作 DNS 写入，不访问或修改其他域名。等待上级添加后再核验。
- 联系页与私有 `/api/contact` 局部实现已准备，180 项测试、lint/codegen/build/来源审计及 sitemap 检查通过；仍待配置后浏览器完整提交、真实发信与收件，不能称完整验收或已上线。所有旧代码与并行文档保留，未 push、未部署。
- 上轮账户已真实退出；官方临时 HTTPS CLI 正常退出，3074 监听消失，后台 callback/origin/logout 读回只有生产地址，临时配置已清理。联系页仅本机 3075 的英日德未配置状态已核验，随后本机服务正常停止，不保留公开通道。

## 当前：导航候选账户读回与余额只读权限（2026-11-26，北京时间，未发布）

- 用户本轮完成官方临时 HTTPS 买家登录及商家后台登录，并明确批准新增 `customer_read_store_credit_accounts`。已在 Hydrogen Customer Account API 界面保存并刷新读回，仅此项从未选改为选中；`customer_read_store_credit_account_transactions` 仍未选，其余权限保留。该权限为本店 Hydrogen 渠道共享权限，不是新增余额或充值操作；没有改 `.env`、轮换凭据或改生产回调。
- 候选 `/account/credits` 原返回 Access denied，添加权限后英/日/德均 200、正常空账户状态、无错误提示，private/no-store/noindex；德语 390px 无横向溢出。真实非零余额、充值/扣款与使用余额支付未测也未执行。订单空状态、搜索/清空、账户资料/地址只读及非法订单 404 已验，未创建订单。
- 本轮源码仍是本地未发布候选；联系表单站内发送仍未通过，完整验收未完成，未 push、未部署。临时通道与其他细节见[原导航验收](qa/2026-11-25-header-navigation.md)。本条仅增加本轮事实，保留下方既有发布记录和并行修改。

## 当前：集合页共用商品卡已发布 Oxygen Production（2026-11-25，北京时间）

- 用户确认推送与上线。已读回 `origin/main` 指向 `e7a9c0a2f85ae6fa567bae439e3904af033aee08`；Shopify CLI 报告 `production/main` 部署成功并通过可路由验证。部署地址 `https://01m88cnhnj27k60jh65csneq0m-d7e83d6aec4307f1a21e.myshopify.dev`。
- 正式域名的 Best Sellers、iPhone Duo、iPhone 18 Pro Max、All Products 英日德共 12 个样本均返回 200 并包含新组件。浏览器实测 iPhone Duo 两图标过渡及延迟样式、Quick View、Esc 焦点归还、隔离访客卡片加购 1 件；未结账或下单。正式 sitemap、集合分片、robots.txt 与 llms.txt 均返回 200 并声明 UTF-8。本条仅作本地验收记录，未另行推送。

## 当前：Best Sellers 集合已发布 Oxygen Production（2026-11-24，北京时间）

- 用户确认推送与生产部署。已推送 `372a1b3`、`0c6e816` 并读回 `origin/main` 为 `0c6e8165f8de15d42d514284627d945f77c267ef`。Shopify CLI 确认 SeineShop Production（`production/main`），部署成功并通过可路由验证，部署地址为 `https://01m86ewnvg7rfaajdypc5y8k0k-d7e83d6aec4307f1a21e.myshopify.dev`。
- 本机 Chrome 已补测悬停不挤动网格、键盘关闭后焦点归还、390px 触屏模拟下的筛选和 Quick View。正式域名英、日、德集合与 Quick View API 返回 200；正式站隔离访客浏览器验证主题按钮、Esc 焦点归还及单件直接加购、购物车抽屉打开，未进入结账或创建订单。正式 sitemap 和英、日、德集合分片及 robots.txt、llms.txt 返回 200，声明 UTF-8；未更改生产配置。本证据仅补在本地，不另行推送。

## 当前：商品图库交互与悬停放大已发布 Oxygen Production（2026-11-19，北京时间）

- 用户明确批准生产部署；已核对本地与 `origin/main` 均为 `bd306c595a6dbe31c3c4e41f3c0c5521df311dc9`。Shopify CLI 对 SeineShop `production/main` 部署成功并通过可路由验证，返回 `https://01m7rs1rpyj4bvyffpd979dbmy-d7e83d6aec4307f1a21e.myshopify.dev`。正式域名已复验新交互，未改商品数据、凭据或发布配置。
- 发布前 152 项测试、lint（0 错误、2 条既有警告）、codegen、build、集合筛选及来源暴露审计通过。详见[图库验收](qa/2026-11-12-product-details-collection.md)。本次未再次推送。

## 当前：错误页 SEO 修复已发布 Oxygen Production（2026-11-18，北京时间）

- 本会话批准的 7 文件提交 `878f3898b2988e9d424fef872774b67ba1f1019f` 已推送，实时读回 `origin/main` 完整哈希一致。Oxygen CLI 确认 Production/main，并完成构建、上传与可路由验证，返回部署地址 `https://01m7pq7z5246sp4bmqq95hx0hz-d7e83d6aec4307f1a21e.myshopify.dev`。后台页面要求安全验证，未读回独立部署编号或 Ready/Current 标签。
- 正式域名复测 `/ja`、普通和德语不存在地址均 404/noindex，无 canonical、hreflang、分享 URL 或结构化数据；英日德首页 canonical 与语言替代链接正常。发布前 148 项测试及相关工程检查通过；发布后来源审计通过。详见[原验收记录](qa/2026-11-17-customer-account.md)。
- 正式账户补验结果见下；测试地址保留，付款后正式订单的创建及客户归属仍待验证。本条和 QA 发布证据仅补在本地。

## 前一轮：正式账户补验与错误页修复准备（2026-11-18，北京时间）

- 用户要求继续处理剩余项。重新fetch确认HEAD/origin/main均为7ecfcd5，生产仍为下方Deployment ID6155709；本轮未再次push或部署，未改凭据、环境或支付设置。
- 正式域名已存在有效登录会话；姓名从本轮实际初始Internal QA / Do Not Ship改为带QA标记后恢复，前台重新请求及后台时间线均确认。营销从Subscribed退订至Unsubscribed，后台客户行读回，再订阅恢复Subscribed，前后台再次读回一致。未新增地址或正式订单。
- 已登录账户资料/地址/空订单列表200、非法订单404，响应private/no-store/noindex；日德资料页390px无横向溢出。当前正式浏览器会话购物车为空；此前1件购物车是临时预览会话证据，不代表当前正式站购物车。现有默认Internal QA地址仍保留，删除与付款验收方式已单独向用户询问，未收到答复前不操作。
- 错误页canonical根因是SiteSeo在根加载失败时回退localhost。现已在本地改为错误/无可信配置只输出标题和noindex；SSR回归覆盖根404、子404、配置缺失及正常多语言SEO。148/148测试、lint0错误/2既有警告、codegen含路由typegen、build、集合筛选和来源审计通过。本机 `/ja`、普通/德语不存在地址均404/noindex且无canonical/alternates/og:url/schema；正式sitemap索引123及英日德pages分片XML有效，错误路径均未收录，未改URL生成源或lastmod。
- Toolkit对SiteSeo返回VALID，但明确没有可做TypeScript验证的Shopify组件，不视为全项目类型检查。测试打包时提示原翻译文件重复Load more options键；保留既有构建提示。本轮候选合并此前3份发布记录，具体文件与验收见[原QA](qa/2026-11-17-customer-account.md)。本轮不包含原分析QA并行补充和两张历史截图。

## 发布事实：客户账户已发布 Oxygen Production（2026-11-18 10:03，北京时间）

- 用户本会话分别批准21文件提交 `7ecfcd5b4f762ab59b216859b48f2604fd2cdabc` 推送和随后正式部署；普通推送与部署前实时远程main读回一致。未修改环境变量、密钥、CI/CD或支付设置。
- 官方CLI完成部署及可路由验证；后台Production/main/7ecfcd5为Ready/Current，资源[5773163](https://admin.shopify.com/store/ps83if-c4/hydrogen/1000183956/deployments/5773163)、Deployment ID **6155709**，2026-11-18 10:01 GMT+8。部署地址 `https://01m7p66jdjndwcx8kyez66fgg3-d7e83d6aec4307f1a21e.myshopify.dev`，正式域名 `https://www.seineshop.com`。force仅允许既有非构建QA差异，没有跳过发布验证。
- 发布前145/145测试、lint（0错误/2既有警告）、codegen及独立路由typegen、build、集合筛选与来源审计通过，发布后来源审计再通过。生产首页、日德首页、代表商品、购物车200并加载本次CSS；语言/canonical正确。英/jp/de账户未登录302至对应登录页，页面和.data均private/no-store/noindex。
- robots.txt、llms.txt、sitemap.xml实测200及charset=utf-8；123分片索引与代表子sitemap XML有效，检查的分片不含账户/购物车/结账私有地址；日德及llms/sitemap浏览器显示复核通过。未全量重爬所有分片。额外探测非本站语言地址 `/ja` 为404/noindex，但错误页canonical仍指localhost，保留为既有SEO待办；实际日语地址 `/jp/` 正常。
- 真实客户操作证据来自此前临时预览，本次生产验证未重新登录或写客户数据。付款后正式订单归属仍待验；默认Internal QA地址与1件测试购物车保留，不用于真实发货。验收记录仅本地补充，后续push另行批准；保留原分析QA和两张历史截图。详见[客户账户验收](qa/2026-11-17-customer-account.md)。

## 历史：客户资料与营销偏好本地候选已真实补验，付款订单仍待验（2026-11-17）

- 用户要求完善客户/订单剩余项，并明确批准本次官方临时HTTPS预览和配合测试登录。已完成真实姓名保存/恢复、地址保存、订阅/退订及后台Customers读回；初始空姓名和SUBSCRIBED已恢复。保留1条明确Internal QA / Do Not Ship测试地址，Shopify自动设为首个默认地址；不删除、不用于真实发货。
- 账户页真实邮箱/营销状态、独立订阅/退订、姓名读回和错误反馈、英日德文案已补齐；资料保存不自动订阅。官方登录表单另带默认勾选的营销选项，已提示用户选择，未改正式设置。账户响应private/no-store/noindex，地址提交验证同源；订单详情区分404/503，结账刷新服务端客户身份，失败不静默继续访客购买。
- 同一客户B20A黑色1件/USD19加购并实际进入托管结账，页面识别同一邮箱及Internal QA地址；未填写支付/提交订单，前后台订单仍为空。保留购物车，地址导致结账按加拿大市场显示CAD，未改商品价格或支付设置。付款后正式订单与账户列表归属仍待单独交易验收，不能以本轮进结账代替。
- 日语/德语已登录账户页390px真实设备视口无横向溢出，桌面德语与手机日语截图人工检查通过；已登录资料页200/private,no-store。四份Customer API 2026-04操作Toolkit校验通过；145/145测试、lint0错误/2既有警告、codegen/独立router typegen、build、集合筛选及来源审计通过。独立JSX工具三次仍将Outlet上下文判断unknown，未计为通过；开发预览既有hydration提示保留，不声称控制台全无错误。
- 命令级已有代理fetch成功，HEAD/origin/main均9b558a3，复用主目录保留原规则/分析QA/截图；本次标签已关闭，官方预览已正常终止，临时回调授权检查从200变为400/redirect_uri mismatch，3000监听消失，已确认清理。不改.env/密钥/数据定义/正式店支付设置，未push或部署。详见[客户账户验收](qa/2026-11-17-customer-account.md)。

## 当前：Clarity 已发布 Oxygen Production，GA4 服务端仍待权限（2026-11-17）

- 用户明确批准本次24文件提交上传、仅Production新增 `PUBLIC_CLARITY_ENABLED=true` 及正式部署，并进一步确认目标为Shopify Oxygen。`origin/main`已实时读回 `0452ef40c56957f9d995dc7b87470e1a9b5a0620`；后台 Production/main/0452ef4 为Ready/Current，资源 `5760768`、Deployment ID `6143434`。部署地址为 `https://01m7m99ner133jd68tfvf5ecwy-d7e83d6aec4307f1a21e.myshopify.dev`，正式域名仍为www.seineshop.com。
- Clarity变量最终读回仅Production、值true；首次保存界面同时带Preview，已在部署前移除Preview并重新保存，没有部署Preview。未改本机.env、现有密钥或其他正式变量。CLI首次非交互提示无法确认，随后交互确认Production并成功完成路由验证；`--force`仅允许原有不参与构建的QA工作区差异，没有跳过发布验证。
- 正式商品页项目 `zey8gxj9j0` tag/SDK200、实际SDK0.8.80-beta、collect多次204；初始body全文字遮罩。隔离QA中撤回许可后停止且无新collect，刷新保持拒绝、脚本0；重允恢复，购物车链接触发停止，直接购物车页在允许分析时仍脚本0。Clarity后台仍为安装完成/等待数据处理，尚不宣称回放或热图已生成。
- 英/日/德商品标题、语言及canonical正常，日德无横向溢出。正式内部隔离购物车测试仅黑色1件/USD19，购物车读回一致、add_to_cart仅1条，未结账/付款/创建订单；保留该购物车，不删除。结账像素未连接，GA4服务端开关未配置仍关闭；没有GA4后台入库或完整支付验收。
- robots.txt/llms.txt/sitemap.xml均200且charset=utf-8；sitemap现有123分片索引及首尾两个子sitemap200/XML解析通过，新私有接口不在索引。浏览器日德文字和llms/sitemap显示无替换字符；发布后来源审计通过。Clarity的Bing Cookie同步图片被CSP拦截，未扩大广告域名许可；核心collect204，该控制台限制保留。
- 当前代码已上传并部署；本轮验收补充在原QA和发布说明中。主目录原QA内其他任务段落、两张原截图及六事件发布副本保留；没有删除目录。详细证据见[正式发布验收](qa/2026-11-03-analytics-consent.md#clarity-oxygen-production-发布验收2026-11-17)。

## 历史：Clarity 与 GA4 服务端代码候选及配置准备（2026-11-17）

- 用户要求继续后已完成发布候选复验：137/137测试、lint（0错误/2既有警告）、codegen及独立router typegen、build、集合筛选通过，准备本地提交。计划仅在Oxygen Production新增 `PUBLIC_CLARITY_ENABLED=true` 并发布Clarity；GA4服务端开关保持关闭，原测量ID不变，待解决原资源权限。提交上传目标origin/main、正式配置和生产部署仍须本次具体确认；不改本机.env、不连接结账像素。另一任务的六事件发布副本及QA补充保留。
- **Clarity常用入口（用户要求在项目内保留）**：[Seine Shop分析后台](https://clarity.microsoft.com/projects/view/zey8gxj9j0/dashboard)，用于查看仪表板、访问录制和热图；[Shopify内Clarity管理](https://admin.shopify.com/store/ps83if-c4/apps/microsoft-clarity-prod/app)，用于检查店铺关联。项目为Seine Shop / `zey8gxj9j0`，管理员账号已在团队页核对为用户当前Google登录账号；不保存邮件确认链接或含临时认证参数的网址。
- 用户点击邮件确认后，刷新Shopify读回 **Project link approved by admins ... zey8gxj9j0**；Clarity项目页显示已通过Shopify安装。关联已获批，取代下方此前等待批准状态。项目当前可能自动进入gettingstarted页；平台安装成功提示不等于Hydrogen主站已采集，仍以独立前台部署及实际线上请求为准。本轮仅记录入口与核对关联，未push或部署；fetch成功，HEAD/origin/main仍同为3945896。
- 后续用户亲自点击安装并要求在Shopify后台继续操作。已读回正式店 `ps83if-c4` 的 **Microsoft Clarity** 应用，初始化选择 **Clarity only**，未启用Brand Agents。已向现有项目 `zey8gxj9j0` 提交关联请求，后台明确显示等待项目管理员批准，用户需点击确认邮件链接。主题Clarity JS未开启；本站为Hydrogen，主题脚本不能代替独立主站部署。原用户打开的Shopify后台与应用商店页保留，无本轮新建标签。
- 本次后台操作期间重新fetch成功，HEAD与实时origin/main同为3945896；此前的连接失败已恢复。两份状态/QA更新UTF-8及diff空白检查通过，原代码和截图保留，未push。
- 用户说明没有原GA4账号权限，当前不能创建原数据流回传密钥；尚未授权替换测量ID或新建GA4资源。此后续安装操作不扩大为GA4密钥、订单权限/.env、push或主站生产发布授权。
- 用户明确选择“两项都继续接入”。Clarity已创建 **Seine Shop** 项目，公开ID `zey8gxj9j0`、域名www.seineshop.com；本地真实SDK0.8.77和collect请求已观察，撤回后停止新请求。默认开关关闭，公开页面白名单、敏感查询排除、GPC与全文字遮罩已实现。正式站尚未部署或启用。
- 服务端加购与购买已实现本地候选：购买通过签名付款通知读取Admin真实订单，要求最终结账分析许可回执，私有订单JSON状态CAS避免并发双发；不确定结果不自动重试。代码仅准备配置，不创建凭据/权限/定义，不修改.env。原自定义像素174522627仍未连接、后台尚未升级本轮回执源码。
- 137/137测试、lint0错误/2既有警告、codegen/router typegen、build、集合筛选及构建来源审计通过；末次拒绝签发保护13/13服务端测试及build复验通过。构建Worker沙箱CORS预检204通过；最新预览控制台0错误/警告。Toolkit Admin2026-04查询/写入schema通过，独立JSX工具限制保留。详见[本轮QA](qa/2026-11-03-analytics-consent.md#clarity-与-ga4-服务端候选验收2026-11-17)。没有真实服务端购买或GA4入库证据。
- 当前Google账号可见资源尚未匹配本站G-BKLZMJ9EP7，已询问所属账号；连接器缺少默认认证。待明确批准正确数据流的API secret、专用正式店Admin应用和权限、付款通知签名配置、ORDER私有JSON定义及本机新增配置；生产配置/像素连接/部署另行确认。
- 复用唯一主目录，六事件提交3945896已出现在缓存origin/main，保留全部本轮未提交代码及两张原截图；没有执行本轮push或生产发布。末次fetch遇HTTP/2连接失败，命令级HTTP/1.1重试仍超时；不能把缓存引用当作实时远程验证，下一次提交/推送前重新核对。

## 当前：GA4 六事件本地候选与未连接结账草稿（2026-11-17）

- 用户在本会话确认实施六事件方案。沿用 `G-BKLZMJ9EP7` 和原共享head初始化，新增商品浏览、实际成功加购及匿名结账会话传递；Shopify结账像素独占开始结账、支付信息提交和购买完成事件，`session_start`仍由GA4自动生成。不扩大历史同意门控修复的发布范围。
- 普通/Bulk Buy/样品真实加购、手机5件/USD95结账、单独1件/USD19 Buy now、返回购物车不变、匿名属性写入/拒绝后清空已验。外部结账返回恢复时重置悬挂fetcher，后退后按钮可用；本机隔离接收器验证结账三事件各1次且重复不多计，0外部请求。没有真实支付或订单。
- 用户本人完成后台验证后，创建并保存 **Seine Shop GA4 Checkout** 自定义像素174522627，Required仅Analytics，读回源码一致、界面仍为Connect；未连接、未改17TRACK/全局隐私或数据出售设置。正式主站未部署，不能称线上六事件已启用。
- 全量118/118测试、lint（0错误/2既有警告）、codegen/build、集合筛选、构建来源审计及差异检查通过；候选/构建118文件扫描6项实际敏感值0匹配。范围见[原分析QA中的本轮验收](qa/2026-11-03-analytics-consent.md#ga4-六事件本地候选验收2026-11-17)。Toolkit购物车查询通过并保留旧字段弃用提示；独立JSX返回null类型检查有工具限制，不称全项目类型验收。真实测试店支付、正确GA4资源入库及跨域归因仍待启用后的验证。
- 本地main起点与远程同为483164b；原两张未跟踪截图保留，仅复用主目录。没有新依赖、凭据/.env、CI/CD或schema变更，没有push/生产部署。下一步在最终检查后申请本次 `origin/main` 推送；主站发布和像素连接分别确认。

## 本地仓库第一批精简（2026-11-17）

- 用户确认开始第一批清理：删除未使用的 `app/components/ProductImage.jsx`、`app/components/MockShopNotice.jsx` 及后者专属 CSS；移除 `graphql-tag`、`react-router-dom`、`eslint-plugin-jest` 三项直接依赖声明。GraphQL 工具仍间接使用 `graphql-tag`，保留对应锁定包；所有保留包版本与平台元数据不变。README 和 RELEASE-NOTES 同步说明。
- 开工 fetch 后 main 与 origin/main 同为 `be226a9`，只有一个分支和工作副本；既有两张未跟踪截图保留。没有处理缓存、其他截图、停用分析同意实现、商品预览或旧进度脚本；没有修改凭据、CI/CD、商品或生产配置。
- 本轮验证：99/99 测试、lint（0错误/2既有脚本警告）、codegen、build、集合筛选、构建来源暴露审计通过；`npm ci --dry-run --ignore-scripts --offline --no-audit --no-fund --cache .cache/npm` 退出0，锁文件与声明一致。Hydrogen 内部提示跳过 typegen 后，codegen 命令中的独立 `react-router typegen` 退出0；仍保留 envFile 弃用、React Router 未来选项和构建分析器提示，不视为全项目类型验收。
- 无公开 URL、页面内容或 sitemap 生成源变化，已有 sitemap 测试包含在99项中；删除组件及样式无应用引用，因此本轮没有启动浏览器或复验线上。仅本地清理，尚未推送或生产部署。

## 文档清理（2026-11-17）

用户明确要求删除此前列出的三份旧资料：`docs/plans/2026-11-03-oxygen-production-release.md`、`docs/project-progress.md`、`docs/project-progress.html`。仅清理文档及关联入口，不改网站源码、生产部署或 Git 历史；两张11月4日本机截图保留。历史连接与发布摘要继续保存在本文件，原验收记录保留并标注停用，旧进度服务不再启动。

本轮验证：三文件不存在、两截图仍在；5份修改文件严格UTF-8解码及52个相对文件链接通过，旧服务脚本语法检查和实际运行退出0且仅提示停用；全量lint为0错误、2条既有脚本警告，diff空白检查通过。未推送、未部署。

## 当前：正式环境配置补齐，验收截图按用户要求取消跟踪（2026-11-16，22:46 北京时间）

- 用户明确批准本次12个候选提交推送及主站Oxygen生产部署；`origin/main`已读回完整哈希`1aa4e07ad772dda9a93bdab95d1fb31902ab66d5`。发布前再次通过99/99测试、lint（0错误/2既有警告）、codegen/build、集合筛选及构建来源审计；213个候选/构建文件的本机实际敏感值扫描0匹配。原无关发布方案、旧进度资料和截图保留。
- 用户另行明确批准将现有`CUSTOMERSSAY_SECRET_KEY`、`SECTIONLY_B2B_PRIVATE_KEY`配置到Oxygen Production；两项均设为Secret，最终读回仅Production。未上传整份.env、代发测试凭据或本机服务地址，没有修改其他密钥。生产评价读取与设置、B2B询价表单读取均200，公开评价仍0，内部测试未公开。
- 官方CLI首次部署为后台资源`5746750`/Deployment ID `6129563`，18:37 GMT+8、业务源码`1aa4e07`。用户确认补齐配置后再次部署成功并完成可路由验证；当前后台资源`5749637`/Deployment ID `6132418`，22:44 GMT+8、Production/main/`813e4b6`、Ready/Current，部署地址`https://01m7jd1bn3nq8ea83btyj00ttb-d7e83d6aec4307f1a21e.myshopify.dev`。813e4b6仅增加验收资料，应用源码仍等同1aa4e07，正式域名`https://www.seineshop.com`。使用`--force`仅允许保留不参与构建的文档工作区，未跳过部署验证、未覆盖远程环境。
- 正式站实测Bulk Buy黑2/白3、5件/USD95与Shopify购物车一致；独立运费报价Standard USD12/Fast USD18，之后购物车仍5件。询价联系字段必填，评价弹窗/图片控件可用；英/日/德商品canonical及手机布局检查通过。114个sitemap分片/23967 URL快照均200/UTF-8，未包含私有工作台/API；文本响应charset、浏览器中文/日文/德文及特殊符号正常。详见[原QA的生产验收](qa/2026-11-13-business-layout.md#oxygen-production-发布验收2026-11-16)。
- `/dropshipping`页面已随主站发布，明确显示Development preview；未登录不可导入，private/no-store/noindex，未部署本机独立代发服务，正式环境没有测试店凭据。外部客户OAuth、订单采购/仓库履约/运单回传、自动阶梯价、站内私有附件仍未完成。17TRACK原入口与空输入校验复查正常，未用虚构运单作运输验收。
- 用户明确确认仅Production补充`PUBLIC_CHECKOUT_DOMAIN=ps83if-c4.myshopify.com`并重新部署。正式商品页强刷后控制台无error/warn，Shopify customerPrivacy API已加载，评价/询价/运费读取均200；robots/llms/sitemap/static XML再次200且charset=utf-8。本轮99/99测试及构建来源审计通过，应用代码没有新增变更。
- 验收资料813e4b6经用户确认推送后，用户要求撤回三张正式截图。现仅取消跟踪`2026-11-16-oxygen-inquiry-desktop.jpg`、`2026-11-16-oxygen-reviews-desktop.jpg`、`2026-11-16-oxygen-customization-de-mobile.jpg`，本机原图保留并加入本机忽略清单；文档去掉相对图片链接，保留文字验证结果，不改写Git历史。工程规范明确截图默认本机留存、历史图不作为当前视觉规范；没有清理其他历史图片或无关工作区成果。

## 历史：真实评价/询价补验完成，自主测试规则已调整（2026-11-16，17:45 北京时间）

- 用户明确允许两项真实内部测试，并要求以后常规测试不逐项等待批准。已先同步根规则、工程/Git/业务工具规范、原接入方案及README：最小内部QA可直接执行，已有批准范围不重复申请；保留每次push、生产发布、删除、凭据/.env/权限/数据定义及其他明确红线。
- 新构建网页真实上传一张Internal QA图片并提交3星测试评价，各200；后台1条Unpublished，正文和图片读回成功，公开列表仍0/平均0，商品HTML无测试正文或AggregateRating。真实签名图片代理200/image/png/private,no-store/15377字节，SHA256与原图一致。本机原Worker直连CDN超时，命令级使用现有代理后通过；未改.env/系统配置/生产策略。
- 询价实测发现漏传供应商要求的productTitle，现仅发送服务端Shopify实际标题，保留客户端价格/标题不可信校验；回归先复现失败再修复。原qa@seineshop.example测试询价已保存，但Shopify拒绝其域名、未生成草稿；依据新自主测试规则改用保留示例邮箱qa@example.com补测，生成询价cmwj2n21500fmqx3gqmtw5kfv及原生草稿#D1/1381027840259（Black/6630000794A/1件/USD19），备注和电话一致。相同operationId/payload重放仍同一询价ID；后台保留2条内部询价、1张未付款草稿及关联测试公司/联系人，不删除、不主动通知、不付款/收费/发货。
- 修复后99/99测试、lint0错误/2既有警告、codegen/build、筛选及构建来源审计通过。Toolkit2026-04独立源码检查有17条既有JS/DOM通用类型诊断，修复前基线相同；未记为通过、未加忽略。详见[既有QA末尾真实补验](qa/2026-11-13-business-layout.md)。
- 当前本机预览3008仍仅回环，未重开官方临时公开通道。Oxygen后台仍Connect GitHub、无已连接自动部署仓库；生产Current保持865d945。未push/部署；原无关发布方案/进度资料/截图保留。完整外部客户OAuth、订单采购/仓库履约/运单回传、自动阶梯价、站内私有询价附件仍未完成，通知/付款/公开测试评价未执行。

## 历史：未推送功能补验，真实评价/询价提交待测试授权（2026-11-16，16:27 北京时间起）

- 用户要求每个功能完成先验证，通过后下一步询问是否推送，已先写入根规则和Git工作流。远程main仍46182bd，本地9ece6bc领先10提交；未push/部署，无关历史工作区成果保留。
- 本轮全量99/99测试、lint（0错误/2既有警告）、codegen/build、集合筛选和构建来源审计通过。新构建仅回环3008；评价真实读取/非法筛选与附件拒绝、询价空电话服务端拒绝、三模式切换、390px界面及样品实际加购均补验。英/jp/de私有工作台200，API GET405，测试店草稿只读核对仍verified=true/DRAFT/库存0/2规格/2READY图片。详见[原验收文档末尾的补验记录](qa/2026-11-13-business-layout.md)。
- 后台评价当前手动发布、B2B通知邮箱为空。已单独请求一条未发布内部测试评价/测试图、一条测试询价及自动草稿的明确授权；截至本摘要写入尚未回复，未执行写入，不能称真实提交闭环已通过。未重新开启已结束的官方临时通道，先前客户登录/连接/网页导入证据保留。
- 外部客户OAuth、采购/仓库履约/运单回传、自动阶梯价、站内私有询价附件尚未实现。只有已实现的阶段功能通过本轮代码/边界补验，不把整套商业流程记为完成。

## 历史：客户登录与测试店工作台联调通过，临时通道已关闭（2026-11-16，北京时间）

- 用户本轮回复「允许本次临时测试链接」，批准官方临时 HTTPS 开发预览，仅用于客户登录及指定测试店联调。用户完成网站客户登录后，真实返回携带原商品参数的工作台；连接指定测试店、网页导入B20A、查看商品、刷新后连接/任务持久化均通过。目标仍为15524635443473、结果reused，没有重复创建或改写商品。
- 官方临时预览使用本机3007，独立服务3460仍回环。已正常终止本轮预览，3007监听和对应连接进程均不存在。相同临时回调的官方授权检查从清理前200变为清理后400/redirect_uri mismatch，确认临时回调不再获准；没有修改生产回调。无生产发布、外部客户店分发或实际订单授权。

- 沿用已批准的完整方案，新增 `/dropshipping`（英/日/德）：商品 Dropshipping 模式绿色入口、账户菜单、登录返回、连接/商品/订单区域、商品链接导入、任务记录和显式重试。网页不接受浏览器提供的租户/凭据；独立 Node 服务仅监听 127.0.0.1:3460，校验签名、时间、nonce、Host；会话 AES-GCM 加密并绑定租户/店铺。当前是指定测试店链路，未来入口面向真实客户，但独立客户店OAuth与完整订单业务尚未开放。
- 用户本轮明确回复「允许这项测试配置」，仅测试店新增 SHOP 应用私有 JSON 定义 `connection_vault` / `order_ledger`，均已真实 API 读回 type=json、Storefront NONE；CLI 配置校验 valid=true/issues=[]。本机 `.env` 只追加 `DROPSHIP_SERVICE_URL=http://127.0.0.1:3460`，原有字节保留、0600、Git 忽略。使用原密钥，无新增密钥或正式店配置变更。
- Shopify CAS 私有存储限制20连接、50任务、每字段100 KB，冲突重读，超限停止、不删除。此前空状态只读检查保留在QA；本轮实际私有字段读回为1个加密开发连接、1个completed任务，未输出客户ID或凭据。原B20A草稿再次独立只读核对：DRAFT/未发布、2规格、2图片READY、库存0，未修改商品。
- 本轮99/99测试、lint（0错误/2既有脚本警告）、codegen/build、集合筛选与构建来源审计通过。源码/文档/构建256文件针对6项实际敏感值扫描0匹配。既有Admin/Customer GraphQL 2026-04校验证据保留；本轮无查询变更。Hydrogen组件检查仍未发现适用Shopify组件，不能当作完整TypeScript验收。保留nonce hydration、React Router未来选项、envFile弃用及构建分析器提示。已登录桌面及390px日德手机、private/no-store/noindex响应、错误CSRF拒绝均实测；见[本轮HTTPS QA](qa/2026-11-13-business-layout.md#临时-https-客户登录联调2026-11-16)及[已连接工作台截图](qa/2026-11-16-dropship-workspace-connected-desktop.jpg)。
- 修复官方临时代理终止TLS导致本机URL为HTTP、浏览器Origin为HTTPS而同源校验403的问题：只在开发构建、精确官方域名与HTTPS转发协议下恢复请求URL，再创建会话/校验。仅开发构建允许HTTPS官方预览访问本机HTTP服务；最终生产包两个调用均为development=false，未放宽生产。没有保留临时诊断日志、修改.env或新增密钥。
- `order-plan.mjs`已准备订单快照读取与纯代码校验：付款/取消、完整行数据、稳定规格映射、未履约数量、币种、订单变化、单独采购收款及数量核对；未接到运行中的订单处理。没有新增订单/客户/履约权限、创建订单、付款或发通知。外部客户OAuth、真实采购/仓库履约与运单回传、自动阶梯价、私有询价附件仍待实施。
- 本轮开工与提交前fetch均通过现有本机代理成功，origin/main无新增，保留原9个本地提交及无关发布方案/旧进度/旧截图。官方连接组件仅下载到忽略的项目工具缓存，未安装全局依赖或修改系统/持久Git配置。复用主目录，不维护进度图、不删除文件、未push或部署。

## 历史：测试店草稿导入已连通，运费入口更名（2026-11-16，北京时间）

- 用户本轮明确批准「允许测试应用、配置和映射定义」。官方 CLI 创建 **Seine Shop Dropshipping Dev**（App ID 447811256321，组织 233393793），仅在免费开发店 `seine-shop-dropship-test.myshopify.com` 启用开发预览。配置和源码保存在 `apps/dropshipping/seine-shop-dropshipping-dev/`，没有发布应用新正式版本或选择不可逆分发方式。
- 本机 `.env` 仅新增获准的 `DROPSHIP_APP_CLIENT_ID`、`DROPSHIP_APP_CLIENT_SECRET`、`DROPSHIP_TOKEN_ENCRYPTION_KEY`，文件 0600/Git 忽略，不记录值。官方 client credentials grant 只用于同组织开发店，管理 token 仅内存缓存并按需重新获取；不是独立客户店 OAuth。加密密钥为后续授权存储预留，本轮尚未存储客户店 token。
- 已建并读回三类应用私有定义，均 Storefront NONE：Product app.source_id（`id`/unique）、Variant app.source_id（单行文本）、product_mapping 元对象（源店铺/商品、目标商品引用、规格映射、币种和快照哈希）。实测 customId 查询要求 `id` 类型，原空单行定义已修正；源公开商品只读复用现有 PRIVATE_STOREFRONT_API_TOKEN，未改正式店凭据。
- 实际导入一个 **B-20A 3-in-1 Foldable Wireless Charging Station** 草稿：源商品 9764421861635 → 测试商品 **15524635443473**。两个规格、两张图片 READY，逐规格售价/选项/SKU/图片关联及私有映射读回通过；库存保持 0、tracked/DENY、DRAFT、publishedAt=null。再次运行返回 reused/相同目标 ID，没有第二次建品或覆盖商家编辑。可用 `run-import.mjs <handle> --verify` 重做只读核对，证据位于忽略的 `.cache/dropship-import-readback-2026-11-16.json`。
- 运费入口改为 **Estimate shipping**，日语「送料を見積もる」、德语「Versandkosten berechnen」，保持在批发购买按钮下。新构建桌面/英日德手机、真实USD12/18报价、Escape焦点与购物车不变已验；[红圈截图](qa/2026-11-16-shipping-estimate-entry-annotated.png)和[完整 QA](qa/2026-11-13-business-layout.md#运费命名更新与开发店草稿导入2026-11-16)已补齐。82/82测试、lint 0错误/2既有警告、codegen/build、集合筛选与构建来源审计均通过，真实密钥扫描0匹配；独立App配置与GraphQL 2026-04校验通过。没有新增公开 URL；保留现有 sitemap 源和商品条目，不伪造 lastmod。
- 当前完成的是本地服务端商品导入链路，网站代发工作台、独立客户店授权、订单采购/履约运单回传、自动阶梯价和私有询价附件仍待开发。没有测试订单、真实交易、正式店商品/库存写入、push 或生产部署。本轮只复用主目录，保留原有无关修改；官方初始化生成的空 Git 元数据已移动保存到 `.cache/tooling/dropshipping-scaffold-git-2026-11-16`，未删除。

## 历史：免费代发测试店、后台恢复与运费查询（2026-11-16，北京时间）

- 用户明确要求创建免费的代发开发测试店；已通过专用浏览器的 Dev Dashboard 创建 **Seine Shop Dropship Test**，域名 `seine-shop-dropship-test.myshopify.com`，后台入口 https://admin.shopify.com/store/seine-shop-dropship-test 。刷新开发店列表读回 **Dev / Basic**，组织 My Store（233393793）、店铺 ID 99029909777；后台域名页再次读回该主域名 Connected。未选择付费试用、购买套餐/域名、生成示例数据或开启 feature preview；没有安装应用、创建凭据或测试订单。Basic 是开发店模拟功能环境，不是新购付费套餐。
- 测试店用于模拟代发客户店，与供货店 `ps83if-c4.myshopify.com` 分开。官方开发店限制为测试用途、密码保护、不能处理真实交易或转交客户；后续授权应用、商品映射、采购与履约回传尚未完成。见[现有方案的测试店记录](plans/2026-11-13-reviews-b2b-integration.md#免费代发测试店2026-11-16)。
- 按用户要求补充[运费入口圈选图](qa/2026-11-16-shipping-entry-annotated.png)：基于已有本地预览原图，圈出 Buy now 下方右侧 More Shipping Options，保留原图；仅增加标注，没有改变界面或发布生产。

- 用户已完成安全验证，专用 Chrome for Testing 实际打开 Seine Shop / ps83if-c4 后台。Sectionly 设置子页首次导航曾报应用错误，重新加载后恢复；不是登录阻碍，也不能据此断言功能不存在。系统姓名/公司/邮箱必填，自定义字段只见文字/下拉/数字，无附件类型；通知邮箱为空、MOQ=1。应用介绍提供询价→报价→付款链接→支付转订单，当前没有真实询价，交易闭环尚未实测。
- 用户明确批准创建 **365 天、仅服务端** B2B 私钥，权限 config:read / products:read / inquiries:write，并仅替换本机 `.env` 的 SECTIONLY_B2B_PRIVATE_KEY。后台读回 Active、到期 **2027-11-16（UTC）**；本机文件 0600、Git 忽略，逐行确认其余环境项不变，剪贴板已清空。真实 `/form-config` 与 `/b2b-products` 均 200，本机 Worker 询价 setup 同样 200/defaultMoq=1；没有真实询价、草稿订单或通知，也没改生产密钥。原 1 天密钥已过期，未撤销其他密钥。
- 本地新增 **More Shipping Options**，位置在批发购买按钮下；目的地下拉、州省/城市/邮编/街道与 Shopify 固定配送报价接通。使用独立估算 Cart，不修改原购物车或地址簿、不创建订单。真实验收：B-20A 黑色 1 件寄美国公开示例地址，Standard USD12 / Fast USD18；6 件均返回 USD0，符合现有后台免运费条件；原购物车仍为 5 件。只估算本商品，最终费用/税费在结账复核；没有接承运商实时报价或复制时效承诺。
- Shopify 原生 Companies 和 Catalogs 在本店 Basic 后台实际可用、当前均为空；新目录能打开，但产品/计价编辑要求先保存。已取消保存，没有新建公司、目录或折扣。折扣列表为空，创建类型只见四种 Shopify 原生折扣；不能把“无额外应用类型”或目录入口当作自动阶梯计价已验证。需继续核实原生 B2B 买家身份/市场/阶梯能力；既有管理 App 历史为单店 custom distribution，不能直接给独立客户店使用。
- 运费实现此前 74/74 测试通过；lint 0 错误、2 既有警告，codegen/build 和集合筛选/构建来源审计通过。桌面/手机、失败保留、键盘与语言验收详见[现有布局 QA](qa/2026-11-13-business-layout.md#商品页运费查询与后台恢复2026-11-16)。新资源 private/no-store/noindex，保留原商品 URL，未加入 sitemap。阶段成果保存为本机提交，未 push/部署；完整自动阶梯价、私有询价附件、代发连接/同步/履约仍未完成；用于模拟客户的测试店现已创建。本次仅补充文档和圈图，不以此前工程检查代替新功能验收。
- 本次复用主目录，提交前再次 fetch 成功且 origin/main 无新增，本地既有 6 个提交及已有未提交成果保留。无关发布方案、旧进度文件与截图没有纳入本次修改范围；没有新工作副本，不删除文件。

## 历史：三种采购模式完整方案批准与批量购买（2026-11-16，北京时间）

- 用户补充：代发由本站自己的仓库发货；数据优先存 Shopify 原生资源、元字段、元对象与文件。原先外置 SQL 数据库建议已降为历史草案，接入方案改为 Shopify 优先；仍需核实私有附件、应用授权、并发任务恢复与运行能力，不把数据存储当作自动同步已经实现。已把专用浏览器的 Seine Shop 安全验证页置前，页面提示身份验证器验证码，等待用户自行完成。
- 已有 CLI 认证仍可执行 Admin 只读查询，读回本店 Basic/非 Plus 及完整 PRODUCT 元字段定义；公开参数与评价字段可复用，来源字段继续 NONE。没有新增认证、权限、定义或业务数据。Functions 的单店自定义应用在 Basic 不适用，已记录官方依据；自动阶梯价仍待核实现有应用/原生能力。
- 本轮已本地实现 Bulk Buy：公开 SKU 分页、独立数量/合计和一次多行购物车操作；独立验收会话真实加入黑 2/白 3 件，Shopify 两行和 USD 95 合计一致，未创建订单/付款。69/69 测试、lint（0 错误/2 既有警告）、codegen/build、集合筛选和构建来源审计通过；桌面/手机、失败恢复、键盘及日德译文验证见[本轮 QA](qa/2026-11-13-business-layout.md#多规格批量购买与-shopify-优先方案2026-11-16)。完整代发、自动折扣、私有附件和运费仍未完成；代码未提交、未 push/部署。
- 用户于 2026-11-16 明确回复“推进”，批准完整方案；具体配置、数据库、真实业务写入、push 与发布仍分别授权。本轮使用系统已有代理进行单次 fetch 成功（未修改持久配置），远程 main 无新增提交，本地领先 5 提交及未提交成果保留。开始实现真实多规格批量购买。Shopify 后台待用户安全验证，实际发货方式和云账号信息已异步询问。

- 用户最新要求三模式及每个按钮后的页面/业务结果完整对齐。完整清单并入[原接入方案](plans/2026-11-13-reviews-b2b-integration.md#三模式完整流程方案)，跨系统方案已批准；不能把代发咨询、邮件附件或前端假价格当作完整实现。
- 已本地加入三模式、定制流程/询价与1件普通样品加购入口；代发货目前只是明确标注未同步的咨询草稿。独立店铺连接、导入/上架、映射、订单同步、履约物流，以及自动阶梯计价、配送报价和站内附件仍待开发/验收。批量采购已由本轮 Bulk Buy 补齐，尚未上线。
- 新鲜63项测试、lint（0错误/2既有警告）、codegen/build、集合筛选和来源暴露审计通过。构建预览在专用浏览器验证；证据追加到[既有布局QA](qa/2026-11-13-business-layout.md#后续三模式阶段草稿与完整目标2026-11-13)。业务提交均本地截住，未写真实询价/订单。
- 开工fetch曾超时，重试成功后核对origin/main无新提交；原5个本地提交及无关未提交资料保留。本轮代码与文档仍是未提交草稿，未push/部署，未改.env/密钥/数据库/CI/依赖。
- 2026-11-14重启本地预览时，CLI读取远程环境提示Shopify认证失败，但已从原有本机.env启动；未更新认证或凭据。此处不代表生产/真实代发业务已接通。

## 询价必填联系方式与参考评价区复核（2026-11-13，北京时间）

- 用户要求联系方式必须填写；本地将电话/WhatsApp 改为必填，保留邮箱必填，并增加服务端拒绝空白/无效号码及规范转存的校验。原布局验收与截图为上一版；本轮验收见其末尾补充。
- 再次实看参考站 B20A：导航含 Reviews，区域在 More Images 后，实际加载 Trustpilot iframe；本次展开正文仍空白，不据此断言商品没有评价。
- 本轮全量 63 项测试通过，lint 0 错误（2 既有警告）、codegen/build 和来源暴露审计通过。浏览器确认空电话阻止提交、无效号码提示及合法号码幂等重试；所有业务 POST 均本地拦截。
- 本轮未修改应用配置/.env，未提交真实业务数据、推送或部署。

## 商品询价与评价入口布局（2026-11-13，北京时间）

- 按用户后续要求，实际查看参考商品页及批发/定制弹窗，主询价按钮移至价格右侧、数量阶梯紧跟价格，弹窗按服务类型/需求/联系信息排列，桌面双列、手机单列；评价区保留详情图后位置，精简标题与写评价入口，采用单选星级。见[布局验收与新版截图](qa/2026-11-13-business-layout.md)。
- Sectionly B2B 官方公开 Headless 文档及 form.js 未提供附件上传能力；这不等于已核实其内部没有其他接口。当前邮箱与电话/WhatsApp 均必填，电话经前后端校验后保存为询价自定义字段；样品链接/目的地备注可选，附件使用邮件补充，没有新增存储或上传功能，没有改后台/.env/密钥。
- 本地全量 62 项测试通过，最终相关回归 27 项通过；lint 0 错误（2 既有警告）、codegen/build、集合筛选及来源暴露审计通过。构建预览与截图在专用浏览器完成，提交交互仅在本地拦截，未产生真实业务记录或通知。
- 本次恢复后 fetch 及提交前再次 fetch 均成功，远程无新增提交；既有无关文档/截图改动保留。未 push、未部署。本次没有新增工作副本。

## 评价与询价本地接入（2026-11-13，北京时间）

- 用户已批准商品标题下紧凑评分、详情图后评价区，以及现有首屏/Wholesale/OEM/ODM 共用在线询价弹窗；本次已实现在本地主目录，未新建副本。
- 用户完成专用 Chrome for Testing 登录，并明确授权创建两把本机开发私钥：B2B 有效期 1 天，权限 config:read / products:read / inquiries:write；Customerssay secret key 用于评价读写。仅新增本机 Git 忽略的两个变量，未改生产、旧密钥或其他连接参数；密钥值不记录于文档或提交。
- 两应用真实只读 API 已返回 200：Customerssay 当前代表商品 0 条评价，表单仅强制评价内容（评分/邮箱仍由接口要求）；允许图片。B2B 默认 MOQ=1、额外字段为空，代表商品未列为专门报价商品。网站按用户批准保留原有通用询价入口与零售价格/购买，不启用隐藏价格或结账限制。
- 真实请求已通过本地 Worker 资源接口读取；运行环境不支持 fetch 的 redirect:error，改为 manual 并拒绝 3xx，避免跟随跳转发送私钥。专用浏览器内扩展会干扰开发页 hydration；同一浏览器中的隔离本地验收页面无该扩展节点且无控制台错误，未修改用户扩展或系统设置。
- 本轮本地检查为 62 项测试通过，lint 0 错误（2 既有警告），codegen/build、集合筛选和构建来源审计通过；文档及前台构建扫描未发现两把新私钥。另有一次浏览器配置排查范围过宽，将相邻 GEO SEO 服务的既有凭据带入工具输出；未写入仓库，尚未轮换，后续轮换需要单独授权，不重复记录凭据值。
- 页面/接口验证、截图与未完成项见 [本轮验收](qa/2026-11-13-reviews-b2b-integration.md)。没有提交真实评价、图片、询价，未创建草稿订单或发送通知；真实业务写入、生产配置与发布仍需具体授权。未 push。

## 历史：本地 main 同步与业务工具开发准备（2026-11-13，北京时间）

- 用户要求拉取远程修改，并将本地必要规则合并到 main；本轮从 `a07e30e` 快进至已获取的 `origin/main` `46182bd`，纳入 12 个提交、51 个文件的远程改动。本轮首次 fetch 25 秒超时；有界重试后 fetch 成功，重新核对远程仍为 `46182bd`，同步后的双向提交日志为空。
- 原有已跟踪文档改动已保存到 Git stash（说明 `seineshop-preserve-local-docs-before-main-sync-2026-11-13`），恢复时保留两边记录并处理状态/旧进度文件冲突；备份未删除。既有未跟踪截图与验收文件保留。旧进度文件仅做冲突恢复，没有增加本轮任务或维护流程图，不纳入本轮规则提交。
- 根任务入口加载第三方业务工具规则，保留远程 sitemap 同步与来源保护要求；品牌按本会话提供的最新规则统一为 Seine Shop。下文的应用安装、商品和生产结果均为带日期的历史核验，本次未重新访问 Shopify 后台或发布生产。
- 本轮验证：48 项 Node 测试全部通过；规则/方案及必要历史证据共 8 个 Markdown 的 UTF-8、44 个相对链接、冲突标记及凭据格式检查通过；`git diff --check` 通过。应用源码与同步后的远程基线无差异；没有为纯文档提交重新声明前台构建或线上验收。旧进度 HTML 内联脚本语法通过，原有发布方案改动与备份逐字节一致。
- 该次规则同步时 Customerssay 与 Sectionly B2B 尚未接入前台；当时的开发候选范围见 [接入方案](plans/2026-11-13-reviews-b2b-integration.md)，须经用户确认后实施。未创建密钥、修改 `.env`、提交真实评价/询价、发送通知或部署。规则合并仅为本地 Git 工作，不包含 push 授权。

## 近期 URL sitemap 全量核对（2026-11-12）

正式 sitemap 索引及 108 个分片读取完成，22,011 个唯一条目无重复。近期 908 个商品与 6 个集合/页面地址，英日德共 2,742 个预期 URL 全部存在；旧物流路径已移除，新路径正确包含，商品 lastmod 均存在。11 项 sitemap 测试通过。此前动态 sitemap 更新已在生产生效，本轮没有发现遗漏，无需改代码或重新部署；没有推送 GitHub或重复提交 Search Console。详见 [验收记录](qa/2026-11-12-recent-sitemap.md)。

## Order tracking 正式路径已调整（2026-11-12）

用户指定正式地址改为 https://www.seineshop.com/page/order-tracking 。已部署提交 `865d945`，部署标识 `01m775wvg0wbnsybxsa2as7agk-d7e83d6aec4307f1a21e`。旧 `/order-tracking` 返回 301 至新地址；日语、德语保留对应语言前缀并同样迁移。页脚、客服页、SEO 与 sitemap 已同步；正式三语言新页 200、UTF-8、自指 canonical、sitemap 仅包含新路径均验证通过。浏览器验证旧地址跳转及新路径内官方示例查询（Not Found）。48 项测试、lint、codegen、build、集合筛选及来源暴露检查通过。未推送 GitHub。

## 历史：Order tracking 初始路径已部署生产（2026-11-12）

用户明确要求“部署到线上”，已将 `17a5b3d` 发布到 Production，部署标识 `01m775bhyss7hz1ftchcb4q7m3-d7e83d6aec4307f1a21e`。正式地址 https://www.seineshop.com/order-tracking 。部署前重新通过 48 项测试、lint（0 错误、2 既有警告）、codegen、build、集合筛选及构建来源暴露检查。

正式英/日/德页面均返回 200、UTF-8、自指 canonical 和 index；三种语言 sitemap 已包含对应物流页面。robots.txt、llms.txt 编码正常，购物车保留 noindex，浏览器确认购物车内容及结账入口正常（未结账）。正式页官方示例单号成功返回 China Post / Not Found；手机宽度无横向溢出、日语显示和页脚入口已验证。没有真实有效物流单号，真实包裹轨迹仍未核验。此次没有执行 git push。验收细节见下方记录及 QA 文档。

## 历史：Order tracking 本地开发完成（2026-11-12）

新增 `/order-tracking`，以及日语、德语版本，使用 17TRACK 官方单号查询组件，按提交加载，无需 API key。已加入页脚、客服页、SEO 标题描述及 sitemap。输入校验、15 秒脚本失败重试、服务延迟提示和外部备用查询已实现。单号不放入本站地址或自定义分析事件，不存储到本站后端。

48 项测试通过；lint 0 错误、2 项既有警告，codegen/build 和构建来源暴露检查通过。浏览器验证了空输入、官方示例号返回 Not Found、客户端导航后查询、日语文案和 390px 手机布局。无真实有效物流单号，未声称已验证真实包裹时间线。官方免费组件保留 17TRACK 标识及可能的广告。此次未部署、未推送；发布须按根规范确认。详见 [验收记录](qa/2026-11-12-order-tracking.md)。

## 来源品牌检查完成（2026-11-12）

用户补充要求采集内容及页面功能代码不得包含来源品牌，替换名为 Seineshop；已同步根规范与商品规范。全量读取本批 908 商品、3,643 SKU，共 38,622 条公开字段/媒体记录，来源品牌匹配为 0；app、public、服务入口及客户端/服务端构建产物检查通过。另读取正式网站 3 个代表页面/文本资源与 70 个 JS/CSS 文件，共 73 项，全部成功且匹配为 0。

发布检查已增强为识别大小写、空格、点、下划线、连字符及全角写法。lint 0 错误、2 项既有警告。此次只更新内部规则与检查脚本，没有需要替换的公开内容，无需重新部署；未推送 GitHub。后台私有来源链接、采集证据和供应商专属授权图片记录继续保留，用于用户此前要求的货源对比。本次检查范围为文本、图片 URL/alt 与代码，不包含对全部图片像素的 OCR。核查结果保存在被忽略的 `.cache/catalog/iphone-duo-2026-11-12/public-brand-audit-summary.json` 和 `live-brand-audit.json`。

## 详情图库、集合页与 SEO 已发布（2026-11-12）

908 商品的详情图区域已补采，203 商品追加 2,099 张场景图且全部 READY；3,643 SKU 的独立公开参数全量核对一致。原图、普通售价及每 SKU 库存 100 保留，全部来源图片记录存后台私有元字段。商品分类和材质筛选数据已补齐。详情页完整图库、SKU 缩略图及参数切换、集合页分类/排序/分页、手机布局和导航入口已在本地完成，45 测试及构建等检查通过，见 [验收记录](qa/2026-11-12-product-details-collection.md)。

本轮用户明确要求“上架一个商品集合页”，授权该页面及商品详情展示发布；既有集合和商品继续使用，不创建重复集合。已将 b444fcd 部署至 Production，发布标识为 `01m770yqrmdk52peqtkxqqxdzp-d7e83d6aec4307f1a21e`。正式集合页、SKU 图片切换、完整图库和图片弹窗已通过浏览器复验。909 个 sitemap URL 无缺失，Googlebot/OAI-SearchBot 能读取商品内容，HTML/robots.txt/llms.txt 的 UTF-8 编码通过。尚未执行本批 git push，推送仍须按根规范单独取得批准。此前 Shopify 后台浏览器登录过期，但分类浏览已使用集合数据实现，不再依赖该登录来配置筛选。

## 历史：库存已更新，SEO 代码当时待发布（2026-11-12）

用户要求 iPhone Duo 全部 SKU 库存设为 100。已对 908 商品 / 3,643 SKU 启用库存跟踪，并在唯一线上履约地点设定可售 100，总计 364,300；全量读回通过。此记录取代下方上架时“不跟踪库存”的历史状态，不代表供应商现货确认。集合 SEO 标题与描述已更新到 Shopify。

SEO 候选已补 CollectionPage/ItemList、商品面包屑、UTF-8 HTML 和可选 llms.txt；42 项测试、lint、构建、筛选与来源暴露审计通过。生产 sitemap 覆盖本批全部 909 URL，Googlebot/OAI-SearchBot 可读取。新增代码尚未推送或部署，线上仍使用原结构化模板、llms.txt 尚未上线。详见 [本轮验收与发布范围](qa/2026-11-12-inventory-seo.md)。


## iPhone Duo 商品上架完成（2026-11-12 11:49 北京时间）

已通过当前浏览器完整采集原始 906 组及次日新增 2 组，共 908 组 / 3,643 个 SKU。Shopify 新增 895 组 / 3,611 SKU，更新既有 13 组（现 32 SKU，补入 19 个颜色变体）；全部 ACTIVE，并发布到 Online Store、Headless、Hydrogen。新建自动集合 `iphone-duo`，API 读回 908 组，前台集合和 21 款式商品切换已验证。

普通售价逐 SKU 等于采集时来源主报价（USD ×1），批发阶梯价仅存后台。`custom.source_urls` 保存原链接，`custom.source_snapshot` 保存完整参数，较大记录由 `custom.source_snapshot_part_01` 至 `_03` 分段并索引；`custom.sourcing_record` 保存逐 SKU 原价、阶梯价、MOQ 和来源映射。上述字段及采集时间/状态均为 Storefront NONE。全量读回 SKU、价格、来源、阶梯价、变体主图及三个渠道校验零差异。

图库补传已完成，唯有同一商品的 2 张来源图片持续返回 HTTP 404；其原始 URL 和原因保存在私有快照中，其他图片与各变体主图可用。来源库存未验证，不虚构供货库存；既有库存未改动，新商品采用不跟踪库存。前台图库组件现有显示数量上限未改动，完整采集图库保存在 Shopify 和私有记录。

证据位于被忽略的 `.cache/catalog/iphone-duo-2026-11-11/`，详细记录见 [验收](qa/2026-11-12-iphone-duo-import.md)和[计划](plans/2026-11-11-iphone-duo-import.md)。本轮未推送 Git、未部署前台代码、未安装折扣应用、未改变店铺密码或执行完整结账。

最近更新：2026-11-11 17:08（北京时间，UTC+08:00，连接核验记录时间）。本文件保存当前连接/授权摘要和带日期的历史；处理店铺、凭据或发布时仍须核对实际状态。长期规则见根 AGENTS.md 和 docs/rules/；旧独立进度记录已于2026-11-17按用户要求删除，后续接手以本文件最新摘要为准。

## 本机连接核验（2026-11-11 17:08 北京时间）

本机项目 `/Users/rivengao/Desktop/seine/seineshop` 已通过 Shopify CLI 关联 `ps83if-c4.myshopify.com` 的 SeineShop（storefront `1000183956`）。`hydrogen env list` 读回 Production（production / main / https://www.seineshop.com）和 Preview（preview）；`.shopify/project.json` 已确认被 Git 忽略。本次未拉取 `.env`、未接通管理 API、未推送或部署。生产实际提交未核验；既有发布任务仍保留 T13，历史 13/15 数量不作为本机重新验收结果。下一步按具体开发需求准备本机运行环境。

以下发布摘要为历史记录，不代表本次生产核验。

## 三款业务应用已安装（2026-11-12，北京时间）

- 目标实测为 Seine Shop / `ps83if-c4.myshopify.com`。用户分别确认 Customerssay 权限及 B2B、17TRACK 权限后，通过 Shopify 正式安装确认页完成；后台 Installed apps 列表已同时显示三款应用。
- Customerssay.ai Reviews App：后台 Dashboard 正常打开，Manage Reviews、Collect Reviews、Headless 入口可见；当前显示 0 条评价。后台路径 `/store/ps83if-c4/apps/customers-say-ai/app`。
- Sectionly：B2B Wholesale：通过官方 `https://b2b.sectionly.ai/` 填写本店域名进入 Shopify 授权，安装后 Welcome 页面正常打开；Inquiries、Quote Settings、Headless 可见，初始引导为 0/4。后台路径 `/store/ps83if-c4/apps/sectionly-b2b-wholesale/app`。
- 17TRACK：正式应用为 `https://apps.shopify.com/17track`；Shopify 应用详情明确显示 Installed November 12, 2026。首次回调返回 Unauthorized；从后台 Open app 重新打开后正常进入中文欢迎引导，显示已获 50 次查件机会、引导 1/4。后台路径 `/store/ps83if-c4/apps/17track-order-tracking-free`。
- 未选择付费订阅、未创建 Headless 密钥、未改 `.env`，未主动配置通知/邀评、MOQ 或隐藏价格，未创建测试评价、询价和草稿订单。Customerssay 与 B2B 的 Hydrogen 前台集成尚未实施；17TRACK 应用安装也不能代替既有物流查询组件的验收。
- 本轮 fetch 已成功，发现 origin/main 为 `46182bd`、本地落后 12 个提交；已只读核对远程根规范与状态，远程另有 17TRACK 公共查询组件及 `/page/order-tracking` 上线记录。本次仅更新独立工具规则和追加安装事实，保留本地已有成果，未合并源码、提交、推送或部署；后续源码工作须先处理本地与远程同步。
- 长期加载入口为根 AGENTS.md 的任务必读表 → [第三方业务工具](rules/business-tools.md)。下节为安装前历史，浏览器限制已由用户指定的远程调试连接解决；不再作为当前阻碍。

## 历史：业务工具选用与待安装（2026-11-12，北京时间）

- 用户在当前会话明确要求将 Customerssay.ai Reviews、Sectionly B2B Wholesale 和 17TRACK 安装到 Seine Shop，并将后续使用入口写入项目规则；目标店铺为 `ps83if-c4.myshopify.com`。长期入口见 [第三方业务工具](rules/business-tools.md)，根 AGENTS.md 已增加对应任务必读条件。
- 公开资料已核对：Reviews Headless 文档对应 Customerssay；B2B Headless 文档对应独立的 Sectionly B2B Wholesale；17TRACK 所给链接是 Track Your Parcel 物流说明页，正式 Shopify 应用入口及收费仍待核对。
- **安装尚未完成，现有安装状态未核实**：浏览器工具返回 `Local browser use is disabled in Work settings`，本轮无法打开 Shopify 后台与安装确认页。需用户在 Work 设置启用浏览器访问后继续；未绕过该限制获取会话或调用安装接口。
- 未创建应用密钥、未修改 `.env`、未发送邀评/物流通知、未创建询价或草稿订单、未改前台或生产部署。付费方案和实际权限尚未核验，不把安装请求扩大为订阅或数据写入批准。
- 本轮修改前已检查 main 与缓存的 origin/main，无提交差；远程 fetch 的有界重试 25 秒超时，未确认最新远程状态。保留已有未提交文件，仅追加本次规则与状态；未提交或推送，后续提交/上传前须重新 fetch 核对。

## 商品管理 API 已接通（2026-11-05 16:58 北京时间）

- 用户在本会话明确要求“自己去生成、自己去配置”，并本人完成 Shopify 浏览器授权。授权范围为本机商品管理连接，不代表已批准具体商品变更或发布。
- 使用已安装 Shopify CLI 的 `store auth --store ps83if-c4.myshopify.com --scopes read_products,write_products` 完成认证，由 CLI 管理本地 online access token；未复制到 .env、源码或文档，未打印 token，未轮换旧管理 App 凭据。
- Admin GraphQL 2026-10 只读请求真实成功：店铺 Seine Shop / ps83if-c4.myshopify.com；当前调用 App 为 **Shopify CLI Connector App**；实际 scopes 为 read_products、write_products。
- 首个商品读回：gid://shopify/Product/9764421861635，B-20A 3-in-1 Foldable Wireless Charging Station。验证查询已通过 Shopify Toolkit Admin schema 校验，要求 read_products。未运行 mutation，未修改商品、库存或生产前台。
- 后续商品 API 可通过项目本地 CLI 的 store execute 使用该会话；它不是原 SeineShop AI Manager 的 offline token 恢复。旧主 App/组织记录保留，当前可用连接以本节为准。online 会话可能过期，届时通过 store auth 重新授权，不承诺永久无人值守访问。
- 本轮 git fetch 成功，HEAD..origin/main 和 origin/main..HEAD 均无提交差；保留此前未提交资料。未 push、未部署、未增加全局依赖、不维护进度图。
- 详细证据与复用命令见 [商品 API 接入验收](qa/2026-11-05-product-admin-api.md)。


## 当前接手摘要（2026-11-05 16:46 北京时间）

- 本机开发连接已验证；商品管理 API 尚未接通。主 App SeineShop AI Manager（441790234625 / 组织 234051952）本轮后台可见已安装；本机无 SHOPIFY_ADMIN_* 配置，不从旧 offline token/scopes 记录推断本机权限。
- 用户已要求连接商品管理 API，该任务保留；下一步确认主 App 的安全凭据来源与授权流程。尚未执行新授权、token 迁移、商品读取或写入。
- 外部项目记忆已补在 `/Users/a1234/Documents/DEVELOPMENT-MEMORY.md`，只保存 SeineShop 已知事实、用户决定、缺口与证据；无凭据，不自动上传。它不授予新权限。
- 用户最新要求默认聊天汇报；历史进度图保留，不自动维护。
- 本轮仅修正规则与记忆。官方文档访问失败（开发者站 403，Learn 超时），未完成官方正文逐项核对；远程 fetch 30 秒超时，未确认远程是否前进。保留本地修改，未提交/推送/部署，未改 .env、token 或平台权限。

以下为此前各次核验的历史记录；“当前”仅指各条记录当时，不自动延续到本次。


## 本机开发配置授权与验证（2026-11-05 16:31 北京时间）

用户明确回复“允许创建本地开发配置”。仅从既有 SeineShop storefront 的 Preview 环境读取并创建本机 `.env`；保留已取得的 SESSION_SECRET，补齐本地结账域名，明确设置 PUBLIC_INDEXABLE=false 与 PUBLIC_JOURNAL_INDEXABLE=false。文件权限 0600，Git 忽略检查通过，未输出凭据值、未修改线上配置。

`npm run dev -- --env preview --port 3000` 启动成功，实测只监听 127.0.0.1:3000；首页 200 且 robots meta 为 noindex, follow，robots.txt 为 200、text/plain; charset=utf-8 且禁止全部抓取。仅完成本地运行与配置验证，不代表完整购买流程或 Admin API 已接通。GA4 资源归属与连接器认证仍未解决。本轮 fetch 长时间无响应后已停止，未确认新的远程状态；未 push 或部署。按用户最新规则，不继续维护进度图。


## Mac 权限接手（2026-11-05 16:27 北京时间）

- 当前节点：阶段七 T16，进行中；GA4 分支受阻。
- GitHub HTTPS 源码与 main 基线、Shopify 后台及本机关联、GSC 浏览器与现有连接器只读均已验证。GA4 正确资源未匹配，用户不清楚拥有者；独立 Analytics 连接器缺 ADC。
- 本机 `/Users/a1234/Documents/seineshop`；origin 使用同仓库 HTTPS，main 与 origin/main 为 f3bb1ea。SSH 主机验证未配置，不修改系统 SSH 设置。
- Shopify 本机关联读回店铺 ps83if-c4.myshopify.com、storefront 1000183956；后台 Production / f3bb1ea / Ready / Current，资源 5612588。未重新部署。
- GSC siteId 12：2026-10-29 至 11-03 搜索报表返回 6 行，合计 4 点击、24 展示；不需要平台管理权限即可读取。当前浏览器账号不是验证所有者，未变更用户权限。
- 使用应用自带 Node 24.22.1、项目内 npm 11.6.2；npm ci 成功（824 包），未修改全局依赖、package.json 或锁文件。Shopify Toolkit 仅项目缓存使用。
- 最新交接证据经对比合并；原 15 项里程碑为历史限定范围，新接手任务增加 T16，不将旧验收计为本机运行验证。
- 下一步：确认本地 .env 配置授权；GA4 需确认 G-BKLZMJ9EP7 的资源拥有者，再授予 Viewer 并配置连接器认证。
- 本次未写 .env、未 push、未部署、未提交 sitemap；Admin API token 尚未迁移，未验证管理 API。

```mermaid
flowchart LR
  A[读取交接规范：已验证] --> B[GitHub 源码：已验证]
  B --> C[Shopify 后台与本机关联：已验证]
  C --> D[本地环境：等待授权]
  B --> E[GSC 浏览器和接口：已验证]
  E --> F[GA4 归属与认证：受阻]
```

以下保留交接及历史记录，当前本机接入以本节为准。


最近更新：2026-11-05 13:40（北京时间，UTC+08:00，内部交接整理记录）。内部手动状态快照；网站生产验收日期仍为 2026-11-04。

## 当前接手与连接补充（2026-11-05 13:40）

- 本次 fetch 后 HEAD 与 origin/main 同为 `f3bb1ea6ce3ddd2f853a1ff9c1b297598cd4078c`；保留未提交的最新生产记录、进度和截图，不覆盖、不推送。
- 已整理内部交接指南与原文快照，输出到 `.cache/handoffs/`，不含真实凭据、浏览器会话、依赖或构建。用途为交给另一个 GPT 理解背景；不自动转移登录或平台权限。核验与边界见 [交接记录](qa/2026-11-05-project-handoff.md)。
- 本次浏览器只读确认 GSC `sc-domain:seineshop.com` 可访问，已提交 sitemap 列表为空；当前账号不是经过验证的所有者，用户权限页要求 Owner，具体 Full/Restricted 角色未核实。未提交 sitemap 或修改权限。
- GA4 测量 ID `G-BKLZMJ9EP7` 已知，对应数值 property/stream 与拥有者未匹配；当前 Google Analytics 连接器缺 ADC，SEO 平台管理接口缺 platform admin。浏览器 GSC 可读不等于 API 可用，不引用其他站点属性代替。
- 本次没有复核 Shopify 后台 Current、重新进行生产全量验收或变更任何平台配置；下节是最近一次生产记录，15/15 范围保持不变，原 GA4 保留要求继续有效。

## 当前发布摘要（2026-11-04 16:14）

- 当前代码及 origin/main：`f3bb1ea6ce3ddd2f853a1ff9c1b297598cd4078c`；本次没有修改应用源码或再次推送。
- 用户单项授权后，仅在 Oxygen **Production** 新增 `PUBLIC_SITE_URL=https://www.seineshop.com`、`PUBLIC_INDEXABLE=true`、`PUBLIC_JOURNAL_INDEXABLE=true`；逐项保存并确认作用环境，Preview 未添加这些配置，GA4、其他既有变量及店铺密码未改。
- 后台 Redeploy environments 复用原 #5996467 的当前代码；新部署 **#5996658**（后台资源 `5612588`），2026-11-04 **16:10 GMT+8**，Production / main / f3bb1ea，**Ready / Current**。地址：`https://01m6jsqae4w5e18awmxf6cyk78-d7e83d6aec4307f1a21e.myshopify.dev`。
- T14 已完成本次代表线上验收：首页、日/德语首页、集合、商品和 Journal 返回 200，正确 canonical，`index, follow`；购物车及搜索保持 `noindex, follow`。robots 不再全站禁止抓取，并指向正式 sitemap。
- sitemap index 含 **96** 个子文件；全部子文件返回 200、有效 UTF-8 XML 及 `charset=utf-8`，合计 **19,320** 个不重复页面 URL。此为 sitemap 文件检查，没有逐一访问全部页面或验证 Google 收录。
- 浏览器检查中文、日本語、Deutsch 和特殊字符正常；原 GA4 单脚本、单次 config，collect 204。新部署后购物车仍为 White / 3 件 / $57；此前本批桌面/手机弹窗及键盘检查证据保留。
- 本次仅环境配置及同代码重新部署，未重跑未受影响的全量测试；来源暴露审计重新通过，应用源码与 f3bb1ea 无差异。保留既有构建警告、Toolkit 隔离类型解析、完整结账、GA4 后台商业归因及 Search Console 验证缺口。
- **15/15 项已验证**，阶段六 T13 已发布、T14 代表复验完成；不等于全站所有页面、所有浏览器或商业结果已验收。结果文档和截图仅本地更新，后续 push 仍需单项批准。

原独立发布及复验文档已于2026-11-17按用户要求删除；本节保留当时的发布与验收摘要。

## 2026-11-03 摘要（历史）

- 开发基线已完成远程工程对齐，使用仓库实际 package.json/锁文件；当前为 Hydrogen 2026.4.7 / React 18。早期 lint、缺少 SESSION_SECRET 和结账域名的阻碍均已在后续修复，证据见下方历史和 QA，不能把早期失败当作当前未解决问题。
- 本次规则整理开始前重新 fetch：origin/main 为 `56ffe2ef09ba2274837694871a052389fd332374`，本地 main 为 `c3b6101`，领先 2 个已有文档提交，无远程新增提交、无未提交改动；保留本地成果继续整理。该结果仅是任务开始时的快照，提交/上传前须重新检查。
- 既有获准批次已上传，详见[上传结果](qa/2026-11-03-upload-review.md)。后续文档与本次规则整理仅在本地；当前没有针对这些提交的新 push 批准。每次 push 及生产发布分别遵守[根授权边界](../AGENTS.md#授权边界)和 [Git 工作流](rules/git-workflow.md)。
- 最新发布限制沿用 2026-11-03 15:29 的用户决定：保留线上 GA4，不发布同意门控修复；main 已含该修复，原整包候选停止，T13 受阻、待调整发布范围。须先准备排除该改动的候选，再验证、明确范围并取得生产单独批准。本次只整理文档，不改发布候选、前台或生产配置。
- 本轮整理期间工作区另出现前台、README、发布准备及生成类型的并行修改，均保留，不纳入本轮文档验收；候选准备的后续结果见本文件2026-11-04发布摘要（原独立发布范围文档已删除），本摘要不为该任务签署验收或新增发布授权。
- 既有连接记录：`https://www.seineshop.com/`，Oxygen SeineShop Production，storefront `1000183956`；15:29 曾核对 production/main/www.seineshop.com。精确生产提交、回滚部署和外部自动发布关联未在本次复核，不将远程最新提交当作生产版本。
- 既有 Storefront/管理 App 接入及本地凭据保存授权继续有效，具体范围见[管理 App 记录](#管理-app-连接与授权范围)。历史登录、安装或调用不代表当前已接通，也不批准具体商品/库存/页面写入。保留店铺密码，不进行完整结账。

## Git 同步与迁移历史（不代表当前状态）

- **2026-11-02 首次迁移范围**：用户要求干净的远程工程，只把此前确定的规则合并进去；不迁入本地独立前台、管理脚本、旧依赖或旧版技能，也不建立旧工程归档。旧工具及接入记录仅用于理解历史，不能据此扩大本次合并范围。代码对齐及获准清理完成前，不声称工作区已经干净。

- **2026-11-02 推送规则决定（持续有效，具体流程以当前规范为准）**：仓库为 `git@github.com:forfunly/seineshop.git`，以远程 main 的工程及版本为准。每次新改动前先获取、检查远程更新并判断如何同步/合并；新改动上传目标为 main，但**每一次 push 前都必须停下来问用户，获得针对本次提交的明确同意后才可推送**。先前普通 main push 的免确认约定已撤销，详见根 AGENTS.md 与 [Git 工作流](rules/git-workflow.md)。
- **2026-11-02 对齐验收当时状态（后续修复见下方历史）**：用户确认对齐方案并于回复“已清理”后完成旧工程清理；再次 fetch 核实远程仍为 `407eeab256f4671ed832ecc8f452a52edc8aa526`。本地 `main` 已建立并跟踪 `origin/main`，恢复远程完整源码，仅合并已保存的规则。未迁入旧管理脚本或 SDK 技能，未新建工作树或旧工程备份；`.env`、`.shopify/project.json` 的 SHA-256 与清理前一致，均继续被 Git 忽略。依赖安装、30 项测试、codegen、构建、集合筛选与来源暴露检查通过；全量 lint 因远程 Jest 配置问题中断，本机页面预览因缺少 `SESSION_SECRET` 未验收，详见 [对齐验收](qa/2026-11-02-remote-alignment.md)。未推送或部署，不将源码恢复表述为运行或上线成功。

### 仓库关联历史（不代表当前工作区状态）

- 用户指定本项目仓库为 `git@github.com:forfunly/seineshop.git`，已授权在当前本地目录关联该远程仓库并读取远程分支。此次关联不包含 push、覆盖本地文件、合并不同源码、修改 CI/CD 或部署。
- 关联前本地为尚无提交的 `main`，现有源码与规范均未跟踪，未配置远程仓库；核对远程内容时保留全部本地文件及获授权的 `.env`。
- 2026-11-02 已执行 `git remote add origin git@github.com:forfunly/seineshop.git`；SSH `ls-remote --symref origin HEAD` 成功，默认分支为 `main`；`git fetch --no-tags origin` 成功取得 `origin/main`，最新提交为 `3d381a6be8afd6187e655cdc9718c539f286554d`。
- 仓库包含完整 Hydrogen 前台源码；`git merge-base --is-ancestor 1b69439 origin/main` 退出码 0，确认包含 2026-10-30 后台曾展示的部署提交。该证据不代表远程最新提交就是当前线上版本，当前生产部署仍需单独核对。
- 远程 package.json 使用 Hydrogen `2026.4.7` / React 18，本地使用 Hydrogen `2026.10.2` / React 19。此次只配置远程并 fetch Git 历史，本地分支仍无提交、工作文件未同步；未 checkout/pull/merge、未 push、未修改 CI/CD 或部署。后续采用远程工程前先核对并保存本地自定义代码、规范和管理工具，不盲目覆盖。

## 阶段与连接历史（按记录倒序，不代表当前状态）

- 2026-11-03 15:29（北京时间，记录时间）用户最新要求保留线上 GA4，不发布同意门控修复。生产配置和线上脚本未改；当前 main 仍包含已提交的同意门控代码，原整包部署候选停止，T13 标为待调整发布范围。已只读核对 Production 为 production/main/www.seineshop.com，线上首页仍出现旧 GA4 脚本。后续须先准备排除该改动的新候选，再明确发布范围并获单独部署批准；不擅自回滚源码或删除文件。原修订发布准备文档已按用户要求删除，后续发布结果见本文件2026-11-04摘要。时间展示更新继续保存在本地。

- 2026-11-03 用户对明确的 9 提交、48 文件批次回复“确认”后，复核远程与批准提交未变，已普通推送至 origin/main。远程 main 经 ls-remote 与 fetch 双重读回均为 `56ffe2ef09ba2274837694871a052389fd332374`；T12 完成，流程图为 12/14 已验证并进入阶段六，T13 等待生产部署单独授权。未执行生产部署；上传后的状态记录仅在本地更新，后续推送另行批准。见 [上传结果](qa/2026-11-03-upload-review.md)。下条为上传前审查历史。

- 2026-11-03 用户要求继续后，完成 T11 上传前审查：fetch/pull 确认远程无新提交，整理 8 个已有本地提交及本次审查记录提交，共 9 个提交、48 个文件。35 测试、lint（0 错误、2 既有警告）、集合筛选和构建来源审计复跑通过；环境、依赖、CI/CD 未改动。仓库无 GitHub Actions 工作流，外部 Webhook/App 与 Shopify 后台关联未实时复核，不据此保证所有外部自动部署均关闭。T12 等待针对本次推送的明确批准；未 push、未部署，详见 [上传审查](qa/2026-11-03-upload-review.md)。

- 2026-11-03 用户回复“修复”后完成本地分析同意门控与官方 Cookie 设置入口。拒绝并刷新后 GA 脚本/请求均为 0，接受后初始化一次且 collect 返回 204，撤回及客户端跳转不增加请求；EN/JA/DE、手机宽度与键盘代表交互完成复验。35 项测试、lint（0 错误、2 既有警告）、构建、集合筛选与来源审计通过。Toolkit 独立类型解析受限、既有 hydration/analyzer 提示、生产与完整 GA4 商业归因仍保留缺口。T10 范围明确为本地同意管理，流程图转入阶段五审查；未 push、未部署、未改环境/后台配置，详见 [复验记录](qa/2026-11-03-analytics-consent.md)。下条为修复前失败历史。

- 2026-11-03 修复前检查：拒绝分析并刷新后，Shopify Customer Privacy 返回 false，GA4 仍发送 page_view（204）。当时 T10 标为受阻、待修复并提交方案；后经用户批准修复，当前结果见上条。原始失败证据保留在 [验收记录](qa/2026-11-03-analytics-consent.md)，不代表当前修复仍未通过。

- 2026-11-03 用户单项授权后，仅在本地 `.env` 追加 `PUBLIC_CHECKOUT_DOMAIN=ps83if-c4.myshopify.com`，验证追加前原文件字节未变、环境文件继续被 Git 忽略。重启本机预览后，商品页浏览器不再报告 `consent.checkoutDomain is required`；首页及购物车返回 200，页面响应包含该域名。既有 CSP nonce hydration 提示仍存在，不据此宣称完整分析、同意管理或结账已验收。下方 2026-11-02 的“已请求授权且尚未修改”是当时的历史状态，该项现已解决。本轮无推送、生产配置变更或部署。

- 2026-11-02 用户回复“确认”批准批量修复后，已清除 39 个 lint 代码错误并修复 ESLint 配置及一个列表 key 警告；最终 lint 退出 0，保留 2 条脚本成功输出警告。商品询盘/图片弹窗共用原生 dialog 焦点管理，已实际检查桌面及手机视口；30 项测试、构建、集合筛选及构建来源检查通过。加购白色款 2 件、刷新保留、数量改为 3 件及移除恢复空购物车通过，未进入结账。浏览器额外报告本地分析缺少 `PUBLIC_CHECKOUT_DOMAIN`，已请求单项授权且尚未修改，详见 [修复验收](qa/2026-11-02-local-check-fixes.md)。下方早期排查记录中的待修错误和待确认批量方案已被本条更新。

- 2026-11-02 后续本地修复：用户明确授权在 `.env` 仅新增随机 `SESSION_SECRET`，已追加并验证其他原配置未变；签名会话读回、篡改 Cookie 拒绝、本机首页及商品页打开均已验证。开发服务为 `http://localhost:3000/`，仅本机回环监听；CLI 复用既有 Oxygen 关联加载其余远程运行配置，未改动线上配置。首次对齐时的“缺少 SESSION_SECRET”阻碍已解决。lint 配置已可执行，但仍有 39 个代码错误、3 个警告；批量前台修复方案仍待确认。无 push 或部署。
- Shopify 店铺：`ps83if-c4`；开发目标为 Shopify Headless 店铺。
- 用户已确认使用 Headless 架构，并授权读取现有 Storefront 凭据、创建本地 `.env`。执行 Hydrogen + React Router 本地预览方案。
- 现有线上站点为 `https://www.seineshop.com/`，由 Shopify Hydrogen / Oxygen 的 SeineShop（Storefront ID `1000183956`）Production 环境承载。2026-10-30 后台核实：主域名 Connected、DNS 指向 Shopify、TLS 证书已签发；根域名及 Oxygen 默认域名也已连接。
- 2026-10-30 本地目录已通过 Shopify CLI 关联现有 SeineShop storefront（ID `1000183956`），当时 Git 尚无提交及远程仓库配置；2026-11-02 已关联远程并 fetch，详见本文件 Git 仓库关联。不能把本地预览视为当前线上版本，也不能把“本次本地代码尚未部署”表述为店铺没有上线。后续网页开发先核对线上源码与本地差异，生产部署仍须单独授权。
- 用户已授权将本地项目关联到现有 SeineShop storefront；使用本地已安装的 Shopify CLI 执行 `hydrogen link`，只写本地 `.shopify/` 关联信息，不新建 storefront、不自动拉取或覆盖 `.env`、不连接 GitHub 自动部署。`.shopify/` 由 CLI 管理并保持 Git 忽略，不保存于公开静态资源。2026-10-30 后台 Oxygen deployments 页面显示尚未连接 GitHub 仓库；线上部署记录不代表源码可从 Oxygen 下载。
- 2026-10-30 CLI 关联成功，`.shopify/project.json` 中的 shop 为 `ps83if-c4.myshopify.com`，storefront 为 `gid://shopify/HydrogenStorefront/1000183956` / SeineShop；`hydrogen env list` 读回 Production（handle `production`、branch `main`、URL `https://www.seineshop.com`）和 Preview（handle `preview`）。关联不等于已部署或已同步线上源码；本次未执行部署或修改线上环境变量。
- 默认中文沟通，代码、命令、变量名使用英文；先结论后理由。
- 先核实商品、品牌及销售市场，再确定页面内容，不虚构商品、销量、评价或服务承诺。

## 管理 App 连接与授权范围

- 管理 API：用户已授权创建 SeineShop AI Manager，接通商品上架、集合、页面、菜单、文件、库存、翻译与主题编辑相关管理权限，并将新凭据仅保存于本地 `.env`；不得将管理凭据传到前台。授权接通不代表授权实际发布商品或生产网页，验证先使用只读请求。
- 现有管理 App：用户也已授权接入 SeineShop Catalog Manager，优先复用其现有凭据；目前已核实安装与商品等权限，但尚未取得凭据。不得把“已安装”“有调用记录”描述为本项目已接通，不得从一个组织的 403 推断用户在所有组织都没有创建或安装 App 的权限。
- 接入替代方案：既有新建管理 App 和本地保存凭据授权涵盖在当前可访问 Partner 组织通过 custom distribution 接入本店；安装目标仅限 `ps83if-c4.myshopify.com`，不申请公开 App Store 分发，不给其他店铺安装，不修改其他现有 App。
- 管理接入历史：Partner 组织 `234051952` 的 SeineShop AI Manager（App ID `441790234625`）已通过单店 custom distribution + OAuth 安装。Admin offline token 仅在本地 `.env`，24 项 scopes 曾由真实 Admin API 核验；旧工程的 `npm run admin:check` 曾验证店铺、App 身份和资源读取。本次只迁移规则，旧管理脚本未迁入，当前工程没有该命令，也未重新进行管理 API 验证。组织 `233393793` 下未安装的同名 App 仅保留记录与本地备用凭据，不用于当前连接。现有 Catalog Manager 保持原状。
