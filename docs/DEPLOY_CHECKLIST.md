# 모아보드 배포 체크리스트 (수업 방식)

> 목표: 다른 사람이 **링크 하나로 같은 보드를 같이 쓰게** 한다.
> 수업 방식: **코드는 GitHub**, **사이트는 Cloudflare Workers**, **데이터는 Supabase**, 방문 분석은 **Clarity**, 검색 등록은 **Search Console**.

## 읽는 법

- `[x]` 끝난 일, `[ ]` 남은 일
- **[사용자]** 표시는 **직접 해야 하는 일**입니다(비밀번호 입력, 권한 승인, 다른 기기 테스트처럼 Claude가 대신하면 안 되는 일). 바로 아래에 무엇을 하면 되는지 적어 둡니다.
- 표시가 없는 일은 Claude가 합니다. 브라우저 작업은 Aside로 합니다.
- 진행하면서 새로 할 일이 생기면 해당 단계 끝에 `(추가)`로 붙입니다.

## 전체 흐름

| 단계 | 하는 일 | 끝나면 되는 것 |
|---|---|---|
| 0. 준비 | 프로그램 설치, 사이트 로그인 | 배포 명령을 쓸 수 있다 |
| 1. GitHub | 코드를 GitHub에 올린다 | 코드가 안전하게 보관된다 |
| 2. Cloudflare Workers | 사이트를 인터넷에 올린다 | 누구나 주소로 앱을 연다 (데이터는 아직 각자 브라우저에만) |
| 3. Supabase | 데이터를 서버로 옮긴다 | **같은 보드를 여러 사람이 같이 쓴다** |
| 4. Clarity | 방문 분석을 붙인다 | 사람들이 어디를 누르는지 본다 |
| 5. Search Console | 구글에 사이트를 알린다 | 구글 검색에 나올 수 있다 |
| 6. 공개 전 점검 | 안내 문구, 개인정보 확인 | 안심하고 링크를 나눈다 |

> 2단계만 끝나면 링크는 열리지만, 지금 모아보드는 데이터를 **각자의 브라우저(localStorage)**에 저장하므로 내 보드가 친구 화면에는 없습니다. "같이 쓰기"는 **3단계**에서 됩니다.

---

## 0단계: 준비

### 프로그램 (내 PC, Windows)
- [x] Git 2.53.0 설치, 사용자 이름·이메일 설정 (mmssoun01-web)
- [x] GitHub CLI 2.104.0 설치, mmssoun01-web 계정으로 로그인
- [x] Node.js 24.14.1 + npm 11.11.0 설치
- [x] Wrangler 4.176.0 설치 (Cloudflare 배포 도구)
- [x] Wrangler를 Cloudflare 계정(mmssoun01@gmail.com)에 로그인

### 사이트 로그인 (Aside 브라우저)
- [x] GitHub — mmssoun01-web
- [x] Cloudflare — Mmssoun01@gmail.com's Account
- [x] Supabase — mmssoun01-web 조직 (무료 요금제)
- [x] Microsoft Clarity — 로그인됨
- [x] Google Search Console — mmssoun01@gmail.com (처음엔 mmssoun26 → 아래에서 전환)

### 남은 준비
- [x] **[사용자] Cloudflare 이메일 인증** — 2026-12-19 완료
  - 왜: 인증하지 않으면 Cloudflare 일부 기능이 막힐 수 있습니다.
  - 할 일: Mmssoun01@gmail.com 메일함에서 Cloudflare가 보낸 인증 메일을 열고 링크를 누릅니다. 메일이 없으면 Cloudflare 화면 위쪽 배너의 「확인 이메일 다시 보내기」를 누릅니다.
- [x] Search Console 계정을 mmssoun01@gmail.com 으로 통일 (다른 서비스와 같은 계정). 브라우저에 이미 로그인된 계정이라 계정 선택만으로 전환됨. 5단계는 이 계정으로 진행
- [x] Supabase 무료 요금제 자리 확인 (추가): 무료는 동시에 켜 둘 수 있는 프로젝트가 2개. 지금 켜진 것은 sns-dashboard 1개(나머지 4개는 일시정지)라 새 프로젝트 1개를 더 만들 수 있음

---

