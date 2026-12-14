import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const queuePath = path.join(root, 'src', 'data', 'scheduled-guides.json');
const pubPath = path.join(root, 'src', 'data', 'published-guides.json');
const pagesDir = path.join(root, 'src', 'pages');

const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
const queue = JSON.parse(fs.readFileSync(queuePath, 'utf8'));
const published = fs.existsSync(pubPath) ? JSON.parse(fs.readFileSync(pubPath, 'utf8')) : [];
const pubSlugs = new Set(published.map(x => x.slug));

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let added = 0;
for (const item of queue) {
  if (!item.publishDate || item.publishDate > today) continue;
  const pageFile = path.join(pagesDir, item.slug + '.astro');
  if (!fs.existsSync(pageFile)) {
    const sectionsHtml = (item.sections || []).map(sec => {
      const ps = (sec.paras || []).map(p => '    <p>' + esc(p) + '</p>').join('\n');
      return '  <section class="card sec-box">\n    <h2>' + esc(sec.h2) + '</h2>\n' + ps + '\n  </section>';
    }).join('\n\n');

    const astro = `---
import Layout from '../layouts/Layout.astro';
---
<Layout
  title="${esc(item.title)}"
  description="${esc(item.description)}"
  canonicalPath="/${item.slug}/"
>
  <div class="crumb"><a href="/">首页</a> / <a href="/faq/">使用教程</a> / <span>正文</span></div>
  <article class="card">
    <h1 style="margin:0 0 10px;font-size:clamp(22px,3vw,28px);">${esc(item.title)}</h1>
    <p style="color:var(--muted);margin:0;">更新日期：${item.publishDate} · 欧易 OKX 实操教程与使用指南</p>
  </article>

${sectionsHtml}

  <section class="card sec-box">
    <h2>相关主干入口与使用指南</h2>
    <div class="pill-grid">
      <a class="pill" href="/xiazai/">欧易下载中心</a>
      <a class="pill" href="/anzhuo/">安卓版下载</a>
      <a class="pill" href="/pingguo/">苹果版下载</a>
      <a class="pill" href="/diannao/">电脑桌面版</a>
      <a class="pill" href="/wangye/">网页版入口</a>
      <a class="pill" href="/zhuce/">账号注册</a>
      <a class="pill" href="/faq/">更多使用教程</a>
    </div>
  </section>
</Layout>
`;
    fs.writeFileSync(pageFile, astro, 'utf8');
    added++;
  }
  if (!pubSlugs.has(item.slug)) {
    published.push({ slug: item.slug, title: item.title, publishDate: item.publishDate });
    pubSlugs.add(item.slug);
  }
}

fs.writeFileSync(pubPath, JSON.stringify(published, null, 2), 'utf8');

const future = queue.filter(x => x.publishDate && x.publishDate > today).sort((a, b) => a.publishDate.localeCompare(b.publishDate));
const remaining = future.length;
const lastDate = remaining ? future[remaining - 1].publishDate : 'none';
const daysLeft = remaining ? Math.ceil((new Date(lastDate) - new Date(today)) / 86400000) : 0;
const lowStock = daysLeft < 14 || remaining < 4;

const status = { today, added, totalPublished: published.length, remaining, lastDate, daysLeft, lowStock };
fs.writeFileSync(path.join(root, '.runway-status.json'), JSON.stringify(status, null, 2), 'utf8');
console.log(JSON.stringify(status));
