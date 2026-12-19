// 모든 페이지가 같이 쓰는 함수 모음

// ---------- Supabase 연결 ----------
// 공개용 키라서 브라우저 코드에 넣어도 된다. 무엇을 할 수 있는지는 DB 보안 규칙(RLS)이 정한다.
const SUPABASE_URL = "https://nlcxddfkfqwuqcsybpsx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_P0ppzJJKLP0vjU4-GOaVLw_nCs9JQBX";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const PHOTO_BUCKET = "card-images"; // 공개 버킷 · 1MB · JPEG만

// 카드 색: CSS 클래스 이름 → 화면에 보이는 이름
const CARD_COLORS = {
  butter: "노랑", peach: "살구", mint: "민트",
  sky: "하늘", lilac: "라벤더", paper: "흰색",
};

// 태그를 만든다. 글자는 textContent로 넣어서 HTML로 해석되지 않게 한다.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function toast(message) {
  let box = document.querySelector(".toast");
  if (!box) box = document.body.appendChild(el("div", "toast"));
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 2600);
}

// Supabase가 돌려준 영어 오류를 화면에 보여 줄 한국어 메시지로 바꾼다
const ERROR_TEXT = [
  [/invalid login credentials/i, "이메일 또는 비밀번호가 맞지 않습니다."],
  [/already registered/i, "이미 가입된 이메일입니다. 로그인 탭에서 들어오세요."],
  [/email not confirmed/i, "메일함에서 인증 링크를 먼저 눌러 주세요."],
  [/rate limit|too many/i, "요청이 너무 잦습니다. 잠시 뒤 다시 해 주세요."],
  [/row-level security/i, "권한이 없습니다."],
  [/maximum allowed size|too large/i, "사진이 너무 큽니다. 1MB 이하로 올려 주세요."],
  [/mime type/i, "JPEG 사진만 올릴 수 있습니다."],
  [/failed to fetch|network/i, "인터넷 연결을 확인해 주세요."],
];

function friendlyError(error) {
  const found = ERROR_TEXT.find(([pattern]) => pattern.test(error.message));
  return new Error(found ? found[1] : error.message);
}

// { data, error } 를 받아 오류면 던지고, 아니면 data를 돌려준다
function unwrap({ data, error }) {
  if (error) throw friendlyError(error);
  return data;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ---------- 계정 ----------

// 이 함수들은 실패하면 화면에 그대로 보여 줄 한국어 메시지로 Error를 던진다.
// 가입 후 메일 인증이 필요하면 { needsConfirm: true } 를 돌려준다.
async function signUp(email, password) {
  email = email.trim().toLowerCase();
  if (password.length < 6) throw new Error("비밀번호를 6자 이상으로 정해 주세요.");
  const data = unwrap(await db.auth.signUp({
    email, password,
    options: { emailRedirectTo: new URL("login.html", location.href).href },
  }));
  // 메일 인증을 켜 둔 상태에서는 이미 가입된 이메일도 오류 없이 빈 사용자로 돌아온다
  if (data.user && data.user.identities?.length === 0) throw new Error("이미 가입된 이메일입니다. 로그인 탭에서 들어오세요.");
  return { needsConfirm: !data.session };
}

async function signIn(email, password) {
  unwrap(await db.auth.signInWithPassword({ email: email.trim().toLowerCase(), password }));
}

async function signOut() {
  unwrap(await db.auth.signOut());
}

async function currentUser() {
  const { data } = await db.auth.getSession();
  const user = data.session?.user;
  return user ? { id: user.id, email: user.email } : null;
}

// ---------- 보드 ----------

// 내 보드, 최신순. 보드마다 card_count(카드 수)를 붙인다
async function listMyBoards(userId) {
  const boards = unwrap(await db.from("boards")
    .select("*, cards(count)")
    .eq("owner", userId)
    .order("created_at", { ascending: false }));
  return boards.map(({ cards, ...b }) => ({ ...b, card_count: cards[0]?.count ?? 0 }));
}

async function createBoard({ title, description }) {
  return unwrap(await db.from("boards").insert({ title, description: description || null }).select().single());
}

async function getBoard(id) {
  if (!UUID.test(id)) return null;
  return unwrap(await db.from("boards").select().eq("id", id).maybeSingle());
}

// ---------- 카드 ----------

// ponytail: 최근 300장만 돌려준다. 더 필요하면 "더 보기" 페이지 나누기를 붙인다
async function listCards(boardId) {
  return unwrap(await db.from("cards").select()
    .eq("board_id", boardId)
    .order("created_at", { ascending: false })
    .limit(300));
}

// photo: 화면에서 줄인 JPEG Blob 또는 null. 사진은 Storage에 올리고 카드에는 주소만 적는다
async function addCard({ board_id, author_name, content, color, photo }) {
  let image_url = null, path = null;
  if (photo) {
    path = board_id + "/" + crypto.randomUUID() + ".jpg";
    unwrap(await db.storage.from(PHOTO_BUCKET).upload(path, photo, { contentType: "image/jpeg" }));
    image_url = db.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  }
  try {
    return unwrap(await db.from("cards")
      .insert({ board_id, author_name, content, color, image_url })
      .select().single());
  } catch (err) {
    // 카드가 안 붙었으면 올린 사진도 지운다. 손님은 지울 권한이 없어 실패할 수 있다
    if (path) await db.storage.from(PHOTO_BUCKET).remove([path]);
    throw err;
  }
}

// 보드 주인만 지울 수 있다. 권한이 없으면 DB가 0장을 지우므로 그걸로 알아챈다
async function deleteCard(id) {
  const deleted = unwrap(await db.from("cards").delete().eq("id", id).select("id, image_url"));
  if (deleted.length === 0) throw new Error("보드 주인만 지울 수 있습니다");
  const url = deleted[0].image_url;
  if (url) {
    const path = url.split("/" + PHOTO_BUCKET + "/")[1];
    // 카드는 이미 지워졌으므로, 사진 정리 실패는 알리기만 한다
    const { error } = await db.storage.from(PHOTO_BUCKET).remove([path]);
    if (error) toast("카드는 지웠지만 사진 파일은 남았습니다");
  }
}

// 다른 사람이 붙이거나 지운 카드를 새로고침 없이 받는다. onStatus(true/false)로 연결 상태를 알린다
function watchCards(boardId, { onAdd, onRemove, onStatus }) {
  return db.channel("cards-" + boardId)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "cards", filter: "board_id=eq." + boardId },
      payload => onAdd(payload.new))
    // 지운 카드는 id만 오므로 보드로 거를 수 없다. 화면에 없는 id면 onRemove가 아무 일도 하지 않는다
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "cards" },
      payload => onRemove(payload.old.id))
    .subscribe(status => onStatus(status === "SUBSCRIBED"));
}

function boardLink(id) {
  return new URL("board.html?id=" + id, location.href).href;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("링크를 복사했습니다");
  } catch {
    prompt("아래 링크를 복사하세요", text);
  }
}

function timeAgo(iso) {
  const sec = Math.round((new Date(iso) - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("ko", { numeric: "auto" });
  for (const [unit, size] of [["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(sec) >= size) return rtf.format(Math.round(sec / size), unit);
  }
  return "방금";
}