## 1단계: GitHub에 코드 올리기

- [x] `.gitignore`를 만들어 올리면 안 되는 폴더를 뺀다 (`.omc/`, `.claude/`, `.wrangler/` 같은 도구 작업 폴더와 `.env` 비밀값 파일) (추가)
- [x] 바뀐 파일을 확인한다 (`git status`) — 새 파일 2개: `.gitignore`, `docs/DEPLOY_CHECKLIST.md`
- [x] 비밀번호·API 키 같은 비밀값이 코드에 없는지 확인한다 — 없음 (문서의 "service_role key 넣지 말 것" 안내 문구만 검색됨)
- [x] 커밋한다 (`docs: 배포 체크리스트와 .gitignore 추가`)
- [x] GitHub에 push 한다 — 첫 시도는 GitHub가 "비공개 이메일이 공개될 수 있다"며 거절 (GH007), 아래 방법으로 해결
- [x] 커밋 이메일을 GitHub 전용 비공개 주소(`271406233+mmssoun01-web@users.noreply.github.com`)로 바꾸고 다시 push — 이 레포에만 적용 (추가)
- [x] Aside로 GitHub 레포 페이지를 열어 파일이 올라갔는지 확인한다 — 최신 커밋 `95523c3`, `docs/`·`.gitignore` 보임

---

## 2단계: Cloudflare Workers로 사이트 올리기 (교재 4-1절, 2026-12-19 완료)

> 방법: Workers + GitHub 연결. push하면 Cloudflare가 `wrangler.jsonc`대로 `npx wrangler deploy`를 실행합니다.
> 교재는 cf(`cloudflare.config.ts`)를 썼지만, 이 PC에 이미 로그인된 wrangler로 미리 검사할 수 있어 `wrangler.jsonc`를 썼습니다.

### 파일 정리
- [x] 사이트 파일 6개(HTML 4개, app.js, style.css)를 `public/`으로 옮김. README, 체크리스트, SQL은 사이트에 안 올라감
- [x] `wrangler.jsonc` 만들기: Worker 이름 `moa-board`, 올릴 폴더 `./public`
- [x] `wrangler deploy --dry-run`으로 미리 검사: 올라가는 파일 6개
- [x] 커밋 `730b955` → push

### Cloudflare 연결
- [x] **[사용자] Cloudflare 이메일 인증**: 인증 전에는 「계정 확인」 창이 Workers 만들기 화면을 막음
- [x] **[사용자] GitHub 권한 허락**: 「Cloudflare Workers and Pages」 앱 Authorize, 저장소 범위 선택
- [x] Cloudflare에서 `moa-board_sc` 저장소 연결. 빌드 명령은 비우고, 배포 명령은 `npx wrangler deploy`
- [x] 첫 배포 성공. 빌드 약 1분, 파일 6개 올라감

### 배포 주소 확인
- [x] 주소: **https://moa-board.mmssoun01.workers.dev**
- [x] 사이트 파일 4개 주소: 200으로 열림. `README.md`, 체크리스트, `wrangler.jsonc`, SQL 주소: 404
- [x] Supabase Site URL을 배포 주소로, Redirect URLs에 `https://moa-board.mmssoun01.workers.dev/**` 추가 (`http://localhost:5500/**`는 그대로 둠) (교재 5-1절)
- [x] Aside 손님 창(로그인 안 함)으로 배포 주소의 테스트 보드를 엶. 실시간 연결, 사진 카드 붙이기 됨
- [x] 주인 화면에 카드가 약 1.8초 만에 나타남. 주인이 지우면 손님 화면에서도 약 1.1초 만에 사라짐
- [x] 손님이 `/dashboard.html`에 들어가면 로그인 화면으로 넘어감. 콘솔 오류 0개
### 내 도메인 연결 (교재 4-2절)
- [x] **[사용자] 도메인 사기**: `sungcheolkim.com` (Cloudflare 등록, 만료 2027-12-19)
- [x] **[사용자] 도메인 자동 갱신**: 켜지 않기로 정함 (2026-12-19). 2027-12-19에 만료되며, 계속 쓰려면 그 전에 직접 갱신
- [x] `wrangler.jsonc`에 `moa.sungcheolkim.com`(custom_domain)을 적고 push → 자동 배포 때 DNS와 HTTPS가 붙음 (커밋 `1df7c82`)
- [x] Supabase Site URL을 `https://moa.sungcheolkim.com`으로 바꾸고, Redirect URLs에 `https://moa.sungcheolkim.com/**` 추가 (기존 2개는 그대로)
- [x] 손님 창으로 새 주소의 테스트 보드를 엶: 「실시간 반영 중」, 콘솔 오류 0개, `README.md`는 404

