const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

// 开发模式下用户数据存放在项目内，避免写入系统目录；
// 打包后使用系统默认的用户数据目录（AppData\Roaming）
if (!app.isPackaged) {
  app.setPath('userData', path.join(__dirname, 'user-data'));
}

let mainWindow = null;

// 仅为打包后的 Windows 应用注册开机自启动，避免开发时把 electron.exe
// 写入系统启动项。重复调用是幂等的，也会同步当前可执行文件路径。
function enableAutoLaunch() {
  if (process.platform !== 'win32' || !app.isPackaged) return;

  app.setLoginItemSettings({
    openAtLogin: true,
    path: app.getPath('exe')
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 140,
    height: 60,
    transparent: true,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  // 置于最上层，始终可见
  mainWindow.setAlwaysOnTop(true, 'screen-saver');
}

// 右键菜单
const contextMenu = Menu.buildFromTemplate([
  {
    label: '重新计时',
    click: () => mainWindow && mainWindow.webContents.send('reset-timer')
  },
  { type: 'separator' },
  {
    label: '退出',
    click: () => app.quit()
  }
]);

// 拖动窗口到指定位置
ipcMain.on('win-move-to', (event, { x, y }) => {
  if (mainWindow) mainWindow.setPosition(Math.round(x), Math.round(y));
});

// 查询窗口当前位置
ipcMain.handle('win-get-pos', () => {
  return mainWindow ? mainWindow.getPosition() : [0, 0];
});

// 弹出右键菜单
ipcMain.on('show-menu', () => {
  if (mainWindow) contextMenu.popup({ window: mainWindow });
});

// 配置文件路径：打包后放在用户数据目录（可被用户直接编辑），开发时在项目根目录
function getConfigPath() {
  return app.isPackaged
    ? path.join(app.getPath('userData'), 'config.json')
    : path.join(__dirname, 'config.json');
}

// 读取时长配置（秒），缺省或非法时回退到 30 分钟
ipcMain.handle('get-config', () => {
  try {
    const cfgPath = getConfigPath();
    // 打包后首次运行：生成默认配置文件，方便用户修改
    if (!fs.existsSync(cfgPath)) {
      fs.writeFileSync(cfgPath, JSON.stringify({ seconds: 1800 }, null, 2), 'utf8');
    }
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    const seconds = Number(cfg.seconds);
    return { seconds: seconds > 0 ? seconds : 1800 };
  } catch {
    return { seconds: 1800 };
  }
});

app.whenReady().then(() => {
  enableAutoLaunch();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  app.quit();
});
