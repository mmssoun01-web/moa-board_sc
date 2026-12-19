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
- [ ] **[사용자] Cloudflare 이메일 인증**
  - 왜: 인증하지 않으면 Cloudflare 일부 기능이 막힐 수 있습니다.
  - 할 일: Mmssoun01@gmail.com 메일함에서 Cloudflare가 보낸 인증 메일을 열고 링크를 누릅니다. 메일이 없으면 Cloudflare 화면 위쪽 배너의 「확인 이메일 다시 보내기」를 누릅니다.
- [x] Search Console 계정을 mmssoun01@gmail.com 으로 통일 (다른 서비스와 같은 계정). 브라우저에 이미 로그인된 계정이라 계정 선택만으로 전환됨. 5단계는 이 계정으로 진행
- [x] Supabase 무료 요금제 자리 확인 (추가): 무료는 동시에 켜 둘 수 있는 프로젝트가 2개. 지금 켜진 것은 sns-dashboard 1개(나머지 4개는 일시정지)라 새 프로젝트 1개를 더 만들 수 있음

---

## 1단계: GitHub에 코드 올리기

- [x] `.gitignore`를 만들어 올리면 안 되는 폴더를 뺀다 (`.omc/`, `.claude/`, `.wrangler/` 같은 도구 작업 폴더와 `.env` 비밀값 파일) (추가)
- [x] 바뀐 파일을 확인한다 (`git status`) — 새 파일 2개: `.gitignore`, `docs/DEPLOY_CHECKLIST.md`
- [x] 비밀번호·API 키 같은 비밀값이 코드에 없는지 확인한다 — 없음 (문서의 "service_role key 넣지 말 것" 안내 문구만 검색됨)
- [ ] 커밋한다 (`docs: 배포 체크리스트 추가` 형식)
- [ ] GitHub에 push 한다
- [ ] Aside로 GitHub 레포 페이지를 열어 파일이 올라갔는지 확인한다

---

## 2단계: Cloudflare Workers로 사이트 올리기

모아보드는 빌드가 없는 HTML·CSS·JS라서, Workers의 **정적 파일(Static Assets)** 기능으로 파일을 그대로 올립니다.

### 설정 파일
- [ ] `wrangler.jsonc` 만들기 — 프로젝트 이름(`moa-board`)과 올릴 폴더를 적는 파일
- [ ] `.assetsignore` 만들기 — 사이트 주소로 공개하지 않을 파일 빼기 (`docs/`, `README.md`, 설정 파일 등)

### 내 PC에서 먼저 확인
- [ ] `wrangler dev`로 내 PC에서 Workers와 같은 방식으로 띄운다
- [ ] Aside로 열어 첫 화면, 로그인, 보드 만들기, 카드 붙이기가 되는지 본다
- [ ] `docs/DEPLOY_CHECKLIST.md` 주소로 들어가면 **열리지 않는지** 확인한다

### 배포
- [ ] `wrangler deploy` 로 배포한다
- [ ] 받은 주소(`https://moa-board.<계정 이름>.workers.dev`)를 이 문서 맨 아래 「주소 모음」에 적는다
- [ ] Aside로 배포 주소를 열어 첫 화면이 나오는지 확인한다
- [ ] 로그인 → 보드 만들기 → 카드 붙이기 → 카드 지우기가 된다
- [ ] 개발자 도구 콘솔에 빨간 오류가 없다
- [ ] **[사용자] 휴대폰으로 배포 주소 열어 보기**
  - 할 일: 휴대폰 브라우저에 배포 주소를 입력해 첫 화면이 깨지지 않는지 봅니다.

### push 하면 자동 배포 (선택)
- [ ] **[사용자] Cloudflare와 GitHub 연결 승인**
  - 왜: 연결해 두면 GitHub에 push 할 때마다 Cloudflare가 알아서 다시 배포합니다. 연결하지 않으면 매번 `wrangler deploy`를 실행하면 됩니다.
  - 할 일: Claude가 열어 둔 Cloudflare 화면에서 「Connect」를 누르고, GitHub 권한 승인 화면에서 moa-board_sc 레포만 골라 승인합니다.
- [ ] 연결 후 작은 수정을 push 해서 자동 배포되는지 확인한다

---

## 3단계: Supabase로 데이터 같이 쓰기

| 지금 (브라우저) | 바꿀 곳 (Supabase) |
|---|---|
| `signUp` / `signIn` / `hashPassword` (계정을 localStorage에 저장) | **Auth** (이메일 로그인) |
| `readList` / `writeList` 로 보드·카드 저장 | **Database** 의 `boards`, `cards` 표 |
| 카드 사진 (브라우저 저장 공간, 몇 MB 한계) | **Storage** |
| `storage` 이벤트로 다른 탭에 반영 (`board.html` 340줄) | **Realtime** 으로 다른 사람 화면에 반영 |

