import React, { useMemo, useState } from 'react';
import { BookOpen, Sparkles, Trophy } from 'lucide-react';
import {
  FINS_LIST,
  MAGIC_FISH_LIST,
  SPECIES_LIST,
  getComboKey,
  getFin,
  getFishFullName,
  getSpecies,
} from '../game/geneticsData';
import type { GameState } from '../game/types';
import { FishPreviewCanvas } from './FishPreviewCanvas';

interface FishpediaPanelProps {
  state: GameState;
}

export const FishpediaPanel: React.FC<FishpediaPanelProps> = ({ state }) => {
  const [subTab, setSubTab] = useState<'magic' | 'matrix'>('magic');
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<number>(0);

  const discoveredSet = useMemo(() => new Set(state.discoveredCombos), [state.discoveredCombos]);
  const selectedSpecies = getSpecies(selectedSpeciesId);

  const speciesRecipes = useMemo(() => {
    if (selectedSpecies.parentCombinations.length === 0) return 'Tier 1 Starter Species';
    return selectedSpecies.parentCombinations
      .map(([a, b]) => `${getSpecies(a).name} + ${getSpecies(b).name}`)
      .join('  or  ');
  }, [selectedSpecies]);

  return (
    <div className="panel-shell">
      <div className="panel-header">
        <div>
          <h2>Fishpedia &amp; Magic Trophy Case</h2>
          <p>
            Discovered <strong>{state.discoveredCombos.length}/441</strong> hybrids ·{' '}
            <strong>{state.discoveredMagicFish.length}/7</strong> Magic Fish
          </p>
        </div>
        <div className="subtab-row" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'magic'}
            className={`subtab-btn ${subTab === 'magic' ? 'active' : ''}`}
            onClick={() => setSubTab('magic')}
          >
            <Trophy size={14} /> 7 Magic Fish
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'matrix'}
            className={`subtab-btn ${subTab === 'matrix' ? 'active' : ''}`}
            onClick={() => setSubTab('matrix')}
          >
            <BookOpen size={14} /> 441 Matrix
          </button>
        </div>
      </div>

      <div className="panel-scroll">
        {subTab === 'magic' ? (
          <div className="magic-grid">
            {state.discoveredMagicFish.length === 7 && (
              <div className="victory-banner">
                <Trophy size={20} />
                <span>
                  <strong>Congratulations, Master Aquarist!</strong> You discovered all 7 Magic Fish of Pocket Reef!
                </span>
              </div>
            )}

            {MAGIC_FISH_LIST.map((magic) => {
              const unlocked = state.discoveredMagicFish.includes(magic.id);
              const comboName = getFishFullName(magic.finId, magic.speciesId);
              return (
                <div key={magic.id} className={`magic-card ${unlocked ? 'unlocked' : 'locked'}`}>
                  <div className="magic-preview">
                    <FishPreviewCanvas
                      finId={magic.finId}
                      speciesId={magic.speciesId}
                      silhouette={!unlocked}
                      width={96}
                      height={60}
                    />
                  </div>
                  <div className="magic-info">
                    <div className="magic-title-row">
                      <strong>{magic.title}</strong>
                      {unlocked ? (
                        <span className="magic-badge active">
                          <Sparkles size={11} /> Aura Active
                        </span>
                      ) : (
                        <span className="magic-badge">Undiscovered</span>
                      )}
                    </div>
                    <div className="magic-species-line">
                      {unlocked ? comboName : `Clue: ${magic.hint}`}
                    </div>
                    <p className="magic-buff">{magic.buffDescription}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="matrix-shell">
            <div className="species-picker">
              {SPECIES_LIST.map((sp) => {
                let countForSp = 0;
                for (let f = 0; f < FINS_LIST.length; f++) {
                  if (discoveredSet.has(getComboKey(f, sp.id))) countForSp += 1;
                }
                return (
                  <button
                    key={sp.id}
                    type="button"
                    className={`species-chip ${selectedSpeciesId === sp.id ? 'active' : ''}`}
                    onClick={() => setSelectedSpeciesId(sp.id)}
                  >
                    <span>
                      T{sp.tier} {sp.name}
                    </span>
                    <small>{countForSp}/21</small>
                  </button>
                );
              })}
            </div>

            <div className="recipe-banner">
              <strong>
                {selectedSpecies.name} (Tier {selectedSpecies.tier})
              </strong>
              <span>Breeding Tree: {speciesRecipes}</span>
            </div>

            <div className="combo-grid">
              {FINS_LIST.map((fin) => {
                const key = getComboKey(fin.id, selectedSpecies.id);
                const unlocked = discoveredSet.has(key);
                const finRecipe =
                  fin.parentCombinations.length === 0
                    ? 'Starter Fin'
                    : fin.parentCombinations
                        .map(([a, b]) => `${getFin(a).name}+${getFin(b).name}`)
                        .join(' / ');
                return (
                  <div key={fin.id} className={`combo-card ${unlocked ? 'unlocked' : ''}`}>
                    <FishPreviewCanvas
                      finId={fin.id}
                      speciesId={selectedSpecies.id}
                      silhouette={!unlocked}
                      width={78}
                      height={48}
                    />
                    <strong>
                      {unlocked ? `${fin.name} ${selectedSpecies.name}` : `${fin.name} ???`}
                    </strong>
                    <small>
                      T{fin.tier} Fin · {finRecipe}
                    </small>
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
