"use client";

import React, { useState, useEffect, useRef } from "react";
import BigCookie from "./components/BigCookie";
import Store from "./components/Store";
import StatsPanel from "./components/StatsPanel";
import GoldenCookie from "./components/GoldenCookie";
import { Building, Upgrade, Achievement, ActiveBuff, GameStats } from "./components/types";
import { sound } from "./components/sound";

const INITIAL_BUILDINGS: Building[] = [
  { id: 'cursor', name: 'Cursor', baseCost: 15, cost: 15, count: 0, baseCps: 0.1, cps: 0.1, description: 'Autoclicks once every 10 seconds.', icon: 'cursor' },
  { id: 'grandma', name: 'Grandma', baseCost: 100, cost: 100, count: 0, baseCps: 1, cps: 1, description: 'A nice grandma to bake more cookies.', icon: 'grandma' },
  { id: 'farm', name: 'Farm', baseCost: 1100, cost: 1100, count: 0, baseCps: 8, cps: 8, description: 'Grows cookie plants from cookie seeds.', icon: 'farm' },
  { id: 'mine', name: 'Mine', baseCost: 12000, cost: 12000, count: 0, baseCps: 47, cps: 47, description: 'Mines cookie dough and gold nuggets.', icon: 'mine' },
  { id: 'factory', name: 'Factory', baseCost: 130000, cost: 130000, count: 0, baseCps: 260, cps: 260, description: 'Produces cookies in mass quantities.', icon: 'factory' },
  { id: 'bank', name: 'Bank', baseCost: 1400000, cost: 1400000, count: 0, baseCps: 1400, cps: 1400, description: 'Generates cookie interest and investments.', icon: 'bank' },
  { id: 'temple', name: 'Temple', baseCost: 20000000, cost: 20000000, count: 0, baseCps: 7800, cps: 7800, description: 'Full of cookie deities and baking altars.', icon: 'temple' },
  { id: 'wizard_tower', name: 'Wizard Tower', baseCost: 330000000, cost: 330000000, count: 0, baseCps: 44000, cps: 44000, description: 'Summons cookies from the cookie dimension.', icon: 'wizard_tower' }
];

const INITIAL_UPGRADES: Upgrade[] = [
  { id: 'up_click_1', name: 'Reinforced Index Finger', cost: 100, description: 'The clicker is twice as efficient. Click power +1.', purchased: false, unlocked: false, icon: 'finger' },
  { id: 'up_cursor_1', name: 'Ambidextrous Cursors', cost: 400, description: 'Cursors are twice as efficient.', purchased: false, unlocked: false, icon: 'finger', buildingId: 'cursor', multiplier: 2 },
  { id: 'up_grandma_1', name: 'Forwards From Grandma', cost: 1000, description: 'Grandmas are twice as efficient.', purchased: false, unlocked: false, icon: 'grandma', buildingId: 'grandma', multiplier: 2 },
  { id: 'up_click_cps', name: 'Carpal Tunnel Prevention', cost: 10000, description: 'Clicks gain +1% of your current base CPS.', purchased: false, unlocked: false, icon: 'gold_finger' },
  { id: 'up_farm_1', name: 'Genetically Modified Seeds', cost: 11000, description: 'Farms are twice as efficient.', purchased: false, unlocked: false, icon: 'wheat', buildingId: 'farm', multiplier: 2 },
  { id: 'up_mine_1', name: 'Diamond Pickaxes', cost: 120000, description: 'Mines are twice as efficient.', purchased: false, unlocked: false, icon: 'pickaxe', buildingId: 'mine', multiplier: 2 },
  { id: 'up_factory_1', name: 'Mega Press Chimneys', cost: 1300000, description: 'Factories are twice as efficient.', purchased: false, unlocked: false, icon: 'chimney', buildingId: 'factory', multiplier: 2 },
  { id: 'up_bank_1', name: 'Tax Haven Accounts', cost: 14000000, description: 'Banks are twice as efficient.', purchased: false, unlocked: false, icon: 'safe', buildingId: 'bank', multiplier: 2 }
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'ach_click_1', name: 'Wake and Bake', description: 'Click the big cookie for the first time.', unlocked: false, icon: '🍪', type: 'clicks', threshold: 1 },
  { id: 'ach_click_100', name: 'Clicker Pro', description: 'Click the big cookie 100 times.', unlocked: false, icon: '⚡', type: 'clicks', threshold: 100 },
  { id: 'ach_cookies_1000', name: 'Cookie Baron', description: 'Earn 1,000 cookies total.', unlocked: false, icon: '👑', type: 'cookies', threshold: 1000 },
  { id: 'ach_cookies_1m', name: 'Cookie Emperor', description: 'Earn 1,000,000 cookies total.', unlocked: false, icon: '🌌', type: 'cookies', threshold: 1000000 },
  { id: 'ach_grandma_5', name: 'Retirement Home', description: 'Own 5 Grandmas.', unlocked: false, icon: '👵', type: 'building', threshold: 5, targetId: 'grandma' },
  { id: 'ach_mine_5', name: 'Deep Excavation', description: 'Own 5 Mines.', unlocked: false, icon: '💎', type: 'building', threshold: 5, targetId: 'mine' },
  { id: 'ach_cps_10', name: 'Automated Bakery', description: 'Reach 10 CPS.', unlocked: false, icon: '⚙️', type: 'cps', threshold: 10 },
  { id: 'ach_cps_1000', name: 'Industrial Age', description: 'Reach 1,000 CPS.', unlocked: false, icon: '⚡', type: 'cps', threshold: 1000 }
];

