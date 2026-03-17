import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

// Types
type LogItem = { ts: number; level: "INFO" | "WARN" | "ERROR"; msg: string };
type BusEvent =
  | { type: "USER_ORDER"; payload: { node: string; qty: number } }
  | { type: "EXEC_ACK"; payload: { id: string; vwap: number } }
  | { type: "RISK_PASS"; payload: { id: string } }
  | { type: "RISK_BLOCK"; payload: { id: string; reason: string } }
  | { type: "MARKET_FILL"; payload: { id: string; price: number; qty: number } }
  | { type: "HEARTBEAT"; payload: { hb: number } };

// Hook
const useMessageBus = () => {
  const subs = useRef<{ [k: string]: ((e: BusEvent) => void)[] }>({});
  const emit = useCallback((e: BusEvent) => Object.values(subs.current).forEach(arr => arr.forEach(fn => fn(e))), []);
  const on = useCallback((ch: string, fn: (e: BusEvent) => void) => {
    subs.current[ch] ??= [];
    subs.current[ch].push(fn);
    return () => {
      subs.current[ch] = subs.current[ch].filter(f => f !== fn);
    };
  }, []);
  return useMemo(() => ({ emit, on }), [emit, on]);
};

// Styles
const greenDot = "bg-emerald-500 shadow-[0_0_8px_#10b981] rounded-full w-2 h-2";
const purpleBox = "border border-purple-500/70 bg-black/40 backdrop-blur-sm shadow-[0_0_12px_#a855f780] transition-all hover:border-purple-400 hover:shadow-[0_0_20px_#a855f7aa] cursor-pointer";

// Components
const StatusLamp: React.FC<{ active: boolean }> = ({ active }) => (
  <span className={active ? greenDot : "bg-red-500 rounded-full w-2 h-2"} />
);

const SectionCard: React.FC<{ title: string; subtitle?: string; active?: boolean; className?: string; children?: React.ReactNode; onClick?: () => void }> = ({
  title,
  subtitle,
  active = true,
  className = "",
  children,
  onClick
}) => (
  <div className={`p-3 sm:p-4 rounded-xl ${purpleBox} ${className} flex flex-col`} onClick={onClick}>
    <div className="flex items-center gap-2 mb-2 flex-none">
      <StatusLamp active={active} />
      <h3 className="text-white font-semibold">{title}</h3>
    </div>
    {subtitle && <p className="text-gray-400 text-xs sm:text-sm mb-3 flex-none">{subtitle}</p>}
    <div className="flex-1 min-h-0 overflow-auto">{children}</div>
  </div>
);

// Modules
const ExecutionPanel: React.FC<{ bus: ReturnType<typeof useMessageBus>; addLog: (l: LogItem) => void; onClick: () => void }> = ({ bus, addLog, onClick }) => {
  const exec = (e: React.MouseEvent, qty: number) => {
    e.stopPropagation();
    const id = Math.random().toString(36).slice(2, 8);
    const vwap = +(100 + Math.random() * 10).toFixed(2);
    addLog({ ts: Date.now(), level: "INFO", msg: `处决提交 id=${id} qty=${qty} vwap=${vwap}` });
    bus.emit({ type: "EXEC_ACK", payload: { id, vwap } });
    const pass = Math.random() > 0.15;
    setTimeout(() => {
      if (pass) bus.emit({ type: "RISK_PASS", payload: { id } });
      else bus.emit({ type: "RISK_BLOCK", payload: { id, reason: "越界风控规则" } });
    }, 250);
  };
  return (
    <SectionCard title="处决" subtitle="VWAP / 视角" active onClick={onClick}>
      <button
        className="px-3 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-500 active:scale-95 w-full"
        onClick={(e) => exec(e, 100)}
      >
        快速执行（模拟）
      </button>
    </SectionCard>
  );
};

