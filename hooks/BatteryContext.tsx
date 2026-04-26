import React, { createContext, useContext, useState, useEffect } from 'react';
import * as Battery from 'expo-battery';
import * as Brightness from 'expo-brightness';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const STORAGE_KEY = '@sahaaya_battery_saver';
const AUTO_KEY = '@sahaaya_auto_battery_saver';

interface BatteryContextType {
  isBatterySaverEnabled: boolean;
  autoActivateEnabled: boolean;
  batteryLevel: number;
  isCharging: boolean;
  toggleBatterySaver: (value: boolean) => Promise<void>;
  toggleAutoActivate: (value: boolean) => Promise<void>;
}

const BatteryContext = createContext<BatteryContextType | undefined>(undefined);

export function BatteryProvider({ children }: { children: React.ReactNode }) {
  const [isBatterySaverEnabled, setIsBatterySaverEnabled] = useState(false);
  const [autoActivateEnabled, setAutoActivateEnabled] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState(0);
  const [isCharging, setIsCharging] = useState(false);
  const [originalBrightness, setOriginalBrightness] = useState<number | null>(null);

  useEffect(() => {
    loadSettings();
    setupBatteryListeners();
  }, []);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      const autoSaved = await AsyncStorage.getItem(AUTO_KEY);
      
      const isAutoEnabled = autoSaved === null ? true : autoSaved === 'true';
      setAutoActivateEnabled(isAutoEnabled);

      const level = await Battery.getBatteryLevelAsync();
      const status = await Battery.getBatteryStateAsync();
      const systemLowPower = await Battery.isLowPowerModeEnabledAsync();
      
      setBatteryLevel(level);
      setIsCharging(status === Battery.BatteryState.CHARGING || status === Battery.BatteryState.FULL);

      // Automatically enable if system low power mode is on OR if manual save was on
      const shouldEnable = saved === 'true' || systemLowPower || (isAutoEnabled && level < 0.2 && status !== Battery.BatteryState.CHARGING);
      
      setIsBatterySaverEnabled(shouldEnable);
      if (shouldEnable) {
        applyBrightness(true);
      }
    } catch (e) {
      console.error('Failed to load battery settings', e);
    }
  };

  const setupBatteryListeners = () => {
    const levelSub = Battery.addBatteryLevelListener(({ batteryLevel }) => {
      setBatteryLevel(batteryLevel);
      if (autoActivateEnabled && batteryLevel < 0.2 && !isBatterySaverEnabled) {
        toggleBatterySaver(true);
      }
    });

    const stateSub = Battery.addBatteryStateListener(async ({ batteryState }) => {
      const charging = batteryState === Battery.BatteryState.CHARGING || batteryState === Battery.BatteryState.FULL;
      setIsCharging(charging);
      
      // Re-check system low power mode when state changes
      const systemLowPower = await Battery.isLowPowerModeEnabledAsync();
      if (systemLowPower && !isBatterySaverEnabled) {
        toggleBatterySaver(true);
      }
    });

    const powerModeSub = Battery.addLowPowerModeListener(({ lowPowerMode }) => {
      if (lowPowerMode && !isBatterySaverEnabled) {
        toggleBatterySaver(true);
      } else if (!lowPowerMode && isBatterySaverEnabled) {
        // If system low power mode turned off, maybe turn off app saver too?
        // Only if it wasn't manually turned on by user
        AsyncStorage.getItem(STORAGE_KEY).then(saved => {
          if (saved !== 'true') {
            toggleBatterySaver(false);
          }
        });
      }
    });

    return () => {
      levelSub.remove();
      stateSub.remove();
      powerModeSub.remove();
    };
  };


  const applyBrightness = async (enable: boolean) => {
    if (Platform.OS === 'web') return;

    try {
      const { status } = await Brightness.requestPermissionsAsync();
      if (status !== 'granted') return;

      if (enable) {
        const current = await Brightness.getBrightnessAsync();
        setOriginalBrightness(current);
        await Brightness.setBrightnessAsync(0.1); // Set to 10% brightness
      } else {
        if (originalBrightness !== null) {
          await Brightness.setBrightnessAsync(originalBrightness);
        } else {
          await Brightness.setBrightnessAsync(0.5); // Default fallback
        }
      }
    } catch (e) {
      console.warn('Failed to set brightness', e);
    }
  };

  const toggleBatterySaver = async (value: boolean) => {
    setIsBatterySaverEnabled(value);
    await AsyncStorage.setItem(STORAGE_KEY, String(value));
    await applyBrightness(value);
  };

  const toggleAutoActivate = async (value: boolean) => {
    setAutoActivateEnabled(value);
    await AsyncStorage.setItem(AUTO_KEY, String(value));
  };

  return (
    <BatteryContext.Provider value={{
      isBatterySaverEnabled,
      autoActivateEnabled,
      batteryLevel,
      isCharging,
      toggleBatterySaver,
      toggleAutoActivate
    }}>
      {children}
    </BatteryContext.Provider>
  );
}

export function useBatteryOptimization() {
  const context = useContext(BatteryContext);
  if (context === undefined) {
    throw new Error('useBatteryOptimization must be used within a BatteryProvider');
  }
  return context;
}
