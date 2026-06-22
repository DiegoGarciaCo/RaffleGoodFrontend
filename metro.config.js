const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// better-auth exposes subpaths (better-auth/react, @better-auth/expo/client)
// through package.json "exports", which Metro ignores by default — hence the
// "unable to resolve module" error even though it's installed. Enabling
// package exports fixes better-auth.
config.resolver.unstable_enablePackageExports = true;

// react-native-gifted-charts previously needed exports OFF. With exports ON,
// steer Metro to prefer the react-native / browser builds so that library
// (and others) still resolve their correct entry points.
config.resolver.unstable_conditionNames = [
  "react-native",
  "browser",
  "require",
  "default",
];

module.exports = config;