- [ ] **[사용자] 휴대폰으로 배포 주소 열어 보기**
  - 할 일: 휴대폰 브라우저에서 https://moa-board.mmssoun01.workers.dev 를 열어 첫 화면이 깨지지 않는지 봅니다.
- [x] **[사용자] 배포 주소에서 로그인해 보기**: `moa.sungcheolkim.com`에서 새 계정을 가입 → 바로 「내 보드」 화면이 열림, 콘솔 오류 0개 (2026-12-19). 보드 만들기는 아직 안 해 봄
- [x] 다음 push 때 자동 배포되는지 확인: 커밋 `2ceb655`를 push하자 새 버전 `95f48d57`이 자동으로 배포됨 (교재 5-3절)

---
## 3단계: Supabase로 데이터 같이 쓰기

| 지금 (브라우저) | 바꿀 곳 (Supabase) |
|---|---|
| `signUp` / `signIn` / `hashPassword` (계정을 localStorage에 저장) | **Auth** (이메일 로그인) |
| `readList` / `writeList` 로 보드·카드 저장 | **Database** 의 `boards`, `cards` 표 |
| 카드 사진 (브라우저 저장 공간, 몇 MB 한계) | **Database** 의 `cards.image` (줄인 사진 그대로) |
| `storage` 이벤트로 다른 탭에 반영 (`board.html` 340줄) | **Realtime** 으로 다른 사람 화면에 반영 |

### 연결 (수업 방식: Supabase 플러그인)
- [x] Supabase 공식 플러그인 설치 (claude.ai 계정에 켜짐)
- [x] **[사용자] 새 세션에서 Supabase 로그인** — 이 세션에 연결이 들어와서 끝남
  - 왜: 플러그인은 세션을 시작할 때 불러와서, 설치 전에 시작한 이 세션에는 아직 연결이 없습니다. 로그인(연결 승인)은 앱에서만 시작할 수 있습니다.
  - 할 일: 새 세션을 열고 메시지 창에 `/mcp`를 입력 → 목록에서 supabase를 골라 로그인 → 브라우저에서 **mmssoun01-web's Org** 를 고르고 승인합니다.
