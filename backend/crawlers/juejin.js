const axios = require('axios');

module.exports = async function juejinCrawler() {
  try {
    const response = await axios.post('https://api.juejin.cn/recommend_api/v1/article/recommend_cate_feed', {
      id_type: 2,
      sort_type: 200,
      cursor: "0",
      limit: 20
    }, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });

    const items = response.data.data.map((item, i) => ({
      rank: i + 1,
      title: item.article_info.title,
      url: `https://juejin.cn/post/${item.article_info.article_id}`,
      hot: item.article_info.digg_count?.toString() || '0',
      description: item.article_info.brief_content || ''
    }));

    return { source: '掘金', items, total: items.length };
  } catch (error) {
    console.error('掘金 爬取错误:', error.message);
    return { source: '掘金', items: [], total: 0, error: error.message };
  }
};
