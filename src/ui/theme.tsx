import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as Keychain from 'react-native-keychain';
import {
  colors,
  darkColors,
  radius,
  spacing,
  typography,
  type Colors,
} from './tokens';

export type ThemeMode = 'light' | 'dark';

export interface Theme {
  colors: Colors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

export const theme: Theme = {
  colors,
  spacing,
  radius,
  typography,
  mode: 'light',
  setMode: () => {},
};

const ThemeContext = createContext<Theme>(theme);

/** El tema elegido queda guardado en el teléfono; no es un secreto, pero así no se agrega otra dependencia nativa. */
const SERVICE = 'uvoluntapp.theme';

export interface ThemeStorage {
  load(): Promise<ThemeMode | null>;
  save(mode: ThemeMode): Promise<void>;
}

export const keychainThemeStorage: ThemeStorage = {
  async load() {
    try {
      const stored = await Keychain.getGenericPassword({ service: SERVICE });
      return stored &&
        (stored.password === 'dark' || stored.password === 'light')
        ? stored.password
        : null;
    } catch {
      return null;
    }
  },
  async save(mode) {
    try {
      await Keychain.setGenericPassword('theme', mode, { service: SERVICE });
    } catch {
      // Sin almacenamiento disponible: el tema vale solo hasta cerrar la app.
    }
  },
};

/** Empieza en claro, como el Figma; el oscuro es una opción que la persona elige en su perfil. */
export function ThemeProvider({
  children,
  storage = keychainThemeStorage,
}: {
  children: React.ReactNode;
  storage?: ThemeStorage;
}) {
  const [mode, setModeState] = useState<ThemeMode>('light');

  useEffect(() => {
    let active = true;
    storage.load().then(saved => {
      if (active && saved) setModeState(saved);
    });
    return () => {
      active = false;
    };
  }, [storage]);

  const setMode = useCallback(
    (next: ThemeMode) => {
      setModeState(next);
      storage.save(next);
    },
    [storage],
  );

  const value = useMemo<Theme>(
    () => ({
      colors: mode === 'dark' ? darkColors : colors,
      spacing,
      radius,
      typography,
      mode,
      setMode,
    }),
    [mode, setMode],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export const useTheme = (): Theme => useContext(ThemeContext);
