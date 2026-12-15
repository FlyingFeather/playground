import {
  useEffect,
  useState,
  useRef,
  lazy,
  Suspense,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Gamepad2,
  Trophy,
  History,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Play,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Shuffle,
  BookOpen,
  LayoutGrid,
  X,
  Clock3,
  Lock,
  Check,
  Star,
} from "lucide-react";
import { games, read, save, sound, persistent, type Result } from "./data";
import "./style.css";
const image = (path: string) =>
  (window as Window & { arcadeImages?: Record<string, string> }).arcadeImages?.[
    path
  ] ?? path;
const Game = lazy(() => import("./Game"));
const nav = ["游戏大厅", "我的成就", "游戏记录"];
const icons = [Gamepad2, Trophy, History];
function Modal({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <button aria-label="关闭" className="circle cross" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
// Record indices are stable even when the two latest releases lead the shelf.
const shelf = [...games.keys()].sort((a, b) => Number(b >= 5) - Number(a >= 5));
function App() {
  const [url, setUrl] = useState(location.hash);
  const active = games.findIndex((g) => "#/" + g.id === url);
  const [page, setPage] = useState(0),
    [index, feature] = useState(shelf[0]),
    [info, setInfo] = useState(-1);
  const [profile, showProfile] = useState(false),
    [name, rename] = useState(() => read("name", "星球玩家"));
  const [muted, mute] = useState(() => read("muted", false)),
    [full, setFull] = useState(false);
  const [likes, like] = useState(() => read<number[]>("likes", []));
  const [records, record] = useState(() => read<Result[]>("records", []));
  const [best, setBest] = useState(() => {
    const saved = read<number[]>("best", []);
    return games.map((_, i) => saved[i] ?? -1);
  });
  const [recent, setRecent] = useState<number[]>([]);
  const [error, setError] = useState("");
  const game = games[index];
  const achievements = games.map((g, i) => best[i] >= g.goal);
  const thumb = (i: number) => (
    <img
      className={"cover " + games[i].id}
      src={image("./" + games[i].id + ".webp")}
      alt=""
    />
  );
  useEffect(() => {
    function route() {
      setUrl(location.hash);
      setInfo(-1);
      showProfile(false);
    }
    function resize() {
      setFull(!!document.fullscreenElement);
    }
    window.addEventListener("hashchange", route);
    document.addEventListener("fullscreenchange", resize);
    return () => {
      window.removeEventListener("hashchange", route);
      document.removeEventListener("fullscreenchange", resize);
    };
  }, []);
  function play(i: number) {
    sound();
    setRecent([]);
    location.hash = "/" + games[i].id;
  }
  function finish(r: Result) {
    const next = [r, ...records].slice(0, 100);
    record(next);
    save("records", next);
    const highs = best.map((x, i) => (r.game === i ? Math.max(r.score, x) : x));
    setBest(highs);
    save("best", highs);
    setRecent(
      games.flatMap((g, i) =>
        !achievements[i] && highs[i] >= g.goal ? [i] : [],
      ),
    );
  }
  const volume = (
    <button
      className="circle"
      aria-label={muted ? "开启音效" : "关闭音效"}
      title={muted ? "开启音效" : "关闭音效"}
      onClick={() => {
        save("muted", !muted);
        mute(!muted);
        sound();
      }}
    >
      {muted ? <VolumeX /> : <Volume2 />}
    </button>
  );
  if (active !== -1)
    return (
      <Suspense fallback={<div className="loading">正在加载 3D 场景…</div>}>
        <Game
          key={active}
          index={active}
          volume={volume}
          finish={finish}
          badge={recent.length > 0}
          exit={() => {
            history.replaceState(null, "", location.pathname + location.search);
            setUrl("");
          }}
        />
      </Suspense>
    );
  return (
    <>
      <header>
        <div className="wrap top">
          <button
            className="logo"
            onClick={() => {
              setPage(0);
              feature(shelf[0]);
            }}
          >
            <img src={image("./logo.svg")} alt="" />
            摸鱼星球
          </button>
          <nav>
            {nav.map((n, i) => {
              let Icon = icons[i];
              return (
                <button
                  key={n}
                  className={page === i ? "active" : ""}
                  onClick={() => setPage(i)}
                >
                  <Icon />
                  {n}
                </button>
              );
            })}
          </nav>
          <div className="tools">
            {volume}
            {document.fullscreenEnabled && (
              <button
                className="circle"
                aria-label={full ? "退出全屏" : "全屏"}
                onClick={async () => {
                  try {
                    if (full) await document.exitFullscreen();
                    else await document.documentElement.requestFullscreen();
                  } catch {
                    setError("当前浏览器限制了全屏显示");
                  }
                }}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
            <button
              className="user"
              aria-label="玩家资料"
              onClick={() => showProfile(true)}
            >
              <img src={image("./pilot.svg")} alt="" />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {!persistent && <p>浏览器存储不可用，本次记录仅在当前页面保留。</p>}
        {page === 0 ? (
          <>
            <section className={"hero " + game.id} aria-label="精选游戏">
              <div key={index} className="banner">
                {thumb(index)}
              </div>
              <div className="copy" key={game.name}>
                <span className="label">
                  <Flame size={16} fill="currentColor" /> 今日精选
                </span>
                <h1>{game.name}</h1>
                <p>{game.desc}</p>
                <div className="row">
                  <button className="primary" onClick={() => play(index)}>
                    <Play fill="currentColor" />
                    立即开玩
                  </button>
                  <button className="glass" onClick={() => setInfo(index)}>
                    <BookOpen />
                    游戏说明
                  </button>
                </div>
              </div>
              <div className="dots">
                {shelf.map((i) => {
                  const g = games[i];
                  return (
                    <button
                      key={g.id}
                      aria-label={"推荐 " + g.name}
                      aria-pressed={index === i}
                      onClick={() => feature(i)}
                    />
                  );
                })}
              </div>
              <div className="arrows">
                {[-1, 1].map((d) => (
                  <button
                    key={d}
                    className="circle"
                    aria-label={d < 0 ? "上一款" : "下一款"}
                    onClick={() =>
                      feature(
                        shelf[
                          (shelf.indexOf(index) + d + shelf.length) %
                            shelf.length
                        ],
                      )
                    }
                  >
                    {d < 0 ? <ChevronLeft /> : <ChevronRight />}
                  </button>
                ))}
              </div>
            </section>
            <div className="heading">
              <h2>
                <LayoutGrid fill="currentColor" />
                全部游戏<span>{games.length}</span>
              </h2>
              <button
                className="random"
                onClick={() => play(Math.floor(Math.random() * games.length))}
              >
                <Shuffle />
                随机玩一个
              </button>
            </div>
            <div className="cards">
              {shelf.map((i) => {
                const g = games[i];
                return (
                  <article key={g.id}>
                    <button className="card" onClick={() => play(i)}>
                      <div className="art">
                        {thumb(i)}
                        <span>
                          <Play fill="currentColor" />
                        </span>
                      </div>
                      <div className="caption">
                        <strong>{g.name}</strong>
                        <small>
                          <i style={{ background: g.color }} />
                          {g.type}
                          <b /> <Clock3 />
                          {g.time}
                        </small>
                      </div>
                    </button>
                    <button
                      className="circle like"
                      aria-label={"收藏" + g.name}
                      aria-pressed={likes.includes(i)}
                      onClick={() => {
                        const next = likes.includes(i)
                          ? likes.filter((j) => j !== i)
                          : [...likes, i];
                        like(next);
                        save("likes", next);
                        sound(780);
                      }}
                    >
                      <Heart />
                    </button>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="heading">
              <h2>
                {page === 1 ? <Trophy /> : <History />}
                {nav[page]}
              </h2>
              <small>
                {page === 1
                  ? achievements.filter(Boolean).length +
                    " / " +
                    games.length +
                    " 已解锁"
                  : "本机最近 100 局"}
              </small>
            </div>
            {page === 1 ? (
              games.map((g, i) => (
                <button className="item" key={i} onClick={() => setInfo(i)}>
                  {thumb(i)}
                  <div>
                    <strong>{g.badge}</strong>
                    <small>
                      {g.name} · 达到 {g.goal} {g.unit}
                    </small>
                    <progress value={Math.max(0, best[i])} max={g.goal} />
                  </div>
                  <em>
                    {achievements[i] ? (
                      <>
                        <Trophy /> 已解锁
                      </>
                    ) : (
                      <>
                        <Lock /> {Math.max(0, best[i])} / {g.goal}
                      </>
                    )}
                  </em>
                </button>
              ))
            ) : records.length ? (
              records.map((r) => (
                <button
                  className="item"
                  key={r.at}
                  onClick={() => play(r.game)}
                >
                  {thumb(r.game)}
                  <div>
                    <strong>{games[r.game].name}</strong>
                    <small>
                      {new Date(r.at).toLocaleString("zh-CN")} · {r.seconds} 秒
                    </small>
                  </div>
                  <em>
                    {r.score} {games[r.game].unit}
                    <Play size={16} />
                  </em>
                </button>
              ))
            ) : (
              <div className="empty">
                <History size={48} />
                <h3>还没有游戏记录</h3>
                <p>完成第一局后，成绩就会显示在这里。</p>
                <button className="primary" onClick={() => setPage(0)}>
                  去游戏大厅
                </button>
              </div>
            )}
          </>
        )}
      </main>
      {info >= 0 && (
        <Modal close={() => setInfo(-1)}>
          {thumb(info)}
          <h2>{games[info].name}</h2>
          <p>{games[info].tips}</p>
          <p className="gold">
            <Star /> 成就目标 · {games[info].goal} {games[info].unit}
          </p>
          <button className="primary" onClick={() => play(info)}>
            <Play fill="currentColor" />
            立即开玩
          </button>
        </Modal>
      )}
      {profile && (
        <Modal close={() => showProfile(false)}>
          <h2>玩家资料</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const value =
                String(new FormData(e.currentTarget).get("name")).trim() ||
                "星球玩家";
              rename(value);
              save("name", value);
              showProfile(false);
            }}
          >
            <input
              name="name"
              aria-label="昵称"
              maxLength={12}
              defaultValue={name}
            />
            <button className="primary">
              <Check />
              保存
            </button>
          </form>
          <h3>我的收藏</h3>
          {likes.length ? (
            likes.map((i) => (
              <button className="item" key={i} onClick={() => play(i)}>
                {thumb(i)}
                {games[i].name}
                <Play size={16} />
              </button>
            ))
          ) : (
            <p>点击游戏封面的爱心收藏游戏。</p>
          )}
          <small>所有数据仅保存在此浏览器中。</small>
        </Modal>
      )}
      {error && (
        <Modal close={() => setError("")}>
          <p>{error}</p>
        </Modal>
      )}
    </>
  );
}
createRoot(document.querySelector("#root")!).render(<App />);
