// @vitest-environment node
import path from 'path';
import { describe, expect, it, vi } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { adhocSignArgs, signMacAppAdhoc } = require('./mac-adhoc-sign.js');

function context(electronPlatformName) {
  return {
    electronPlatformName,
    appOutDir: path.join('/tmp', 'mac-arm64'),
    packager: { appInfo: { productFilename: 'VideoSwarm' } },
  };
}

describe('signMacAppAdhoc', () => {
  it('does nothing outside macOS', () => {
    const run = vi.fn();
    expect(signMacAppAdhoc(context('linux'), { run, log: () => {} })).toBe(false);
    expect(signMacAppAdhoc(context('win32'), { run, log: () => {} })).toBe(false);
    expect(run).not.toHaveBeenCalled();
  });

  it('ad-hoc signs the app bundle and then verifies it strictly', () => {
    const run = vi.fn();
    const appPath = path.join('/tmp', 'mac-arm64', 'VideoSwarm.app');
    expect(signMacAppAdhoc(context('darwin'), { run, log: () => {} })).toBe(true);
    expect(run.mock.calls.map(([command, args]) => [command, args])).toEqual([
      ['codesign', adhocSignArgs(appPath)],
      ['codesign', ['--verify', '--deep', '--strict', appPath]],
    ]);
  });

  it('uses the ad-hoc identity without a timestamp server', () => {
    const args = adhocSignArgs('/x/VideoSwarm.app');
    expect(args.slice(args.indexOf('--sign'), args.indexOf('--sign') + 2)).toEqual(['--sign', '-']);
    expect(args).toContain('--timestamp=none');
    expect(args.at(-1)).toBe('/x/VideoSwarm.app');
  });
});
