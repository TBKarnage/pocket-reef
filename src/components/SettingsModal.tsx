import React, { useState } from 'react';
import {
  BookOpen,
  Bug,
  Check,
  Clock,
  Copy,
  Download,
  Droplets,
  Heart,
  HelpCircle,
  Lightbulb,
  Lock,
  Mic,
  Pill,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  Utensils,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { APP_NAME, APP_VERSION, type AppSettings } from '../config/appDefaults';
import {
  clearFeedbackReports,
  decodeSaveCode,
  dispatchFeedbackToParent,
  encodeSaveCode,
  loadFeedbackReports,
  saveFeedbackReport,
} from '../game/storage';
import type { FeedbackReport, GameState } from '../game/types';
import { GameIcon, type GameIconName } from './GameIcon';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  state: GameState;
  onClose: () => void;
  onUpdateSettings: (next: AppSettings) => void;
  onImportState: (imported: GameState) => void;
  onResetGame: () => void;
}

const BUG_OPTIONS: Array<{ id: string; icon: GameIconName; label: string }> = [
  { id: 'stuck', icon: 'bugFrozen', label: 'Something froze or got stuck' },
  { id: 'fish', icon: 'fish', label: 'A fish acted weird' },
  { id: 'button', icon: 'bugButton', label: 'A button did not work' },
  { id: 'look', icon: 'bugLook', label: 'Something looked strange' },
];

const DOING_OPTIONS: Array<{ id: string; icon: GameIconName; label: string }> = [
  { id: 'feeding', icon: 'nutritiousFood', label: 'Feeding fish' },
  { id: 'breeding', icon: 'fertilityDrops', label: 'Breeding in Iso Box' },
  { id: 'selling', icon: 'coins', label: 'Selling in Shop' },
  { id: 'shopping', icon: 'fungalMed', label: 'Buying upgrades' },
];

