import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Coins,
  FlaskConical,
  Lock,
  Pause,
  Play,
  Settings,
  Sparkles,
  Store,
  Waves,
  X,
} from 'lucide-react';
import { FishInspector } from './components/FishInspector';
import { FishpediaPanel } from './components/FishpediaPanel';
import { HubButton } from './components/HubButton';
import { SettingsModal } from './components/SettingsModal';
import { SuppliesLabPanel } from './components/SuppliesLabPanel';
import { TankCanvas } from './components/TankCanvas';
import type { AppSettings } from './config/appDefaults';
import {
  applyHormoneToFish,
  applyMedicineToZone,
  applyOfflineProgress,
  buyAerationUpgrade,
  buyDecoration,
  buyHeaterUpgrade,
  buyResearchUpgrade,
  buyStarterEgg,
  buySupplyItem,
  buyTank2Expansion,
  createInitialState,
  dropFood,
  moveFishZone,
  nextId,
  refreshTankWater,
  scoopDeadFish,
  setFishSellPrice,
  stepPhysics,
  stepSimulation,
  type SimEvent,
} from './game/simulation';
import { soundEngine } from './game/sound';
import {
  clearGameState,
  loadSavedState,
  loadSettings,
  saveGameState,
  saveSettings,
} from './game/storage';
import type {
  DecorationId,
  FloatingToast,
  FoodType,
  GameSpeed,
  GameState,
  MainViewTab,
  ResearchLevels,
  TankZone,
} from './game/types';

function loadInitialGame(settings: AppSettings): GameState {
  const saved = loadSavedState();
  if (!saved) return createInitialState(Date.now());
  const { state } = applyOfflineProgress(saved, Date.now(), settings.offlineProgressEnabled);
  return state;
}

