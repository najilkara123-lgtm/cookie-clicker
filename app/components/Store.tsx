import React, { useState } from 'react';
import { Building } from './types';
import { sound } from './sound';

interface StoreProps {
  cookies: number;
  buildings: Building[];
  onBuyBuilding: (buildingId: string, quantity: number) => void;
  cps: number;
}

export default function Store({ cookies, buildings, onBuyBuilding, cps }: StoreProps) {
  const [quantityMode, setQuantityMode] = useState<1 | 10 | 100>(1);
  const [hoveredBuilding, setHoveredBuilding] = useState<string | null>(null);

  // Computes the total cumulative cost of buying N buildings
  const getBulkCost = (building: Building, qty: number): number => {
    let total = 0;
    for (let i = 0; i < qty; i++) {
      total += Math.floor(building.baseCost * Math.pow(1.15, building.count + i));
    }
    return total;
  };

  const handlePurchase = (building: Building) => {
    const cost = getBulkCost(building, quantityMode);
    if (cookies >= cost) {
      onBuyBuilding(building.id, quantityMode);
      sound.playPurchase();
    }
  };

  // Format cookie counts for display
  const formatCost = (num: number) => {
    if (num < 1000) return num.toLocaleString();
    if (num < 1000000) return (num / 1000).toFixed(1) + 'k';
    if (num < 1000000000) return (num / 1000000).toFixed(2) + 'M';
    return (num / 1000000000).toFixed(2) + 'B';
  };

  const renderBuildingIcon = (id: string) => {
    switch (id) {
      case 'cursor':
        return (
          <svg className="w-6 h-6 text-zinc-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672z" />
          </svg>
        );
      case 'grandma':
        return (
          <svg className="w-6 h-6 text-pink-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="7" r="4" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c-4.418 0-8 2.239-8 5v2h16v-2c0-2.761-3.582-5-8-5z" />
            <circle cx="12" cy="6" r="1.5" fill="currentColor" />
            <path d="M9 13.5c1.5-.5 4.5-.5 6 0" strokeWidth="1.5" />
          </svg>
        );
      case 'farm':
        return (
          <svg className="w-6 h-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 20V10M12 20V4M18 20V12M3 10c0-1.5 1-3 3-3s3 1.5 3 3M9 6c0-1.5 1-3 3-3s3 1.5 3 3M15 12c0-1.5 1-3 3-3s3 1.5 3 3" />
          </svg>
        );
      case 'mine':
        return (
          <svg className="w-6 h-6 text-sky-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 4.5l-15 15M9 4.5l-4.5 4.5 10.5 10.5 4.5-4.5L9 4.5z" />
            <path d="M4.5 19.5L3 21m16.5-16.5L21 3" strokeLinecap="round" />
            <circle cx="15.5" cy="8.5" r="1" fill="currentColor" />
          </svg>
        );
      case 'factory':
        return (
          <svg className="w-6 h-6 text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 21V10l-4.5 3V10l-4.5 3V10L4.5 14v7h15z" />
            <path d="M7.5 10V7M12 10V5M16.5 10V4" strokeLinecap="round" />
          </svg>
        );
      case 'bank':
        return (
          <svg className="w-6 h-6 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'temple':
        return (
          <svg className="w-6 h-6 text-purple-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16M4 17h16M7 17v-8M12 17v-8M17 17v-8M4 9h16M12 4l8 5H4l8-5z" />
          </svg>
        );
      case 'wizard_tower':
        return (
          <svg className="w-6 h-6 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3L4 16h16L12 3z" />
            <circle cx="12" cy="11" r="1.5" fill="currentColor" />
            <path d="M12 16v3m-3-1.5h6" strokeLinecap="round" />
            <circle cx="8" cy="7" r="0.5" fill="currentColor" />
            <circle cx="16" cy="7" r="0.5" fill="currentColor" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3" />
          </svg>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950/45 border-l border-zinc-800/60 backdrop-blur-md">
      {/* Store Header */}
      <div className="p-4 border-b border-zinc-900 flex items-center justify-between">
        <h2 className="text-lg font-black tracking-wide text-amber-100 uppercase">Store</h2>
        
        {/* Quantity Toggle Selector */}
        <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 shadow-inner">
          {([1, 10, 100] as const).map((qty) => (
            <button
              key={qty}
              onClick={() => setQuantityMode(qty)}
              className={`px-3 py-1 rounded-md text-xs font-black transition-all duration-150 ${
                quantityMode === qty
                  ? 'bg-amber-500 text-zinc-950 shadow-md scale-105'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              x{qty}
            </button>
          ))}
        </div>
      </div>

      {/* Buildings list container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
        {buildings.map((building) => {
          const cost = getBulkCost(building, quantityMode);
          const isAffordable = cookies >= cost;
          const totalCps = building.count * building.cps;
          const percentContribution = cps > 0 ? (totalCps / cps) * 100 : 0;

          return (
            <div
              key={building.id}
              className="relative"
              onMouseEnter={() => setHoveredBuilding(building.id)}
              onMouseLeave={() => setHoveredBuilding(null)}
            >
              <button
                onClick={() => handlePurchase(building)}
                disabled={!isAffordable}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all duration-200 text-left ${
                  isAffordable
                    ? 'bg-zinc-900/90 border-zinc-800/80 hover:bg-zinc-800/80 hover:border-amber-500/30 hover:shadow-[0_4px_12px_rgba(217,119,6,0.08)] cursor-pointer active:scale-[0.99]'
                    : 'bg-zinc-950/60 border-zinc-950/80 opacity-50 cursor-not-allowed'
                }`}
              >
                {/* Building details */}
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-zinc-950/70 border border-zinc-800/50 ${isAffordable ? 'text-amber-500' : 'text-zinc-500'}`}>
                    {renderBuildingIcon(building.id)}
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-amber-100 tracking-wide">{building.name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {/* Cookie Icon */}
                      <svg className="w-3.5 h-3.5 text-amber-500" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="12" r="10" />
                      </svg>
                      <span className={`text-xs font-black ${isAffordable ? 'text-emerald-400' : 'text-zinc-400'}`}>
                        {formatCost(cost)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Building Count */}
                {building.count > 0 && (
                  <div className="px-2.5 py-1 rounded-lg bg-zinc-950/80 border border-zinc-800/50 text-right">
                    <span className="text-sm font-black text-amber-400 leading-none">{building.count}</span>
                  </div>
                )}
              </button>

              {/* Tooltip Hover Overlay */}
              {hoveredBuilding === building.id && (
                <div className="absolute right-[calc(100%+12px)] top-0 z-50 w-72 bg-zinc-950/95 border border-zinc-800 p-4 rounded-xl shadow-[0_12px_36px_rgba(0,0,0,0.8)] backdrop-blur-xl animate-[fade-in_0.2s_ease-out]">
                  <div className="flex items-center justify-between border-b border-zinc-900 pb-2 mb-2">
                    <span className="font-extrabold text-amber-100">{building.name}</span>
                    <span className="text-xs bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded text-zinc-400">
                      owned: {building.count}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed italic mb-3">
                    "{building.description}"
                  </p>
                  <div className="space-y-1.5 text-xs border-t border-zinc-900 pt-2.5">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Each produces:</span>
                      <span className="font-bold text-emerald-400">+{building.cps.toLocaleString(undefined, { maximumFractionDigits: 1 })} CPS</span>
                    </div>
                    {building.count > 0 && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Total CPS production:</span>
                          <span className="font-bold text-emerald-400">+{totalCps.toLocaleString(undefined, { maximumFractionDigits: 1 })} CPS</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Total CPS share:</span>
                          <span className="font-bold text-amber-400">{percentContribution.toFixed(1)}%</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
