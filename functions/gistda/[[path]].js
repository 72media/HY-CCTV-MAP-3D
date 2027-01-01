// Cloudflare Pages Function: /gistda/S027/... และ /gistda/S029/...
// ดึงวิดีโอสดจีสด้าแทนเบราว์เซอร์ และแก้ลิงก์ในรายการให้ผ่านตัวกลางนี้
const UP = 'https://coastalradar.gistda.or.th/cctvlive/hls/';

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const rest = url.pathname.replace(/^\/gistda\//, '');
  const cors = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
  const target = new URL(rest + url.search, UP);
  if (!/^(S027|S029)\//.test(rest) || !target.href.startsWith(UP + rest.slice(0, 5))) {
    return new Response('not found', { status: 404, headers: cors });
  }
  const res = await fetch(target, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const type = res.headers.get('Content-Type') || 'application/octet-stream';
  if (!res.ok) return new Response('upstream ' + res.status, { status: 502, headers: cors });
  if (!target.pathname.endsWith('.m3u8')) {
    return new Response(res.body, { headers: { ...cors, 'Content-Type': type } });
  }
  // ลิงก์แบบเต็ม หรือขึ้นต้นด้วย /cctvlive/hls/ ให้กลายเป็นลิงก์ของตัวกลาง
  const text = (await res.text()).replace(
    /(?:https?:\/\/coastalradar\.gistda\.or\.th(?::\d+)?)?\/cctvlive\/hls\//g,
    url.origin + '/gistda/');
  return new Response(text, { headers: { ...cors, 'Content-Type': 'application/vnd.apple.mpegurl' } });
}
