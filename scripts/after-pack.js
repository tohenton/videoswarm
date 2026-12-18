const linuxFix = require('./linux-fix.js').default;
const { signMacAppAdhoc } = require('./mac-adhoc-sign.js');

// electron-builder accepts a single afterPack hook, so each platform's step
// checks `electronPlatformName` itself and returns early elsewhere.
exports.default = async function afterPack(context) {
  await linuxFix(context);
  signMacAppAdhoc(context);
};
