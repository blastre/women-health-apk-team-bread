const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    // Gradle's cache/build output has nothing Metro needs to bundle, and
    // walking it slows startup and can crash the watcher on I/O errors.
    blockList: [/\.gradle-home\/.*/, /android\/\.gradle\/.*/, /android\/(app\/)?build\/.*/],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
