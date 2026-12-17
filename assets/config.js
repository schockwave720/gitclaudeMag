// 걸림 잡지 설정 — 정적 배포면 이대로 두면 된다 (투표·개추·댓글은 각자 브라우저 localStorage 데모)
// Cloudflare Worker(worker/worker.js)를 올렸다면 api 에 그 주소를 넣으면 전 독자 실시간 집계로 바뀐다.
window.GEOLLIM = {
  api: '',              // 예) 'https://geollim-api.<계정>.workers.dev'
  gaechuThreshold: 30   // 개추가 이 숫자를 넘으면 '개념글' 배지 점등
};
