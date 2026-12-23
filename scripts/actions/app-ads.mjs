// admob.json 의 앱 ID에서 게시자 ID를 뽑아 feed/app-ads.txt 를 만듭니다.
// 이 파일이 Google Play '개발자 웹사이트' 주소의 최상위에 있어야 애드몹이 앱 소유권을 확인합니다.
import { readFileSync, writeFileSync } from 'node:fs';

const ids = JSON.parse(readFileSync('admob.json', 'utf8'));
const pub = /^ca-app-pub-(\d{16})~\d{10}$/.exec(ids.android?.appId ?? ids.ios?.appId ?? '')?.[1];
if (!pub) {
  console.log('admob.json에 앱 ID가 없어 app-ads.txt를 건너뜀');
} else {
  writeFileSync('feed/app-ads.txt', `google.com, pub-${pub}, DIRECT, f08c47fec0942fa0\n`);
  console.log(`app-ads.txt: pub-${pub}`);
}
