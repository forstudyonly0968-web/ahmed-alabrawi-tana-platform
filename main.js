// ====== main.js (النسخة النهائية المتوافقة مع VS Code وElectron) ======
const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');

let apiProcess = null;

// -------- تشغيل الخادم API مرة واحدة فقط --------
function startApi() {
  const serverPath = path.join(__dirname, 'server', 'server.js');
  apiProcess = spawn('node', [serverPath], {
    env: { ...process.env, DIRECT_API: '1', PORT: '3333' },
    stdio: 'inherit',
    shell: true,
    windowsHide: true
  });

  apiProcess.on('error', err => {
    console.error('❌ فشل تشغيل الخادم:', err.message);
  });

  apiProcess.on('exit', code => {
    console.log(`⚙️ الخادم توقّف برمز: ${code}`);
  });
}

// -------- الانتظار حتى يصبح الخادم جاهزاً --------
function waitForApi(retries = 25, delayMs = 400) {
  return new Promise((resolve, reject) => {
    const check = () => {
      http.get('http://localhost:3333/api/health', res => {
        if (res.statusCode === 200) {
          console.log('✅ الخادم جاهز!');
          return resolve();
        }
        retry();
      }).on('error', retry);
    };
    function retry() {
      if (--retries <= 0) {
        return reject(new Error('الخادم لم يستجب في الوقت المحدد'));
      }
      setTimeout(check, delayMs);
    }
    check();
  });
}

// -------- إنشاء نافذة التطبيق --------
function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile('login.html'); // يمكنك تغييره إلى home.html بعد تسجيل الدخول
  // win.webContents.openDevTools();
}

// -------- تسلسل التشغيل --------
app.whenReady().then(async () => {
  console.log('🚀 بدء تشغيل خادم API...');
  startApi();

  try {
    await waitForApi();
  } catch (err) {
    console.error('⚠️ تعذر الاتصال بالخادم:', err.message);
  }

  createWindow();
});

// -------- تنظيف عند الإغلاق --------
app.on('before-quit', () => {
  if (apiProcess) {
    console.log('🛑 إيقاف الخادم...');
    apiProcess.kill();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
