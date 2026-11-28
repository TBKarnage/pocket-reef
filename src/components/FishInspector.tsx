import React from 'react';
import { Heart, Sparkles, X, AlertTriangle, ArrowRightLeft, DollarSign, Trash2, Zap } from 'lucide-react';
import { computeFishBaseValue, evaluateCustomerOffer, getLifeStage } from '../game/genetics';
import {
  getFin,
  getFishFullName,
  getFishTier,
  getMagicFishForCombo,
  getSpecies,
} from '../game/geneticsData';
import { getMaxSurvivableTier } from '../game/shopData';
import type { Fish, GameState, TankZone } from '../game/types';
import { FishPreviewCanvas } from './FishPreviewCanvas';

interface FishInspectorProps {
  fish: Fish;
  state: GameState;
  activeMainTank: 'tank1' | 'tank2';
  onClose: () => void;
  onMoveZone: (fishId: string, targetZone: TankZone) => void;
  onSetSellPrice: (fishId: string, price: number) => void;
  onUseHormone: (hormone: 'growthHormone' | 'fertilityDrops', fishId: string) => void;
  onScoopDead: (fishId: string) => void;
}

export const FishInspector: React.FC<FishInspectorProps> = ({
  fish,
  state,
  activeMainTank,
  onClose,
  onMoveZone,
  onSetSellPrice,
  onUseHormone,
  onScoopDead,
}) => {
  const fullName = getFishFullName(fish.visibleFin, fish.visibleSpecies);
  const stage = getLifeStage(fish.age);
  const stageLabel = stage === 'fry' ? 'Baby Fry' : stage === 'adult' ? 'Adult' : 'Elderly';
  const tier = getFishTier(fish.visibleFin, fish.visibleSpecies);
  const maxViable = getMaxSurvivableTier(state.research.environment);
  const toxicWater = !fish.dead && tier > maxViable;
  const magic = getMagicFishForCombo(fish.visibleFin, fish.visibleSpecies);
  const fairValue = computeFishBaseValue(fish);
  const priceEval = evaluateCustomerOffer(fish, state);

  return (
    <div className="fish-inspector" role="region" aria-label="Fish Inspector">
      <div className="inspector-left">
        <div className={`inspector-avatar ${magic ? 'magic-glow' : ''}`}>
          <FishPreviewCanvas
            finId={fish.visibleFin}
            speciesId={fish.visibleSpecies}
            age={fish.age}
            disease={fish.disease}
            pregnant={fish.pregnant}
            dead={fish.dead}
            width={74}
            height={48}
          />
        </div>
        <div className="inspector-meta">
          <div className="inspector-title-row">
            <strong>{fullName}</strong>
            <span className="tier-pill">T{tier}</span>
            <span className="stage-pill">{stageLabel}</span>
            {magic && (
              <span className="magic-pill">
                <Sparkles size={11} /> Magic
              </span>
            )}
            {fish.pregnant && (
              <span className="preg-pill">
                <Heart size={11} /> Pregnant ({Math.ceil(fish.pregnancyTimer)}s)
              </span>
            )}
          </div>

          <div className="inspector-genes">
            <span>
              Recessive: <em>{getFin(fish.hiddenFin).name}</em> / <em>{getSpecies(fish.hiddenSpecies).name}</em>
            </span>
            {fish.inbred && <span className="warn-chip">Inbred</span>}
            {fish.disease !== 'none' && (
              <span className="danger-chip">
                <AlertTriangle size={11} /> {fish.disease === 'ich' ? 'Ich (Spots)' : 'Fungal (Contagious!)'}
              </span>
            )}
            {toxicWater && (
              <span className="danger-chip">
                <AlertTriangle size={11} /> Needs Env Lv {tier <= 5 ? 2 : tier <= 6 ? 3 : 4}!
              </span>
            )}
          </div>

          <div className="inspector-bars">
            <div className="mini-bar-wrap">
              <span>HP {Math.round(fish.health)}%</span>
              <div className="mini-bar">
                <div
                  className="mini-bar-fill hp"
                  style={{ width: `${Math.round(fish.health)}%` }}
                />
              </div>
            </div>
            <div className="mini-bar-wrap">
              <span>Full {Math.round(100 - fish.hunger)}%</span>
              <div className="mini-bar">
                <div
                  className="mini-bar-fill food"
                  style={{ width: `${Math.round(100 - fish.hunger)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="inspector-actions">
        {fish.dead ? (
          <button
            type="button"
            className="action-btn danger"
            onClick={() => onScoopDead(fish.id)}
          >
            <Trash2 size={14} /> Scoop Out
          </button>
        ) : (
          <>
            {fish.zone === 'sell' && (
              <div className="price-editor">
                <span className="price-tag">
                  <DollarSign size={13} />
                  <strong>{fish.sellPrice}</strong>
                  <small>
                    (Fair ${fairValue} · {priceEval.label})
                  </small>
                </span>
                <div className="price-btns">
                  <button
                    type="button"
                    className="tiny-btn"
                    onClick={() => onSetSellPrice(fish.id, Math.max(5, fish.sellPrice - 5))}
                  >
                    -5
                  </button>
                  <button
                    type="button"
                    className="tiny-btn"
                    onClick={() => onSetSellPrice(fish.id, fairValue)}
                  >
                    Fair
                  </button>
                  <button
                    type="button"
                    className="tiny-btn"
                    onClick={() => onSetSellPrice(fish.id, fish.sellPrice + 5)}
                  >
                    +5
                  </button>
                </div>
              </div>
            )}

            <div className="move-btn-row">
              {fish.zone !== 'iso' ? (
                <button
                  type="button"
                  className="action-btn primary"
                  onClick={() => onMoveZone(fish.id, 'iso')}
                >
                  <ArrowRightLeft size={13} /> Iso Box
                </button>
              ) : (
                <button
                  type="button"
                  className="action-btn primary"
                  onClick={() => onMoveZone(fish.id, activeMainTank)}
                >
                  <ArrowRightLeft size={13} /> {activeMainTank === 'tank1' ? 'Tank 1' : 'Tank 2'}
                </button>
              )}

              {fish.zone !== 'tank1' && (
                <button
                  type="button"
                  className="action-btn"
                  onClick={() => onMoveZone(fish.id, 'tank1')}
                >
                  Tank 1
                </button>
              )}

              {state.hardware.tank2Unlocked && fish.zone !== 'tank2' && (
                <button
                  type="button"
                  className="action-btn"
                  onClick={() => onMoveZone(fish.id, 'tank2')}
                >
                  Tank 2
                </button>
              )}

              {fish.zone !== 'sell' && (
                <button
                  type="button"
                  className="action-btn gold"
                  onClick={() => onMoveZone(fish.id, 'sell')}
                >
                  Sell (${fairValue})
                </button>
              )}

              {stage === 'fry' && state.supplies.growthHormone > 0 && (
                <button
                  type="button"
                  className="action-btn purple"
                  onClick={() => onUseHormone('growthHormone', fish.id)}
                >
                  <Zap size={12} /> Grow ({state.supplies.growthHormone})
                </button>
              )}

              {stage !== 'fry' && state.supplies.fertilityDrops > 0 && (
                <button
                  type="button"
                  className="action-btn pink"
                  onClick={() => onUseHormone('fertilityDrops', fish.id)}
                >
                  <Heart size={12} fill="currentColor" /> Boost ({state.supplies.fertilityDrops})
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <button
        type="button"
        className="inspector-close"
        onClick={onClose}
        aria-label="Close inspector"
      >
        <X size={16} />
      </button>
    </div>
  );
};
