const { app, BrowserWindow, dialog, protocol, session, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const localServicePath = app.isPackaged
  ? path.join(process.resourcesPath, 'local-service.cjs')
  : path.resolve(__dirname, '..', 'scripts', 'local-service.cjs');
const { handleLocalServiceRequest } = require(localServicePath);

const appOrigin = 'flexicook://app';
const maxRequestBytes = 1024 * 1024;
const isSmokeTest = process.argv.includes('--smoke-test');

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'flexicook',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      codeCache: true,
    },
  },
]);

let mainWindow;

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const secureWebPreferences = {
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true,
  webSecurity: true,
};

const jsonResponse = (status, payload) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: {
      'cache-control': 'no-store',
      'content-type': 'application/json; charset=utf-8',
    },
  });

const readRequestJson = async (request) => {
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > maxRequestBytes) throw new Error('Request is too large.');
  const text = await request.text();
  if (Buffer.byteLength(text, 'utf8') > maxRequestBytes) {
    throw new Error('Request is too large.');
  }
  return JSON.parse(text);
};

const isWithin = (root, candidate) => {
  const relative = path.relative(root, candidate);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
};

const createProtocolHandler = (webRoot) => async (request) => {
  const url = new URL(request.url);
  if (url.hostname !== 'app') return new Response('Not found.', { status: 404 });

  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
    try {
      const method = request.method.toUpperCase();
      const body = method === 'POST' ? await readRequestJson(request) : undefined;
      const pathname = url.pathname.slice('/api'.length) || '/';
      const result = await handleLocalServiceRequest({ method, pathname, body });
      return jsonResponse(result.status, result.payload);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'The local service failed.';
      return jsonResponse(400, { error: message });
    }
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return new Response('Invalid path.', { status: 400 });
  }

  const relativePath = pathname.replace(/^\/+/, '') || 'index.html';
  let filePath = path.resolve(webRoot, relativePath);
  if (!isWithin(webRoot, filePath)) return new Response('Forbidden.', { status: 403 });

  try {
    const stats = await fs.promises.stat(filePath);
    if (stats.isDirectory()) filePath = path.join(filePath, 'index.html');
  } catch {
    filePath = path.join(webRoot, 'index.html');
  }

  if (!isWithin(webRoot, filePath)) return new Response('Forbidden.', { status: 403 });

  try {
    const contents = await fs.promises.readFile(filePath);
    const headers = {
      'content-type': contentTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'cross-origin-resource-policy': 'same-origin',
    };
    if (path.extname(filePath).toLowerCase() === '.html') {
      headers['cache-control'] = 'no-cache';
      headers['content-security-policy'] = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https:",
        "connect-src 'self' https:",
        "font-src 'self' data:",
        "object-src 'none'",
        "base-uri 'none'",
        "frame-src 'none'",
      ].join('; ');
    }
    return new Response(contents, { status: 200, headers });
  } catch {
    return new Response('The packaged web app is missing.', { status: 500 });
  }
};

const isAppUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'flexicook:' && url.hostname === 'app';
  } catch {
    return false;
  }
};

const openExternalUrl = async (value) => {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:') await shell.openExternal(url.toString());
  } catch {
    // Ignore malformed or unsupported external links.
  }
};

const createWindow = async () => {
  mainWindow = new BrowserWindow({
    title: 'FlexiCook',
    width: 1220,
    height: 820,
    minWidth: 390,
    minHeight: 640,
    backgroundColor: '#F8F6F1',
    show: false,
    autoHideMenuBar: true,
    webPreferences: secureWebPreferences,
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void openExternalUrl(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (isAppUrl(url)) return;
    event.preventDefault();
    void openExternalUrl(url);
  });
  mainWindow.once('ready-to-show', () => mainWindow?.show());
  mainWindow.on('closed', () => {
    mainWindow = undefined;
  });

  await mainWindow.loadURL(`${appOrigin}/`);
};

const runSmokeTest = async () => {
  const [appResponse, healthResponse] = await Promise.all([
    session.defaultSession.fetch(`${appOrigin}/`),
    session.defaultSession.fetch(`${appOrigin}/api/health`),
  ]);
  const appHtml = await appResponse.text();
  const health = await healthResponse.json();
  if (!appResponse.ok || !appHtml.includes('<title>FlexiCook</title>')) {
    throw new Error('The packaged Expo application could not be loaded.');
  }
  if (!healthResponse.ok || health.status !== 'ok') {
    throw new Error('The packaged local service did not respond.');
  }

  const smokeWindow = new BrowserWindow({
    width: 900,
    height: 700,
    show: false,
    webPreferences: secureWebPreferences,
  });
  try {
    await smokeWindow.loadURL(`${appOrigin}/`);
    const renderer = await smokeWindow.webContents.executeJavaScript(`
      new Promise((resolve) => {
        setTimeout(() => {
          const root = document.querySelector('#root');
          resolve({
            title: document.title,
            rootChildren: root?.childElementCount ?? 0,
            visibleTextLength: document.body?.innerText?.trim().length ?? 0,
          });
        }, 1500);
      })
    `);
    if (
      renderer.title !== 'FlexiCook' ||
      renderer.rootChildren < 1 ||
      renderer.visibleTextLength < 20
    ) {
      throw new Error('The packaged React application did not render usable content.');
    }
  } finally {
    smokeWindow.destroy();
  }
};

const start = async () => {
  const webRoot = app.isPackaged
    ? path.join(process.resourcesPath, 'web')
    : path.resolve(__dirname, '..', 'dist');
  await protocol.handle('flexicook', createProtocolHandler(webRoot));
  session.defaultSession.setPermissionCheckHandler(() => false);
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });

  if (isSmokeTest) {
    await runSmokeTest();
    app.exit(0);
    return;
  }
  await createWindow();
};

const hasSingleInstanceLock = app.requestSingleInstanceLock();
if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.setAppUserModelId('com.flexicook.desktop');
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });
  app.whenReady()
    .then(start)
    .catch((error) => {
      const message = error instanceof Error ? error.message : String(error);
      console.error(error);
      if (!isSmokeTest) dialog.showErrorBox('FlexiCook could not start', message);
      app.exit(1);
    });
}

app.on('activate', () => {
  if (!mainWindow && !isSmokeTest) void createWindow();
});

app.on('window-all-closed', () => {
  app.quit();
});
