# 모아보드 (MOA BOARD) — 함께 붙이는 카드 보드

**사이트: https://moa.sungcheolkim.com**

보드 주인이 로그인해서 보드를 만들고 링크를 나눠 줍니다. 링크를 받은 사람은 로그인 없이 카드(이름·내용·사진·색)를 붙입니다. 누가 카드를 붙이거나 보드 주인이 지우면, 같은 보드를 보는 모든 사람 화면에 새로고침 없이 바로 나타납니다.

## 어떻게 돌아가나

| 무엇 | 어디 |
|---|---|
| 사이트 파일 (`public/`) | Cloudflare Workers. GitHub `main`에 push하면 자동으로 다시 배포 |
| 계정·보드·카드 | Supabase (로그인, Postgres, 실시간 반영) |
| 카드 사진 | Supabase Storage `card-images` (긴 변 1280px JPEG로 줄여서 올림, 1MB 이하) |
| 방문 분석 | Microsoft Clarity (`moa.sungcheolkim.com`에서만 켜짐) |
| 검색 등록 | Google Search Console (`index.html`의 확인 태그는 지우지 않는다) |

## 파일

| 파일 | 하는 일 |
|---|---|
| `public/index.html` | 첫 화면. 소개와 「보드 만들기」 버튼 |
| `public/login.html` | 이메일·비밀번호로 가입하고 로그인 |
| `public/dashboard.html` | 로그인한 사람의 보드 목록, 새 보드 만들기, 링크 복사, 로그아웃 |
| `public/board.html?id=보드id` | 보드 화면. 누구나 카드를 보고 붙인다. 보드 주인만 카드를 지운다 |
| `public/app.js` | 모든 페이지가 같이 쓰는 함수: Supabase 연결, 계정 · 보드 · 카드 · 사진, 실시간 구독, 알림 |
| `public/style.css` | 모든 페이지의 디자인. 색과 글꼴은 맨 위 `:root`에서 바꾼다 |
| `supabase/migrations/` | 표, 보안 규칙(RLS), 사진 저장소를 만드는 SQL |
| `wrangler.jsonc` | Cloudflare 배포 설정 (Worker 이름, 올릴 폴더, 도메인) |
| `docs/DEPLOY_CHECKLIST.md` | 배포 과정 체크리스트와 주소 모음 |

`public/` 밖의 파일(README, 체크리스트, SQL, 설정)은 사이트 주소로 열리지 않습니다.

## 내 컴퓨터에서 열기

```powershell
python -m http.server 5500 --directory public
```

그다음 `http://localhost:5500` 을 엽니다. 데이터는 배포된 사이트와 같은 Supabase를 씁니다.

## 보안

- `app.js`에 있는 Supabase 키는 **공개용 키**(publishable)입니다. 비밀 키(secret, service_role)는 코드에 넣지 않습니다.
- 누가 무엇을 할 수 있는지는 Supabase 보안 규칙(RLS)이 정합니다: 보드와 카드는 누구나 읽고, 카드는 누구나 붙이고, 보드 만들기와 카드 지우기는 보드 주인만 합니다.
- 다른 사람 화면에는 이메일이 보이지 않습니다. 카드에는 붙인 사람이 적은 이름만 나옵니다.

## 알아 둘 한계

- Supabase 무료 프로젝트는 7일 동안 쓰지 않으면 일시정지됩니다. 그러면 Supabase 대시보드에서 Restore를 누릅니다.
- 인터넷이 끊겼다 다시 이어지면, 그동안 붙은 카드는 새로고침해야 보입니다.
- 로그인 없이 카드를 붙일 수 있어서 도배를 막는 장치는 없습니다. 링크는 아는 사람에게만 나눠 주세요.
- 보드를 지우는 버튼은 아직 없습니다.
