/**
 * Pruebas de componentes agrupadas por módulo del producto (proyectos de Jest):
 *   npm run test:module -- M1      (equivale a jest --selectProjects M1)
 * "npm test" ejecuta todos. Una prueba nueva sin módulo cae en "SinModulo" y se ejecuta igual.
 */
// Valores de prueba para las variables de '@env' cuando no hay .env (por ejemplo, en la CI).
process.env.GOOGLE_WEB_CLIENT_ID =
  process.env.GOOGLE_WEB_CLIENT_ID ||
  'test-web-client-id.apps.googleusercontent.com';

const base = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest.setup.js'],
  // Cobertura: npm run test:coverage (resumen en consola e informe HTML en coverage/).
  collectCoverageFrom: [
    '<rootDir>/src/**/*.{ts,tsx}',
    '!<rootDir>/src/**/__tests__/**',
    '!<rootDir>/src/shared/testing/**',
    '!<rootDir>/src/shared/api/generated/**',
    '!<rootDir>/src/types/**',
    // react-native-dotenv no admite la instrumentación de cobertura en los archivos que importan '@env'.
    '!<rootDir>/src/shared/config/env.ts',
  ],
  coveragePathIgnorePatterns: ['/node_modules/', '/src/shared/config/env.ts'],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|@react-native-google-signin|react-native-.*)/)',
  ],
};

const modules = {
  // M1 · Usuarios y roles contextuales (acceso, registro, recuperación, perfil)
  M1: [
    '<rootDir>/src/features/auth/**/*.test.{ts,tsx}',
    '<rootDir>/src/features/profile/**/*.test.{ts,tsx}',
  ],
  // M2 · Programas, actividades, catálogo y calendario
  M2: [
    '<rootDir>/src/features/activities/**/*.test.{ts,tsx}',
    '<rootDir>/src/features/programs/**/*.test.{ts,tsx}',
    '<rootDir>/src/shared/format/**/*.test.{ts,tsx}',
  ],
  // Transversal: navegación, sesión segura y cliente HTTP
  Core: [
    '<rootDir>/src/app/**/*.test.{ts,tsx}',
    '<rootDir>/src/shared/api/**/*.test.{ts,tsx}',
    '<rootDir>/src/shared/session/**/*.test.{ts,tsx}',
  ],
};

const assigned = Object.values(modules).flat();

module.exports = {
  projects: [
    ...Object.entries(modules).map(([displayName, testMatch]) => ({
      ...base,
      displayName,
      testMatch,
    })),
    {
      ...base,
      displayName: 'SinModulo',
      testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
      // Excluye lo que ya pertenece a un módulo para no ejecutarlo dos veces.
      testPathIgnorePatterns: [
        ...base.testPathIgnorePatterns,
        ...assigned.map(glob =>
          glob
            .replace('<rootDir>/', '')
            .replace('/**/*.test.{ts,tsx}', '/')
            .replace('*.test.{ts,tsx}', ''),
        ),
      ],
    },
  ],
};
