import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { isAuthenticated, isAdmin } from '@/lib/auth';
import { FiCpu, FiActivity, FiShield, FiTerminal, FiArrowLeft } from 'react-icons/fi';
import Link from 'next/link';

export default function SystemMatrix() {
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef(null);
  const router = useRouter();
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({
    cpu: 12,
    memory: 34,
    network: 45,
    threats: 0
  });

  // Auth Check
  useEffect(() => {
    setMounted(true);
    if (!isAuthenticated() || !isAdmin()) {
      if (typeof window !== 'undefined') {
        router.push('/');
      }
    }
  }, []);

  // Fake Logs Generator
  useEffect(() => {
    const interval = setInterval(() => {
      const newLog = generateFakeLog();
      setLogs(prev => [newLog, ...prev].slice(0, 20));
      
      // Update fake stats
      setStats(prev => ({
        cpu: Math.min(100, Math.max(5, prev.cpu + (Math.random() - 0.5) * 10)),
        memory: Math.min(100, Math.max(20, prev.memory + (Math.random() - 0.5) * 5)),
        network: Math.min(100, Math.max(10, prev.network + (Math.random() - 0.5) * 15)),
        threats: Math.random() > 0.9 ? prev.threats + 1 : prev.threats
      }));

    }, 800);
    return () => clearInterval(interval);
  }, []);

  // Matrix Rain Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = '01ABCDEFHIJKLMNOPQRSTUVWXYZ@#$%^&*()_+';
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    const drops = Array(Math.floor(columns)).fill(1);

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#0F0';
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);
    return () => clearInterval(interval);
  }, []);

  const generateFakeLog = () => {
    const prefixes = ['[SYSTEM]', '[NETWORK]', '[SECURITY]', '[KERNEL]', '[AUTH]'];
    const messages = [
      'Scanning ports...',
      'Encrypted handshake established.',
      'Analyzing traffic patterns.',
      'User X100 accessed secure vault.',
      'Optimizing database queries.',
      'Firewall rule updated: ALLOW TCP 443.',
      'Buffer overflow attempt blocked.',
      'Quantum encryption keys rotating.',
      'Neural network training iteration 4921 completed.',
      'Connecting to satellite uplink...'
    ];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    return `${timestamp} ${prefix} ${message}`;
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono relative overflow-hidden">
      <Head>
        <title>SYSTEM MATRIX | RESTRICTED ACCESS</title>
      </Head>

      {/* Matrix Background */}
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full opacity-30" />

      {/* Content Overlay */}
      <div className="relative z-10 container mx-auto p-6 h-screen flex flex-col">
        {/* Header */}
        <header className="flex justify-between items-center border-b border-green-500/50 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <FiCpu className="animate-pulse text-2xl" />
            <h1 className="text-2xl font-bold tracking-widest">SYSTEM CORE V.9.0</h1>
          </div>
          <div className="flex items-center gap-4">
             <Link href="/admin" className="flex items-center gap-2 hover:text-green-300 transition-colors">
               <FiArrowLeft /> RETURN TO ADMIN
             </Link>
             <div className="px-3 py-1 border border-green-500 rounded bg-green-500/10 animate-pulse">
               STATUS: ONLINE
             </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-hidden">
          
          {/* Column 1: Stats */}
          <div className="space-y-6">
            <div className="border border-green-500/30 bg-black/80 p-4 rounded-lg backdrop-blur-sm">
              <h2 className="text-xl mb-4 border-b border-green-500/30 pb-2 flex items-center gap-2">
                <FiActivity /> RESOURCES
              </h2>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span>CPU LOAD</span>
                    <span>{stats.cpu.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-green-900/30 h-2 rounded">
                    <div className="bg-green-500 h-2 rounded transition-all duration-500" style={{width: `${stats.cpu}%`}}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>MEMORY ALLOCATION</span>
                    <span>{stats.memory.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-green-900/30 h-2 rounded">
                    <div className="bg-green-500 h-2 rounded transition-all duration-500" style={{width: `${stats.memory}%`}}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>NETWORK TRAFFIC</span>
                    <span>{stats.network.toFixed(1)} TB/s</span>
                  </div>
                  <div className="w-full bg-green-900/30 h-2 rounded">
                    <div className="bg-green-500 h-2 rounded transition-all duration-500" style={{width: `${stats.network}%`}}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-green-500/30 bg-black/80 p-4 rounded-lg backdrop-blur-sm">
               <h2 className="text-xl mb-4 border-b border-green-500/30 pb-2 flex items-center gap-2">
                <FiShield /> SECURITY PROTOCOLS
              </h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                 <div className="p-2 border border-green-500/20 rounded bg-green-500/5">
                    <div className="opacity-70">Firewall</div>
                    <div className="font-bold text-green-400">ACTIVE</div>
                 </div>
                 <div className="p-2 border border-green-500/20 rounded bg-green-500/5">
                    <div className="opacity-70">Encryption</div>
                    <div className="font-bold text-green-400">AES-256</div>
                 </div>
                 <div className="p-2 border border-green-500/20 rounded bg-green-500/5">
                    <div className="opacity-70">Auth Server</div>
                    <div className="font-bold text-green-400">SECURE</div>
                 </div>
                 <div className="p-2 border border-green-500/20 rounded bg-green-500/5">
                    <div className="opacity-70">Threats Detected</div>
                    <div className="font-bold text-red-500 animate-pulse">{stats.threats}</div>
                 </div>
              </div>
            </div>
          </div>

          {/* Column 2: Main Visual (Fake Map or Globe placeholder) */}
          <div className="lg:col-span-2 border border-green-500/30 bg-black/80 p-4 rounded-lg backdrop-blur-sm flex flex-col">
             <h2 className="text-xl mb-4 border-b border-green-500/30 pb-2 flex items-center gap-2">
                <FiTerminal /> LIVE SYSTEM LOGS
              </h2>
             <div className="flex-1 overflow-hidden relative font-mono text-sm">
                <div className="absolute inset-0 overflow-y-auto p-2 space-y-1 scrollbar-hide">
                  {logs.map((log, i) => (
                    <div key={i} className="hover:bg-green-500/10 px-2 py-1 rounded transition-colors">
                      <span className="opacity-50 mr-3">&gt;</span>
                      {log}
                    </div>
                  ))}
                </div>
             </div>
             <div className="mt-4 pt-2 border-t border-green-500/30 flex items-center">
                <span className="mr-2 animate-pulse">_</span>
                <input type="text" disabled className="bg-transparent border-none outline-none w-full text-green-700" value="System monitoring active..." />
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
