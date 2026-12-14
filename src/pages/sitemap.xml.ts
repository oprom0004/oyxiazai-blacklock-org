import type { APIRoute } from 'astro';
import publishedGuides from '../data/published-guides.json';
const BASE = 'https://oyxiazai.blacklock.org';
const PATHS = [
  "/",
  "/xiazai/",
  "/anzhuo/",
  "/pingguo/",
  "/diannao/",
  "/wangye/",
  "/app/",
  "/guanfang/",
  "/ouyi-jiaoyisuo/",
  "/wangzhi/",
  "/lianjie/",
  "/rukou/",
  "/tongdao/",
  "/zhuce/",
  "/denglu/",
  "/anzhuang/",
  "/anzhuangbao/",
  "/xinshou/",
  "/jiaoyi/",
  "/faq/",
  "/huawei/",
  "/rongyao/",
  "/xiaomi/",
  "/hongmi/",
  "/oppo/",
  "/yijia/",
  "/zhenwo/",
  "/vivo/",
  "/iqoo/",
  "/sanxing/",
  "/meizu/",
  "/nubiya/",
  "/zhongxing/",
  "/motuoluola/",
  "/ipad/",
  "/ouyi-shishenme/",
  "/okx-zenmeyang/",
  "/ouyi-haobuhao/",
  "/ouyi-xingbuxing/",
  "/ruhe-xiazai-ouyi/",
  "/zenme-zhuce-ouyi/",
  "/zenme-denglu-ouyi/",
  "/okx-wangzhi-shishenme/",
  "/okx-rukou-zenmezhao/",
  "/okx-zhuomianban/",
  "/windows-xiazai/",
  "/mac-xiazai/",
  "/anzhuo-apk-zenmezhuang/",
  "/pingguo-zenme-xiazai/",
  "/wangye-zenme-fangwen/",
  "/huawei-xingbuxing/",
  "/xiaomi-zenme-gengxin/",
  "/xinshou-zenme-kaishi/",
  "/ouyi-lianjie-rukou/",
  "/okx-duo-duan-tongbu/"
];
export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const allPaths = [...PATHS, ...publishedGuides.map((g: any) => '/' + g.slug + '/')];
  const rows = allPaths.map((p) => '  <url><loc>' + BASE + p + '</loc><lastmod>' + today + '</lastmod></url>').join('\n');
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + rows + '\n</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
