import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Pause,
  Play,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Home,
  Trophy,
  Route,
  Building2,
  Trees,
  Eraser,
  Undo2,
  SunMoon,
  Check,
  Hammer,
  ArrowRight,
  Focus,
  ZoomIn,
  ZoomOut,
  RotateCw,
} from "lucide-react";
import { games, sound, type Result } from "./data";
import { stage, type SceneGame, type Stage, type Status } from "./engine";
import "./game.css";
const ids: Record<string, string> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  Space: "action",
  ShiftLeft: "dash",
  ShiftRight: "dash",
};
const factories = [
  () => import("./cat"),
  () => import("./race"),
  () => import("./planet"),
  () => import("./race"),
  () => import("./store"),
  () => import("./city"),
  () => import("./demolition"),
];
type Props = {
  index: number;
  volume: ReactNode;
  finish: (r: Result) => void;
  exit: () => void;
  badge: boolean;
};
export default function Game({ index, volume, finish, exit, badge }: Props) {
  const meta = games[index];
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, hud] = useState<Status>({ score: 0, line: "", hint: "" });
  const [mode, setMode] = useState("loading"),
    [round, restart] = useState(0),
    [tool, choose] = useState(0);
  const stopped = useRef(true),
    instance = useRef<SceneGame>(),
    world = useRef<Stage>();
  const [summary, setSummary] = useState({ score: 0, details: "" });
  function pause() {
    if (!stopped.current) {
      stopped.current = true;
      world.current?.keys.clear();
      setMode("pause");
    }
  }
  function resume() {
    stopped.current = false;
    setMode("play");
    sound();
  }
  function replay() {
    setMode("loading");
    choose(0);
    hud({ score: 0, hint: "", line: "" });
    restart((n) => n + 1);
  }
  useEffect(() => {
    let disposed = false,
      frame = 0,
      time = 0,
      prev = 0,
      done = false;
    const el = canvas.current!;
    let pointer: number | undefined,
      x = 0,
      y = 0,
      travel = 0;
    function down(e: PointerEvent) {
      if (stopped.current) return;
      pointer = e.pointerId;
      el.setPointerCapture(pointer);
      instance.current?.hover?.(
        (2 * e.clientX) / el.clientWidth - 1,
        1 - (2 * e.clientY) / el.clientHeight,
      );
      x = e.clientX;
      y = e.clientY;
      travel = 0;
    }
    function move(e: PointerEvent) {
      if (stopped.current) return;
      if (pointer !== e.pointerId) {
        if (pointer === undefined)
          instance.current?.hover?.(
            (2 * e.clientX) / el.clientWidth - 1,
            1 - (2 * e.clientY) / el.clientHeight,
          );
        return;
      }
      travel += Math.hypot(e.clientX - x, e.clientY - y);
      instance.current?.drag?.(e.clientX - x, e.clientY - y);
      x = e.clientX;
      y = e.clientY;
    }
    function up(e: PointerEvent) {
      if (pointer === e.pointerId && !stopped.current && travel < 8)
        instance.current?.tap?.(
          (2 * e.clientX) / el.clientWidth - 1,
          1 - (2 * e.clientY) / el.clientHeight,
        );
      pointer = undefined;
    }
    function key(e: KeyboardEvent) {
      if (
        e.code === "Escape" &&
        e.type === "keydown" &&
        !done &&
        !e.repeat &&
        instance.current
      ) {
        if (stopped.current) resume();
        else pause();
        return;
      }
      const id = ids[e.code];
      if (!id || stopped.current) return;
      e.preventDefault();
      if (e.type === "keydown") {
        world.current?.keys.add(id);
        if (!e.repeat) instance.current?.action?.(id);
      } else world.current?.keys.delete(id);
    }
    function resize() {
      world.current?.resize();
    }
    function end(score: number, details: string) {
      if (done || disposed) return;
      done = true;
      stopped.current = true;
      setSummary({ score, details });
      setMode("done");
      sound(620, 0.34);
      finish({ game: index, score, seconds: Math.round(time), at: Date.now() });
    }
    async function init() {
      try {
        const factory = await factories[index]();
        if (disposed) return;
        const w = (world.current = stage(el, hud, end)),
          game = (instance.current = factory.default(w, index));
        function loop(now: number) {
          const dt = Math.min(0.06, (now - prev) / 1000);
          prev = now;
          if (!stopped.current) {
            time += dt;
            game.tick(dt);
            w.renderer.render(w.scene, w.camera);
          }
          if (!done && !disposed) frame = requestAnimationFrame(loop);
        }
        stopped.current = false;
        setMode("play");
        prev = performance.now();
        loop(prev);
      } catch (e) {
        console.error(e);
        stopped.current = true;
        setMode("error");
      }
    }
    void init();
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", pause);
    window.addEventListener("resize", resize);
    el.onpointerdown = down;
    el.onpointermove = move;
    el.onpointerup = up;
    el.onpointercancel = () => (pointer = undefined);
    el.onpointerleave = () => {
      if (pointer === undefined) instance.current?.hover?.(10, 10);
    };
    return () => {
      disposed = true;
      stopped.current = true;
      cancelAnimationFrame(frame);
      instance.current?.dispose?.();
      world.current?.dispose();
      world.current = undefined;
      instance.current = undefined;
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", pause);
      window.removeEventListener("resize", resize);
    };
  }, [round, index]);
  function keyButton(key: string, label: ReactNode) {
    return (
      <button
        aria-label={key}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          world.current?.keys.add(key);
          instance.current?.action?.(key);
        }}
        onLostPointerCapture={() => world.current?.keys.delete(key)}
      >
        {label}
      </button>
    );
  }
  const act = (s: string) => instance.current?.action?.(s);
  return (
    <div className={"game " + meta.id}>
      <canvas ref={canvas} aria-label={meta.name} />
      <div className="bar">
        <button className="circle" aria-label="退出游戏" onClick={exit}>
          <ArrowLeft />
        </button>
        <strong>{meta.name}</strong>
        <div className="score">
          {status.score} {meta.unit}
        </div>
        <span>{status.line}</span>
        {volume}
        <button className="circle" onClick={pause} aria-label="暂停">
          <Pause />
        </button>
      </div>
      {mode === "play" && (
        <>
          <div className="hint">{status.hint}</div>
          {meta.id === "city" ? (
            <>
              <aside className="camera-tools">
                {(
                  [
                    [ZoomIn, "放大", "in"],
                    [ZoomOut, "缩小", "out"],
                    [Focus, "还原视角", "reset"],
                    [SunMoon, "昼夜切换", "light"],
                  ] as const
                ).map(([Icon, label, key]) => (
                  <button
                    key={key}
                    title={label}
                    aria-label={label}
                    onClick={() => act(key)}
                  >
                    <Icon />
                  </button>
                ))}
              </aside>
              <div className="dock">
                {(
                  [
                    ["道路", Route],
                    ["住宅", Home],
                    ["商厦", Building2],
                    ["公园", Trees],
                    ["拆除", Eraser],
                  ] as const
                ).map(([label, Icon], i) => (
                  <button
                    key={i}
                    aria-pressed={tool === i}
                    onClick={() => {
                      choose(i);
                      act(String(i));
                    }}
                  >
                    <Icon />
                    {label}
                  </button>
                ))}
                <button onClick={() => act("undo")} disabled={!status.phase}>
                  <Undo2 />
                  撤销
                </button>
                <button className="finish" onClick={() => act("end")}>
                  <Check />
                  完成
                </button>
              </div>
            </>
          ) : meta.id === "demolition" ? (
            <div className="dock wreck">
              {status.phase === 0 && (
                <>
                  <button
                    onClick={() => act("rotate-left")}
                    aria-label="向左旋转"
                  >
                    <RotateCcw />
                  </button>
                  <button className="finish" onClick={() => act("action")}>
                    <Hammer />
                    挥锤
                  </button>
                  <button
                    onClick={() => act("rotate-right")}
                    aria-label="向右旋转"
                  >
                    <RotateCw />
                  </button>
                </>
              )}
              {status.phase === 1 && <span>正在拆除…</span>}
              {(status.phase ?? 0) >= 2 && (
                <>
                  <button onClick={() => act("retry")}>
                    <RotateCcw />
                    重试本关
                  </button>
                  {(status.phase ?? 0) >= 4 && (
                    <button onClick={() => act("action")}>
                      <Hammer />
                      挥锤
                    </button>
                  )}
                  <button className="finish" onClick={() => act("next")}>
                    {status.phase === 2 || status.phase === 4
                      ? "下一关"
                      : "结算"}
                    <ArrowRight />
                  </button>
                </>
              )}
            </div>
          ) : index === 2 ? (
            <div className="choices">
              {["松树", "房屋", "风车", "铲子"].map((label, i) => (
                <button
                  key={i}
                  className={tool === i ? "chosen" : ""}
                  onClick={() => {
                    choose(i);
                    act(String(i));
                  }}
                >
                  {label}
                </button>
              ))}
              <button className="chosen" onClick={() => act("end")}>
                完成
              </button>
            </div>
          ) : index === 4 ? (
            <div className="choices">
              {status.phase === 0 ? (
                <button className="chosen" onClick={() => act("begin")}>
                  记住了，开始巡查
                </button>
              ) : status.phase === 1 ? (
                <>
                  <button onClick={() => act("ok")}>一切正常</button>
                  <button className="chosen" onClick={() => act("odd")}>
                    发现异常
                  </button>
                </>
              ) : (
                <button className="chosen" onClick={() => act("next")}>
                  {status.phase === 3 ? "下班结算" : "下一轮"}
                </button>
              )}
            </div>
          ) : (
            <div className="controls">
              <div className={index === 0 ? "pad" : ""}>
                {index === 0 && keyButton("up", <ChevronUp />)}
                {keyButton("left", <ChevronLeft />)}
                {keyButton("right", <ChevronRight />)}
                {index === 0 && keyButton("down", <ChevronDown />)}
              </div>
              <div>
                {index === 0 && keyButton("dash", "扑击")}
                {keyButton("action", index === 3 ? "漂移" : "跳跃")}
              </div>
            </div>
          )}
        </>
      )}
      {mode !== "play" && (
        <div className="overlay">
          <section className="panel">
            <h2>
              {mode === "loading"
                ? "正在加载…"
                : mode === "error"
                  ? "无法加载 3D 场景"
                  : mode === "pause"
                    ? "游戏暂停"
                    : meta.name}
            </h2>
            {mode === "pause" ? (
              <>
                <p>{meta.tips}</p>
                <button className="primary" onClick={resume}>
                  <Play />
                  继续游戏
                </button>
              </>
            ) : mode === "done" ? (
              <>
                <h1>
                  {summary.score} {meta.unit}
                </h1>
                <p>{summary.details}</p>
                {badge && (
                  <p className="gold">
                    <Trophy />
                    解锁成就 · {meta.badge}
                  </p>
                )}
              </>
            ) : mode === "error" ? (
              <p>请检查网络，并使用开启 WebGL 2 和硬件加速的浏览器重试。</p>
            ) : null}
            {mode !== "loading" && (
              <div className="row">
                <button
                  className={mode === "pause" ? "glass" : "primary"}
                  onClick={replay}
                >
                  <RotateCcw />
                  重新开始
                </button>
                <button className="glass" onClick={exit}>
                  <Home />
                  返回大厅
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
