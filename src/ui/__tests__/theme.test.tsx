import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { colors, darkColors } from '../tokens';
import {
  ThemeProvider,
  useTheme,
  type ThemeMode,
  type ThemeStorage,
} from '../theme';

function Probe() {
  const { mode, colors: current, setMode } = useTheme();
  return (
    <TouchableOpacity
      onPress={() => setMode(mode === 'dark' ? 'light' : 'dark')}
    >
      <Text>{`${mode}:${current.background}`}</Text>
    </TouchableOpacity>
  );
}

const memory = (initial: ThemeMode | null) => {
  let saved = initial;
  const storage: ThemeStorage = {
    load: jest.fn(async () => saved),
    save: jest.fn(async (mode: ThemeMode) => {
      saved = mode;
    }),
  };
  return storage;
};

describe('tema de la app', () => {
  it('empieza en claro y guarda el oscuro cuando la persona lo elige', async () => {
    const storage = memory(null);
    await render(
      <ThemeProvider storage={storage}>
        <Probe />
      </ThemeProvider>,
    );
    expect(await screen.findByText(`light:${colors.background}`)).toBeTruthy();

    await fireEvent.press(screen.getByText(`light:${colors.background}`));
    expect(
      await screen.findByText(`dark:${darkColors.background}`),
    ).toBeTruthy();
    expect(storage.save).toHaveBeenCalledWith('dark');
  });

  it('respeta el tema guardado al abrir la app', async () => {
    await render(
      <ThemeProvider storage={memory('dark')}>
        <Probe />
      </ThemeProvider>,
    );
    expect(
      await screen.findByText(`dark:${darkColors.background}`),
    ).toBeTruthy();
  });
});