export const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const loaded = loadSettings();
    soundEngine.setEnabled(loaded.soundEnabled);
    return loaded;
  });

  const [gameState, setGameState] = useState<GameState>(() => loadInitialGame(settings));
  const stateRef = useRef<GameState>(gameState);
  stateRef.current = gameState;

  const [activeTab, setActiveTab] = useState<MainViewTab>('tank1');
  const [lastMainTank, setLastMainTank] = useState<'tank1' | 'tank2'>('tank1');
  const [selectedFishId, setSelectedFishId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toasts, setToasts] = useState<FloatingToast[]>([]);

  const settingsOpenRef = useRef(settingsOpen);
  settingsOpenRef.current = settingsOpen;

  const pushToastsFromEvents = useCallback((events: SimEvent[]) => {
    if (events.length === 0) return;
    const now = Date.now();
    const created: FloatingToast[] = events.map((ev) => ({
      id: nextId('toast'),
      eventType: ev.type,
      zone: ev.zone,
      x: ev.x,
      y: ev.y,
      text: ev.text,
      color: ev.color,
      createdAt: now,
    }));

    for (const ev of events) {
      if (ev.type === 'sale') soundEngine.playCoin();
      else if (ev.type === 'magic') soundEngine.playMagicFanfare();
      else if (ev.type === 'breed' || ev.type === 'hatch') soundEngine.playBreed();
      else if (ev.type === 'eat') soundEngine.playBubble();
    }

    setToasts((prev) => [...prev.slice(-14), ...created]);
  }, []);

  const showBanner = useCallback((msg: string) => {
    setGameState((prev) => ({ ...prev, bannerMessage: msg }));
  }, []);

  // Expire floating toasts cleanly
  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = window.setInterval(() => {
      const cutoff = Date.now() - 2100;
      setToasts((prev) => prev.filter((t) => t.createdAt > cutoff));
    }, 350);
    return () => window.clearInterval(timer);
  }, [toasts.length]);

  // 60fps smooth fish physics loop (pauses automatically when app is hidden/backgrounded)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    const onVisibility = () => {
      if (!document.hidden) {
        lastTs = performance.now();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    const tick = (now: number) => {
      if (!document.hidden && !settingsOpenRef.current) {
        const dt = Math.min(0.06, (now - lastTs) / 1000);
        lastTs = now;
        const physicsEvents = stepPhysics(stateRef.current, dt);
        if (physicsEvents.length > 0) {
          pushToastsFromEvents(physicsEvents);
        }
      } else {
        lastTs = now;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.cancelAnimationFrame(rafId);
    };
  }, [pushToastsFromEvents]);

  // 1Hz core simulation tick (only runs while player is actively in the game & unpaused)
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.hidden || settingsOpenRef.current) return;
      const curr = stateRef.current;
      if (curr.speed === 0) return;
      const { state: nextState, events } = stepSimulation(curr, 1 * curr.speed);
      nextState.lastActiveTimestamp = Date.now();
      stateRef.current = nextState;
      setGameState(nextState);
      if (events.length > 0) {
        pushToastsFromEvents(events);
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [pushToastsFromEvents]);

  // Autosave every 4 seconds + on visibilitychange/pagehide
  useEffect(() => {
    const persist = () => {
      saveGameState({ ...stateRef.current, lastActiveTimestamp: Date.now() });
    };
    const interval = window.setInterval(persist, 4000);
    const onHide = () => persist();
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  const handleUpdateSettings = (next: AppSettings) => {
    soundEngine.setEnabled(next.soundEnabled);
    setSettings(next);
    saveSettings(next);
  };

  const handleSetSpeed = (speed: GameSpeed) => {
    soundEngine.playClick();
    setGameState((prev) => {
      const next = { ...prev, speed };
      stateRef.current = next;
      return next;
    });
  };

  const handleSelectTab = (tab: MainViewTab) => {
    soundEngine.playClick();
    if (tab === 'tank2' && !gameState.hardware.tank2Unlocked) {
      showBanner('Unlock Main Tank 2 in Supplies & Lab → Tanks & Deco ($350)!');
      setActiveTab('lab');
      return;
    }
    if (tab === 'tank1' || tab === 'tank2') {
      setLastMainTank(tab);
    }
    setActiveTab(tab);
  };

  const handleDropFood = (zone: 'tank1' | 'tank2' | 'iso' | 'sell', x: number, y: number) => {
    soundEngine.playPlop();
    const res = dropFood(stateRef.current, zone, x, y);
    if (res.ok) {
      stateRef.current = res.state;
      setGameState(res.state);
    }
  };

  const handleSelectFoodType = (type: FoodType) => {
    soundEngine.playClick();
    setGameState((prev) => {
      const next = { ...prev, activeFood: type };
      stateRef.current = next;
      return next;
    });
  };

  const handleMoveFishZone = (fishId: string, targetZone: TankZone) => {
    const res = moveFishZone(stateRef.current, fishId, targetZone, lastMainTank);
    if (!res.ok) {
      soundEngine.playError();
      if (res.message) showBanner(res.message);
      return;
    }
    soundEngine.playSplash();
    stateRef.current = res.state;
    setGameState(res.state);
    if (res.events.length > 0) {
      pushToastsFromEvents(res.events);
    }
  };

  const handleSetSellPrice = (fishId: string, price: number) => {
    soundEngine.playClick();
    const next = setFishSellPrice(stateRef.current, fishId, price);
    stateRef.current = next;
    setGameState(next);
  };

  const handleScoopDead = (fishId: string) => {
    soundEngine.playSplash();
    const next = scoopDeadFish(stateRef.current, fishId);
    stateRef.current = next;
    setGameState(next);
    if (selectedFishId === fishId) setSelectedFishId(null);
  };

  const handleCleanWater = (tankKey: 'tank1' | 'tank2' | 'sell') => {
    soundEngine.playBubble();
    const next = refreshTankWater(stateRef.current, tankKey);
    stateRef.current = next;
    setGameState(next);
    pushToastsFromEvents([
      {
        type: 'info',
        zone: tankKey,
        x: 0.5,
        y: 0.3,
        text: 'Water Refreshed 100%!',
        color: '#80deea',
      },
    ]);
  };

  const handleUseMedicine = (med: 'ichMed' | 'fungalMed' | 'bioCure', zone: TankZone) => {
    const res = applyMedicineToZone(stateRef.current, med, zone);
    if (!res.ok) {
      soundEngine.playError();
      showBanner(res.message);
      return;
    }
    soundEngine.playBreed();
    stateRef.current = res.state;
    setGameState(res.state);
    showBanner(res.message);
  };

  const handleUseHormone = (hormone: 'growthHormone' | 'fertilityDrops', fishId: string) => {
    const res = applyHormoneToFish(stateRef.current, hormone, fishId);
    if (!res.ok) {
      soundEngine.playError();
      showBanner(res.message);
      return;
    }
    soundEngine.playBreed();
    stateRef.current = res.state;
    setGameState(res.state);
    showBanner(res.message);
  };

  const runShopAction = (res: { state: GameState; ok: boolean; message: string }) => {
    if (!res.ok) {
      soundEngine.playError();
      showBanner(res.message);
      return;
    }
    soundEngine.playCoin();
    const next = { ...res.state, bannerMessage: res.message };
    stateRef.current = next;
    setGameState(next);
  };

  const handleImportState = (imported: GameState) => {
    soundEngine.playMagicFanfare();
    const next = { ...imported, lastActiveTimestamp: Date.now() };
    stateRef.current = next;
    setGameState(next);
    saveGameState(next);
  };

  const handleResetGame = () => {
    soundEngine.playSplash();
    clearGameState();
    const fresh = createInitialState(Date.now());
    stateRef.current = fresh;
    setGameState(fresh);
    setSelectedFishId(null);
    setActiveTab('tank1');
  };

  const selectedFish = selectedFishId
    ? gameState.fish.find((f) => f.id === selectedFishId) ?? null
    : null;

  const isTankView = activeTab === 'tank1' || activeTab === 'tank2' || activeTab === 'sell';
  const sellTankCount = gameState.fish.filter((f) => f.zone === 'sell' && !f.dead).length;

  return (
    <div className="app-shell">
      {/* Classic 2000s Aqua Top HUD */}
      <header className="top-hud">
        <div className="hud-left">
          <HubButton />
          <div className="brand-title">
            <Waves size={16} />
            <span>Pocket Reef</span>
          </div>
          <div className="coins-pill" aria-label="Coins">
            <Coins size={14} />
            <strong>${gameState.coins}</strong>
          </div>
        </div>

        <div className="hud-right">
          <div className="speed-group" role="group" aria-label="Simulation Speed">
            {([0, 1, 2, 4] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                className={`speed-btn ${gameState.speed === sp ? 'active' : ''}`}
                onClick={() => handleSetSpeed(sp)}
                aria-label={sp === 0 ? 'Pause simulation' : `${sp}x speed`}
                title={sp === 0 ? 'Pause' : `${sp}x Speed`}
              >
                {sp === 0 ? <Pause size={12} /> : sp === 1 ? <Play size={11} /> : `${sp}×`}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="magic-counter-btn"
            onClick={() => handleSelectTab('fishpedia')}
            title="Magic Fish Discovered"
          >
            <Sparkles size={13} />
            <span>{gameState.discoveredMagicFish.length}/7</span>
          </button>

          <button
            type="button"
            className="gear-btn"
            onClick={() => {
              soundEngine.playClick();
              setSettingsOpen(true);
            }}
            aria-label="Open Settings"
            title="Settings"
          >
            <Settings size={17} />
          </button>
        </div>
      </header>

      {/* Dismissible info / discovery banner */}
      {gameState.bannerMessage && (
        <div className="info-banner" role="status">
          <span>{gameState.bannerMessage}</span>
          <button
            type="button"
            className="banner-dismiss"
            onClick={() => setGameState((prev) => ({ ...prev, bannerMessage: null }))}
            aria-label="Dismiss message"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="main-stage">
        {isTankView && (
          <TankCanvas
            stateRef={stateRef}
            viewZone={activeTab}
            selectedFishId={selectedFishId}
            toasts={toasts}
            onSelectFish={setSelectedFishId}
            onDropFood={handleDropFood}
            onSelectFoodType={handleSelectFoodType}
            onMoveFishZone={handleMoveFishZone}
            onCleanWater={handleCleanWater}
            onUseMedicine={handleUseMedicine}
            onScoopDead={handleScoopDead}
          />
        )}

        {activeTab === 'lab' && (
          <SuppliesLabPanel
            state={gameState}
            onBuySupply={(id) => runShopAction(buySupplyItem(stateRef.current, id))}
            onBuyResearch={(track: keyof ResearchLevels) =>
              runShopAction(buyResearchUpgrade(stateRef.current, track))
            }
            onBuyAeration={() => runShopAction(buyAerationUpgrade(stateRef.current))}
            onBuyHeater={() => runShopAction(buyHeaterUpgrade(stateRef.current))}
            onBuyTank2={() => runShopAction(buyTank2Expansion(stateRef.current))}
            onBuyDecoration={(id: DecorationId) =>
              runShopAction(buyDecoration(stateRef.current, id))
            }
            onBuyStarterEgg={() => runShopAction(buyStarterEgg(stateRef.current))}
          />
        )}

        {activeTab === 'fishpedia' && <FishpediaPanel state={gameState} />}

        {/* Docked Fish Inspector when a fish is selected in tank view */}
        {isTankView && selectedFish && (
          <FishInspector
            fish={selectedFish}
            state={gameState}
            activeMainTank={lastMainTank}
            onClose={() => setSelectedFishId(null)}
            onMoveZone={handleMoveFishZone}
            onSetSellPrice={handleSetSellPrice}
            onUseHormone={handleUseHormone}
            onScoopDead={handleScoopDead}
          />
        )}
      </main>

      {/* Bottom Navigation Dock */}
      <nav className="bottom-dock" aria-label="Aquarium Views">
        <button
          type="button"
          className={`dock-btn ${activeTab === 'tank1' ? 'active' : ''}`}
          onClick={() => handleSelectTab('tank1')}
        >
          <Waves size={16} />
          <span>Tank 1</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${activeTab === 'tank2' ? 'active' : ''} ${
            !gameState.hardware.tank2Unlocked ? 'locked' : ''
          }`}
          onClick={() => handleSelectTab('tank2')}
        >
          {gameState.hardware.tank2Unlocked ? <Waves size={16} /> : <Lock size={15} />}
          <span>Tank 2</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${activeTab === 'sell' ? 'active' : ''}`}
          onClick={() => handleSelectTab('sell')}
        >
          <Store size={16} />
          <span>Sell Shop{sellTankCount > 0 ? ` (${sellTankCount})` : ''}</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${activeTab === 'lab' ? 'active' : ''}`}
          onClick={() => handleSelectTab('lab')}
        >
          <FlaskConical size={16} />
          <span>Lab &amp; Shop</span>
        </button>

        <button
          type="button"
          className={`dock-btn ${activeTab === 'fishpedia' ? 'active' : ''}`}
          onClick={() => handleSelectTab('fishpedia')}
        >
          <BookOpen size={16} />
          <span>Fishpedia</span>
        </button>
      </nav>

      {/* Single-Tap Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        state={gameState}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onImportState={handleImportState}
        onResetGame={handleResetGame}
      />
    </div>
  );
};

export default App;
