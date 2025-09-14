require("dotenv").config();
const axios = require("axios");
const xml2js = require("xml2js");
const { v4: uuidv4 } = require("uuid");
const qdrant = require("./qdrantClient");
const { embedTexts } = require("./embeddings");

async function fetchRssUrls(rssIndexUrl = "https://www.reuters.com/arc/outboundfeeds/sitemap-index/?outputType=xml") {
  const r = await axios.get(rssIndexUrl);
  const parsed = await xml2js.parseStringPromise(r.data);
  const sitemaps = parsed?.sitemapindex?.sitemap || [];
  return sitemaps.slice(0, 5).map((s) => s.loc[0]);
}

async function fetchArticlesFromSitemap(sitemapUrl) {
  try {
    const r = await axios.get(sitemapUrl);
    const parsed = await xml2js.parseStringPromise(r.data);
    const urls = parsed?.urlset?.url || [];
    return urls.map((u) => u.loc[0]).slice(0, 20);
  } catch {
    return [];
  }
}

async function fetchArticleText(url) {
  try {
    const r = await axios.get(url, { timeout: 10000 });
    const txt = r.data.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 2000);
    return txt;
  } catch {
    return null;
  }
}

async function main() {
  console.log("Starting ingest...");
  await qdrant.createCollection("news", 128);

  const sitemapUrls = await fetchRssUrls();
  const articleUrls = [];
  for (const s of sitemapUrls) {
    const urls = await fetchArticlesFromSitemap(s);
    articleUrls.push(...urls);
    if (articleUrls.length >= 50) break;
  }
  articleUrls.splice(50);

  const passages = [];
  for (const u of articleUrls) {
    const text = await fetchArticleText(u);
    if (text) passages.push({ url: u, text });
  }
  if (passages.length === 0) {
    console.log("No passages found to ingest.");
    process.exit(0);
  }

  const texts = passages.map((p) => p.text);
  const vectors = await embedTexts(texts);

  const points = vectors.map((vec, i) => ({
    id: uuidv4(),
    vector: vec,
    payload: { url: passages[i].url, text: passages[i].text.slice(0, 2000) }
  }));

  await qdrant.upsert("news", points);
  console.log(`Ingested ${points.length} docs into Qdrant collection 'news'`);
  process.exit(0);
}

if (require.main === module) main();
