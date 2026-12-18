// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const {
  MACOS_TOOL_DIRECTORIES,
  applyMacToolPath,
  withMacToolDirectories,
} = require("../macos-path");

describe("withMacToolDirectories", () => {
  it("leaves PATH untouched on other platforms", () => {
    expect(withMacToolDirectories("/usr/bin:/bin", "linux")).toBe("/usr/bin:/bin");
    expect(withMacToolDirectories("C:\\Windows", "win32")).toBe("C:\\Windows");
  });

  it("appends Homebrew and MacPorts directories to launchd's minimal PATH", () => {
    expect(withMacToolDirectories("/usr/bin:/bin:/usr/sbin:/sbin", "darwin")).toBe(
      ["/usr/bin", "/bin", "/usr/sbin", "/sbin", ...MACOS_TOOL_DIRECTORIES].join(":")
    );
  });

  it("keeps the user's order and does not duplicate directories already present", () => {
    const shellPath = "/opt/homebrew/bin:/usr/bin:/bin";
    expect(withMacToolDirectories(shellPath, "darwin")).toBe(
      "/opt/homebrew/bin:/usr/bin:/bin:/usr/local/bin:/opt/local/bin"
    );
    const complete = `${MACOS_TOOL_DIRECTORIES.join(":")}:/usr/bin`;
    expect(withMacToolDirectories(complete, "darwin")).toBe(complete);
  });

  it("builds a PATH when none is set", () => {
    expect(withMacToolDirectories(undefined, "darwin")).toBe(MACOS_TOOL_DIRECTORIES.join(":"));
  });
});

describe("applyMacToolPath", () => {
  it("updates the given environment only on macOS", () => {
    const mac = { PATH: "/usr/bin" };
    applyMacToolPath(mac, "darwin");
    expect(mac.PATH.split(":")).toEqual(["/usr/bin", ...MACOS_TOOL_DIRECTORIES]);

    const linux = { PATH: "/usr/bin" };
    applyMacToolPath(linux, "linux");
    expect(linux.PATH).toBe("/usr/bin");
  });
});