interface Toast {
  id: number;
  title: string;
  text: string;
}

export default function Home() {
  const [cookies, setCookies] = useState<number>(0);
  const [bakeryName, setBakeryName] = useState<string>("Grandma's Cookie Haven");
  const [buildings, setBuildings] = useState<Building[]>(INITIAL_BUILDINGS);
  const [upgrades, setUpgrades] = useState<Upgrade[]>(INITIAL_UPGRADES);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [activeBuffs, setActiveBuffs] = useState<ActiveBuff[]>([]);
  const [stats, setStats] = useState<GameStats>({
    totalCookiesEarned: 0,
    totalClicks: 0,
    cookieClicks: 0,
    goldenCookiesClicked: 0,
    timePlayed: 0,
  });

  const [goldenCookieActive, setGoldenCookieActive] = useState<boolean>(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isMounted, setIsMounted] = useState<boolean>(false);

  // Sync ref to prevent stale closures in setInterval loop
  const stateRef = useRef({ cookies, bakeryName, buildings, upgrades, achievements, stats, activeBuffs, goldenCookieActive });
  useEffect(() => {
    stateRef.current = { cookies, bakeryName, buildings, upgrades, achievements, stats, activeBuffs, goldenCookieActive };
  });

  // Load game from localStorage
  useEffect(() => {
    setIsMounted(true);
    const saved = localStorage.getItem("cookie_clicker_save_data");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (typeof data.cookies === 'number') setCookies(data.cookies);
        if (data.bakeryName) setBakeryName(data.bakeryName);
        if (data.buildings) setBuildings(data.buildings);
        if (data.upgrades) setUpgrades(data.upgrades);
        if (data.achievements) setAchievements(data.achievements);
        if (data.stats) setStats(data.stats);
      } catch (e) {
        console.error("Failed to load save", e);
      }
    }
  }, []);

  // Show toast notification
  const triggerToast = (title: string, text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, title, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  // Math functions for dynamic CPS calculation
  const getBuildingCps = (id: string, baseCps: number, purchasedUpgrades: Upgrade[]) => {
    let cps = baseCps;
    // Apply doubles for specific buildings
    const upgrade = purchasedUpgrades.find(u => u.buildingId === id && u.multiplier);
    if (upgrade) {
      cps *= upgrade.multiplier || 1;
    }
    return cps;
  };

  const getBaseCps = (currentBuildings: Building[], currentUpgrades: Upgrade[]) => {
    return currentBuildings.reduce((acc, b) => {
      const activeCps = getBuildingCps(b.id, b.baseCps, currentUpgrades);
      return acc + b.count * activeCps;
    }, 0);
  };

  const getCalculatedCps = (currentBuildings: Building[], currentUpgrades: Upgrade[], currentBuffs: ActiveBuff[]) => {
    const baseCps = getBaseCps(currentBuildings, currentUpgrades);
    const cpsMultiplier = currentBuffs
      .filter((b) => b.type === 'cps_multiplier')
      .reduce((acc, b) => acc * b.multiplier, 1);
    return baseCps * cpsMultiplier;
  };

  const getCalculatedClickPower = (currentBuildings: Building[], currentUpgrades: Upgrade[], currentBuffs: ActiveBuff[]) => {
    let baseClick = 1;
    
    // Reinforced Index Finger
    if (currentUpgrades.some(u => u.id === 'up_click_1' && u.purchased)) {
      baseClick += 1;
    }
    // Carpal Tunnel Prevention: +1% of base CPS
    if (currentUpgrades.some(u => u.id === 'up_click_cps' && u.purchased)) {
      const baseCps = getBaseCps(currentBuildings, currentUpgrades);
      baseClick += baseCps * 0.01;
    }

    const clickMultiplier = currentBuffs
      .filter((b) => b.type === 'click_multiplier')
      .reduce((acc, b) => acc * b.multiplier, 1);

    return baseClick * clickMultiplier;
  };

  // Triggered on Big Cookie Click
  const handleCookieClick = () => {
    const { buildings: curBuildings, upgrades: curUpgrades, activeBuffs: curBuffs } = stateRef.current;
    const power = getCalculatedClickPower(curBuildings, curUpgrades, curBuffs);

    setCookies((prev) => prev + power);
    setStats((prev) => ({
      ...prev,
      totalCookiesEarned: prev.totalCookiesEarned + power,
      totalClicks: prev.totalClicks + power,
      cookieClicks: prev.cookieClicks + 1,
    }));
  };

  // Buy a Building
  const handleBuyBuilding = (buildingId: string, qty: number) => {
    setBuildings((prevBuildings) => {
      return prevBuildings.map((b) => {
        if (b.id !== buildingId) return b;
        
        let cost = 0;
        for (let i = 0; i < qty; i++) {
          cost += Math.floor(b.baseCost * Math.pow(1.15, b.count + i));
        }

        setCookies((prevCookies) => prevCookies - cost);
        const newCount = b.count + qty;
        
        // Calculate new individual cost for 1 unit
        const nextCost = Math.floor(b.baseCost * Math.pow(1.15, newCount));
        
        return {
          ...b,
          count: newCount,
          cost: nextCost,
        };
      });
    });
  };

  // Purchase an Upgrade
  const handleBuyUpgrade = (upgradeId: string) => {
    setUpgrades((prevUpgrades) => {
      return prevUpgrades.map((u) => {
        if (u.id !== upgradeId) return u;
        setCookies((prevCookies) => prevCookies - u.cost);
        return {
          ...u,
          purchased: true,
        };
      });
    });
  };

  // Save game state
  const saveGame = () => {
    const { cookies: c, bakeryName: name, buildings: b, upgrades: u, achievements: a, stats: s } = stateRef.current;
    const saveData = {
      cookies: c,
      bakeryName: name,
      buildings: b,
      upgrades: u,
      achievements: a,
      stats: s,
    };
    localStorage.setItem("cookie_clicker_save_data", JSON.stringify(saveData));
  };

  // Reset game state
  const resetGame = () => {
    localStorage.removeItem("cookie_clicker_save_data");
    setCookies(0);
    setBakeryName("Grandma's Cookie Haven");
    setBuildings(INITIAL_BUILDINGS.map(b => ({ ...b })));
    setUpgrades(INITIAL_UPGRADES.map(u => ({ ...u })));
    setAchievements(INITIAL_ACHIEVEMENTS.map(a => ({ ...a })));
    setActiveBuffs([]);
    setStats({
      totalCookiesEarned: 0,
      totalClicks: 0,
      cookieClicks: 0,
      goldenCookiesClicked: 0,
      timePlayed: 0,
    });
    setGoldenCookieActive(false);
    triggerToast("Bakery Reset", "Your cookie empire has been demolished.");
  };

  // Spawns a Golden Cookie
  const spawnGoldenCookie = () => {
    setGoldenCookieActive(true);
  };

  // Triggered on Golden Cookie Click
  const handleGoldenCookieClick = () => {
    setGoldenCookieActive(false);
    setStats((prev) => ({ ...prev, goldenCookiesClicked: prev.goldenCookiesClicked + 1 }));

    const { buildings: curBuildings, upgrades: curUpgrades, activeBuffs: curBuffs } = stateRef.current;
    const baseCps = getBaseCps(curBuildings, curUpgrades);
    
    // Choose random reward
    const rand = Math.random();
    if (rand < 0.35) {
      // Lucky Reward: 15% of bank or 15 seconds of CPS, whichever is higher
      const currentBank = stateRef.current.cookies;
      const option1 = currentBank * 0.15 + 13;
      const option2 = baseCps * 15 + 13;
      const bonus = Math.max(option1, option2);
      
      setCookies((prev) => prev + bonus);
      setStats((prev) => ({ ...prev, totalCookiesEarned: prev.totalCookiesEarned + bonus }));
      triggerToast("Golden Cookie: Lucky!", `Gained ${Math.floor(bonus).toLocaleString()} cookies!`);
    } else if (rand < 0.70) {
      // Frenzy: 7x CPS for 77s
      const newBuff: ActiveBuff = {
        id: `frenzy_${Date.now()}`,
        name: "Frenzy! (7x CPS)",
        type: 'cps_multiplier',
        multiplier: 7,
        duration: 77,
        maxDuration: 77,
        color: "text-rose-400 font-extrabold text-shadow-glow"
      };
      setActiveBuffs((prev) => [...prev.filter(b => b.name !== "Frenzy! (7x CPS)"), newBuff]);
      triggerToast("Golden Cookie: Frenzy!", "CPS multiplied by 7 for 77 seconds!");
    } else {
      // Click Frenzy: 777x Clicks for 13s
      const newBuff: ActiveBuff = {
        id: `click_frenzy_${Date.now()}`,
        name: "Click Frenzy! (777x Click)",
        type: 'click_multiplier',
        multiplier: 777,
        duration: 13,
        maxDuration: 13,
        color: "text-amber-400 font-extrabold text-shadow-glow"
      };
      setActiveBuffs((prev) => [...prev.filter(b => b.name !== "Click Frenzy! (777x Click)"), newBuff]);
      triggerToast("Golden Cookie: Click Frenzy!", "Click power multiplied by 777 for 13 seconds!");
    }
  };

  // Run Real-Time ticks & state logic
  useEffect(() => {
    if (!isMounted) return;

    let subSecondTicks = 0;
    let goldenCookieCountdown = Math.floor(Math.random() * 45) + 45; // 45-90 seconds spawn rate

    const mainInterval = setInterval(() => {
      subSecondTicks += 1;
      
      const { 
        cookies: curCookies, 
        buildings: curBuildings, 
        upgrades: curUpgrades, 
        achievements: curAchievements, 
        stats: curStats, 
        activeBuffs: curBuffs,
        goldenCookieActive: isGoldenActive
      } = stateRef.current;

      // 1. Calculate and distribute CPS (100ms slice)
      const currentCps = getCalculatedCps(curBuildings, curUpgrades, curBuffs);
      const addedCookies = currentCps / 10;
      
      if (addedCookies > 0) {
        setCookies((c) => c + addedCookies);
        setStats((s) => ({
          ...s,
          totalCookiesEarned: s.totalCookiesEarned + addedCookies
        }));
      }

      // 2. Decrement Buff durations
      if (curBuffs.length > 0) {
        setActiveBuffs((buffs) => {
          return buffs
            .map((b) => ({ ...b, duration: Math.max(0, b.duration - 0.1) }))
            .filter((b) => b.duration > 0);
        });
      }

      // 3. Second-level tick loops
      if (subSecondTicks >= 10) {
        subSecondTicks = 0;

        // Increment total playtime
        setStats((prev) => ({
          ...prev,
          timePlayed: prev.timePlayed + 1,
        }));

        // Golden cookie countdown
        if (!isGoldenActive) {
          goldenCookieCountdown -= 1;
          if (goldenCookieCountdown <= 0) {
            spawnGoldenCookie();
            goldenCookieCountdown = Math.floor(Math.random() * 45) + 45; // Reset countdown
          }
        }

        // Autosave every 10 seconds
        if (stateRef.current.stats.timePlayed % 10 === 0) {
          saveGame();
        }
      }
    }, 100);

    return () => clearInterval(mainInterval);
  }, [isMounted]);

  // Handle unlocks (upgrades and achievements) whenever dependencies change
  useEffect(() => {
    if (!isMounted) return;

    // A. Check upgrades availability unlocks
    setUpgrades((prevUpgrades) => {
      const { stats: s, buildings: b } = stateRef.current;
      return prevUpgrades.map((u) => {
        if (u.unlocked) return u;

        let shouldUnlock = false;
        if (u.id === 'up_click_1' && s.totalCookiesEarned >= 50) shouldUnlock = true;
        if (u.id === 'up_cursor_1' && (b.find(x => x.id === 'cursor')?.count || 0) >= 1) shouldUnlock = true;
        if (u.id === 'up_grandma_1' && (b.find(x => x.id === 'grandma')?.count || 0) >= 1) shouldUnlock = true;
        if (u.id === 'up_click_cps' && s.cookieClicks >= 100) shouldUnlock = true;
        if (u.id === 'up_farm_1' && (b.find(x => x.id === 'farm')?.count || 0) >= 1) shouldUnlock = true;
        if (u.id === 'up_mine_1' && (b.find(x => x.id === 'mine')?.count || 0) >= 1) shouldUnlock = true;
        if (u.id === 'up_factory_1' && (b.find(x => x.id === 'factory')?.count || 0) >= 1) shouldUnlock = true;
        if (u.id === 'up_bank_1' && (b.find(x => x.id === 'bank')?.count || 0) >= 1) shouldUnlock = true;

        if (shouldUnlock) {
          triggerToast("Upgrade Unlocked!", `"${u.name}" is now available in the store shelf.`);
        }
        return shouldUnlock ? { ...u, unlocked: true } : u;
      });
    });

    // B. Check achievements unlock status
    setAchievements((prevAchievements) => {
      const { stats: s, buildings: b } = stateRef.current;
      const currentCps = getCalculatedCps(b, stateRef.current.upgrades, stateRef.current.activeBuffs);

      return prevAchievements.map((ach) => {
        if (ach.unlocked) return ach;

        let shouldUnlock = false;
        if (ach.type === 'clicks' && s.cookieClicks >= ach.threshold) shouldUnlock = true;
        if (ach.type === 'cookies' && s.totalCookiesEarned >= ach.threshold) shouldUnlock = true;
        if (ach.type === 'cps' && currentCps >= ach.threshold) shouldUnlock = true;
        if (ach.type === 'building') {
          const count = b.find((x) => x.id === ach.targetId)?.count || 0;
          if (count >= ach.threshold) shouldUnlock = true;
        }

        if (shouldUnlock) {
          triggerToast(`Achievement Unlocked: ${ach.name}!`, ach.description);
          sound.playAchievement();
        }
        return shouldUnlock ? { ...ach, unlocked: true } : ach;
      });
    });

  }, [cookies, buildings, stats.cookieClicks]);

  if (!isMounted) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-zinc-950 text-amber-500 font-black text-xl">
        Loading Bakery...
      </div>
    );
  }

  // Calculate live indicators for components
  const liveCps = getCalculatedCps(buildings, upgrades, activeBuffs);
  const liveClickPower = getCalculatedClickPower(buildings, upgrades, activeBuffs);

  return (
    <main className="h-screen w-screen flex flex-col md:flex-row bg-zinc-950 text-zinc-100 overflow-hidden relative font-sans">
      {/* Column 1: The Big Clicker */}
      <section className="w-full md:w-[35%] h-[45%] md:h-full border-b md:border-b-0 md:border-r border-zinc-900 bg-zinc-950 flex-shrink-0">
        <BigCookie
          cookies={cookies}
          cps={liveCps}
          clickPower={liveClickPower}
          onCookieClick={handleCookieClick}
          activeBuffs={activeBuffs}
          bakeryName={bakeryName}
          setBakeryName={setBakeryName}
        />
      </section>

      {/* Column 2: Stats, Achievements & Upgrades */}
      <section className="w-full md:w-[40%] h-[30%] md:h-full border-b md:border-b-0 md:border-r border-zinc-900 bg-zinc-950/80 flex-shrink-0 flex flex-col">
        <StatsPanel
          cookies={cookies}
          upgrades={upgrades}
          achievements={achievements}
          stats={stats}
          onBuyUpgrade={handleBuyUpgrade}
          onSaveGame={saveGame}
          onResetGame={resetGame}
        />
      </section>

      {/* Column 3: The Store */}
      <section className="w-full md:w-[25%] h-[25%] md:h-full flex-grow flex flex-col min-w-[280px]">
        <Store
          cookies={cookies}
          buildings={buildings}
          onBuyBuilding={handleBuyBuilding}
          cps={liveCps}
        />
      </section>

      {/* Spawns Floating Golden Cookie */}
      {goldenCookieActive && (
        <GoldenCookie
          onGoldenClick={handleGoldenCookieClick}
          onExpire={() => setGoldenCookieActive(false)}
        />
      )}

      {/* Achievement / Info Toasts popups */}
      <div className="fixed bottom-6 left-6 z-50 flex flex-col gap-3 max-w-[320px] pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex flex-col bg-zinc-900 border-2 border-amber-500/50 rounded-xl p-3.5 shadow-2xl pointer-events-auto backdrop-blur-md animate-[toast-slide-in_4.5s_ease-in-out_forwards] border-l-4 border-l-amber-500"
          >
            <h4 className="text-xs font-black text-amber-500 uppercase tracking-widest leading-none">
              {toast.title}
            </h4>
            <p className="text-xs text-zinc-300 font-bold mt-1.5 leading-snug">
              {toast.text}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
