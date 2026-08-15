const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const workspace = path.resolve(__dirname, '..');
const packageForWindows = process.argv.includes('--package');

const runNode = (script, args, env = process.env) => {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: workspace,
    env,
    stdio: 'inherit',
    windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
};

const exportDesktopApp = () => {
  const expoCli = path.join(workspace, 'node_modules', 'expo', 'bin', 'cli');
  const exportEnvironment = {
    ...process.env,
    EXPO_NO_TELEMETRY: '1',
    EXPO_PUBLIC_APP_VARIANT: 'local',
    EXPO_PUBLIC_LOCAL_IMPORT_ENDPOINT: 'flexicook://app/api',
    EXPO_PUBLIC_RECIPE_AI_PROVIDER:
      process.env.EXPO_PUBLIC_RECIPE_AI_PROVIDER === 'ollama' ? 'ollama' : 'local-rules',
  };

  console.log('Creating the Expo 57 desktop production bundle...');
  runNode(expoCli, ['export', '--platform', 'web', '--clear'], exportEnvironment);
  return exportEnvironment;
};

const packageWindowsApp = async () => {
  const stagingDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'flexicook-desktop-'));
  const tempRelativePath = path.relative(path.resolve(os.tmpdir()), stagingDirectory);
  if (tempRelativePath.startsWith('..') || path.isAbsolute(tempRelativePath)) {
    throw new Error('The desktop staging directory is outside the system temporary directory.');
  }

  try {
    fs.copyFileSync(path.join(workspace, 'desktop', 'main.cjs'), path.join(stagingDirectory, 'main.cjs'));
    fs.copyFileSync(
      path.join(workspace, 'desktop', 'package.json'),
      path.join(stagingDirectory, 'package.json'),
    );
    fs.copyFileSync(
      path.join(workspace, 'scripts', 'local-service.cjs'),
      path.join(stagingDirectory, 'local-service.cjs'),
    );
    fs.copyFileSync(path.join(workspace, 'LICENSE'), path.join(stagingDirectory, 'LICENSE'));
    fs.copyFileSync(
      path.join(workspace, 'assets', 'images', 'icon.png'),
      path.join(stagingDirectory, 'icon.png'),
    );
    fs.cpSync(path.join(workspace, 'dist'), path.join(stagingDirectory, 'web'), {
      recursive: true,
    });

    const { Arch, build, Platform } = require('electron-builder');
    const electronVersion = require('electron/package.json').version;
    await build({
      projectDir: stagingDirectory,
      targets: Platform.WINDOWS.createTarget(['portable'], Arch.x64),
      config: {
        appId: 'com.flexicook.desktop',
        productName: 'FlexiCook',
        copyright: 'Copyright (c) 2026 FlexiCook contributors',
        artifactName: 'FlexiCook.exe',
        electronVersion,
        compression: 'normal',
        asar: true,
        npmRebuild: false,
        directories: { output: path.join(workspace, 'release') },
        files: ['main.cjs', 'package.json'],
        extraResources: [
          { from: path.join(stagingDirectory, 'web'), to: 'web', filter: ['**/*'] },
          { from: path.join(stagingDirectory, 'local-service.cjs'), to: 'local-service.cjs' },
          { from: path.join(stagingDirectory, 'LICENSE'), to: 'LICENSE' },
        ],
        win: {
          executableName: 'FlexiCook',
          icon: path.join(stagingDirectory, 'icon.png'),
          requestedExecutionLevel: 'asInvoker',
          target: [{ target: 'portable', arch: ['x64'] }],
        },
      },
    });
  } finally {
    fs.rmSync(stagingDirectory, { recursive: true, force: true });
  }

  const artifact = path.join(workspace, 'release', 'FlexiCook.exe');
  if (!fs.existsSync(artifact)) {
    throw new Error(`Expected package was not created at ${artifact}`);
  }
  console.log(`Ready: ${artifact}`);
};

const main = async () => {
  const exportEnvironment = exportDesktopApp();
  if (packageForWindows) {
    console.log('Packaging FlexiCook.exe...');
    await packageWindowsApp();
    return;
  }

  const electronCli = require.resolve('electron/cli.js');
  runNode(electronCli, [path.join(workspace, 'desktop', 'main.cjs')], exportEnvironment);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
