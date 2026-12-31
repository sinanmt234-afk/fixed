const { app, BrowserWindow } = require('electron');
app.whenReady().then(() => {
  const w = new BrowserWindow({ width: 1400, height: 850, backgroundColor: '#000000', autoHideMenuBar: true });
  w.loadFile('src/index.html');
});
app.on('window-all-closed', () => app.quit());