- [x] Supabase 연결이 세션에 들어옴 (2026-12-19)
- [x] 연결 확인: Claude가 조직의 프로젝트 목록을 읽어 온다 — 「mmssoun01-web's Org」, 프로젝트 5개 (켜짐 1: sns-dashboard / 일시정지 4)
  - 첫 확인 때는 **다른 Supabase 계정**(「cheongdyguard@gmail.com's Org」, 프로젝트 0개)에 연결돼 있었음 → 아래처럼 다시 연결해 해결
- [x] **[사용자] Supabase 연결을 mmssoun01-web 계정으로 다시 하기** (추가) — Aside에서 claude.ai 커넥터 화면 → 연결 해제 → 다시 연결
  - 왜: 지금 연결된 계정에 프로젝트를 만들면 수업용 조직이 아닌 곳에 생깁니다.
  - 할 일: ① Aside에 열어 둔 Supabase 화면 오른쪽 위 계정이 mmssoun01-web 인지 확인 ② 이 세션 메시지 창에 `/mcp` → Supabase → 연결 해제(Disconnect/Clear) → 다시 연결 ③ 승인 화면에서 **mmssoun01-web 계정**(GitHub로 로그인)으로 들어가 **mmssoun01-web's Org**를 고르고 승인
- [x] 연결 범위: 기존 프로젝트(sns-dashboard 등)는 건드리지 않고 `moa-board`만 다룬다 — 지금까지 지킴

### 프로젝트
- [x] Supabase에 `moa-board` 프로젝트를 만든다 (지역: Seoul) — 프로젝트 ID `nlcxddfkfqwuqcsybpsx`, 비용 월 0원, 상태 정상(ACTIVE_HEALTHY)
  - [x] DB 비밀번호 — 플러그인으로 만들면 Supabase가 자동으로 정하고 보여 주지 않음. 앱은 DB 비밀번호를 쓰지 않으므로 보관할 것 없음 (변경). 나중에 직접 DB에 접속할 일이 생기면 대시보드 Database 설정에서 재설정
- [x] Project URL 과 공개용 키를 확인한다 (브라우저에 넣어도 되는 키)
  - URL: `https://nlcxddfkfqwuqcsybpsx.supabase.co`
  - 공개 키: 새 방식인 **publishable key**(`sb_publishable_…`)를 쓴다. 예전 방식 anon key 대신 Supabase가 권장 (변경)
- [x] **service_role key 는 코드·채팅·문서 어디에도 넣지 않는다** (모든 권한이 있는 키) — 조회조차 하지 않음

### DB
- [x] 표·보안 규칙·실시간 설정을 SQL 파일로 준비 → `supabase/migrations/20261219000000_moa_board.sql` (추가)
  - 열 이름은 지금 `app.js`가 쓰는 이름(owner, author_name, image)을 그대로 따라 코드 변경을 줄임
  - 글자 수 제한(제목 100자, 카드 500자, 이름 30자)과 색 6가지만 허용을 DB에서도 검사
  - [x] moa-board 프로젝트에 적용 (마이그레이션 이름 `moa_board`) — 성공
- [x] `boards` 표: id, owner, title, description, created_at
- [x] `cards` 표: id, board_id, author_name, content, color, image, created_at
- [x] 두 표 모두 **RLS(행 단위 보안)** 켜기 — 규칙 7개 들어간 것 확인
  - [x] 보드·카드 읽기: 누구나 (가입 없이 링크로 보고, 실시간 반영도 받으려면 필요)
    - 알아 둘 점: 사이트의 공개 키로 모든 보드를 읽을 수 있음. 비공개 보드가 필요해지면 바꾼다
  - [x] 보드 만들기·고치기·지우기: 로그인한 주인만
  - [x] 카드 붙이기: 누구나 (가입 없이 붙이는 지금 방식 유지)
  - [x] 카드 지우기: 그 보드 주인만
- [x] ~~사진: Storage 버킷 대신, 카드에 그대로 저장~~ → 교재(3-2절)에 맞춰 **Storage로 바꿈** (변경, 2026-12-19)
  - [x] `card-images` 버킷: 공개 · 파일 하나 1MB · JPEG만
  - [x] 올리기: 누구나 / 목록 보기·지우기: 그 보드 주인만. 손님이 사진 목록 보기 → 0개(막힘) 확인
  - [x] 카드 칸 `image` → `image_url`(사진 주소). 우리 버킷 주소가 아니면 DB가 막음
  - 알아 둘 점: 가입 없이 올릴 수 있어서 카드 없이 사진만 올리는 것도 막지 못함 → 6단계 스팸 대책 때 정함
- [x] 글자 수 제한을 화면 입력칸과 같게 고침 (추가) — 보드 이름 60 · 설명 200 · 이름 20 · 카드 1000자
  - 왜: 처음에 카드 500자로 정해서, 화면에서 501~1000자를 쓰면 저장이 실패했음. 1000자 됨 / 1001자 막힘 확인
- [x] `cards` 표에 Realtime 켜기 — 실시간 목록에 cards 들어간 것 확인
- [x] 보안 규칙 실제 동작 테스트 (추가) — 테스트용 가짜 사용자·보드·카드로 돌려 본 뒤 모두 되돌림(남은 데이터 0)
  - 가입 없이 카드 붙이기 → 됨 / 가입 없이 지우기 → 막힘 / 다른 사람이 지우기 → 막힘
  - 남의 이름으로 보드 만들기 → 막힘 / 보드 주인이 지우기 → 됨 / 허용 안 된 색 → 막힘
- [x] Supabase 점검(advisors) (추가) — 보안 경고 0개. 성능 알림 1개(「카드 찾기용 색인이 아직 안 쓰임」)는 데이터가 없어서 생긴 정상 알림
  - [x] 사진 저장소·글자 수를 고친 뒤 다시 점검 — 보안 0 · 성능 0
- [x] SQL 파일을 적용한 최종 모습으로 고침 → 새 프로젝트에서 그대로 실행하면 같은 DB가 생김

### 로그인 설정 (교재 3-3절, 추가)
- [x] Aside로 Supabase 대시보드 Authentication 화면에서 바꿈 (플러그인으로는 못 바꾸는 설정)

| 설정 | 전 | 후 |
|---|---|---|
| 이메일 로그인 | 켜짐 | 켜짐 (그대로) |
| Confirm email (가입 확인 메일) | 켜짐 | **꺼짐** — 수업에서는 메일을 기다리지 않으려고 끔. 실제 서비스에서는 켠다 |
| 비밀번호 최소 길이 | 6자 | 6자 (그대로) |
| Redirect URLs (로그인 뒤 돌아와도 되는 주소) | 없음 | `http://localhost:5500/**`, `https://moa-board.mmssoun01.workers.dev/**` |
| Site URL | `http://localhost:3000` | `https://moa-board.mmssoun01.workers.dev` (2단계 배포 뒤) |

- 왜 빠졌었나: 교재를 보기 전에 짠 체크리스트에 이 단계가 없었고, 테스트 계정을 DB에 직접 만들어서 확인 메일 문제가 드러나지 않았음

### 코드
- [x] 각 HTML에 Supabase JS 라이브러리를 불러온다 (login·dashboard·board). 첫 화면(index)은 쓰는 함수가 없어서 app.js를 빼 둠
- [x] `app.js`의 계정 함수를 Supabase Auth로 바꾼다 (가입·로그인·로그아웃, 영어 오류는 한국어로 바꿔 보여 줌)
  - 가입 확인 메일이 켜져 있으면 「가입 확인 메일을 보냈습니다」 안내가 뜬다
- [x] 보드·카드 읽기/쓰기를 Supabase 호출로 바꾼다
- [x] `board.html`의 `storage` 이벤트를 Realtime 구독으로 바꾼다 — 상태 칩: 「실시간 반영 중」/「연결 끊김」
- [x] 저장 실패 때 사용자에게 알림이 뜨게 한다
- [x] 첫 화면 「이 브라우저에만 저장됩니다」 안내 띠를 없앰 (추가)
- [x] 내 PC에서 Aside로 동작 확인 (추가) — 테스트 계정을 잠깐 만들어 8단계 모두 통과, 끝난 뒤 테스트 계정·보드 삭제(남은 데이터 0)
  - 로그인 → 보드 만들기 → 보드 열기(실시간 칩) → 다른 탭에서 카드 붙이기 → **새로고침 없이 첫 탭에 나타남** → 주인이 지우기 → **다른 탭에서도 사라짐** → 없는 보드 안내 → 로그아웃
  - 콘솔 오류 0개
  - 남은 점: 카드 지우기 버튼이 마우스를 올려야 보여서 휴대폰에서 찾기 어려울 수 있음 (원래 디자인, 그대로 둠)
  - 한계: 테스트 계정을 DB에 직접 만들었고, 두 탭 모두 주인으로 로그인한 상태였음 → 아래에서 교재 방식으로 다시 확인
- [x] 사진을 Storage에 올리도록 코드 고침 (추가) — 긴 변 1280px JPEG로 줄여 올림, 카드를 지우면 사진도 지움, 카드가 안 붙으면 올린 사진 정리
- [x] **[사용자] 테스트 계정 직접 가입** (교재 3-4절) — 확인 메일 없이 바로 로그인됨 (2026-12-19)
  - 할 일: Aside에 열어 둔 모아보드 로그인 화면 → 위쪽 **회원가입** 탭 → 테스트용 이메일(본인 Gmail @ 앞에 `+moa5test`)과 다른 곳에서 안 쓰는 6자 이상 비밀번호 → **가입하기** → 「내 보드」 화면이 나오면 성공. 빨간 메시지가 뜨면 문구를 그대로 알려 주세요
- [x] 다른 사람 입장 테스트: 로그인 안 된 창에서 카드 + 사진 붙이기 → 주인 화면에 실시간 반영 → 다른 사람 화면에는 지우기 버튼 없음 → 주인이 지우면 사진도 지워짐
  - 손님 창: 시크릿 창 대신 Aside의 따로 된 프로필(쿠키·저장 공간이 따로)을 씀. 「내 보드」 배지가 없는 로그아웃 상태 확인
  - 손님이 사진 카드 붙이기 → 됨. 1600×1200 PNG가 1280px JPEG로 줄어 card-images에 올라감
  - 손님 화면에 지우기 버튼 → 없음 / 주인 화면 → 있음
  - 주인 화면에 새로고침 없이 나타남 → 약 1.7초 (사진 올리는 시간 포함)
  - 주인이 지우기 → 손님 화면에서도 약 0.8초 만에 사라짐. DB에서 확인: 카드 0장, **사진 파일 0개** (같이 지워짐)
  - 손님이 dashboard.html 열기 → 로그인 화면으로 보냄
  - 콘솔 오류 0개
- [ ] **[사용자] 정할 것 (6단계 때):** 가입자가 생기자 보안 점검에 「유출된 비밀번호 막기 꺼짐」(Leaked Password Protection) 경고 1개가 뜸. 교재대로 6-1절 공개 전 점검에서 정함 (무료 요금제에서는 못 켤 수 있음)
- [x] Supabase Auth 설정의 Site URL 에 배포 주소를 넣는다 (2단계 참고)
- [x] 커밋 → push → 다시 배포
  - [x] 커밋 `7474499` → push 완료, GitHub에서 확인 (2026-12-19). 배포는 2단계에서 Cloudflare로

### 확인 (두 사람이 필요)
- [ ] **[사용자] 다른 기기로 같이 쓰기 테스트**
  - 할 일: 내 PC에서 보드를 만들고 링크를 휴대폰(또는 친구)에게 보냅니다. 휴대폰에서 카드를 붙이면 PC 화면에 새로고침 없이 나타나는지 봅니다. 휴대폰에서는 카드를 지울 수 없어야 합니다.
- [x] 시크릿 창에서도 링크로 보드가 보인다 (Aside 손님 창, 배포 주소)
- [x] 로그아웃 상태로 다른 사람 보드를 지울 수 없다: 손님 창에서 Supabase로 카드와 보드를 직접 지우려 해도 0건 지워짐 (2026-12-19, moa.sungcheolkim.com)
- [x] 새 주소에서 두 사람 테스트 (2026-12-19): 주인이 「도메인 테스트 보드」를 만들고, 휴대폰 크기(390px) 손님 창에서 사진 카드를 붙임
  - 손님 화면: 가로 넘침 없음, 「내 보드」 배지 없음, 「실시간 반영 중」
  - 주인 화면에 새로고침 없이 나타남 (약 3초 이내). 주인이 지우면 손님 화면에서 약 1.5초 만에 사라짐
  - 지운 뒤 DB 확인: 카드 0장, 사진 파일 0개. 콘솔 오류 0개

---

## 4단계: Microsoft Clarity 붙이기

- [x] Clarity에 새 프로젝트를 만든다: `moa-board`, 주소 `https://moa.sungcheolkim.com`, 프로젝트 ID `zvf8ow9uw9` (2026-12-19)
- [x] Clarity가 주는 추적 코드를 모든 HTML의 `<head>`에 넣는다 (4개 페이지)
  - `moa.sungcheolkim.com`에서만 켜지게 함 (내 PC, workers.dev 방문은 기록 안 함) (추가)
  - 대시보드 위쪽의 내 이메일은 녹화에서 가리도록 `data-clarity-mask` 표시 (추가)
- [x] 커밋 `83448e9` → push → 자동 배포. 배포 주소 4개 페이지 모두 코드 들어감
- [x] 전송 확인: 앱 안 브라우저로 배포 주소를 열자 `b.clarity.ms/collect` 요청 3건 성공(204). Aside는 추적 차단 기능 때문에 Clarity가 막힘 (교재 6-2절과 같음)
- [ ] Clarity 대시보드에 기록이 잡히는지 확인 (반영까지 최대 2시간)
- [x] 개인정보: 마스킹 모드가 기본값 「균형 잡힘」(입력칸·민감한 텍스트 가림)인 것 확인
- [x] **[사용자] 방문 분석 안내 문구를 넣을지 정하기** (교재 6-2절): 넣기로 정함 → 「방문 분석을 위해 Microsoft Clarity를 씁니다 (쿠키 사용).」를 첫 화면 아래와 카드 붙이기 창(붙이기 버튼 아래)에 넣음. 커밋 `d4b8137`, 배포 주소에서 확인

---

## 5단계: Google Search Console 등록

- [x] 0단계의 「Search Console 계정 정하기」가 끝났다 (mmssoun01@gmail.com)
- [x] 「URL 접두어」 방식으로 `https://moa.sungcheolkim.com/`을 속성으로 추가 (2026-12-19)
- [x] 소유 확인 방법으로 「HTML 태그」를 고르고, 받은 `<meta>` 태그를 `public/index.html`의 `<head>`에 넣음. **지우면 확인이 풀리므로 계속 둔다** (파일에도 메모)
- [x] 커밋 `0d6e1a3` → push → 자동 배포, 배포 주소에 태그가 올라간 것 확인
- [x] Search Console에서 「확인」 → 「소유권이 확인됨」
- [x] 「URL 검사」로 첫 화면 색인 생성을 요청 → 「색인 생성 요청됨」(우선순위 크롤링 대기열에 추가)
- [ ] 며칠 뒤 Search Console에서 색인이 생겼는지 확인 (구글 검색에 나오기까지 며칠~몇 주)

---

## 6단계: 공개 전 점검

- [x] README의 "데이터는 이 브라우저에만 있다" 문구를 실제 동작에 맞게 고쳤다 — 구조(Cloudflare·Supabase·Clarity·Search Console), 파일, 보안, 한계로 다시 씀 (2026-12-20)
- [x] 첫 화면 상단 안내("이 브라우저에만 저장됩니다")를 실제 동작에 맞게 고쳤다 — 안내 띠 삭제
- [x] 다른 사람 화면에 이메일이 보이지 않는다 — 공개 표(boards, cards)에 이메일 칸이 없음. 이메일은 본인 대시보드 위쪽에만 보이고 Clarity 녹화에서도 가림
- [x] 배포 주소를 README 맨 위에 적었다
- [x] 비밀 키 검사: 저장소 전체에서 `sb_secret_`, `service_role`, JWT 없음 (교재 6-1절)
- [x] 보안 규칙: 두 표 모두 RLS 켜짐 (boards 규칙 4개, cards 규칙 3개). Supabase 보안 점검 경고는 「유출된 비밀번호 막기」 1개뿐
- [x] 사진 주소 제한 (교재 6-1절 정할 것 1): 3단계에서 이미 넣음 — `image_url`은 이 프로젝트의 card-images 주소만 허용
- [ ] **[사용자] 정할 것 2. 스팸 대책** — 교재 추천: 지금은 그대로 (링크는 수업·지인에게만, 널리 공개하기 전에 다시 정하기)
- [ ] **[사용자] 정할 것 3. 유출된 비밀번호 막기** — 교재 추천: 그대로 두기 (무료 요금제에서는 켤 수 없음)
- [ ] **[사용자] 정할 것 4. 개인정보 안내 문구** — 교재 추천: 회원가입 화면에 한 줄 넣기

---

## 주소 모음

| 무엇 | 주소 |
|---|---|
| GitHub 레포 | https://github.com/mmssoun01-web/moa-board_sc |
| 배포 주소 | **https://moa.sungcheolkim.com** (기본 주소 https://moa-board.mmssoun01.workers.dev 도 열림) |
| Cloudflare Worker | https://dash.cloudflare.com/13c1c096dcf7696e411eb8e760afe7ca/workers/services/view/moa-board/production |
| Supabase 프로젝트 | https://supabase.com/dashboard/project/nlcxddfkfqwuqcsybpsx |
| Clarity 프로젝트 | https://clarity.microsoft.com/projects/view/zvf8ow9uw9/dashboard |
| Search Console | https://search.google.com/search-console?resource_id=https%3A%2F%2Fmoa.sungcheolkim.com%2F (mmssoun01@gmail.com) |
