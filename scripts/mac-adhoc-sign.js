const path = require('path');
const { execFileSync } = require('child_process');

// Without an Apple Developer ID, electron-builder skips signing entirely
// (`mac.identity: null`). Apple silicon refuses to launch arm64 code whose
// signature is missing or broken, and electron-builder has already rewritten
// Electron's Info.plist and resources, so the prebuilt signature no longer
// matches. An ad-hoc signature ("-") makes the bundle launchable again; it does
// not satisfy Gatekeeper's notarization check, so downloaded copies still need
// the "Open Anyway" step described in the release notes.
function adhocSignArgs(appPath) {
  return ['--force', '--deep', '--sign', '-', '--timestamp=none', appPath];
}

function signMacAppAdhoc(context, { run = execFileSync, log = console.log } = {}) {
  if (context.electronPlatformName !== 'darwin') return false;
  const productFilename = context.packager.appInfo.productFilename;
  const appPath = path.join(context.appOutDir, `${productFilename}.app`);
  log(`Ad-hoc signing macOS app bundle: ${appPath}`);
  run('codesign', adhocSignArgs(appPath), { stdio: 'inherit' });
  run('codesign', ['--verify', '--deep', '--strict', appPath], { stdio: 'inherit' });
  return true;
}

module.exports = { adhocSignArgs, signMacAppAdhoc };
