const axios = require('axios');
const cheerio = require('cheerio');

module.exports = async function oschinaCrawler() {
  try {
    const response = await axios.get('https://www.oschina.net/news', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const $ = cheerio.load(response.data);
    const items = [];

    $('.news-list li').each((i, elem) => {
      if (i >= 20) return false;
      const $elem = $(elem);
      const linkElem = $elem.find('a');
      const title = linkElem.text().trim();
      const url = linkElem.attr('href');
      const time = $elem.find('.time').text().trim();

      if (title && url) {
        items.push({ rank: i + 1, title, url: url.startsWith('http') ? url : 'https://www.oschina.net' + url, hot: time, description: '' });
      }
    });

    return { source: '开源中国', items, total: items.length };
  } catch (error) {
    console.error('开源中国 爬取错误:', error.message);
    return { source: '开源中国', items: [], total: 0, error: error.message };
  }
};