const RiskPanel: React.FC<{ bus: ReturnType<typeof useMessageBus>; addLog: (l: LogItem) => void; onClick: () => void }> = ({ bus, addLog, onClick }) => {
  const [confirmStage, setConfirmStage] = useState<0 | 1>(0);
  const longPressRef = useRef<number | null>(null);

  const emergencyClose = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if (confirmStage === 0) {
      setConfirmStage(1);
      addLog({ ts: Date.now(), level: "WARN", msg: "紧急平仓首次确认" });
      setTimeout(() => setConfirmStage(0), 3000);
      return;
    }
    addLog({ ts: Date.now(), level: "ERROR", msg: "紧急平仓已执行" });
    bus.emit({ type: "MARKET_FILL", payload: { id: "EMG", price: 0, qty: 0 } });
    setConfirmStage(0);
  };

  const startLongPress = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    longPressRef.current = window.setTimeout(() => emergencyClose(e), 1200);
  };
  const cancelLongPress = () => {
    if (longPressRef.current) window.clearTimeout(longPressRef.current);
    longPressRef.current = null;
  };

  useEffect(() => {
    const unsub = bus.on("risk", e => {
      if (e.type === "RISK_BLOCK") addLog({ ts: Date.now(), level: "WARN", msg: `风控阻断 ${e.payload.id} - ${e.payload.reason}` });
      if (e.type === "RISK_PASS") addLog({ ts: Date.now(), level: "INFO", msg: `风控通过 ${e.payload.id}` });
    });
    return unsub;
  }, [bus, addLog]);

  return (
    <SectionCard title="风险" subtitle="检查 | 控制" active onClick={onClick}>
      <div className="flex flex-col gap-2">
        <button
          className="px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-500 active:scale-95"
          onClick={emergencyClose}
        >
          紧急平仓（双重确认）
        </button>
        <button
          className="px-3 py-2 rounded-lg border border-red-500/60 text-red-300 active:scale-95"
          onMouseDown={startLongPress}
          onMouseUp={cancelLongPress}
          onMouseLeave={cancelLongPress}
          onTouchStart={startLongPress}
          onTouchEnd={cancelLongPress}
          onClick={(e) => e.stopPropagation()}
        >
          长按 1.2s 触发紧急平仓
        </button>
        {confirmStage === 1 && <p className="text-yellow-300 text-sm">再次点击确认以执行紧急平仓</p>}
      </div>
    </SectionCard>
  );
};

const MessageBus: React.FC<{ bus: ReturnType<typeof useMessageBus>; onClick: () => void }> = ({ bus, onClick }) => {
  return (
    <SectionCard title="关联" subtitle="消息总线" active onClick={onClick}>
      <p className="text-gray-400 text-sm">集中式事件路由与订阅（HEARTBEAT、EXEC、RISK、MARKET）</p>
      <p className="text-purple-400 text-xs mt-2 animate-pulse">Click to visualize connectivity</p>
    </SectionCard>
  );
};

const MarketVenue: React.FC<{ bus: ReturnType<typeof useMessageBus>; addLog: (l: LogItem) => void; onClick: () => void }> = ({ bus, addLog, onClick }) => {
  useEffect(() => {
    const unsub = bus.on("market", e => {
      if (e.type === "RISK_PASS") {
        const id = e.payload.id;
        setTimeout(() => {
          const fill = { id, price: +(100 + Math.random() * 10).toFixed(2), qty: Math.floor(50 + Math.random() * 50) };
          bus.emit({ type: "MARKET_FILL", payload: fill });
          addLog({ ts: Date.now(), level: "INFO", msg: `市场成交 ${id} @ ${fill.price} x ${fill.qty}` });
        }, 300);
      }
    });
    return unsub;
  }, [bus, addLog]);
  return (
    <SectionCard title="场地" subtitle="市场" active onClick={onClick}>
      <p className="text-gray-400 text-sm">模拟市场撮合与成交回执</p>
    </SectionCard>
  );
};

