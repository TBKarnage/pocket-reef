import React, { useState } from 'react';
import { Check, FlaskConical, Package, Sparkles, Wrench } from 'lucide-react';
import {
  AERATION_UPGRADES,
  DECORATIONS_LIST,
  HEATER_UPGRADES,
  RESEARCH_TRACKS,
  SUPPLY_ITEMS,
  TANK2_COST,
  getMaxSurvivableTier,
} from '../game/shopData';
import type { DecorationId, GameState, ResearchLevels } from '../game/types';
import { GameIcon } from './GameIcon';

interface SuppliesLabPanelProps {
  state: GameState;
  onBuySupply: (id: (typeof SUPPLY_ITEMS)[number]['id']) => void;
  onBuyResearch: (track: keyof ResearchLevels) => void;
  onBuyAeration: () => void;
  onBuyHeater: () => void;
  onBuyTank2: () => void;
  onBuyDecoration: (id: DecorationId) => void;
  onBuyStarterEgg: () => void;
}

export const SuppliesLabPanel: React.FC<SuppliesLabPanelProps> = ({
  state,
  onBuySupply,
  onBuyResearch,
  onBuyAeration,
  onBuyHeater,
  onBuyTank2,
  onBuyDecoration,
  onBuyStarterEgg,
}) => {
  const [subTab, setSubTab] = useState<'supplies' | 'research' | 'hardware'>('supplies');

  const livingCount = state.fish.filter((f) => !f.dead).length;
  const freeRescue = livingCount === 0 && state.eggs.length === 0 && state.coins < 25;

  const nextAeration = AERATION_UPGRADES.find((a) => a.level === state.hardware.aeration + 1);
  const nextHeater = HEATER_UPGRADES.find((h) => h.level === state.hardware.heater + 1);

  return (
    <div className="panel-shell">
      <div className="panel-header">
        <div>
          <h2>Aqua-Lab &amp; Supply Store</h2>
          <p>Upgrade habitat chemistry to keep rare Tier 4–7 species thriving.</p>
        </div>
        <div className="subtab-row" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'supplies'}
            className={`subtab-btn ${subTab === 'supplies' ? 'active' : ''}`}
            onClick={() => setSubTab('supplies')}
          >
            <Package size={14} /> Supplies
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'research'}
            className={`subtab-btn ${subTab === 'research' ? 'active' : ''}`}
            onClick={() => setSubTab('research')}
          >
            <FlaskConical size={14} /> Research
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'hardware'}
            className={`subtab-btn ${subTab === 'hardware' ? 'active' : ''}`}
            onClick={() => setSubTab('hardware')}
          >
            <Wrench size={14} /> Tanks &amp; Deco
          </button>
        </div>
      </div>

      <div className="panel-scroll">
        {subTab === 'supplies' && (
          <div className="shop-grid">
            {SUPPLY_ITEMS.map((item) => {
              const owned = state.supplies[item.id];
              const canAfford = state.coins >= item.price;
              return (
                <div key={item.id} className="shop-card">
                  <div className="shop-card-top">
                    <span className="shop-icon">
                      <GameIcon name={item.icon} size={24} />
                    </span>
                    <div className="shop-title-wrap">
                      <strong>{item.name}</strong>
                      <span className="owned-badge">Owned: {owned}</span>
                    </div>
                  </div>
                  <p>{item.description}</p>
                  <button
                    type="button"
                    className={`buy-btn ${canAfford ? '' : 'cant-afford'}`}
                    disabled={!canAfford}
                    onClick={() => onBuySupply(item.id)}
                  >
                    Buy {item.packSize > 1 ? `×${item.packSize}` : '1'} — ${item.price}
                  </button>
                </div>
              );
            })}

            <div className="shop-card accent">
              <div className="shop-card-top">
                <span className="shop-icon">
                  <GameIcon name="fish" size={26} />
                </span>
                <div className="shop-title-wrap">
                  <strong>{freeRescue ? 'Free Rescue Fish' : 'Adopt Starter Adult'}</strong>
                  <span className="owned-badge">Tank 1</span>
                </div>
              </div>
              <p>Adds a fresh Tier 1 adult with randomized starter genes to expand your breeding pool.</p>
              <button
                type="button"
                className="buy-btn"
                disabled={!freeRescue && state.coins < 25}
                onClick={onBuyStarterEgg}
              >
                {freeRescue ? 'Claim Free Rescue Fish' : 'Adopt — $25'}
              </button>
            </div>
          </div>
        )}

        {subTab === 'research' && (
          <div className="research-list">
            <div className="env-banner">
              <Sparkles size={15} />
              <span>
                Current Environment Lv {state.research.environment}: supports{' '}
                <strong>Tiers 1–{getMaxSurvivableTier(state.research.environment)}</strong> fish safely.
              </span>
            </div>

            {(['environment', 'food', 'advertising'] as const).map((track) => {
              const currentLevel = state.research[track];
              const levels = RESEARCH_TRACKS[track];
              const currentDef = levels.find((l) => l.level === currentLevel)!;
              const nextDef = levels.find((l) => l.level === currentLevel + 1);
              const label =
                track === 'environment'
                  ? 'Fish Environment Research'
                  : track === 'food'
                    ? 'Food Nutrition Research'
                    : 'Shop Advertising Research';

              return (
                <div key={track} className="research-card">
                  <div className="research-head">
                    <div>
                      <strong>{label}</strong>
                      <div className="research-current">{currentDef.title}</div>
                    </div>
                    <div className="level-pips">
                      {[1, 2, 3, 4].map((lv) => (
                        <span key={lv} className={`pip ${lv <= currentLevel ? 'filled' : ''}`} />
                      ))}
                    </div>
                  </div>
                  <p className="research-desc">
                    {nextDef ? `Next: ${nextDef.title} — ${nextDef.summary}` : `Maxed! ${currentDef.summary}`}
                  </p>
                  {nextDef ? (
                    <button
                      type="button"
                      className={`buy-btn ${state.coins >= nextDef.cost ? '' : 'cant-afford'}`}
                      disabled={state.coins < nextDef.cost}
                      onClick={() => onBuyResearch(track)}
                    >
                      Research Lv {nextDef.level} — ${nextDef.cost}
                    </button>
                  ) : (
                    <div className="maxed-pill">
                      <Check size={14} /> Fully Researched
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {subTab === 'hardware' && (
          <div className="hardware-sections">
            <div className="shop-grid">
              <div className="shop-card">
                <div className="shop-card-top">
                  <span className="shop-icon">
                    <GameIcon name="tropicalFish" size={24} />
                  </span>
                  <div className="shop-title-wrap">
                    <strong>Main Tank 2 Expansion</strong>
                    <span className="owned-badge">
                      {state.hardware.tank2Unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                </div>
                <p>Adds a second 20-fish breeding &amp; grow-out aquarium.</p>
                {state.hardware.tank2Unlocked ? (
                  <div className="maxed-pill">
                    <Check size={14} /> Unlocked
                  </div>
                ) : (
                  <button
                    type="button"
                    className={`buy-btn ${state.coins >= TANK2_COST ? '' : 'cant-afford'}`}
                    disabled={state.coins < TANK2_COST}
                    onClick={onBuyTank2}
                  >
                    Unlock Tank 2 — ${TANK2_COST}
                  </button>
                )}
              </div>

              <div className="shop-card">
                <div className="shop-card-top">
                  <span className="shop-icon">
                    <GameIcon name="bubbles" size={24} />
                  </span>
                  <div className="shop-title-wrap">
                    <strong>Aeration &amp; Filtration</strong>
                    <span className="owned-badge">Lv {state.hardware.aeration}/3</span>
                  </div>
                </div>
                <p>{nextAeration ? `${nextAeration.name}: ${nextAeration.summary}` : 'UV Reef Purifier installed! Water stays crystal clear.'}</p>
                {nextAeration ? (
                  <button
                    type="button"
                    className={`buy-btn ${state.coins >= nextAeration.cost ? '' : 'cant-afford'}`}
                    disabled={state.coins < nextAeration.cost}
                    onClick={onBuyAeration}
                  >
                    Upgrade Lv {nextAeration.level} — ${nextAeration.cost}
                  </button>
                ) : (
                  <div className="maxed-pill">
                    <Check size={14} /> Maxed
                  </div>
                )}
              </div>

              <div className="shop-card">
                <div className="shop-card-top">
                  <span className="shop-icon">
                    <GameIcon name="heater" size={24} />
                  </span>
                  <div className="shop-title-wrap">
                    <strong>Heater &amp; Reef Lighting</strong>
                    <span className="owned-badge">Lv {state.hardware.heater}/3</span>
                  </div>
                </div>
                <p>{nextHeater ? `${nextHeater.name}: ${nextHeater.summary}` : 'Solar Reef Array active! Peak mutation odds & appeal.'}</p>
                {nextHeater ? (
                  <button
                    type="button"
                    className={`buy-btn ${state.coins >= nextHeater.cost ? '' : 'cant-afford'}`}
                    disabled={state.coins < nextHeater.cost}
                    onClick={onBuyHeater}
                  >
                    Upgrade Lv {nextHeater.level} — ${nextHeater.cost}
                  </button>
                ) : (
                  <div className="maxed-pill">
                    <Check size={14} /> Maxed
                  </div>
                )}
              </div>
            </div>

            <h3 className="section-heading">Aquarium Decorations (Boosts Shop Traffic &amp; Fish Happiness)</h3>
            <div className="shop-grid">
              {DECORATIONS_LIST.map((deco) => {
                const owned = state.decorations.includes(deco.id);
                return (
                  <div key={deco.id} className="shop-card">
                    <div className="shop-card-top">
                      <span className="shop-icon">
                        <GameIcon name={deco.icon} size={24} />
                      </span>
                      <div className="shop-title-wrap">
                        <strong>{deco.name}</strong>
                        <span className="owned-badge">+{deco.appealBonus} Appeal</span>
                      </div>
                    </div>
                    <p>{deco.description}</p>
                    {owned ? (
                      <div className="maxed-pill">
                        <Check size={14} /> Placed in Tanks
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={`buy-btn ${state.coins >= deco.cost ? '' : 'cant-afford'}`}
                        disabled={state.coins < deco.cost}
                        onClick={() => onBuyDecoration(deco.id)}
                      >
                        Place — ${deco.cost}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
