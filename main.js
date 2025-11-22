const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn, execSync } = require('child_process');

let mainWindow;

// --- PATH AYARLARI ---
const isPackaged = app.isPackaged;

const BASE_PATH = isPackaged 
    ? path.join(process.resourcesPath, 'bin') 
    : path.join(__dirname, 'bin');

const DEFAULT_DOWNLOAD_PATH = path.join(isPackaged ? process.resourcesPath : __dirname, 'downloads');
const CONFIG_PATH = path.join(app.getPath('userData'), 'config.json');

// Tools
const YT_DLP_PATH = path.join(BASE_PATH, 'yt-dlp.exe');
const ARIA2_PATH = path.join(BASE_PATH, 'aria2c.exe');
const FFMPEG_PATH = path.join(BASE_PATH, 'ffmpeg.exe');

if (!fs.existsSync(DEFAULT_DOWNLOAD_PATH)) {
    fs.mkdirSync(DEFAULT_DOWNLOAD_PATH);
}

// --- CONFIG ---
function loadConfig() {
    try {
        if (fs.existsSync(CONFIG_PATH)) {
            const data = fs.readFileSync(CONFIG_PATH);
            const parsed = JSON.parse(data);
            return {
                language: parsed.language || 'en',
                resolution: parsed.resolution || 'best',
                fps: parsed.fps || 'best',
                videoCodec: parsed.videoCodec || 'auto',
                audioCodec: parsed.audioCodec || 'auto',
                downloadPath: parsed.downloadPath || DEFAULT_DOWNLOAD_PATH
            };
        }
    } catch (e) { }
    return { language: 'en', resolution: 'best', fps: 'best', videoCodec: 'auto', audioCodec: 'auto', downloadPath: DEFAULT_DOWNLOAD_PATH };
}

function saveConfig(newConfig) {
    try { fs.writeFileSync(CONFIG_PATH, JSON.stringify(newConfig, null, 2)); } catch (e) { }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 900, height: 800, title: "Pifo YouTube Downloader",
        resizable: false, maximizable: false,
        webPreferences: { nodeIntegration: false, contextIsolation: true, preload: path.join(__dirname, 'preload.js') },
        autoHideMenuBar: true, icon: path.join(__dirname, 'icon.png')
    });
    mainWindow.removeMenu(); 
    mainWindow.loadFile(path.join(__dirname, 'public', 'index.html'));
}

app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => {
    forceCleanup(); // Kapanırken temizlik
    if (process.platform !== 'darwin') app.quit(); 
});

// --- HELPER: MOTORLARI VE DOSYALARI TEMİZLE ---
function forceCleanup() {
    try { execSync('taskkill /F /IM aria2c.exe /T'); } catch(e){}
    try { execSync('taskkill /F /IM yt-dlp.exe /T'); } catch(e){}
    try { execSync('taskkill /F /IM ffmpeg.exe /T'); } catch(e){}
}

function getVideoTitle(url) {
    return new Promise((resolve) => {
        const args = ['--get-title', '--skip-download', '--no-warnings', url];
        const process = spawn(YT_DLP_PATH, args);
        let titleData = '';
        process.stdout.on('data', (data) => { titleData += data.toString(); });
        process.on('close', (code) => {
            if (code === 0 && titleData) resolve(titleData.trim()); else resolve(null);
        });
        process.on('error', () => resolve(null));
    });
}

// --- IPC EVENTS ---
ipcMain.on('get-settings', (event) => event.sender.send('settings-data', loadConfig()));
ipcMain.on('save-settings', (event, newConfig) => saveConfig(newConfig));
ipcMain.on('select-folder', async (event) => {
    const result = await dialog.showOpenDialog(mainWindow, { properties: ['openDirectory'] });
    if (!result.canceled && result.filePaths.length > 0) event.sender.send('folder-selected', result.filePaths[0]);
});

ipcMain.on('download-request', async (event, data) => {
    forceCleanup(); // Yeni indirme öncesi olası kalıntıları temizle

    const { url, quality, fps } = data;
    const config = loadConfig();
    
    const targetFolder = config.downloadPath || DEFAULT_DOWNLOAD_PATH;
    const prefVideoCodec = config.videoCodec || 'auto';
    const prefAudioCodec = config.audioCodec || 'auto';

    let videoTitle = await getVideoTitle(url);
    let finalFileName = videoTitle ? videoTitle.replace(/[\\/:*?"<>|]/g, '').trim() : `video_${Date.now()}`;
    
    const outputTemplate = path.join(targetFolder, `${finalFileName}.%(ext)s`);
    const aria2Args = 'aria2c:-x 16 -s 16 -k 5M --disk-cache=64M --stream-piece-selector=geom';

    let args = [
        '--ffmpeg-location', FFMPEG_PATH, '--newline', '-o', outputTemplate,
        '--force-overwrites', '--no-mtime', '--force-ipv4',
        '--downloader', ARIA2_PATH, '--downloader-args', aria2Args,
    ];

    if (quality === 'audio') {
        args.push('-x');
        args.push('--audio-format', prefAudioCodec !== 'auto' ? prefAudioCodec : 'mp3');
    } else {
        let sortRules = [];
        if (quality !== 'best') sortRules.push(`res:${quality}`);
        if (fps !== 'best') sortRules.push(`fps:${fps}`);
        if (prefVideoCodec !== 'auto') sortRules.push(`vcodec:${prefVideoCodec}`);
        if (prefAudioCodec !== 'auto') sortRules.push(`acodec:${prefAudioCodec}`);
        
        if (sortRules.length > 0) args.push('-S', sortRules.join(','));

        let formatSelector = '';
        if (quality === 'best' && fps === 'best') {
            formatSelector = 'bestvideo+bestaudio/best';
        } else {
            let conditions = [];
            if (quality !== 'best') conditions.push(`height<=${quality}`);
            if (fps !== 'best') conditions.push(`fps<=${fps}`);
            const filterStr = conditions.length > 0 ? `[${conditions.join('][')}]` : '';
            formatSelector = `bestvideo${filterStr}+bestaudio`;
        }
        args.push('-f', formatSelector);
        args.push('--merge-output-format', 'mp4');
    }
    
    args.push(url);

    const downloadProcess = spawn(YT_DLP_PATH, args);

    const handleProgress = (chunk) => {
        const text = chunk.toString();
        const lines = text.split('\n');
        for (const line of lines) {
            if (line.includes('%')) {
                const percentMatch = line.match(/(\d+(?:\.\d+)?)%/);
                if (percentMatch) {
                    let percent = parseFloat(percentMatch[1]);
                    if (percent >= 0 && percent <= 100) {
                        if(!mainWindow.isDestroyed()) mainWindow.webContents.send('progress', percent);
                    }
                }
            }
        }
    };

    downloadProcess.stdout.on('data', handleProgress);
    downloadProcess.stderr.on('data', handleProgress);

    downloadProcess.on('close', (code) => {
        if (code === 0) {
            fs.readdir(targetFolder, (err, files) => {
                if(err) return;
                const file = files.find(f => f.startsWith(finalFileName) && !f.endsWith('.part'));
                if (file) {
                    if(!mainWindow.isDestroyed()) mainWindow.webContents.send('complete', path.join(targetFolder, file));
                } else {
                    if(!mainWindow.isDestroyed()) mainWindow.webContents.send('error', 'File not found');
                }
            });
        } else {
            if(!mainWindow.isDestroyed()) mainWindow.webContents.send('error', 'Download Failed');
        }
    });
});

ipcMain.on('open-folder', (event, filePath) => {
    shell.showItemInFolder(filePath);
});