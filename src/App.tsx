import { useState, useEffect } from 'react';

interface Metric {
  id: string;
  name: string;
  value: number;
  description: string;
}

// Color interpolation helper
const interpolateColor = (color1: string, color2: string, factor: number): string => {
  const hex = (c: string) => parseInt(c, 16);
  const r1 = hex(color1.slice(1, 3)), g1 = hex(color1.slice(3, 5)), b1 = hex(color1.slice(5, 7));
  const r2 = hex(color2.slice(1, 3)), g2 = hex(color2.slice(3, 5)), b2 = hex(color2.slice(5, 7));
  const r = Math.round(r1 + (r2 - r1) * factor);
  const g = Math.round(g1 + (g2 - g1) * factor);
  const b = Math.round(b1 + (b2 - b1) * factor);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
};

// Updated color schemes
const colorSchemes: Record<string, { healthy: string; unhealthy: string }> = {
  leaves: { healthy: '#22c55e', unhealthy: '#3d2314' },
  fruits: { healthy: '#FFE135', unhealthy: '#6b7280' },
  branches: { healthy: '#d4a574', unhealthy: '#2d1f14' },
  trunk: { healthy: '#8b6914', unhealthy: '#1a1a1a' },
  roots: { healthy: '#d4a017', unhealthy: '#3d3d3d' },
};

const getColorFilter = (partId: string, value: number): string => {
  const scheme = colorSchemes[partId];
  if (!scheme) return 'none';
  const factor = value / 100;
  const targetColor = interpolateColor(scheme.unhealthy, scheme.healthy, factor);
  const hex = (c: string) => parseInt(c, 16);
  const r = hex(targetColor.slice(1, 3)) / 255;
  const g = hex(targetColor.slice(3, 5)) / 255;
  const b = hex(targetColor.slice(5, 7)) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const s = max === min ? 0 : l > 0.5 ? (max - min) / (2 - max - min) : (max - min) / (max + min);
  let h = 0;
  if (max !== min) {
    if (max === r) h = ((g - b) / (max - min) + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / (max - min) + 2) * 60;
    else h = ((r - g) / (max - min) + 4) * 60;
  }
  const saturation = 0.3 + s * 1.5;
  const brightness = 0.5 + l * 0.8;
  return `sepia(1) saturate(${saturation}) brightness(${brightness}) hue-rotate(${h - 50}deg)`;
};

const getTrunkFilter = (value: number): string => {
  const baseFilter = getColorFilter('trunk', value);
  if (value < 40) {
    const contrast = 0.8 + (value / 40) * 0.2;
    return `${baseFilter} contrast(${contrast})`;
  }
  return baseFilter;
};

const getTrunkScale = (value: number): number => {
  if (value >= 50) return 1;
  return 0.92 + (value / 50) * 0.08;
};

const getStatusLabel = (value: number): { text: string; color: string } => {
  if (value >= 70) return { text: 'Healthy', color: 'text-emerald-600' };
  if (value >= 40) return { text: 'Warning', color: 'text-amber-600' };
  return { text: 'Critical', color: 'text-red-600' };
};

const getLeavesOpacity = (value: number): { smaller: number; full: number } => {
  if (value < 15) return { smaller: 0.15, full: 0 };
  if (value <= 40) return { smaller: 1, full: 0 };
  const progress = (value - 40) / 60;
  return { smaller: 1 - progress, full: progress };
};

const getProfitOpacity = (value: number): { blossoms: number; fruits: number } => {
  if (value < 15) return { blossoms: 0.10, fruits: 0 };
  if (value <= 30) return { blossoms: 1, fruits: 0 };
  if (value <= 60) {
    const progress = (value - 30) / 30;
    return { blossoms: 1 - progress, fruits: progress };
  }
  return { blossoms: 0, fruits: 1 };
};

const pulseKeyframes = `
@keyframes criticalPulse {
  0%, 100% { filter: drop-shadow(0 0 8px rgba(239, 68, 68, 0.7)) drop-shadow(0 0 16px rgba(239, 68, 68, 0.4)); }
  50% { filter: drop-shadow(0 0 16px rgba(239, 68, 68, 0.9)) drop-shadow(0 0 32px rgba(239, 68, 68, 0.6)); }
}
`;

