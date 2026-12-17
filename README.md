# GEOLLIM MAGAZINE (걸림 잡지)

> 옷 위에서 시작해 선에서 끝나는 음란.

21+ 성인 패션·패러디 웹 매거진. 전원 가상 인물, 성기 비노출, 비매품.
빌드 없는 정적 사이트라서 GitHub Pages나 Cloudflare Pages에 그대로 올리면 된다.

| 파일 | 하는 일 |
|---|---|
| `index.html` | **잡지 리더**: 연령 확인 게이트, 트리플 커버 스위처(탭·스와이프), CONTENTS, 2쪽 펼침(← →)과 모바일 세로 스크롤, 라이트박스(확대·저장), 호수 전환 |
| `studio.html` | **편집국**: picbook(그림책 제조기) v1216-2 엔진을 그대로 쓴다. 같은 큐레이터, 같은 화가(NAI V5·Gemini·GPT·Grok·Muse·Civitai·Krea…), 같은 🔒 키 금고. 기획 씨앗 한 줄을 넣으면 한 호 전체 원고와 화보가 나온다 |
| `content/issue_NNN/` | 호수 하나. `meta.json`, 본문 `.md`, `images/` |
| `content/issues.json` | 호수 목록. push하면 Action이 자동으로 다시 만든다 |
| `worker/worker.js` | (선택) Cloudflare Workers + KV 실시간 집계 API |

## 편집국 쓰는 법

1. `studio.html`을 연다. picbook과 같은 주소(`schockwave720.github.io/…`)에 올라가 있으면 **picbook의 키 금고를 그대로 쓴다**. 같은 origin이라 localStorage를 공유하기 때문이다.
2. 📰 편집 회의 칸에 호수와 내지 화보 컷 수를 넣는다. 필요하면 모델 지정, 원고 입고(하이쿠 2·3등 같은 완성 원고)도 넣는다.
3. 🌱 씨앗에 테마 한 줄을 넣고 큐레이터와 화가를 고른 뒤 **📰 이번 호 찍기**를 누른다.
4. 슬롯마다 첫 그림이 자동으로 채택된다. 다른 컷이 낫다면 그 그림의 📌를 누른다.
5. 다음 셋 중 하나로 낸다.
   - **📖 가제본 미리보기**: 이 브라우저에만 저장하고 잡지 화면으로 연다 (`index.html?draft=1`)
   - **📦 호수 ZIP**: `content/issue_NNN/` 폴더째 받는다. 레포 루트에 풀어서 커밋하면 된다
   - **🚀 GitHub에 바로 올리기**: 🔑 키 칸의 GitHub 토큰(fine-grained, 이 레포 contents:write)으로 main에 커밋 하나로 올린다

하드 룰은 편집장 프롬프트에 박혀 있어서, 🔞 버튼을 눌러도 이 룰이 이긴다.
- 전원 가상, 21세 이상
- 성기·유두 노출과 성행위 묘사 금지
- 실존 인물 금지
- 결제 기능 없음
- 잡지 이름은 표지와 판권에만

## 호수 직접 만들기

`content/issue_001/meta.json`을 복사해서 고친다. 이미지 경로는 그 호 폴더 기준이다(`images/x.webp`).
본문은 `"body": "마크다운"`으로 직접 쓰거나 `"md": "파일.md"`로 뺀다.
마크다운에서 `((괄호 두 겹))`으로 감싼 말은 딴지풍 츳코미로 작게 꺾여 나온다.

섹션 `type`: `letter` · `interview` · `keywords` · `lookbook` · `photo` · `column` · `story` · `critique` · `parody` · `reader` · `masthead`

## 배포

- **GitHub Pages**: Settings → Pages → Branch `main` / root. 비공개 레포에서 Pages를 쓰려면 GitHub 유료 플랜이 필요하다.
- **Cloudflare Pages**: 레포를 연결하고 빌드 명령은 비운다. 출력 디렉터리는 `/`.
- 투표·개추·한줄평은 기본이 각 브라우저 localStorage 데모다. `worker/`를 배포하고 `assets/config.js`의 `api`를 채우면 전 독자 공용 집계가 된다.

## 절대 규칙

1. 모든 인물·모델·작가·자문위원·브랜드·광고는 100% 가상이고 21세 이상 성인이다. 실존인물, 닮은꼴, 미성년, 교복은 금지다.
2. 실제 결제·판매 기능은 없다. 정가와 광고는 연출이다.
3. 제작자 실명·소속·개인정보는 코드, 커밋, 판권, 메타데이터 어디에도 넣지 않는다.
4. API 키는 커밋하지 않는다. 키는 브라우저 금고에만 둔다.
