import React, { useState } from 'react';
import { Upgrade, Achievement, GameStats } from './types';
import { sound } from './sound';

interface StatsPanelProps {
  cookies: number;
  upgrades: Upgrade[];
  achievements: Achievement[];
  stats: GameStats;
  onBuyUpgrade: (upgradeId: string) => void;
  onSaveGame: () => void;
  onResetGame: () => void;
}

export default function StatsPanel({
  cookies,
  upgrades,
  achievements,
  stats,
  onBuyUpgrade,
  onSaveGame,
  onResetGame,
}: StatsPanelProps) {
  const [activeTab, setActiveTab] = useState<'stats' | 'achievements'>('stats');
  const [hoveredUpgrade, setHoveredUpgrade] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const availableUpgrades = upgrades.filter((u) => u.unlocked && !u.purchased);
  const purchasedUpgrades = upgrades.filter((u) => u.purchased);

  const handleUpgradePurchase = (upgrade: Upgrade) => {
    if (cookies >= upgrade.cost) {
      onBuyUpgrade(upgrade.id);
      sound.playPurchase();
    }
  };

  const handleManualSave = () => {
    onSaveGame();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleManualReset = () => {
    if (showResetConfirm) {
      onResetGame();
      setShowResetConfirm(false);
    } else {
      setShowResetConfirm(true);
    }
  };

  const formatPlayTime = (sec: number) => {
    const hours = Math.floor(sec / 3600);
    const minutes = Math.floor((sec % 3600) / 60);
    const seconds = sec % 60;
    
    const parts = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0 || hours > 0) parts.push(`${minutes}m`);
    parts.push(`${seconds}s`);
    return parts.join(' ');
  };

  const formatStat = (num: number) => {
    if (num < 1000000) return Math.floor(num).toLocaleString();
    return num.toLocaleString(undefined, { maximumFractionDigits: 1 });
  };

  const getUpgradeIcon = (iconName: string) => {
    switch (iconName) {
      case 'finger':
        return '👆';
      case 'grandma':
        return '👵';
      case 'cookie_box':
        return '📦';
      case 'gold_finger':
        return '✨';
      case 'wheat':
        return '🌾';
      case 'pickaxe':
        return '⛏️';
      case 'chimney':
        return '🏭';
      case 'safe':
        return '💼';
      default:
        return '🍪';
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950/20 px-5 py-4 overflow-y-auto custom-scrollbar select-none">
      {/* Upgrades Shop Section */}
      {availableUpgrades.length > 0 && (
        <div className="mb-6 bg-zinc-900/35 border border-zinc-800/40 rounded-2xl p-4 backdrop-blur-md">
          <h3 className="text-xs font-black text-amber-500/70 tracking-widest uppercase mb-3">Available Upgrades</h3>
          <div className="flex flex-wrap gap-2.5">
            {availableUpgrades.map((upgrade) => {
              const isAffordable = cookies >= upgrade.cost;
              return (
                <div
                  key={upgrade.id}
                  className="relative"
                  onMouseEnter={() => setHoveredUpgrade(upgrade.id)}
                  onMouseLeave={() => setHoveredUpgrade(null)}
                >
                  <button
                    onClick={() => handleUpgradePurchase(upgrade)}
                    disabled={!isAffordable}
                    className={`w-11 h-11 flex items-center justify-center rounded-xl text-2xl border transition-all duration-200 ${
                      isAffordable
                        ? 'bg-zinc-900 border-zinc-700/80 hover:bg-amber-500 hover:border-amber-400 hover:scale-105 shadow-md cursor-pointer'
                        : 'bg-zinc-950/60 border-zinc-900 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    {getUpgradeIcon(upgrade.icon)}
                  </button>

                  {/* Upgrade Tooltip */}
                  {hoveredUpgrade === upgrade.id && (
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-[calc(100%+10px)] z-50 w-60 bg-zinc-950/95 border border-zinc-800 p-3.5 rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.7)] backdrop-blur-xl animate-[fade-in_0.15s_ease-out]">
                      <div className="text-sm font-black text-amber-100 mb-1">{upgrade.name}</div>
                      <div className="flex items-center gap-1 text-xs font-black text-emerald-400 mb-2">
                        <svg className="w-3.5 h-3.5 fill-current text-amber-500" viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10" />
                        </svg>
                        {upgrade.cost.toLocaleString()}
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed font-semibold">
                        {upgrade.description}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tabs Menu */}
      <div className="flex bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-1 mb-5">
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex-1 py-2 text-center text-xs font-black uppercase tracking-wider rounded-lg transition-all duration-200 ${
            activeTab === 'stats'
              ? 'bg-zinc-800 text-amber-400 shadow'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Bakery Stats
        </button>
        <button
          onClick={() => setActiveTab('achievements')}
          className={`flex-1 py-2 text-center text-xs font-black uppercase tracking-wider rounded-lg transition-all duration-200 ${
            activeTab === 'achievements'
              ? 'bg-zinc-800 text-amber-400 shadow'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Achievements ({achievements.filter((a) => a.unlocked).length}/{achievements.length})
        </button>
      </div>

      {/* Tab Panels */}
      <div className="flex-1 min-h-0">
        {activeTab === 'stats' ? (
          <div className="space-y-4 animate-[fade-in_0.2s_ease-out]">
            {/* Stats list */}
            <div className="bg-zinc-900/30 border border-zinc-800/40 rounded-2xl p-4 divide-y divide-zinc-900/60">
              <div className="flex justify-between py-2.5 text-sm">
                <span className="text-zinc-500 font-medium">Time played</span>
                <span className="font-extrabold text-zinc-300">{formatPlayTime(stats.timePlayed)}</span>
              </div>
              <div className="flex justify-between py-2.5 text-sm">
                <span className="text-zinc-500 font-medium">Cookies earned (all time)</span>
                <span className="font-extrabold text-zinc-300">{formatStat(stats.totalCookiesEarned)}</span>
              </div>
              <div className="flex justify-between py-2.5 text-sm">
                <span className="text-zinc-500 font-medium">Cookie clicks</span>
                <span className="font-extrabold text-zinc-300">{formatStat(stats.cookieClicks)}</span>
              </div>
              <div className="flex justify-between py-2.5 text-sm">
                <span className="text-zinc-500 font-medium">Cookies from clicking</span>
                <span className="font-extrabold text-zinc-300">{formatStat(stats.totalClicks)}</span>
              </div>
              <div className="flex justify-between py-2.5 text-sm">
                <span className="text-zinc-500 font-medium">Golden cookies clicked</span>
                <span className="font-extrabold text-zinc-300">{formatStat(stats.goldenCookiesClicked)}</span>
              </div>
            </div>

            {/* Purchased Upgrades Shelf */}
            {purchasedUpgrades.length > 0 && (
              <div className="bg-zinc-900/30 border border-zinc-800/40 rounded-2xl p-4">
                <h4 className="text-xs font-black text-zinc-500 tracking-widest uppercase mb-3">Purchased Upgrades</h4>
                <div className="flex flex-wrap gap-2">
                  {purchasedUpgrades.map((upgrade) => (
                    <div
                      key={upgrade.id}
                      className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800/50 flex items-center justify-center text-lg select-none opacity-80 cursor-help"
                      title={`${upgrade.name}: ${upgrade.description}`}
                    >
                      {getUpgradeIcon(upgrade.icon)}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Admin Controls */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleManualSave}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 font-bold hover:bg-emerald-500 hover:text-zinc-950 active:scale-95 transition-all duration-150 cursor-pointer shadow-md"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {saveSuccess ? 'Saved!' : 'Save Progress'}
              </button>
              
              <button
                onClick={handleManualReset}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl border font-bold active:scale-95 transition-all duration-150 cursor-pointer shadow-md ${
                  showResetConfirm
                    ? 'border-rose-500 bg-rose-500 text-zinc-950 animate-pulse'
                    : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-rose-500/30 hover:text-rose-400'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                {showResetConfirm ? 'Confirm Reset?' : 'Reset Game'}
              </button>
            </div>
            {showResetConfirm && (
              <p className="text-[10px] text-rose-500 text-center font-bold animate-pulse mt-1">
                Warning: Resetting deletes all cookies, buildings, upgrades, and statistics!
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 animate-[fade-in_0.2s_ease-out]">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`flex items-center gap-4 p-3 rounded-xl border transition-all duration-300 ${
                  achievement.unlocked
                    ? 'bg-zinc-900/90 border-amber-500/30 shadow-[0_2px_10px_rgba(217,119,6,0.06)]'
                    : 'bg-zinc-950/40 border-zinc-900 opacity-40'
                }`}
              >
                {/* Achievement Badge */}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-3xl select-none ${
                    achievement.unlocked
                      ? 'bg-gradient-to-br from-amber-400 to-amber-600 shadow-md ring-2 ring-amber-500/20'
                      : 'bg-zinc-900'
                  }`}
                >
                  <span className={achievement.unlocked ? '' : 'grayscale'}>{achievement.icon}</span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h4 className={`text-sm font-black tracking-wide ${achievement.unlocked ? 'text-amber-100' : 'text-zinc-500'}`}>
                    {achievement.name}
                  </h4>
                  <p className="text-xs text-zinc-400 truncate mt-0.5 font-semibold">
                    {achievement.description}
                  </p>
                </div>

                {/* Status Indicator */}
                {achievement.unlocked ? (
                  <span className="text-emerald-400 text-xs font-black uppercase tracking-wider">Unlocked</span>
                ) : (
                  <span className="text-zinc-600 text-xs font-bold uppercase tracking-wider">Locked</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
