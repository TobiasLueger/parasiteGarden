import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { useSettings } from './context/SettingsContext.jsx';
import { audioManager } from './audio/audioManager.js';
import { createInitialState, gameReducer } from './game/engine.js';
import TitleScreen from './components/TitleScreen.jsx';
import MainMenu from './components/MainMenu.jsx';
import SettingsOverlay from './components/SettingsOverlay.jsx';
import ShopScreen from './screens/ShopScreen.jsx';
import GardenScreen from './screens/GardenScreen.jsx';
import GrowthScreen from './screens/GrowthScreen.jsx';
import HarvestScreen from './screens/HarvestScreen.jsx';
import GameOverScreen from './screens/GameOverScreen.jsx';

function rootReducer(state, action) {
  if (action.type === 'START_RUN') {
    return createInitialState(action.seed ?? Date.now());
  }
  if (action.type === 'CLEAR_GAME') {
    return null;
  }
  if (!state) return null;
  return gameReducer(state, action);
}

export default function App() {
  const [appScreen, setAppScreen] = useState('title');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gameState, dispatch] = useReducer(rootReducer, null);
  const growthRef = useRef(null);
  const { settings } = useSettings();

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  useEffect(() => {
    audioManager.syncSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (appScreen !== 'game' || !gameState) {
      audioManager.setMusicPhase('menu');
      return;
    }
    audioManager.setMusicPhase(gameState.phase);
  }, [appScreen, gameState?.phase]);

  useEffect(() => {
    if (!gameState || gameState.phase !== 'growth') {
      if (growthRef.current) {
        clearInterval(growthRef.current);
        growthRef.current = null;
      }
      return;
    }

    growthRef.current = setInterval(() => {
      dispatch({ type: 'GROWTH_TICK' });
      audioManager.playTick();
    }, settings.growthSpeed);

    return () => {
      if (growthRef.current) clearInterval(growthRef.current);
    };
  }, [gameState?.phase, settings.growthSpeed]);

  const startRun = useCallback(() => {
    dispatch({ type: 'START_RUN', seed: Date.now() });
    setAppScreen('game');
    audioManager.resume();
  }, []);

  const handleQuit = useCallback(() => {
    dispatch({ type: 'CLEAR_GAME' });
    setAppScreen('menu');
    audioManager.stop();
  }, []);

  const handleHarvestContinue = useCallback(() => {
    dispatch({ type: 'HARVEST_CONTINUE' });
  }, []);

  const handleHarvestFail = useCallback(() => {
    dispatch({ type: 'CLEAR_GAME' });
    setAppScreen('menu');
    audioManager.stop();
  }, []);

  const handleGameOverMenu = useCallback(() => {
    dispatch({ type: 'CLEAR_GAME' });
    setAppScreen('menu');
    audioManager.stop();
  }, []);

  const handleRetry = useCallback(() => {
    dispatch({ type: 'START_RUN', seed: Date.now() });
  }, []);

  const settingsOverlay = (
    <SettingsOverlay open={settingsOpen} onClose={closeSettings} />
  );

  if (appScreen === 'title') {
    return (
      <>
        <TitleScreen
          onContinue={() => setAppScreen('menu')}
          onOpenSettings={openSettings}
        />
        {settingsOverlay}
      </>
    );
  }

  if (appScreen === 'menu') {
    return (
      <>
        <MainMenu
          onStart={startRun}
          onSettings={openSettings}
          onTitle={() => setAppScreen('title')}
        />
        {settingsOverlay}
      </>
    );
  }

  if (appScreen !== 'game' || !gameState) {
    return (
      <>
        <MainMenu
          onStart={startRun}
          onSettings={openSettings}
          onTitle={() => setAppScreen('title')}
        />
        {settingsOverlay}
      </>
    );
  }

  const phase = gameState.phase;
  const screenProps = {
    onOpenSettings: openSettings,
  };

  let gameView = null;
  if (phase === 'shop') {
    gameView = (
      <ShopScreen
        state={gameState}
        dispatch={dispatch}
        onQuit={handleQuit}
        {...screenProps}
      />
    );
  } else if (phase === 'garden') {
    gameView = (
      <GardenScreen
        state={gameState}
        dispatch={dispatch}
        onQuit={handleQuit}
        {...screenProps}
      />
    );
  } else if (phase === 'growth') {
    gameView = (
      <GrowthScreen state={gameState} dispatch={dispatch} {...screenProps} />
    );
  } else if (phase === 'harvest') {
    gameView = (
      <HarvestScreen
        state={gameState}
        dispatch={dispatch}
        onContinue={handleHarvestContinue}
        onMenu={handleHarvestFail}
        {...screenProps}
      />
    );
  } else if (phase === 'gameover') {
    gameView = (
      <GameOverScreen
        state={gameState}
        dispatch={dispatch}
        onMenu={handleGameOverMenu}
        onRetry={handleRetry}
        {...screenProps}
      />
    );
  }

  return (
    <>
      {gameView}
      {settingsOverlay}
    </>
  );
}
