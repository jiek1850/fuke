const express = require('express');
const cors = require('cors');
const cron = require('node-cron');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// 模拟数据
const mockData = {
  github: {
    source: 'GitHub Trending',
    items: [
      { rank: 1, title: 'TauricResearch / TradingAgents', url: 'https://github.com/TauricResearch/TradingAgents', stars: '6.1万', description: 'TradingAgents' },
      { rank: 2, title: 'ruvnet / ruflo', url: 'https://github.com/ruvnet/ruflo', stars: '3.6万', description: 'Ruflo project' },
      { rank: 3, title: 'browserbase / skills', url: 'https://github.com/browserbase/skills', stars: '1353', description: 'Skills for browserbase' },
      { rank: 4, title: 'D4Vinci / Scrapling', url: 'https://github.com/D4Vinci/Scrapling', stars: '4.1万', description: 'Web scraping framework' },
      { rank: 5, title: 'soxoj / maigret', url: 'https://github.com/soxoj/maigret', stars: '2.2万', description: 'OSINT tool' },
      { rank: 6, title: 'Flowseal / zapret-discord-youtube', url: 'https://github.com/Flowseal/zapret-discord-youtube', stars: '2.7万', description: 'Zapret tool' },
      { rank: 7, title: '1jehuang / jcode', url: 'https://github.com/1jehuang/jcode', stars: '2586', description: 'JCode project' },
      { rank: 8, title: 'ShareX / ShareX', url: 'https://github.com/ShareX/ShareX', stars: '3.7万', description: 'Screen capture tool' },
      { rank: 9, title: 'jwasham / coding-interview-university', url: 'https://github.com/jwasham/coding-interview-university', stars: '34.4万', description: 'Coding interview guide' }
    ],
    total: 9
  },
  csdn: {
    source: 'CSDN',
    items: [
      { rank: 1, title: '院士领衔、IEEE Fellow 坐镇，清华、上交大、复旦、同济等专家齐聚 2025 全球机器学习技术大会', url: 'https://blog.csdn.net/csdnnews/article/details/146255345', hot: '1.2万', description: '' },
      { rank: 2, title: '最高判10年！55岁程序员遭降级不满，怒植"自毁代码"', url: 'https://blog.csdn.net/csdnnews/article/details/146193813', hot: '9800', description: '' },
      { rank: 3, title: '哥大学生用AI"拿下"亚马逊Offer，却被校方调查', url: 'https://blog.csdn.net/csdnnews/article/details/146167895', hot: '8500', description: '' },
      { rank: 4, title: '顶配超10万！两台Mac Studio在家就能跑满血DeepSeek', url: 'https://blog.csdn.net/csdnnews/article/details/146109880', hot: '7200', description: '' },
      { rank: 5, title: '实测 Manus：DeepSeek 之后，AI 又点了一把火', url: 'https://blog.csdn.net/csdnnews/article/details/146084709', hot: '6800', description: '' }
    ],
    total: 5
  },
  juejin: {
    source: '掘金',
    items: [
      { rank: 1, title: '别把耗时任务都丢进 async：HarmonyOS 里 TaskPool 和 Worker 的边界感', url: 'https://juejin.cn/post/7633709567295012900', hot: '1.1万', description: 'HarmonyOS 开发实践' },
      { rank: 2, title: '别让一张 12MB 的照片拖垮页面：ImageSource / PixelMap / ImagePacker 的工程化处理链路', url: 'https://juejin.cn/post/7633696737098481705', hot: '1.1万', description: '图片处理优化' },
      { rank: 3, title: '为什么 React 和 Vue 不一样？', url: 'https://juejin.cn/post/7633774493807362048', hot: '1.1万', description: '前端框架对比' },
      { rank: 4, title: '做了 6 年前端，技术不差却拿不到 Offer？', url: 'https://juejin.cn/post/7632998012273197094', hot: '6796', description: '前端求职经验' },
      { rank: 5, title: '前端视角下的 Java', url: 'https://juejin.cn/post/7632567246008385590', hot: '7367', description: '跨语言学习' }
    ],
    total: 5
  },
  oschina: {
    source: '开源中国',
    items: [
      { rank: 1, title: '献礼劳动节｜qData 数据中台开源版 v1.3.0 正式发布：智能问数（ChatBI）来了！', url: 'https://www.oschina.net/news/437671', hot: '2小时前', description: '' },
      { rank: 2, title: 'Wireshark 4.6.5 发布，最强开源网络数据包分析器', url: 'https://www.oschina.net/news/437665', hot: '3小时前', description: '' },
      { rank: 3, title: 'MakuBoot 5.0 发布，低代码开发平台，快速开发利器', url: 'https://www.oschina.net/news/437664', hot: '3小时前', description: '' },
      { rank: 4, title: 'ModStartBlog v11.0.0 基础布局重构，更适合AI编程框架', url: 'https://www.oschina.net/news/437662', hot: '4小时前', description: '' },
      { rank: 5, title: 'Fedora Linux 44 正式发布：优化安装程序 Anaconda', url: 'https://www.oschina.net/news/437661', hot: '4小时前', description: '' }
    ],
    total: 5
  }
};

const cache = {
  github: { data: mockData.github, updatedAt: new Date() },
  csdn: { data: mockData.csdn, updatedAt: new Date() },
  juejin: { data: mockData.juejin, updatedAt: new Date() },
  oschina: { data: mockData.oschina, updatedAt: new Date() }
};

app.get('/api/data/:source', (req, res) => {
  const source = req.params.source;
  if (cache[source] && cache[source].data) {
    res.json({ success: true, data: cache[source].data, updatedAt: cache[source].updatedAt });
  } else {
    res.status(404).json({ success: false, message: '数据未找到或正在更新' });
  }
});

app.get('/api/sources', (req, res) => {
  const sourceNames = {
    github: 'GitHub',
    csdn: 'CSDN',
    juejin: '掘金',
    oschina: '开源中国'
  };
  const sources = Object.keys(cache).map(key => ({
    id: key,
    name: sourceNames[key] || key,
    updatedAt: cache[key].updatedAt
  }));
  res.json({ success: true, sources });
});

app.get('/api/refresh/:source?', (req, res) => {
  const { source } = req.params;
  if (source && mockData[source]) {
    cache[source] = { data: mockData[source], updatedAt: new Date() };
    res.json({ success: true, message: `${source} 数据已更新` });
  } else {
    res.status(400).json({ success: false, message: '请指定正确的数据源' });
  }
});

app.listen(PORT, () => {
  console.log(`后端服务运行在 http://localhost:${PORT}`);
  console.log('使用模拟数据，爬虫功能需要配置代理后启用');
});