### 연결 (수업 방식: Supabase 플러그인)
- [x] Supabase 공식 플러그인 설치 (claude.ai 계정에 켜짐)
- [ ] **[사용자] 새 세션에서 Supabase 로그인**
  - 왜: 플러그인은 세션을 시작할 때 불러와서, 설치 전에 시작한 이 세션에는 아직 연결이 없습니다. 로그인(연결 승인)은 앱에서만 시작할 수 있습니다.
  - 할 일: 새 세션을 열고 메시지 창에 `/mcp`를 입력 → 목록에서 supabase를 골라 로그인 → 브라우저에서 **mmssoun01-web's Org** 를 고르고 승인합니다.
- [ ] 연결 확인: Claude가 조직의 프로젝트 목록을 읽어 온다
- [ ] 연결 범위: 기존 프로젝트(sns-dashboard 등)는 건드리지 않고 `moa-board`만 다룬다

### 프로젝트
- [ ] Supabase에 `moa-board` 프로젝트를 만든다 (지역: Seoul)
  - [ ] **[사용자] DB 비밀번호 보관** — 프로젝트를 만들 때 나오는 DB 비밀번호를 비밀번호 관리자에 저장합니다. 코드에는 쓰지 않습니다.
- [ ] Project URL 과 **anon(public) key** 를 확인한다 (브라우저에 넣어도 되는 공개용 키)
- [ ] **service_role key 는 코드·채팅·문서 어디에도 넣지 않는다** (모든 권한이 있는 키)

### DB
- [ ] `boards` 표: id, owner_id, title, created_at
- [ ] `cards` 표: id, board_id, name, content, color, image_url, created_at
- [ ] 두 표 모두 **RLS(행 단위 보안)** 켜기
  - [ ] 보드 읽기: 링크(보드 id)를 아는 누구나
  - [ ] 보드 만들기·지우기: 로그인한 주인만
  - [ ] 카드 붙이기: 누구나 (가입 없이 붙이는 지금 방식 유지)
  - [ ] 카드 지우기: 그 보드 주인만
- [ ] Storage 사진 버킷 만들기, 파일 크기 제한 (예: 5MB)
- [ ] `cards` 표에 Realtime 켜기

### 코드
- [ ] 각 HTML에 Supabase JS 라이브러리를 불러온다
- [ ] `app.js`의 계정 함수를 Supabase Auth로 바꾼다
- [ ] 보드·카드 읽기/쓰기를 Supabase 호출로 바꾼다
- [ ] 사진은 Storage에 올리고 주소만 카드에 저장한다
- [ ] `board.html`의 `storage` 이벤트를 Realtime 구독으로 바꾼다
- [ ] 저장 실패 때 사용자에게 알림이 뜨게 한다
- [ ] Supabase Auth 설정의 Site URL 에 배포 주소를 넣는다
- [ ] 커밋 → push → 다시 배포

### 확인 (두 사람이 필요)
- [ ] **[사용자] 다른 기기로 같이 쓰기 테스트**
  - 할 일: 내 PC에서 보드를 만들고 링크를 휴대폰(또는 친구)에게 보냅니다. 휴대폰에서 카드를 붙이면 PC 화면에 새로고침 없이 나타나는지 봅니다. 휴대폰에서는 카드를 지울 수 없어야 합니다.
- [ ] 시크릿 창에서도 링크로 보드가 보인다
- [ ] 로그아웃 상태로 다른 사람 보드를 지울 수 없다

---

## 4단계: Microsoft Clarity 붙이기

- [ ] Clarity에 새 프로젝트를 만든다 (사이트 주소: 배포 주소)
- [ ] Clarity가 주는 추적 코드를 모든 HTML의 `<head>`에 넣는다
- [ ] 커밋 → push → 다시 배포
- [ ] 배포 주소를 몇 번 열어 본 뒤 Clarity 대시보드에 기록이 잡히는지 확인한다 (반영까지 최대 2시간)
- [ ] 개인정보: Clarity가 입력칸(이메일·비밀번호)을 가리는 기본 설정이 켜져 있는지 확인한다

---

## 5단계: Google Search Console 등록

- [ ] 0단계의 「Search Console 계정 정하기」가 끝났다
- [ ] 「URL 접두어」 방식으로 배포 주소를 속성으로 추가한다
- [ ] 소유 확인 방법으로 「HTML 태그」를 고르고, 받은 `<meta>` 태그를 `index.html`의 `<head>`에 넣는다
- [ ] 커밋 → push → 다시 배포
- [ ] Search Console에서 「확인」을 누른다
- [ ] 「URL 검사」로 첫 화면 색인 생성을 요청한다

---

## 6단계: 공개 전 점검

- [ ] README의 "데이터는 이 브라우저에만 있다" 문구를 실제 동작에 맞게 고쳤다
- [ ] 첫 화면 상단 안내("이 브라우저에만 저장됩니다")를 실제 동작에 맞게 고쳤다
- [ ] 다른 사람 화면에 이메일이 보이지 않는다
- [ ] 배포 주소를 README 맨 위에 적었다

---

## 주소 모음

| 무엇 | 주소 |
|---|---|
| GitHub 레포 | https://github.com/mmssoun01-web/moa-board_sc |
| 배포 주소 | (2단계에서 채움) |
| Supabase 프로젝트 | (3단계에서 채움) |
| Clarity 프로젝트 | (4단계에서 채움) |
