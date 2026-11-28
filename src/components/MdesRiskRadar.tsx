import React, { useState, useMemo } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { TrendingUp, Activity } from 'lucide-react';

const baseData = [
  { subject: 'Authentication', A: 85, B: 70, fullMark: 100 },
  { subject: 'Tokenization', A: 98, B: 80, fullMark: 100 },
  { subject: 'Key Rotation', A: 92, B: 75, fullMark: 100 },
  { subject: 'Velocity Controls', A: 78, B: 85, fullMark: 100 },
  { subject: 'Device Integrity', A: 95, B: 90, fullMark: 100 },
  { subject: 'mTLS Handshake', A: 90, B: 82, fullMark: 100 },
];

export default function MdesRiskRadar() {
  const [showPrediction, setShowPrediction] = useState(false);

  const chartData = useMemo(() => {
    if (!showPrediction) return baseData;

    // Simulate 30-day forecast using a moving average drift
    // In this simulation, we project the "Current Status" (B) based on 
    // a convergence factor towards the "Target Threshold" (A)
    return baseData.map(item => {
      const convergenceDrift = (item.A - item.B) * 0.45; // 45% convergence expected over 30 days
      const noise = (Math.random() - 0.5) * 5; // Systemic variance
      const predictedValue = Math.min(100, Math.max(0, item.B + convergenceDrift + noise));
      
      return {
        ...item,
        P: parseFloat(predictedValue.toFixed(1))
      };
    });
  }, [showPrediction]);

  return (
    <div className="w-full h-[450px] bg-slate-950/50 border border-slate-800 rounded-3xl p-6 relative overflow-hidden flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400" />
            MDES Risk Threshold Distribution
          </h3>
          <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-widest">Mastercard Digital Enablement Service Security Matrix</p>
        </div>

        <button 
          onClick={() => setShowPrediction(!showPrediction)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-300 ${
            showPrediction 
              ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' 
              : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
          }`}
        >
          <TrendingUp size={14} />
          <span className="text-[10px] font-black uppercase tracking-wider">
            {showPrediction ? 'Prediction: ON' : 'Risk Prediction'}
          </span>
        </button>
      </div>

      <div className="flex-1 w-full min-h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
            <PolarGrid stroke="#1e293b" />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} 
            />
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 100]} 
              tick={false}
              axisLine={false}
            />
            <Radar
              name="Target Threshold"
              dataKey="A"
              stroke="#6366f1"
              fill="#6366f1"
              fillOpacity={0.4}
            />
            <Radar
              name="Current Status"
              dataKey="B"
              stroke="#10b981"
              fill="#10b981"
              fillOpacity={0.2}
            />
            {showPrediction && (
              <Radar
                name="30D Prediction"
                dataKey="P"
                stroke="#f59e0b"
                fill="#f59e0b"
                fillOpacity={0.3}
                strokeDasharray="4 4"
              />
            )}
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#020617', 
                border: '1px solid #1e293b',
                borderRadius: '12px',
                fontSize: '10px',
                fontWeight: 'bold',
                color: '#fff'
              }}
              itemStyle={{ color: '#fff', fontSize: '10px' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-indigo-500/50 border border-indigo-500 rounded-sm" />
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Target Threshold</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-500/30 border border-emerald-500 rounded-sm" />
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Current Status</span>
        </div>
        {showPrediction && (
          <div className="flex items-center gap-2 animate-pulse">
            <div className="w-3 h-3 bg-amber-500/30 border border-amber-500 border-dashed rounded-sm" />
            <span className="text-[9px] font-black text-amber-500/80 uppercase tracking-widest">30D Forecast</span>
          </div>
        )}
      </div>
    </div>
  );
}