const MetricsPanel: React.FC<{ heartbeat: number; pnl: number; latencyMs: number; onClick: () => void }> = ({ heartbeat, pnl, latencyMs, onClick }) => (
  <SectionCard title="指标" subtitle="Metrics" active onClick={onClick}>
    <div className="grid grid-cols-2 gap-3">
      <div className="p-2 rounded bg-black/50 border border-purple-500/30">
        <div className="text-gray-400 text-xs">心跳</div>
        <div className="text-purple-300 text-2xl font-mono animate-softPulse">{heartbeat}</div>
      </div>
      <div className="p-2 rounded bg-black/50 border border-purple-500/30">
        <div className="text-gray-400 text-xs">PNL</div>
        <div className={`text-2xl font-mono ${pnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>{pnl.toFixed(2)}</div>
      </div>
      <div className="p-2 rounded bg-black/50 border border-purple-500/30">
        <div className="text-gray-400 text-xs">延迟(ms)</div>
        <div className="text-purple-300 text-xl font-mono">{latencyMs}</div>
      </div>
      <div className="p-2 rounded bg-black/50 border border-purple-500/30">
        <div className="text-gray-400 text-xs">状态</div>
        <div className="flex items-center gap-2">
          <StatusLamp active />
          <span className="text-emerald-400 text-sm">活跃</span>
        </div>
      </div>
    </div>
  </SectionCard>
);

const VizPanel: React.FC<{ className?: string; onClick: () => void }> = ({ className, onClick }) => (
  <SectionCard title="仪表盘" subtitle="Viz" active className={className} onClick={onClick}>
    <p className="text-gray-400 text-sm">拓扑、节点状态与数据流可视化（简版占位）。</p>
    <div className="flex-1 rounded bg-gradient-to-br from-purple-900/40 to-black/40 border border-purple-500/30 min-h-[6rem]" />
  </SectionCard>
);

const AuditLog: React.FC<{ logs: LogItem[], className?: string; onClick: () => void }> = ({ logs, className, onClick }) => (
  <SectionCard title="日志" subtitle="审计" active className={className} onClick={onClick}>
    <div className="h-full overflow-auto space-y-2 pr-1">
      {logs.slice().reverse().map((l, i) => (
        <div key={i} className="text-xs font-mono flex items-start gap-2">
          <span className="text-gray-500">{new Date(l.ts).toLocaleTimeString()}</span>
          <span className={l.level === "ERROR" ? "text-red-400" : l.level === "WARN" ? "text-yellow-300" : "text-gray-200"}>
            [{l.level}] {l.msg}
          </span>
        </div>
      ))}
    </div>
  </SectionCard>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const bus = useMessageBus();
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [heartbeat, setHeartbeat] = useState(0);
  const [pnl, setPnl] = useState(0);
  const [latency, setLatency] = useState(0);
  const [tab, setTab] = useState<"home" | "exec" | "risk" | "logs">("home");

  const addLog = (l: LogItem) => setLogs(prev => [...prev, l]);

  useEffect(() => {
    const iv = setInterval(() => {
      const hb = heartbeat + 1;
      setHeartbeat(hb);
      setLatency(Math.floor(3 + Math.random() * 15));
      setPnl(p => p + (Math.random() - 0.45) * 2);
      bus.emit({ type: "HEARTBEAT", payload: { hb } });
      addLog({ ts: Date.now(), level: "INFO", msg: `HEARTBEAT=${hb}` });
    }, 1000);
    return () => clearInterval(iv);
  }, [bus, heartbeat]);

  useEffect(() => {
    const unsubExec = bus.on("exec", e => {
      if (e.type === "EXEC_ACK") addLog({ ts: Date.now(), level: "INFO", msg: `处决确认 ${e.payload.id} vwap=${e.payload.vwap}` });
    });
    const unsubRisk = bus.on("risk", e => void e);
    const unsubMarket = bus.on("market", e => void e);
    const unsubAll = bus.on("all", e => void e);
    return () => {
      unsubExec();
      unsubRisk();
      unsubMarket();
      unsubAll();
    };
  }, [bus]);

  const handleNav = (path: string) => navigate(path);

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* 桌面端布局：三列分屏 (无滚动) */}
      <main className="flex-1 min-h-0 hidden lg:grid grid-cols-12 gap-4 p-4 max-w-[1920px] mx-auto w-full">
        {/* 左：日志 (Span 3) */}
        <div className="col-span-3 flex flex-col min-h-0">
          <AuditLog logs={logs} className="flex-1 h-full" onClick={() => handleNav('/logs')} />
        </div>
        
        {/* 中：核心网格 (Span 6) */}
        <div className="col-span-6 grid grid-cols-2 gap-4 min-h-0 content-start">
           {/* Row 1: Market | MessageBus */}
           <MarketVenue bus={bus} addLog={addLog} onClick={() => handleNav('/market')} />
           <MessageBus bus={bus} onClick={() => handleNav('/connectivity')} />
           
           {/* Row 2: Execution | Risk */}
           <ExecutionPanel bus={bus} addLog={addLog} onClick={() => handleNav('/execution')} />
           <RiskPanel bus={bus} addLog={addLog} onClick={() => handleNav('/risk')} />
        </div>

        {/* 右：指标 + 仪表盘 (Span 3) */}
        <div className="col-span-3 flex flex-col gap-4 min-h-0">
          <div className="flex-none">
            <MetricsPanel heartbeat={heartbeat} pnl={pnl} latencyMs={latency} onClick={() => handleNav('/metrics')} />
          </div>
          <VizPanel className="flex-1 h-full" onClick={() => handleNav('/viz')} />
        </div>
      </main>

      {/* 移动端布局：单列 + Tab */}
      <main className="flex-1 overflow-y-auto sm:block lg:hidden px-4 py-4 space-y-4 pb-20">
        <MetricsPanel heartbeat={heartbeat} pnl={pnl} latencyMs={latency} onClick={() => handleNav('/metrics')} />
        <div className="rounded-xl border border-purple-500/30 p-2">
          <div className="flex gap-2 mb-2">
            {[
              { k: "home", t: "仪表" },
              { k: "exec", t: "执行" },
              { k: "risk", t: "风控" },
              { k: "logs", t: "日志" }
            ].map(i => (
              <button
                key={i.k}
                className={`px-3 py-1.5 rounded-lg border active:scale-95 ${
                  tab === i.k ? "bg-purple-600 text-white border-purple-500" : "border-purple-500/30 text-purple-300"
                }`}
                onClick={() => setTab(i.k as any)}
              >
                {i.t}
              </button>
            ))}
          </div>
          {tab === "home" && <VizPanel onClick={() => handleNav('/viz')} />}
          {tab === "exec" && <ExecutionPanel bus={bus} addLog={addLog} onClick={() => handleNav('/execution')} />}
          {tab === "risk" && <RiskPanel bus={bus} addLog={addLog} onClick={() => handleNav('/risk')} />}
          {tab === "logs" && <AuditLog logs={logs} onClick={() => handleNav('/logs')} />}
        </div>
      </main>
      
      {/* Mobile Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 sm:flex lg:hidden bg-black/70 backdrop-blur border-t border-purple-500/20 z-20">
        <div className="grid grid-cols-4 w-full">
            {[
                { key: "home", label: "仪表" },
                { key: "exec", label: "执行" },
                { key: "risk", label: "风控" },
                { key: "logs", label: "日志" }
            ].map(i => (
                <button
                key={i.key}
                className={`py-3 text-sm ${tab === i.key ? "text-purple-300" : "text-gray-400"} active:scale-95`}
                onClick={() => setTab(i.key as any)}
                >
                {i.label}
                </button>
            ))}
        </div>
        {/* We'll use the header hamburger for drawer now, but can keep this or remove. User said "click hamburger to open drawer". 
            I'll remove the drawer button from bottom nav if I put it in header. */}
      </div>
    </div>
  );
}
