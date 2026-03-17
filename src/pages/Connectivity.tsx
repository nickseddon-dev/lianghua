import React, { useEffect, useState, useRef } from 'react';
import './Connectivity.css';

// Messages for the log stream
const MESSAGES = [
    "<span class='text-purple-400'>[SYS]</span> AWS-TKY Node Heartbeat OK",
    "<span class='text-gray-500'>[EXEC]</span> VWAP deviation calculated: -0.04%",
    "<span class='text-green-400'>[RISK]</span> Margin sanity check passed.",
    "<span class='text-purple-400'>[BUS]</span> Routing signal to Viz Dashboard",
    "<span class='text-blue-400'>[MKT]</span> Binance WSS latency: 4ms",
    "<span class='text-gray-500'>[AUDIT]</span> Payload encrypted and stored."
];

const Connectivity: React.FC = () => {
    const [logs, setLogs] = useState<string[]>([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState('');
    const [loading, setLoading] = useState(false);

    // Simulate log stream
    useEffect(() => {
        const addLog = () => {
            const time = new Date().toISOString().substring(11, 23);
            const msg = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
            const logHtml = `<span class="text-gray-600">[${time}]</span> ${msg}`;
            setLogs(prev => [...prev.slice(-4), logHtml]);
        };
        
        const interval = setInterval(addLog, 1200);
        // Initial logs
        addLog(); addLog(); addLog();

        return () => clearInterval(interval);
    }, []);

    // Mock Gemini API call
    const fetchGeminiWithBackoff = async (prompt: string) => {
        setLoading(true);
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        setLoading(false);
        
        // Mock response since we don't have a real API key in the original file
        if (prompt.includes("健康度诊断书")) {
            return `[SYSTEM DIAGNOSIS COMPLETE]
- **Core Integrity**: 99.8% (OPTIMAL)
- **Latency Analysis**: 4ms avg (Binance Direct)
- **Risk Exposure**: Within safety parameters (2.1% drawdown)
- **Potential Failure Point**: Node 2 (LOCAL) shows intermittent packet loss (0.01%). Suggest switching to redundant cloud instance.
- **Recommendation**: Maintain current VWAP frequency. Monitor Node 2 thermal metrics.`;
        } else {
             return `[ALPHA KINETIC ANALYSIS]
- **Momentum**: Positive divergence detected in short-term order flow.
- **Sentiment**: 72% Confidence suggests strong buy-side pressure.
- **Adjustment**: Increase execution aggression by 5%. Tighten stop-loss by 0.5% to capture volatility spikes.
- **Action**: EXECUTE GRID REBALANCING.`;
        }
    };

    const handleAuditReport = async () => {
        setModalTitle('全局系统审计报告');
        setModalContent('');
        setModalOpen(true);
        const systemState = `[当前系统状态提取包]...`; // simplified prompt
        const result = await fetchGeminiWithBackoff(systemState);
        setModalContent(result);
    };

    const handleStrategyInsight = async () => {
        setModalTitle('AI 实时动能洞察');
        setModalContent('');
        setModalOpen(true);
        const strategyState = `[量化指标输入流]...`; // simplified prompt
        const result = await fetchGeminiWithBackoff(strategyState);
        setModalContent(result);
    };

    return (
        <div className="connectivity-page">
            {/* Top title removed as requested */}
            
            <div className="arch-container">
                {/* Background SVG Connections */}
                <svg className="connections" viewBox="0 0 1600 1000" preserveAspectRatio="none">
                    <path id="p-n1-exec" className="flow-path" d="M 224 300 C 224 360, 352 350, 352 420" />
                    <path id="p-n2-exec" className="flow-path" d="M 480 300 C 480 360, 352 350, 352 420" />
                    <path id="p-exec-risk" className="flow-path" d="M 480 480 L 608 480" />
                    <path id="p-risk-mkt" className="flow-path" d="M 864 480 C 980 480, 980 430, 1088 430" />
                    <path id="p-exec-bus" className="flow-path" d="M 352 540 C 352 600, 520 590, 520 660" />
                    <path id="p-risk-bus" className="flow-path" d="M 736 540 C 736 600, 696 590, 696 660" />
                    <path id="p-bus-met" className="flow-path" d="M 768 730 C 860 730, 860 670, 960 670" />
                    <path id="p-bus-log" className="flow-path" d="M 768 730 C 860 730, 860 850, 960 850" />
                    <path id="p-met-dash" className="flow-path" d="M 1184 670 L 1280 670" />

                    <circle r="4" fill="#a855f7" filter="drop-shadow(0 0 6px #a855f7)">
                        <animateMotion dur="2s" repeatCount="indefinite"><mpath href="#p-n1-exec"/></animateMotion>
                    </circle>
                    <circle r="4" fill="#a855f7" filter="drop-shadow(0 0 6px #a855f7)">
                        <animateMotion dur="2.5s" repeatCount="indefinite"><mpath href="#p-n2-exec"/></animateMotion>
                    </circle>
                    <circle r="5" fill="#a855f7" filter="drop-shadow(0 0 8px #a855f7)">
                        <animateMotion dur="1s" repeatCount="indefinite"><mpath href="#p-exec-risk"/></animateMotion>
                    </circle>
                    <circle r="4" fill="#a855f7" filter="drop-shadow(0 0 6px #a855f7)">
                        <animateMotion dur="1.5s" repeatCount="indefinite"><mpath href="#p-exec-bus"/></animateMotion>
                    </circle>
                    <circle r="4" fill="#a855f7" filter="drop-shadow(0 0 6px #a855f7)">
                        <animateMotion dur="1.8s" repeatCount="indefinite"><mpath href="#p-risk-bus"/></animateMotion>
                    </circle>
                    <circle r="4" fill="#a855f7" filter="drop-shadow(0 0 6px #a855f7)">
                        <animateMotion dur="2.2s" repeatCount="indefinite"><mpath href="#p-bus-met"/></animateMotion>
                    </circle>
                    <circle r="4" fill="#a855f7" filter="drop-shadow(0 0 6px #a855f7)">
                        <animateMotion dur="2s" repeatCount="indefinite"><mpath href="#p-bus-log"/></animateMotion>
                    </circle>
                </svg>

                {/* Group Boxes */}
                <div className="group-box" style={{left: '6%', top: '16%', width: '32%', height: '18%'}}>
                    <span className="group-label">用户节点</span>
                </div>
                <div className="group-box" style={{left: '12%', top: '39%', width: '44%', height: '18%'}}>
                    <span className="group-label">执行层</span>
                </div>
                <div className="group-box" style={{left: '56%', top: '58%', width: '40%', height: '36%'}}>
                    <span className="group-label">输出</span>
                </div>

                {/* Node 1 */}
                <div className="node-card" style={{left: '8%', top: '22%', width: '12%', height: '8%'}}>
                    <h3 className="text-white font-bold text-lg">节点1</h3>
                    <span className="text-gray-500 text-xs">活节点 AWS</span>
                    <div className="dot-green"></div>
                </div>

                {/* Node 2 */}
                <div className="node-card" style={{left: '24%', top: '22%', width: '12%', height: '8%'}}>
                    <h3 className="text-white font-bold text-lg">节点2</h3>
                    <span className="text-gray-500 text-xs">活节点 LOCAL</span>
                </div>

                {/* Execution */}
                <div className="node-card node-purple" style={{left: '14%', top: '42%', width: '16%', height: '12%'}}>
                    <div className="dot-green"></div>
                    <h3 className="font-black text-xl title-serif">处决</h3>
                    <span className="text-purple-400/70 text-xs mb-3">VWAP / 视角</span>
                    <div className="mt-auto space-y-1">
                        <div className="flex justify-between text-[10px] text-gray-400">
                            <span>频率: 240ms</span>
                            <span className="text-green-500">+12%</span>
                        </div>
                        <div className="w-full bg-gray-800 h-1 rounded-full"><div className="bg-purple-500 w-3/4 h-full rounded-full"></div></div>
                    </div>
                </div>

                {/* Risk */}
                <div className="node-card node-purple" style={{left: '38%', top: '42%', width: '16%', height: '12%'}}>
                    <div className="dot-green"></div>
                    <h3 className="font-black text-xl title-serif">风险</h3>
                    <span className="text-purple-400/70 text-xs mb-3">检查 | 控制</span>
                    <div className="mt-auto grid grid-cols-2 gap-2 text-[10px]">
                        <div className="bg-black/50 p-1.5 rounded border border-gray-800">
                            <span className="text-gray-500 block">敞口</span>
                            <span className="text-green-500 font-bold">SAFE</span>
                        </div>
                        <div className="bg-black/50 p-1.5 rounded border border-gray-800">
                            <span className="text-gray-500 block">回撤</span>
                            <span className="text-white font-bold">2.1%</span>
                        </div>
                    </div>
                </div>

                {/* Market */}
                <div className="node-card" style={{left: '68%', top: '38%', width: '14%', height: '10%'}}>
                    <h3 className="text-white font-bold text-xl title-serif">场地</h3>
                    <span className="text-gray-500 text-xs">市场 Binance</span>
                    <div className="mt-auto flex gap-1">
                        <span className="inline-block w-2 h-2 bg-yellow-500 rounded-full"></span>
                        <span className="inline-block w-2 h-2 bg-blue-500 rounded-full"></span>
                    </div>
                </div>

                {/* Message Bus */}
                <div className="node-card node-purple" style={{left: '28%', top: '66%', width: '20%', height: '14%'}}>
                    <div className="dot-green"></div>
                    <h3 className="font-black text-xl title-serif">关联</h3>
                    <span className="text-purple-400/70 text-xs">消息总线</span>
                    <div className="log-container">
                        {logs.map((log, i) => (
                            <div key={i} className="mb-1 whitespace-nowrap opacity-80" dangerouslySetInnerHTML={{ __html: log }} />
                        ))}
                    </div>
                </div>

                {/* Metrics */}
                <div className="node-card" style={{left: '60%', top: '62%', width: '14%', height: '10%'}}>
                    <h3 className="text-white font-bold text-xl title-serif">指标</h3>
                    <span className="text-gray-500 text-xs mb-2">Alpha / Beta</span>
                    <div className="mt-auto flex justify-between text-[11px]">
                        <span className="text-gray-400">Sharpe: <strong className="text-white">3.4</strong></span>
                        <span className="text-gray-400">Sortino: <strong className="text-white">4.1</strong></span>
                    </div>
                </div>

                {/* Dashboard */}
                <div className="node-card node-purple" style={{left: '80%', top: '62%', width: '14%', height: '10%'}}>
                    <h3 className="font-black text-xl title-serif">仪表盘</h3>
                    <span className="text-purple-400/70 text-xs mb-1">Viz</span>
                    <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="relative w-8 h-8">
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle cx="16" cy="16" r="14" stroke="#3f3f46" strokeWidth="3" fill="none" />
                                    <circle cx="16" cy="16" r="14" stroke="#a855f7" strokeWidth="3" fill="none" strokeDasharray="88" strokeDashoffset="24" />
                                </svg>
                            </div>
                            <span className="text-lg font-black text-white">72%</span>
                        </div>
                        <button onClick={handleStrategyInsight} className="p-2 bg-purple-900/40 hover:bg-purple-600/60 rounded border border-purple-500/50 transition-colors shadow-[0_0_10px_rgba(168,85,247,0.2)]" title="✨ AI 策略洞察">
                            ✨
                        </button>
                    </div>
                </div>

                {/* Log/Audit */}
                <div className="node-card" style={{left: '60%', top: '78%', width: '18%', height: '14%'}}>
                    <h3 className="text-white font-bold text-xl title-serif">日志</h3>
                    <span className="text-gray-500 text-xs mb-2">审计 Audit</span>
                    <button onClick={handleAuditReport} className="mt-auto w-full py-2 bg-purple-900/30 hover:bg-purple-800/60 text-purple-300 text-[10px] rounded border border-purple-500/50 transition-colors uppercase tracking-widest flex items-center justify-center gap-2">
                        ✨ 提取 AI 审计快照
                    </button>
                </div>

            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-12 text-sm text-gray-400 mt-8 mb-8 pb-10 flex-shrink-0">
                <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-purple-500 shadow-[0_0_8px_#a855f7]"></span> 数据流
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded border-2 border-purple-500"></span> 职业服役
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></span> 活跃
                </div>
            </div>

            {/* AI Modal */}
            <div className={`ai-modal ${modalOpen ? 'active' : ''}`}>
                <div className="ai-content">
                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-800">
                        <h3 className="text-xl font-black title-serif text-white tracking-widest flex items-center gap-2">✨ {modalTitle}</h3>
                        <button onClick={() => setModalOpen(false)} className="text-gray-500 hover:text-white text-2xl leading-none">&times;</button>
                    </div>
                    
                    {loading && (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="loading-spinner mb-6"></div>
                            <p className="text-xs text-purple-400 font-mono animate-pulse">Gemini Neural Network Processing...</p>
                        </div>
                    )}
                    
                    {!loading && (
                        <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed font-mono">
                            {modalContent}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Connectivity;
