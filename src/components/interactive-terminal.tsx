import { invoke } from "@tauri-apps/api/core"; // Tauri v2
import { listen } from "@tauri-apps/api/event";
// import {  type UnlistenFn } from "@tauri-apps/api/event"; // Tauri v2
import { BrushCleaning, Power, RotateCcw } from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// Types
type EntryType = "cmd" | "out" | "err" | "sys";
interface Entry {
  id: string;
  t: EntryType;
  text: string;
  ts: number;
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

type Props = {};

function InteractiveTerminal({}: Props) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [shell, setShell] = useState<"powershell" | "cmd">(() =>
    navigator.userAgent.includes("Windows") ? "powershell" : "cmd"
  );
  const [status, setStatus] = useState<
    "idle" | "starting" | "running" | "stopped" | "error"
  >("idle");
  const [hist, setHist] = useState<string[]>([]);
  const [_, setHistIdx] = useState<number>(-1);
  const [value, setValue] = useState<string>("");
  const screenRef = useRef<HTMLDivElement>(null);

  const append = useCallback((t: EntryType, text: string) => {
    setEntries((prev) => [
      ...prev,
      { id: uid(), t, text: text.replace(/\r$/, ""), ts: Date.now() },
    ]);
  }, []);

  // Autoscroll
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [entries]);

  const safeStop = useCallback(async () => {
    try {
      await invoke("stop_shell");
    } catch {
      /* ignore */
    }
  }, []);

  const startShell = useCallback(
    async (name: "powershell" | "cmd") => {
      if (status === "starting") return;
      setStatus("starting");
      try {
        await safeStop();
        await invoke("start_shell", { shellType: name });
        setStatus("running");
        append("sys", `==> Started ${name}`);
      } catch (e: any) {
        setStatus("error");
        append("err", `Failed to start shell: ${e}`);
      }
    },
    [append, safeStop, status]
  );

  const send = useCallback(
    async (cmd: string) => {
      if (!cmd.trim()) return;
      append("cmd", `> ${cmd}`);
      setHist((h) => [...h, cmd]);
      setHistIdx((_) => -1);
      try {
        await invoke("send_command", { command: cmd });
      } catch (e: any) {
        append("err", `send_command error: ${e}`);
      }
    },
    [append]
  );

  // Wire events and bootstrap
  useEffect(() => {
    let unouts: (() => void) | undefined;
    let unerrs: (() => void) | undefined;
    let alive = true;

    (async () => {
      try {
        // greet sanity
        try {
          await invoke("greet", { name: "User" });
        } catch {}

        // listeners
        unouts = await listen<string>(
          "shell_output",
          (evt) => alive && append("out", String(evt.payload ?? ""))
        );
        unerrs = await listen<string>(
          "shell_error",
          (evt) => alive && append("err", String(evt.payload ?? ""))
        );

        // auto start
        await startShell(shell);
      } catch (e: any) {
        setStatus("error");
        append("err", `Boot error: ${e?.message ?? e}`);
      }
    })();

    return () => {
      alive = false;
      try {
        unouts && unouts();
      } catch {}
      try {
        unerrs && unerrs();
      } catch {}
      safeStop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When shell selection changes, restart automatically
  useEffect(() => {
    startShell(shell);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shell]);

  const statusDot = useMemo(
    () =>
      ((
        {
          idle: "bg-slate-500",
          starting: "bg-yellow-400",
          running: "bg-emerald-500",
          stopped: "bg-slate-600",
          error: "bg-rose-500",
        } as const
      )[status]),
    [status]
  );

  return (
    <div className=" flex-1 bg-gradient-to-b from-background to-[#101010] no-scrollbar flex flex-col-reverse h-[calc(100dvh-50px)] rounded-2xl  overflow-scroll ">
      <div className="grid sticky bottom-0 p-4 bg-[#101010] grid-cols-[auto_1fr_auto] items-center gap-3 pt-2">
        <div className="text-slate-400">&gt;</div>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              const v = value;
              setValue("");
              void send(v);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setHistIdx((idx) => {
                const next = idx < 0 ? hist.length - 1 : Math.max(0, idx - 1);
                const val = hist[next] ?? "";
                setValue(val);
                return next;
              });
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setHistIdx((idx) => {
                if (idx < 0) return -1;
                const next = Math.min(hist.length - 1, idx + 1);
                const val = hist[next] ?? "";
                setValue(val);
                return next;
              });
            } else if (
              (e.ctrlKey || e.metaKey) &&
              e.key.toLowerCase() === "l"
            ) {
              e.preventDefault();
              setEntries([]);
            }
          }}
          spellCheck={false}
          autoComplete="off"
          placeholder="Type a command and press Enter"
          className="w-full text-slate-100 focus:outline-none"
        />
      </div>
      <div
        ref={screenRef}
        className="rounded-md p-3 px-7 leading-relaxed whitespace-pre-wrap break-words flex-1 flex flex-col justify-end"
      >
        {entries.map((e) => (
          <div
            key={e.id}
            className={
              {
                cmd: "text-indigo-400",
                out: "text-slate-400",
                err: "text-rose-400",
                sys: "text-amber-400",
              }[e.t] + "text-sm py-0.5"
            }
          >
            {e.text}
          </div>
        ))}
      </div>
      <div className="sticky top-0 p-4 bg-background">
        <div className="flex items-center gap-3 ">
          <div className="text-slate-400 font-semibold mr-auto">
            Shell Terminal
          </div>
          <label className="text-xs">Shell:</label>
          <select
            value={shell}
            onChange={(e) => setShell(e.target.value as any)}
            className=" rounded-md px-2 py-1 focus:outline-none bg-white/5"
          >
            <option className=" bg-black text-whi" value="powershell">
              PowerShell
            </option>
            <option className=" bg-black text-whi" value="cmd">
              Command Prompt (cmd)
            </option>
          </select>
          <button onClick={() => startShell(shell)}>
            <RotateCcw size={16} />
          </button>
          <button onClick={() => setEntries([])}>
            <BrushCleaning size={16} />
          </button>
          <button
            onClick={async () => {
              await safeStop();
              setStatus("stopped");
              append("sys", "==> Shell terminated");
            }}
            className=""
          >
            <Power size={16} />
          </button>
          <div className="flex items-center gap-2 text-xs text-slate-400 border border-[#1b2230] rounded-full px-2 py-1">
            <span
              className={`inline-block w-2 h-2 rounded-full ${statusDot}`}
            />
            <span>{status}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InteractiveTerminal;
