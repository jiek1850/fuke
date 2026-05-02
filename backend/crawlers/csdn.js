const axios = require('axios');
const cheerio = require('cheerio');

module.exports = async function csdnCrawler() {
  try {
    const response = await axios.get('https://blog.csdn.net/nav/ai', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const $ = cheerio.load(response.data);
    const items = [];

    $('.article-list li').each((i, elem) => {
      if (i >= 20) return false;
      const $elem = $(elem);
      const linkElem = $elem.find('a');
      const title = linkElem.text().trim();
      const url = linkElem.attr('href');
      const hot = $elem.find('.read-num span').first().text().trim();

      if (title && url) {
        items.push({ rank: i + 1, title, url, hot: hot || '0', description: '' });
      }
    });

    return { source: 'CSDN', items, total: items.length };
  } catch (error) {
    console.error('CSDN 爬取错误:', error.message);
    return { source: 'CSDN', items: [], total: 0, error: error.message };
  }
};
