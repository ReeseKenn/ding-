const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// 用户数据存放在项目内，避免写入系统目录
app.setPath('userData', path.join(__dirname, 'user-data'));

let mainWindow = null;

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

// 拖动窗口到指定位置
ipcMain.on('win-move-to', (event, { x, y }) => {
  if (mainWindow) mainWindow.setPosition(Math.round(x), Math.round(y));
});

// 查询窗口当前位置
ipcMain.handle('win-get-pos', () => {
  return mainWindow ? mainWindow.getPosition() : [0, 0];
});

// 读取时长配置（秒），缺省或非法时回退到 30 分钟
ipcMain.handle('get-config', () => {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
    const seconds = Number(cfg.seconds);
    return { seconds: seconds > 0 ? seconds : 1800 };
  } catch {
    return { seconds: 1800 };
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  app.quit();
});
