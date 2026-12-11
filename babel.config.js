module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // Variables del entorno (.env en local, variables del runner en la CD) disponibles como '@env'.
    [
      'module:react-native-dotenv',
      { moduleName: '@env', path: '.env', safe: false, allowUndefined: true },
    ],
  ],
};
