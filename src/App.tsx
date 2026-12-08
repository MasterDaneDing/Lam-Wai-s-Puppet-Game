import { useEffect, useState } from 'react';
import { PuppetBuilder } from './components/PuppetBuilder';
import { PuppetStage } from './components/PuppetStage';
import { DEFAULT_PUPPET, PuppetConfig } from './types/puppet';
import { audioEngine } from './utils/audioEngine';

const STORAGE_KEY = 'make-your-puppet-v1';

export default function App() {
  const [phase, setPhase] = useState<'builder' | 'stage'>('builder');
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [puppetConfig, setPuppetConfig] = useState<PuppetConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_PUPPET, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage parse failure
    }
    return DEFAULT_PUPPET;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(puppetConfig));
    } catch {
      // ignore storage quota errors
    }
  }, [puppetConfig]);

  const handleToggleMusic = () => {
    if (musicEnabled) {
      audioEngine.stopMusic();
      setMusicEnabled(false);
    } else {
      audioEngine.startMusic(puppetConfig.theme);
      setMusicEnabled(true);
    }
  };

  if (phase === 'stage') {
    return (
      <PuppetStage
        config={puppetConfig}
        onBackToBuilder={() => setPhase('builder')}
        musicEnabled={musicEnabled}
        onToggleMusic={handleToggleMusic}
      />
    );
  }

  return (
    <PuppetBuilder
      config={puppetConfig}
      onChange={setPuppetConfig}
      onFinish={() => setPhase('stage')}
      musicEnabled={musicEnabled}
      onToggleMusic={handleToggleMusic}
    />
  );
}
