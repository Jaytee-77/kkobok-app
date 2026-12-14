// 쿠팡 파트너스 Open API 공용 함수 (HMAC 서명).
// 키는 GitHub Actions 비밀 변수에만 둡니다. 앱에는 절대 넣지 마세요.
import crypto from 'node:crypto';

const HOST = 'https://api-gateway.coupang.com';
const ACCESS = process.env.COUPANG_ACCESS_KEY;
const SECRET = process.env.COUPANG_SECRET_KEY;

export const coupangEnabled = Boolean(ACCESS && SECRET);

function signedDate() {
  // yyMMddTHHmmssZ (UTC)
  return new Date().toISOString().slice(2, 19).replace(/[-:]/g, '') + 'Z';
}

function authorization(method, path, query) {
  const dt = signedDate();
  const message = dt + method + path + query;
  const signature = crypto.createHmac('sha256', SECRET).update(message).digest('hex');
  return `CEA algorithm=HmacSHA256, access-key=${ACCESS}, signed-date=${dt}, signature=${signature}`;
}

export async function coupang(method, pathWithQuery, body) {
  const [path, query = ''] = pathWithQuery.split('?');
  const res = await fetch(HOST + pathWithQuery, {
    method,
    headers: { Authorization: authorization(method, path, query), 'Content-Type': 'application/json;charset=UTF-8' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || (json.rCode && json.rCode !== '0')) {
    throw new Error(`coupang ${res.status} ${json.rMessage ?? ''}`.trim());
  }
  return json;
}

export const BASE = '/v2/providers/affiliate_open_api/apis/openapi';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
