/**
 * 备用发布脚本：当 `hexo deploy` 因网络/代理问题无法 git push 时，
 * 用 GitHub Git Data API 把 public/ 目录发布到 gh-pages 分支。
 *
 * 用法：
 *   GH_TOKEN=xxx node scripts/publish-gh-pages.js
 * 或者（已安装并登录 gh CLI 时）：
 *   GH_TOKEN=$(gh auth token) node scripts/publish-gh-pages.js
 */
const fs = require('fs');
const path = require('path');

const REPO_SLUG = (process.env.GH_REPO || 'coco-cat67/coco-cat67.github.io').trim();
const BRANCH = process.env.GH_BRANCH || 'gh-pages';
const TOKEN = process.env.GH_TOKEN;
const API = 'https://api.github.com';

if (!TOKEN) {
  console.error('请设置 GH_TOKEN 环境变量（GitHub Token，需 repo 权限）');
  process.exit(1);
}

async function api(method, url, body) {
  const res = await fetch(API + url, {
    method,
    headers: {
      Authorization: 'Bearer ' + TOKEN,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'publish-gh-pages',
      'Content-Type': 'application/json'
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (e) { /* 非 JSON */ }
  if (!res.ok) {
    const msg = json && json.message ? json.message : text.slice(0, 200);
    throw new Error(method + ' ' + url + ' -> ' + res.status + ' ' + msg);
  }
  return json;
}

function walk(dir, base, out) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const rel = base ? base + '/' + name : name;
    if (fs.statSync(full).isDirectory()) walk(full, rel, out);
    else out.push({ full, rel });
  }
  return out;
}

(async () => {
  if (!fs.existsSync('public')) {
    console.error('找不到 public/ 目录，请先执行 hexo generate');
    process.exit(1);
  }

  const files = walk('public', '', []);
  console.log('待发布文件数:', files.length);

  const tree = [];
  for (const f of files) {
    const content = fs.readFileSync(f.full).toString('base64');
    const blob = await api('POST', `/repos/${REPO_SLUG}/git/blobs`, { content, encoding: 'base64' });
    tree.push({ path: f.rel, mode: '100644', type: 'blob', sha: blob.sha });
    console.log('  +', f.rel);
  }

  const newTree = await api('POST', `/repos/${REPO_SLUG}/git/trees`, { tree });
  const commit = await api('POST', `/repos/${REPO_SLUG}/git/commits`, {
    message: 'Site updated: ' + new Date().toISOString().slice(0, 19).replace('T', ' '),
    tree: newTree.sha,
    parents: []
  });

  try {
    await api('POST', `/repos/${REPO_SLUG}/git/refs`, { ref: `refs/heads/${BRANCH}`, sha: commit.sha });
    console.log('已创建分支', BRANCH);
  } catch (e) {
    await api('PATCH', `/repos/${REPO_SLUG}/git/refs/heads/${BRANCH}`, { sha: commit.sha, force: true });
    console.log('已更新分支', BRANCH);
  }

  console.log('发布完成，等待 GitHub Pages 重新构建即可。');
})().catch((e) => {
  console.error('发布失败:', e.message);
  process.exit(1);
});
