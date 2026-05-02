const axios = require('axios');
const cheerio = require('cheerio');

module.exports = async function githubCrawler() {
  try {
    const response = await axios.get('https://github.com/trending', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    const $ = cheerio.load(response.data);
    const items = [];

    $('article.Box-row').each((i, elem) => {
      const $elem = $(elem);
      const titleElem = $elem.find('h2 a');
      const title = titleElem.text().trim().replace(/\s+/g, ' ');
      const href = 'https://github.com' + titleElem.attr('href');
      const stars = $elem.find('.d-inline-block.float-sm-right').text().trim();
      const desc = $elem.find('p').text().trim();

      items.push({ rank: i + 1, title, url: href, stars: stars || '0', description: desc });
    });

    return { source: 'GitHub Trending', items, total: items.length };
  } catch (error) {
    console.error('GitHub 爬取错误:', error.message);
    return { source: 'GitHub Trending', items: [], total: 0, error: error.message };
  }
};
