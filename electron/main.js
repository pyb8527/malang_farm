// 말랑 우편부 농장: 데스크톱(스팀) 실행 파일
const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');

// ---- 스팀 연동 (steamworks.js) ----
// steam_appid.txt에 실제 App ID를 넣으면 업적이 스팀에 올라가요.
// 스팀 클라이언트 없이 실행해도 게임은 정상 동작해요.
let steam = null;
try {
  const fs = require('fs');
  const idFile = [path.join(process.resourcesPath || '', '..', 'steam_appid.txt'), path.join(__dirname, '..', 'steam_appid.txt')].find(f => { try { return fs.existsSync(f); } catch (e) { return false; } });
  const appId = idFile ? parseInt(fs.readFileSync(idFile, 'utf8').trim(), 10) : NaN;
  if (appId) {
    steam = require('steamworks.js').init(appId);
    require('steamworks.js').electronEnableSteamOverlay();
  }
} catch (e) { console.warn('[steam] 스팀 없이 실행합니다:', e.message); steam = null; }

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 960, minHeight: 600,
    title: '말랑 우편부 농장',
    backgroundColor: '#8ED2FF',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false
    }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  win.once('ready-to-show', () => win.show());
}

ipcMain.handle('fullscreen', () => { if (win) win.setFullScreen(!win.isFullScreen()); });
ipcMain.handle('quit', () => app.quit());
ipcMain.handle('achieve', (_e, id) => {
  try { if (steam && !steam.achievement.isActivated(id)) steam.achievement.activate(id); return true; } catch (e) { return false; }
});
ipcMain.handle('steam-name', () => { try { return steam ? steam.localplayer.getName() : null; } catch (e) { return null; } });

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
