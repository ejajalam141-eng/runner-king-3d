// RUNNER KING 3D - Complete Game Data Catalog
window.RKData = (function () {
  const CHARACTERS = [
    { id: 'king', name: 'Runner King', title: 'Royal Champ', skin: 0xffcc80, hair: 0x3e2723, jacket: 0xff3d00, trim: 0xffd54f, pants: 0x1565c0, shoe: 0xffffff, pack: 0x00e5ff, hat: 'crown', anim: 'hero', price: 0, currency: 'coins', desc: 'Original crowned street legend' },
    { id: 'nova', name: 'Nova Blaze', title: 'Speed Striker', skin: 0xf1c27d, hair: 0x212121, jacket: 0xe91e63, trim: 0xffffff, pants: 0x263238, shoe: 0xff4081, pack: 0xffd54f, hat: 'cap', anim: 'bounce', price: 350, currency: 'coins', desc: 'Fastest sprinter in Metro City' },
    { id: 'zen', name: 'Zen Bolt', title: 'Turbo Ninja', skin: 0xe0ac69, hair: 0x111111, jacket: 0x00897b, trim: 0x64ffda, pants: 0x1b5e20, shoe: 0x00e676, pack: 0x263238, hat: 'headband', anim: 'lean', price: 500, currency: 'coins', desc: 'Silent leaps over every rail' },
    { id: 'rex', name: 'Turbo Rex', title: 'Street Heavy', skin: 0xc68642, hair: 0x2e1a12, jacket: 0xff6f00, trim: 0x212121, pants: 0x37474f, shoe: 0xffab00, pack: 0xe65100, hat: 'beanie', anim: 'stomp', price: 650, currency: 'coins', desc: 'Unstoppable momentum runner' },
    { id: 'luna', name: 'Luna Sky', title: 'Star Hopper', skin: 0xffdbac, hair: 0x7b1fa2, jacket: 0x5c6bc0, trim: 0x80d8ff, pants: 0x311b92, shoe: 0xea80fc, pack: 0x80d8ff, hat: 'visor', anim: 'float', price: 800, currency: 'coins', desc: 'Loves high train roof jumps' },
    { id: 'ace', name: 'Ace Viper', title: 'Rail Pro', skin: 0xd2996c, hair: 0x4e342e, jacket: 0x2e7d32, trim: 0xc8e6c9, pants: 0x1b5e20, shoe: 0xffffff, pack: 0xffeb3b, hat: 'cap', anim: 'hero', price: 950, currency: 'coins', desc: 'Master of tight lane switches' },
    { id: 'kira', name: 'Kira Flash', title: 'Neon Racer', skin: 0xf5cba7, hair: 0x00bcd4, jacket: 0x00acc1, trim: 0xffea00, pants: 0x004d40, shoe: 0x18ffff, pack: 0xff4081, hat: 'visor', anim: 'bounce', price: 1100, currency: 'coins', desc: 'Shines brightest in Night City' },
    { id: 'max', name: 'Max Steel', title: 'Iron Guard', skin: 0xb97d4b, hair: 0x1a1a1a, jacket: 0x455a64, trim: 0xff7043, pants: 0x263238, shoe: 0x90a4ae, pack: 0xff7043, hat: 'helmet', anim: 'stomp', price: 1300, currency: 'coins', desc: 'Built tough for rail chases' },
    { id: 'maya', name: 'Maya Sun', title: 'Desert Runner', skin: 0xd8a16b, hair: 0x3e2723, jacket: 0xffb300, trim: 0xfff8e1, pants: 0x6d4c41, shoe: 0xffd54f, pack: 0x00897b, hat: 'bandana', anim: 'lean', price: 1500, currency: 'coins', desc: 'Thrives in blazing canyon heat' },
    { id: 'leo', name: 'Leo Drift', title: 'Parkour Kid', skin: 0xffcc99, hair: 0xd84315, jacket: 0x1e88e5, trim: 0xffeb3b, pants: 0x0d47a1, shoe: 0xff5252, pack: 0xffffff, hat: 'cap', anim: 'bounce', price: 1800, currency: 'coins', desc: 'Flips off every train ramp' },
    { id: 'aria', name: 'Aria Frost', title: 'Ice Queen', skin: 0xffe0bd, hair: 0x80deea, jacket: 0x0288d1, trim: 0xe1f5fe, pants: 0x01579b, shoe: 0xb3e5fc, pack: 0xffffff, hat: 'crown', anim: 'float', price: 25, currency: 'diamonds', desc: 'Cool speed in snowy tunnels' },
    { id: 'ryo', name: 'Ryo Shadow', title: 'Night Ghost', skin: 0xe5b887, hair: 0x0d0d0d, jacket: 0x212121, trim: 0xff1744, pants: 0x111111, shoe: 0xff1744, pack: 0xd50000, hat: 'headband', anim: 'lean', price: 30, currency: 'diamonds', desc: 'Invisible to slow police chases' },
    { id: 'zara', name: 'Zara Gold', title: 'Royal Diva', skin: 0xbd804d, hair: 0x1b1b1b, jacket: 0xfbc02d, trim: 0xffffff, pants: 0x4a148c, shoe: 0xffd54f, pack: 0xea80fc, hat: 'crown', anim: 'hero', price: 35, currency: 'diamonds', desc: 'Attracts every coin in sight' },
    { id: 'kai', name: 'Kai Storm', title: 'Thunder Kid', skin: 0xf1c27d, hair: 0x1565c0, jacket: 0x3949ab, trim: 0xffea00, pants: 0x1a237e, shoe: 0x40c4ff, pack: 0xffea00, hat: 'helmet', anim: 'bounce', price: 40, currency: 'diamonds', desc: 'Electric energy on every jump' },
    { id: 'viva', name: 'Viva Pop', title: 'Candy Star', skin: 0xffdbac, hair: 0xff4081, jacket: 0xec407a, trim: 0xfff59d, pants: 0x7b1fa2, shoe: 0x69f0ae, pack: 0x00e5ff, hat: 'beanie', anim: 'float', price: 45, currency: 'diamonds', desc: 'Pure arcade joy and color' },
    { id: 'omar', name: 'Omar Jet', title: 'Express Pilot', skin: 0xc68642, hair: 0x212121, jacket: 0x00695c, trim: 0xffd54f, pants: 0x263238, shoe: 0xffffff, pack: 0xff5722, hat: 'helmet', anim: 'hero', price: 50, currency: 'diamonds', desc: 'Born for high-speed tracks' },
    { id: 'sana', name: 'Sana Beat', title: 'DJ Runner', skin: 0xdba67b, hair: 0x4a148c, jacket: 0x8e24aa, trim: 0x00e5ff, pants: 0x311b92, shoe: 0xff4081, pack: 0x00e5ff, hat: 'visor', anim: 'bounce', price: 55, currency: 'diamonds', desc: 'Moves to the city synth beat' },
    { id: 'thor', name: 'Vikram Fury', title: 'Thunder King', skin: 0xb57a4a, hair: 0x1c1c1c, jacket: 0xb71c1c, trim: 0xffd54f, pants: 0x212121, shoe: 0xffab00, pack: 0xffd54f, hat: 'crown', anim: 'stomp', price: 65, currency: 'diamonds', desc: 'Fearless champion of railways' },
    { id: 'neha', name: 'Neha Spark', title: 'Cyber Dash', skin: 0xe6b88a, hair: 0x00e676, jacket: 0x00bfa5, trim: 0xffea00, pants: 0x102027, shoe: 0x00e5ff, pack: 0x76ff03, hat: 'visor', anim: 'lean', price: 75, currency: 'diamonds', desc: 'Future-ready cyber athlete' },
    { id: 'titan', name: 'Gold Titan', title: 'Legend 20', skin: 0xd4a373, hair: 0xffd54f, jacket: 0xffd54f, trim: 0xff3d00, pants: 0x212121, shoe: 0xffd54f, pack: 0xff3d00, hat: 'crown', anim: 'hero', price: 100, currency: 'diamonds', desc: 'Ultimate golden runner legend' }
  ];

  const HOVERBOARDS = [
    { id: 'classic', name: 'King Board', color: 0xff3d00, accent: 0xffd54f, glow: 0x00e5ff, price: 0, currency: 'coins', desc: 'Standard crash shield board' },
    { id: 'aqua', name: 'Aqua Wave', color: 0x00acc1, accent: 0xe0f7fa, glow: 0x18ffff, price: 400, currency: 'coins', desc: 'Smooth gliding ocean deck' },
    { id: 'flame', name: 'Blaze Jet', color: 0xd84315, accent: 0xffea00, glow: 0xff9100, price: 750, currency: 'coins', desc: 'Fiery trail over the rails' },
    { id: 'emerald', name: 'Volt Green', color: 0x2e7d32, accent: 0x76ff03, glow: 0x00e676, price: 1000, currency: 'coins', desc: 'Turbo energy hoverdeck' },
    { id: 'cyber', name: 'Cyber Neon', color: 0x311b92, accent: 0xea80fc, glow: 0x00e5ff, price: 25, currency: 'diamonds', desc: 'Futuristic neon shield board' },
    { id: 'frost', name: 'Frost Glider', color: 0x0288d1, accent: 0xffffff, glow: 0x80d8ff, price: 35, currency: 'diamonds', desc: 'Glides cool through any storm' },
    { id: 'gold', name: 'Royal Gold', color: 0xffd54f, accent: 0xffffff, glow: 0xffab00, price: 50, currency: 'diamonds', desc: 'Pure luxury on the tracks' },
    { id: 'shadow', name: 'Shadow Wing', color: 0x212121, accent: 0xff1744, glow: 0xff5252, price: 65, currency: 'diamonds', desc: 'Stealth night runner deck' }
  ];

  const TRAIN_MODELS = [
    { id: 'metro', name: 'Metro Express', coachLen: 10.5, stripeColor: 0xffd54f, roofColor: 0xeceff1, price: 0, currency: 'coins', desc: 'Classic city commuter train' },
    { id: 'bullet', name: 'Bullet Hyper', coachLen: 11.4, stripeColor: 0x00e5ff, roofColor: 0xffffff, price: 600, currency: 'coins', desc: 'Sleek high-speed rail car' },
    { id: 'cargo', name: 'Heavy Cargo', coachLen: 10.8, stripeColor: 0xff9800, roofColor: 0x90a4ae, price: 900, currency: 'coins', desc: 'Industrial freight express' },
    { id: 'royal', name: 'Royal Palace', coachLen: 11.0, stripeColor: 0xffd54f, roofColor: 0xfff8e1, price: 30, currency: 'diamonds', desc: 'Luxury golden express train' },
    { id: 'cyber', name: 'Cyber Neo', coachLen: 10.8, stripeColor: 0xea80fc, roofColor: 0x263238, price: 45, currency: 'diamonds', desc: 'Glowing futuristic rail line' },
    { id: 'arctic', name: 'Arctic Ice', coachLen: 10.6, stripeColor: 0x80d8ff, roofColor: 0xe1f5fe, price: 50, currency: 'diamonds', desc: 'Built for snowy mountain rails' }
  ];

  const TRAIN_PAINTS = [
    { id: 'default', name: 'Rainbow Mix', colors: [0xe53935, 0x1e88e5, 0x43a047, 0xfb8c00, 0x8e24aa, 0x00acc1], price: 0, currency: 'coins' },
    { id: 'crimson', name: 'Crimson Rush', colors: [0xe53935, 0xc62828, 0xff5252], price: 300, currency: 'coins' },
    { id: 'cobalt', name: 'Cobalt Blue', colors: [0x1e88e5, 0x0d47a1, 0x42a5f5], price: 300, currency: 'coins' },
    { id: 'emerald', name: 'Emerald City', colors: [0x43a047, 0x1b5e20, 0x66bb6a], price: 350, currency: 'coins' },
    { id: 'sunset', name: 'Sunset Flame', colors: [0xfb8c00, 0xe65100, 0xffb300], price: 400, currency: 'coins' },
    { id: 'royal', name: 'Royal Purple', colors: [0x8e24aa, 0x4a148c, 0xab47bc], price: 15, currency: 'diamonds' },
    { id: 'gold', name: 'Solid Gold', colors: [0xffd54f, 0xffb300, 0xffe082], price: 25, currency: 'diamonds' },
    { id: 'stealth', name: 'Stealth Black', colors: [0x263238, 0x37474f, 0x455a64], price: 30, currency: 'diamonds' }
  ];

  const EVENTS = [
    { id: 'city', type: 'Daily', name: 'Metro City Rush', sky: 0x64b5f6, fog: 0x90caf9, sun: 0xfff59d, bed: 0x78909c, speedMult: 1.0, rewardCoins: 250, rewardDiamonds: 3, goal: 'Run 400m', targetDist: 400, desc: 'Classic bright city chase' },
    { id: 'sunset', type: 'Daily', name: 'Sunset Express', sky: 0xff8a65, fog: 0xffab91, sun: 0xffd54f, bed: 0x6d4c41, speedMult: 1.08, rewardCoins: 350, rewardDiamonds: 5, goal: 'Run 600m', targetDist: 600, desc: 'Golden hour high-speed run' },
    { id: 'night', type: 'Daily', name: 'Neon Night Chase', sky: 0x10203a, fog: 0x1a2c4f, sun: 0x80d8ff, bed: 0x37474f, speedMult: 1.12, rewardCoins: 450, rewardDiamonds: 6, goal: 'Run 700m', targetDist: 700, desc: 'Midnight city lights & sirens' },
    { id: 'snow', type: 'Weekly', name: 'Snowy Alps Rail', sky: 0xb3e5fc, fog: 0xe1f5fe, sun: 0xffffff, bed: 0xcfd8dc, speedMult: 1.05, rewardCoins: 550, rewardDiamonds: 8, goal: 'Run 800m', targetDist: 800, desc: 'Icy bright mountain tracks' },
    { id: 'desert', type: 'Weekly', name: 'Desert Canyon', sky: 0xffcc80, fog: 0xffe0b2, sun: 0xfff176, bed: 0xa1887f, speedMult: 1.15, rewardCoins: 650, rewardDiamonds: 10, goal: 'Run 900m', targetDist: 900, desc: 'Blazing sandstorm express' },
    { id: 'cyber', type: 'Weekly', name: 'Cyber Metro', sky: 0x1a0033, fog: 0x311b92, sun: 0xea80fc, bed: 0x263238, speedMult: 1.2, rewardCoins: 800, rewardDiamonds: 12, goal: 'Run 1000m', targetDist: 1000, desc: 'Future synthwave rail speed' },
    { id: 'candy', type: 'Special', name: 'Candy Land Dash', sky: 0xf8bbd0, fog: 0xfce4ec, sun: 0xfff59d, bed: 0xce93d8, speedMult: 1.06, rewardCoins: 700, rewardDiamonds: 10, goal: 'Run 750m', targetDist: 750, desc: 'Sweet colorful dream track' },
    { id: 'temple', type: 'Special', name: 'Golden Temple', sky: 0xffe082, fog: 0xfff8e1, sun: 0xffd54f, bed: 0x8d6e63, speedMult: 1.18, rewardCoins: 950, rewardDiamonds: 15, goal: 'Run 1100m', targetDist: 1100, desc: 'Royal treasure coin frenzy' },
    { id: 'harbor', type: 'Special', name: 'Rainy Harbor', sky: 0x455a64, fog: 0x607d8b, sun: 0xb0bec5, bed: 0x37474f, speedMult: 1.12, rewardCoins: 850, rewardDiamonds: 12, goal: 'Run 950m', targetDist: 950, desc: 'Stormy coastal train chase' },
    { id: 'volcano', type: 'Special', name: 'Volcanic Track', sky: 0x4e1616, fog: 0xbf360c, sun: 0xffab00, bed: 0x3e2723, speedMult: 1.25, rewardCoins: 1200, rewardDiamonds: 20, goal: 'Run 1200m', targetDist: 1200, desc: 'Extreme molten speed challenge' }
  ];

  const MISSIONS = [
    { id: 'm_coins_50', title: 'Coin Starter', desc: 'Collect 50 coins total', key: 'totalCoins', target: 50, rewardCoins: 200, rewardDiamonds: 2 },
    { id: 'm_dist_500', title: 'City Sprinter', desc: 'Run 500m total', key: 'totalDist', target: 500, rewardCoins: 300, rewardDiamonds: 3 },
    { id: 'm_runs_3', title: 'Daily Commuter', desc: 'Play 3 runs', key: 'totalRuns', target: 3, rewardCoins: 250, rewardDiamonds: 4 },
    { id: 'm_dia_5', title: 'Diamond Hunter', desc: 'Collect 5 diamonds total', key: 'totalDiamonds', target: 5, rewardCoins: 400, rewardDiamonds: 8 },
    { id: 'm_coins_300', title: 'Gold Collector', desc: 'Collect 300 coins total', key: 'totalCoins', target: 300, rewardCoins: 600, rewardDiamonds: 10 },
    { id: 'm_dist_2500', title: 'Marathon King', desc: 'Run 2,500m total', key: 'totalDist', target: 2500, rewardCoins: 900, rewardDiamonds: 15 }
  ];

  const ACHIEVEMENTS = [
    { id: 'a_first_run', title: 'First Escape', desc: 'Complete your first run', key: 'totalRuns', target: 1, rewardDiamonds: 5 },
    { id: 'a_best_1000', title: '1K Club', desc: 'Reach 1,000 best score', key: 'bestScore', target: 1000, rewardDiamonds: 10 },
    { id: 'a_best_5000', title: '5K Master', desc: 'Reach 5,000 best score', key: 'bestScore', target: 5000, rewardDiamonds: 20 },
    { id: 'a_chars_3', title: 'Crew Builder', desc: 'Unlock 3 characters', key: 'unlockedChars', target: 3, rewardDiamonds: 15 },
    { id: 'a_boards_2', title: 'Board Collector', desc: 'Unlock 2 hoverboards', key: 'unlockedBoards', target: 2, rewardDiamonds: 12 },
    { id: 'a_dia_25', title: 'Crystal Legend', desc: 'Collect 25 diamonds total', key: 'totalDiamonds', target: 25, rewardDiamonds: 25 }
  ];

  const DAILY_REWARDS = [
    { day: 1, label: 'Day 1', coins: 200, diamonds: 2 },
    { day: 2, label: 'Day 2', coins: 350, diamonds: 3 },
    { day: 3, label: 'Day 3', coins: 500, diamonds: 5 },
    { day: 4, label: 'Day 4', coins: 650, diamonds: 8 },
    { day: 5, label: 'Day 5', coins: 800, diamonds: 10 },
    { day: 6, label: 'Day 6', coins: 1000, diamonds: 15 },
    { day: 7, label: 'Day 7', coins: 2000, diamonds: 25 }
  ];

  const DEFAULT_LEADERBOARD = [
    { name: 'KingVikram', score: 24500 },
    { name: 'SpeedMaya', score: 18200 },
    { name: 'TurboRohan', score: 14100 },
    { name: 'NeonZara', score: 9800 },
    { name: 'MetroKai', score: 6200 }
  ];

  return {
    CHARACTERS,
    HOVERBOARDS,
    TRAIN_MODELS,
    TRAIN_PAINTS,
    EVENTS,
    MISSIONS,
    ACHIEVEMENTS,
    DAILY_REWARDS,
    DEFAULT_LEADERBOARD
  };
})();