type SettingsSection = 'howto' | 'general' | 'feedback' | 'parent';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  state,
  onClose,
  onUpdateSettings,
  onImportState,
  onResetGame,
}) => {
  const [section, setSection] = useState<SettingsSection>('general');

  // Backup/Restore
  const [saveCodeInput, setSaveCodeInput] = useState('');
  const [copyDone, setCopyDone] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);

  // Double-confirmed Reset
  const [resetConfirmStep, setResetConfirmStep] = useState(0);

  // Kid-Guided Bugs & Ideas
  const [feedbackMode, setFeedbackMode] = useState<'bug' | 'idea'>('bug');
  const [bugCategory, setBugCategory] = useState(BUG_OPTIONS[0].label);
  const [activityContext, setActivityContext] = useState(DOING_OPTIONS[0].label);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [feedbackSentMsg, setFeedbackSentMsg] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  // PIN-Locked Parent Section (default PIN never displayed or hinted!)
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [reports, setReports] = useState<FeedbackReport[]>(() => loadFeedbackReports());
  const [webhookDraft, setWebhookDraft] = useState(settings.parentWebhookUrl);
  const [emailDraft, setEmailDraft] = useState(settings.parentEmail);
  const [newPinDraft, setNewPinDraft] = useState('');
  const [parentSavedMsg, setParentSavedMsg] = useState<string | null>(null);

  if (!open) return null;

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .webkitSpeechRecognition,
    );

  const handleVoiceInput = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) return;
    try {
      const rec = new Rec();
      rec.lang = 'en-US';
      setListening(true);
      rec.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript ?? '';
        if (spoken) {
          setFeedbackNote((prev) => (prev ? `${prev} ${spoken}` : spoken));
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const handleCopySaveCode = async () => {
    const code = encodeSaveCode(state);
    try {
      await navigator.clipboard.writeText(code);
      setCopyDone(true);
      setTimeout(() => setCopyDone(false), 2000);
    } catch {
      setSaveCodeInput(code);
      setImportMsg('Save code shown below — copy it manually!');
    }
  };

  const handleRestoreSaveCode = () => {
    const decoded = decodeSaveCode(saveCodeInput);
    if (!decoded) {
      setImportMsg('That save code did not look valid. Please check and try again.');
      return;
    }
    onImportState(decoded);
    setSaveCodeInput('');
    setImportMsg('Save restored!');
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    const report: FeedbackReport = {
      id: `rep_${Date.now().toString(36)}`,
      type: feedbackMode,
      createdAt: new Date().toISOString(),
      bugCategory: feedbackMode === 'bug' ? bugCategory : undefined,
      activityContext: feedbackMode === 'bug' ? activityContext : undefined,
      note: feedbackNote.trim(),
      appVersion: APP_VERSION,
    };
    const nextReports = saveFeedbackReport(report);
    setReports(nextReports);
    const res = await dispatchFeedbackToParent(report, settings);
    setFeedbackNote('');
    setFeedbackSentMsg(
      res.delivered === 'webhook'
        ? 'Sent to Parent & saved in inbox!'
        : res.delivered === 'email'
          ? 'Saved in inbox & opened email draft!'
          : 'Saved in the in-app Parent Inbox!',
    );
    setTimeout(() => setFeedbackSentMsg(null), 3500);
  };

  const handleUnlockParent = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinEntry.trim() === settings.parentPin) {
      setParentUnlocked(true);
      setPinError(null);
      setPinEntry('');
      setReports(loadFeedbackReports());
      setWebhookDraft(settings.parentWebhookUrl);
      setEmailDraft(settings.parentEmail);
    } else {
      setPinError('Incorrect PIN.');
    }
  };

  const handleSaveParentConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const nextPin = newPinDraft.trim().length >= 4 ? newPinDraft.trim() : settings.parentPin;
    onUpdateSettings({
      ...settings,
      parentWebhookUrl: webhookDraft.trim(),
      parentEmail: emailDraft.trim(),
      parentPin: nextPin,
    });
    setNewPinDraft('');
    setParentSavedMsg('Parent settings saved!');
    setTimeout(() => setParentSavedMsg(null), 2500);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="settings-modal">
        <div className="settings-header">
          <h2>Settings</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={() => {
              setResetConfirmStep(0);
              onClose();
            }}
            aria-label="Close Settings"
          >
            <X size={18} />
          </button>
        </div>

        <div className="settings-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={section === 'general'}
            className={`settings-tab ${section === 'general' ? 'active' : ''}`}
            onClick={() => setSection('general')}
          >
            General
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === 'howto'}
            className={`settings-tab ${section === 'howto' ? 'active' : ''}`}
            onClick={() => setSection('howto')}
          >
            <HelpCircle size={13} /> How to Play
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === 'feedback'}
            className={`settings-tab ${section === 'feedback' ? 'active' : ''}`}
            onClick={() => setSection('feedback')}
          >
            Bugs &amp; Ideas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === 'parent'}
            className={`settings-tab ${section === 'parent' ? 'active' : ''}`}
            onClick={() => setSection('parent')}
          >
            <Lock size={13} /> Parent
          </button>
        </div>

        <div className="settings-body">
          {section === 'howto' && (
            <div className="settings-stack howto-guide">
              <div className="howto-intro">
                <strong>Welcome to Pocket Reef!</strong>
                <p>
                  Raise colorful fish, cross-breed rare species, discover all{' '}
                  <strong>441 hybrids</strong> and <strong>7 Magic Fish</strong>, and run your own
                  aquarium shop.
                </p>
              </div>

              <div className="howto-card">
                <div className="howto-title">
                  <Utensils size={15} color="#fbbf24" />
                  <strong>1. Feeding &amp; Inspecting Fish</strong>
                </div>
                <ul>
                  <li>
                    <strong>Drop Food:</strong> Tap anywhere in the water or press{' '}
                    <strong>Feed</strong>. Hungry fish swim straight to the flakes.
                  </li>
                  <li>
                    <strong>Food Types:</strong> <em>Basic</em> food is always free. Buy{' '}
                    <em>Nutritious Flakes</em> (+HP) or <em>Miracle Food</em> (full belly + fry
                    growth boost) in <strong>Lab &amp; Shop</strong>.
                  </li>
                  <li>
                    <strong>Fish Inspector:</strong> Tap any fish to see its HP, Fullness, Life
                    Stage (Fry, Adult, Elderly), dominant &amp; hidden recessive genes, and quick
                    move/sell buttons.
                  </li>
                </ul>
              </div>

              <div className="howto-card">
                <div className="howto-title">
                  <Heart size={15} color="#f472b6" />
                  <strong>2. Breeding &amp; Genetics (Isolation Box)</strong>
                </div>
                <ul>
                  <li>
                    <strong>Start Breeding:</strong> Drag <strong>2 healthy Adults</strong> into the{' '}
                    <strong>Isolation Box</strong> at the top of Tank 1 or 2 (or tap a fish →{' '}
                    <strong>Iso Box</strong>).
                  </li>
                  <li>
                    <strong>Eggs &amp; Fry:</strong> Once paired, one fish turns rosy and drops eggs
                    in your main tank, which hatch into baby fry.
                  </li>
                  <li>
                    <strong>Breeding Recipes:</strong> Check <strong>Fishpedia → 441 Matrix</strong>{' '}
                    to see exact parent combos for higher-tier fins and species. Avoid breeding two
                    fish with identical genes, or babies may be <em>Inbred</em> with lower starting
                    HP.
                  </li>
                </ul>
              </div>

              <div className="howto-card">
                <div className="howto-title">
                  <Sparkles size={15} color="#fde047" />
                  <strong>3. The 7 Magic Fish</strong>
                </div>
                <p>
                  Seven special Fin + Body combinations unlock <strong>Magic Fish</strong> that give
                  permanent tank-wide powers (faster breeding, slower hunger, auto-healing Ich or
                  Fungal, faster fry growth, more mutations, and passive coins). Check{' '}
                  <strong>Fishpedia → 7 Magic Fish</strong> for clues!
                </p>
              </div>

              <div className="howto-card">
                <div className="howto-title">
                  <Droplets size={15} color="#38bdf8" />
                  <strong>4. Water, Tiers &amp; Sickness</strong>
                </div>
                <ul>
                  <li>
                    <strong>Clean Water:</strong> Tap the <strong>Water %</strong> pill in the
                    top-left whenever water gets murky to refresh it to 100%.
                  </li>
                  <li>
                    <strong>Tier Limits:</strong> Starter water (Environment Lv 1) safely supports{' '}
                    <strong>Tiers 1–3</strong>. Upgrade <strong>Environment Research</strong> in{' '}
                    <strong>Lab &amp; Shop</strong> before keeping Tier 4–7 fish!
                  </li>
                  <li>
                    <strong>Curing Sickness:</strong>{' '}
                    <Pill size={12} style={{ verticalAlign: 'middle' }} /> White spots ={' '}
                    <em>Ich</em>; fuzzy patches = <em>Fungal</em> (contagious!). Tap the red{' '}
                    <strong>Sick · Cure</strong> pill or move sick fish to the Iso Box. Always{' '}
                    <strong>Scoop</strong> dead fish quickly so they don&apos;t foul the water.
                  </li>
                </ul>
              </div>

              <div className="howto-card">
                <div className="howto-title">
                  <Store size={15} color="#5eead4" />
                  <strong>5. Sell Shop &amp; Lab Upgrades</strong>
                </div>
                <ul>
                  <li>
                    <strong>Sell Fish:</strong> Tap an adult fish → <strong>Sell</strong> to move it
                    to your <strong>Sell Shop</strong>. Customers browse behind the glass and tell
                    you if the price is Fair or Too Expensive (adjust with <code>-5</code> /{' '}
                    <code>Fair</code> / <code>+5</code>).
                  </li>
                  <li>
                    <strong>Upgrades:</strong> Buy <strong>Aeration</strong> (keeps water clean
                    longer), <strong>Heater &amp; Lighting</strong> (more mutations &amp; shop
                    appeal), <strong>Tank 2</strong>, and <strong>Decorations</strong> to attract
                    more buyers.
                  </li>
                </ul>
              </div>

              <div className="howto-card">
                <div className="howto-title">
                  <BookOpen size={15} color="#93c5fd" />
                  <strong>6. Speed, Saving &amp; Auto-Pause</strong>
                </div>
                <ul>
                  <li>
                    <strong>Speed Controls:</strong> Switch between <strong>Pause</strong>,{' '}
                    <strong>1×</strong>, <strong>2×</strong>, and <strong>4×</strong> in the top
                    bar anytime.
                  </li>
                  <li>
                    <strong>Auto-Pause When Away:</strong> Your reef automatically pauses whenever
                    you close the game, switch apps/tabs, or open Settings — so fish never get
                    hungry while you&apos;re not playing!
                  </li>
                  <li>
                    <strong>Backup Save:</strong> Use <strong>General → Copy Save Code</strong> to
                    back up or move your aquarium to another device.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {section === 'general' && (
            <div className="settings-stack">
              <div className="setting-row">
                <div>
                  <strong>Sound Effects</strong>
                  <p>Gentle aquarium plops, chimes, and shop coins.</p>
                </div>
                <button
                  type="button"
                  className={`toggle-btn ${settings.soundEnabled ? 'on' : ''}`}
                  onClick={() =>
                    onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
                  }
                >
                  {settings.soundEnabled ? (
                    <>
                      <Volume2 size={15} /> On
                    </>
                  ) : (
                    <>
                      <VolumeX size={15} /> Off
                    </>
                  )}
                </button>
              </div>

              <div className="setting-row">
                <div>
                  <strong>Offline Progress</strong>
                  <p>
                    Off by default — your reef pauses automatically when you leave the game so fish
                    don&apos;t get hungry while away.
                  </p>
                </div>
                <button
                  type="button"
                  className={`toggle-btn ${settings.offlineProgressEnabled ? 'on' : ''}`}
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      offlineProgressEnabled: !settings.offlineProgressEnabled,
                    })
                  }
                >
                  <Clock size={15} /> {settings.offlineProgressEnabled ? 'On' : 'Off'}
                </button>
              </div>

              <div className="setting-card">
                <strong>Save Backup &amp; Restore</strong>
                <p>Copy a save code to move your aquarium to another iPad or browser.</p>
                <div className="backup-actions">
                  <button type="button" className="secondary-btn" onClick={handleCopySaveCode}>
                    {copyDone ? <Check size={14} /> : <Copy size={14} />}
                    {copyDone ? 'Copied!' : 'Copy Save Code'}
                  </button>
                </div>
                <textarea
                  rows={2}
                  className="save-textarea"
                  placeholder="Paste a Base64 save code here to restore..."
                  value={saveCodeInput}
                  onChange={(e) => setSaveCodeInput(e.target.value)}
                />
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={!saveCodeInput.trim()}
                  onClick={handleRestoreSaveCode}
                >
                  <Download size={14} /> Restore Save
                </button>
                {importMsg && <div className="status-note">{importMsg}</div>}
              </div>

              <div className="setting-card danger-zone">
                <strong>Start Over / Reset Aquarium</strong>
                <p>Clears all fish, coins, research, and Fishpedia discoveries.</p>
                {resetConfirmStep === 0 && (
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => setResetConfirmStep(1)}
                  >
                    <RotateCcw size={14} /> Start Over
                  </button>
                )}
                {resetConfirmStep === 1 && (
                  <div className="confirm-row">
                    <span>Are you really sure?</span>
                    <button
                      type="button"
                      className="danger-btn"
                      onClick={() => {
                        onResetGame();
                        setResetConfirmStep(0);
                        onClose();
                      }}
                    >
                      Yes, Reset Everything
                    </button>
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => setResetConfirmStep(0)}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {section === 'feedback' && (
            <form className="settings-stack" onSubmit={handleSubmitFeedback}>
              <div className="feedback-mode-row">
                <button
                  type="button"
                  className={`mode-pill ${feedbackMode === 'bug' ? 'active' : ''}`}
                  onClick={() => setFeedbackMode('bug')}
                >
                  <Bug size={15} /> Report a Bug
                </button>
                <button
                  type="button"
                  className={`mode-pill ${feedbackMode === 'idea' ? 'active' : ''}`}
                  onClick={() => setFeedbackMode('idea')}
                >
                  <Lightbulb size={15} /> Share an Idea
                </button>
              </div>

              {feedbackMode === 'bug' ? (
                <>
                  <div className="kid-prompt">
                    <strong>1. What went wrong?</strong>
                    <div className="kid-choice-grid">
                      {BUG_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`kid-choice ${bugCategory === opt.label ? 'selected' : ''}`}
                          onClick={() => setBugCategory(opt.label)}
                        >
                          <span className="kid-emoji">
                            <GameIcon name={opt.icon} size={18} />
                          </span>
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="kid-prompt">
                    <strong>2. What were you doing right before?</strong>
                    <div className="kid-choice-grid">
                      {DOING_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`kid-choice ${activityContext === opt.label ? 'selected' : ''}`}
                          onClick={() => setActivityContext(opt.label)}
                        >
                          <span className="kid-emoji">
                            <GameIcon name={opt.icon} size={18} />
                          </span>
                          <span>{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="kid-prompt">
                  <strong>What cool fish, tank item, or feature should we add?</strong>
                </div>
              )}

              <div className="note-field-wrap">
                <textarea
                  rows={3}
                  className="save-textarea"
                  placeholder={
                    feedbackMode === 'bug'
                      ? 'Optional note: tell us a little more...'
                      : 'Tell us your awesome game idea...'
                  }
                  value={feedbackNote}
                  onChange={(e) => setFeedbackNote(e.target.value)}
                />
                {speechSupported && (
                  <button
                    type="button"
                    className={`voice-btn ${listening ? 'listening' : ''}`}
                    onClick={handleVoiceInput}
                  >
                    <Mic size={14} /> {listening ? 'Listening...' : 'Speak Note'}
                  </button>
                )}
              </div>

              <button type="submit" className="primary-submit-btn">
                Send {feedbackMode === 'bug' ? 'Bug Report' : 'Idea'}
              </button>

              {feedbackSentMsg && <div className="status-note success">{feedbackSentMsg}</div>}
            </form>
          )}

          {section === 'parent' && !parentUnlocked && (
            <form className="pin-gate" onSubmit={handleUnlockParent}>
              <Lock size={28} />
              <strong>Parent Area</strong>
              <p>Enter your Parent PIN to view Bugs &amp; Ideas reports and update notification settings.</p>
              <input
                type="password"
                inputMode="numeric"
                maxLength={12}
                className="pin-input"
                placeholder="Enter PIN"
                value={pinEntry}
                onChange={(e) => setPinEntry(e.target.value)}
                aria-label="Parent PIN"
              />
              {pinError && <div className="status-note error">{pinError}</div>}
              <button type="submit" className="primary-submit-btn">
                Unlock Parent Section
              </button>
            </form>
          )}

          {section === 'parent' && parentUnlocked && (
            <div className="settings-stack">
              <div className="parent-badge">
                <ShieldCheck size={16} /> Parent Section Unlocked
              </div>

              <form className="setting-card" onSubmit={handleSaveParentConfig}>
                <strong>Notification &amp; PIN Settings</strong>
                <label className="field-label">
                  Parent Webhook URL (Telegram / Discord / Custom)
                  <input
                    type="url"
                    className="text-input"
                    placeholder="https://..."
                    value={webhookDraft}
                    onChange={(e) => setWebhookDraft(e.target.value)}
                  />
                </label>
                <label className="field-label">
                  Parent Email
                  <input
                    type="email"
                    className="text-input"
                    placeholder="parent@example.com"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                  />
                </label>
                <label className="field-label">
                  Change Parent PIN (min 4 digits)
                  <input
                    type="password"
                    inputMode="numeric"
                    className="text-input"
                    placeholder="Leave blank to keep current PIN"
                    value={newPinDraft}
                    onChange={(e) => setNewPinDraft(e.target.value)}
                  />
                </label>
                <button type="submit" className="primary-submit-btn">
                  Save Parent Settings
                </button>
                {parentSavedMsg && <div className="status-note success">{parentSavedMsg}</div>}
              </form>

              <div className="setting-card">
                <div className="inbox-head">
                  <strong>Saved Bugs &amp; Ideas ({reports.length})</strong>
                  {reports.length > 0 && (
                    <button
                      type="button"
                      className="tiny-danger-btn"
                      onClick={() => {
                        clearFeedbackReports();
                        setReports([]);
                      }}
                    >
                      <Trash2 size={13} /> Clear All
                    </button>
                  )}
                </div>
                {reports.length === 0 ? (
                  <p className="muted-empty">No reports submitted yet.</p>
                ) : (
                  <div className="report-list">
                    {reports.map((rep) => (
                      <div key={rep.id} className="report-item">
                        <div className="report-meta">
                          <span className={`rep-badge ${rep.type}`}>
                            {rep.type === 'bug' ? 'Bug' : 'Idea'}
                          </span>
                          <small>{new Date(rep.createdAt).toLocaleString()}</small>
                        </div>
                        {rep.bugCategory && <div>Issue: {rep.bugCategory}</div>}
                        {rep.activityContext && <div>Doing: {rep.activityContext}</div>}
                        {rep.note && <p>{rep.note}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="settings-footer">
          {APP_NAME} v{APP_VERSION}
        </div>
      </div>
    </div>
  );
};
