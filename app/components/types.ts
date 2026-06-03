export interface Building {
  id: string;
  name: string;
  baseCost: number;
  cost: number;
  count: number;
  baseCps: number;
  cps: number;
  description: string;
  icon: string;
}

export interface Upgrade {
  id: string;
  name: string;
  cost: number;
  description: string;
  purchased: boolean;
  unlocked: boolean;
  icon: string;
  buildingId?: string; // If targeting a specific building
  multiplier?: number; // e.g., 2 = double CPS
  clickPowerAdd?: number; // e.g., +1 click power
  clickPowerMult?: number; // e.g., click power +1% of CPS
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
  icon: string;
  type: 'clicks' | 'cookies' | 'building' | 'cps';
  threshold: number;
  targetId?: string; // target building id or 'any'
}

export interface ActiveBuff {
  id: string;
  name: string;
  type: 'cps_multiplier' | 'click_multiplier';
  multiplier: number;
  duration: number; // in seconds
  maxDuration: number;
  color: string;
}

export interface GameStats {
  totalCookiesEarned: number;
  totalClicks: number;
  cookieClicks: number;
  goldenCookiesClicked: number;
  timePlayed: number; // in seconds
}
