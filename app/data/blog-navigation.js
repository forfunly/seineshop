// Editorial topics, not claims that partnerships or company activities exist.
export const blogNavigation = [
  {handle: 'latest', title: 'Latest', description: 'The latest published stories and practical accessory guides from Seine Shop.'},
  {handle: 'business-thrive', title: 'Business Thrive', description: 'Published guides to planning accessory purchases and preparing a first wholesale order.', children: [
    {handle: 'marketing', title: 'Marketing', description: 'Browse published articles in this topic.'},
    {handle: 'how-to-series', title: 'How To Series', description: 'Browse published articles in this topic.'},
    {handle: 'thriving-services', title: 'Thriving Services', description: 'Browse published articles in this topic.'},
    {handle: 'business-ideas-tips', title: 'Business Ideas & Tips', description: 'Browse published articles in this topic.'},
  ]},
  {handle: 'product-trend', title: 'Product Trend', description: 'Published articles about accessory designs, features and everyday use.', children: [
    {handle: 'market-reports', title: 'Market Reports', description: 'Browse published articles in this topic.'},
    {handle: 'industry-insights', title: 'Industry Insights', description: 'Browse published articles in this topic.'},
    {handle: 'must-know-series', title: 'Must Know Series', description: 'Browse published articles in this topic.'},
    {handle: 'quarterly-top-model-rankings', title: 'Quarterly Top Model Rankings', description: 'Browse published articles in this topic.'},
    {handle: 'top-picks-recommendations', title: 'Top Picks & Recommendations', description: 'Browse published articles in this topic.'},
  ]},
  {handle: 'model-compatibility-comparison', title: 'Model Compatibility Comparison', description: 'Compare accessory fit and features for the exact device model before choosing.', children: [
    {handle: 'apple-models', title: 'Apple Models', description: 'Published accessory guides for Apple models. Check the exact device generation and fit.'},
    {handle: 'samsung-models', title: 'Samsung Models', description: 'Published accessory guides for Samsung models. Check the exact device generation and fit.'},
    {handle: 'huawei-honor-models', title: 'Huawei/Honor Models', description: 'Published accessory guides for Huawei and Honor models. Check the exact model and fit.'},
    {handle: 'xiaomi-models', title: 'Xiaomi Models', description: 'Published accessory guides for Xiaomi models. Check the exact model and fit.'},
    {handle: 'other-models', title: 'Other Models', description: 'Published compatibility guides for other device models. Check the exact model and fit.'},
  ]},
  {handle: 'brand-partnership', title: 'Brand Partnership', description: 'Published brand partnership stories, when available. An empty category does not imply a partnership.', children: [
    {handle: 'brand-distribution', title: 'Brand Distribution', description: 'Browse published articles in this topic.'},
    {handle: 'customer-success-stories', title: 'Customer Success Stories', description: 'Browse published articles in this topic.'},
  ]},
  {handle: 'inside-seine-shop', title: 'Inside Seine Shop', description: 'Published updates about Seine Shop, when available. No company activities are implied by this category.', children: [
    {handle: 'seine-shop-stars', title: 'Seine Shop Stars', description: 'Browse published articles in this topic.'},
    {handle: 'seine-shop-updates', title: 'Seine Shop Updates', description: 'Browse published articles in this topic.'},
    {handle: 'community-initiatives', title: 'Community Initiatives', description: 'Browse published articles in this topic.'},
  ]},
  {handle: 'the-ceo-blog', title: 'The CEO Blog', description: 'Published leadership and personal perspective articles, when available.', children: [
    {handle: 'ceo-insights', title: 'CEO Insights', description: 'Browse published articles in this topic.'},
    {handle: 'life-inspirations', title: 'Life Inspirations', description: 'Browse published articles in this topic.'},
    {handle: 'leadership-lessons', title: 'Leadership Lessons', description: 'Browse published articles in this topic.'},
  ]},
];

// Only reviewed article identities are assigned; unknown articles remain in Latest.
export const blogArticleAssignments = [
  {blog: 'journal', article: 'iphone-18-pro-max-case-review', category: 'model-compatibility-comparison', subcategory: 'apple-models'},
  {blog: 'news', article: 'how-to-buy-wholesale-phone-cases', category: 'business-thrive', subcategory: 'how-to-series'},
  {blog: 'journal', article: 'how-to-buy-wholesale-phone-cases', category: 'business-thrive', subcategory: 'how-to-series'},
];