function App() {
  const [metrics, setMetrics] = useState<Metric[]>([
    { id: 'roots', name: 'Cash Flow', value: 75, description: 'Financial foundation and liquidity' },
    { id: 'trunk', name: 'Operations', value: 80, description: 'Core business processes and efficiency' },
    { id: 'branches', name: 'Sales', value: 65, description: 'Revenue channels and growth' },
    { id: 'leaves', name: 'Marketing', value: 55, description: 'Brand visibility and customer reach' },
    { id: 'fruits', name: 'Profit', value: 70, description: 'Net margins and business outcomes' },
  ]);

  const [svgs, setSvgs] = useState<Record<string, string>>({});

  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.textContent = pulseKeyframes;
    document.head.appendChild(styleEl);
    return () => { document.head.removeChild(styleEl); };
  }, []);

  useEffect(() => {
    const loadSvgs = async () => {
      const svgFiles = {
        roots: '/svgs/roots.svg',
        trunk: '/svgs/Trunk.svg',
        branches: '/svgs/branchs.svg',
        fullLeaves: '/svgs/spring-leaves.svg',
        smallerLeaves: '/svgs/leaves-smaller.svg',
        blossoms: '/svgs/blossoms.svg',
        fruits: '/svgs/fruits.svg',
      };
      const loaded: Record<string, string> = {};
      for (const [key, path] of Object.entries(svgFiles)) {
        try {
          const response = await fetch(path);
          const text = await response.text();
          loaded[key] = text;
        } catch (e) {
          console.error(`Failed to load ${key}:`, e);
        }
      }
      setSvgs(loaded);
    };
    loadSvgs();
  }, []);

  const updateMetric = (id: string, value: number) => {
    setMetrics(prev => prev.map(m => m.id === id ? { ...m, value } : m));
  };

  const getMetricValue = (id: string) => metrics.find(m => m.id === id)?.value ?? 50;

  const leavesValue = getMetricValue('leaves');
  const profitValue = getMetricValue('fruits');
  const trunkValue = getMetricValue('trunk');
  const branchesValue = getMetricValue('branches');
  const rootsValue = getMetricValue('roots');
  
  const leavesOpacity = getLeavesOpacity(leavesValue);
  const profitOpacity = getProfitOpacity(profitValue);
  const trunkScale = getTrunkScale(trunkValue);
  const overallHealth = Math.round(metrics.reduce((sum, m) => sum + m.value, 0) / metrics.length);

  const isCritical = (id: string, value: number) => {
    if (id === 'leaves') return value >= 5 && value <= 20;
    return value < 20;
  };

  return (
    <div className="min-h-screen bg-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-[#2d4a3e] text-white flex flex-col">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22V8M12 8C9 8 7 5 7 3c0 3 2 5 5 5zm0 0c3 0 5-3 5-5 0 3-2 5-5 5z"/>
              <path d="M7 12c-2 0-4-1.5-4-3 2 0 4 1.5 4 3zm10 0c2 0 4-1.5 4-3-2 0-4 1.5-4 3z"/>
            </svg>
            <span className="font-semibold text-lg">HealthTree</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-white/10 text-white">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
            </svg>
            Dashboard
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg text-white/70 hover:bg-white/5 transition">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
            </svg>
            Analytics
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-lg text-white/70 hover:bg-white/5 transition">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            Settings
          </a>
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-medium">JD</div>
            <div className="text-sm">
              <div className="font-medium">John Doe</div>
              <div className="text-white/60 text-xs">Administrator</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-[#f5f5f5]">
        <header className="bg-white border-b border-gray-200 px-8 py-5">
          <h1 className="text-xl font-semibold text-[#333333]">Business Health Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Interactive visualization of organizational health metrics</p>
        </header>

        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Tree Visualization Card */}
            <div className="lg:col-span-7 bg-white rounded-xl p-6" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-[#333333]">Health Visualization</h2>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 text-sm">Overall:</span>
                  <span className={`text-lg font-semibold ${getStatusLabel(overallHealth).color}`}>
                    {overallHealth}%
                  </span>
                </div>
              </div>

              <div className="relative w-full aspect-square max-w-lg mx-auto bg-gradient-to-b from-blue-50/50 to-amber-50/30 rounded-lg">
                {/* Roots Layer */}
                {svgs.roots && (
                  <div
                    className="absolute inset-0 transition-all duration-500"
                    style={{ 
                      filter: getColorFilter('roots', rootsValue),
                      animation: isCritical('roots', rootsValue) ? 'criticalPulse 1.5s ease-in-out infinite' : 'none'
                    }}
                    dangerouslySetInnerHTML={{ __html: svgs.roots }}
                  />
                )}

                {/* Trunk Layer */}
                {svgs.trunk && (
                  <div
                    className="absolute inset-0 transition-all duration-500 origin-bottom"
                    style={{ 
                      filter: getTrunkFilter(trunkValue),
                      transform: `scaleY(${trunkScale})`,
                      animation: isCritical('trunk', trunkValue) ? 'criticalPulse 1.5s ease-in-out infinite' : 'none'
                    }}
                    dangerouslySetInnerHTML={{ __html: svgs.trunk }}
                  />
                )}

                {/* Branches Layer */}
                {svgs.branches && (
                  <div
                    className="absolute inset-0 transition-all duration-500"
                    style={{ 
                      filter: getColorFilter('branches', branchesValue),
                      animation: isCritical('branches', branchesValue) ? 'criticalPulse 1.5s ease-in-out infinite' : 'none'
                    }}
                    dangerouslySetInnerHTML={{ __html: svgs.branches }}
                  />
                )}

                {/* Leaves Layers */}
                {svgs.smallerLeaves && leavesOpacity.smaller > 0 && (
                  <div
                    className="absolute inset-0 transition-all duration-500"
                    style={{ 
                      filter: getColorFilter('leaves', leavesValue),
                      opacity: leavesOpacity.smaller,
                      animation: isCritical('leaves', leavesValue) ? 'criticalPulse 1.5s ease-in-out infinite' : 'none'
                    }}
                    dangerouslySetInnerHTML={{ __html: svgs.smallerLeaves }}
                  />
                )}
                {svgs.fullLeaves && leavesOpacity.full > 0 && (
                  <div
                    className="absolute inset-0 transition-all duration-500"
                    style={{ 
                      filter: getColorFilter('leaves', leavesValue),
                      opacity: leavesOpacity.full,
                      animation: isCritical('leaves', leavesValue) ? 'criticalPulse 1.5s ease-in-out infinite' : 'none'
                    }}
                    dangerouslySetInnerHTML={{ __html: svgs.fullLeaves }}
                  />
                )}

                {/* Profit Layers */}
                {svgs.blossoms && profitOpacity.blossoms > 0 && (
                  <div
                    className="absolute inset-0 transition-all duration-500"
                    style={{ 
                      opacity: profitOpacity.blossoms,
                      animation: isCritical('fruits', profitValue) ? 'criticalPulse 1.5s ease-in-out infinite' : 'none'
                    }}
                    dangerouslySetInnerHTML={{ __html: svgs.blossoms }}
                  />
                )}
                {svgs.fruits && profitOpacity.fruits > 0 && (
                  <div
                    className="absolute inset-0 transition-all duration-500"
                    style={{ 
                      filter: getColorFilter('fruits', profitValue),
                      opacity: profitOpacity.fruits,
                      animation: isCritical('fruits', profitValue) ? 'criticalPulse 1.5s ease-in-out infinite' : 'none'
                    }}
                    dangerouslySetInnerHTML={{ __html: svgs.fruits }}
                  />
                )}
              </div>
            </div>

            {/* Controls Panel */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-xl p-6" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <h2 className="text-lg font-medium text-[#333333] mb-6">Metric Controls</h2>
                
                <div className="space-y-6">
                  {metrics.map((metric) => {
                    const status = getStatusLabel(metric.value);
                    const scheme = colorSchemes[metric.id];
                    const currentColor = scheme ? interpolateColor(scheme.unhealthy, scheme.healthy, metric.value / 100) : '#22c55e';
                    const critical = isCritical(metric.id, metric.value);
                    return (
                      <div key={metric.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div 
                              className={`w-3 h-3 rounded-full ${critical ? 'animate-pulse' : ''}`}
                              style={{ 
                                backgroundColor: critical ? '#ef4444' : currentColor,
                                boxShadow: critical ? '0 0 8px rgba(239, 68, 68, 0.6)' : 'none'
                              }}
                            />
                            <div>
                              <label className="text-[#333333] font-medium">{metric.name}</label>
                              <p className="text-gray-400 text-xs">{metric.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`font-semibold ${critical ? 'text-red-500' : 'text-[#333333]'}`}>
                              {metric.value}%
                            </span>
                            <span className={`block text-xs ${status.color}`}>{status.text}</span>
                          </div>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={metric.value}
                          onChange={(e) => updateMetric(metric.id, Number(e.target.value))}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                          style={{ accentColor: critical ? '#ef4444' : '#2d4a3e' }}
                        />
                        <div className="flex justify-between text-xs text-gray-400">
                          <span>0%</span>
                          <span>50%</span>
                          <span>100%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Presets */}
              <div className="bg-white rounded-xl p-6" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                <h3 className="text-[#333333] font-medium mb-4">Quick Presets</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => metrics.forEach(m => updateMetric(m.id, 90))}
                    className="px-4 py-2.5 bg-[#2d4a3e] hover:bg-[#3d5a4e] text-white rounded-lg transition-colors text-sm font-medium"
                  >
                    Thriving Business
                  </button>
                  <button
                    onClick={() => metrics.forEach(m => updateMetric(m.id, 50))}
                    className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-white rounded-lg transition-colors text-sm font-medium"
                  >
                    Average Health
                  </button>
                  <button
                    onClick={() => metrics.forEach(m => updateMetric(m.id, 15))}
                    className="px-4 py-2.5 bg-red-500 hover:bg-red-400 text-white rounded-lg transition-colors text-sm font-medium"
                  >
                    Critical State
                  </button>
                  <button
                    onClick={() => setMetrics(prev => prev.map(m => ({ ...m, value: Math.floor(Math.random() * 100) })))}
                    className="px-4 py-2.5 bg-gray-200 hover:bg-gray-300 text-[#333333] rounded-lg transition-colors text-sm font-medium"
                  >
                    Randomize
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
