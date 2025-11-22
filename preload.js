const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    send: (channel, data) => {
        // Allowed outbound channels / İzin verilen giden kanallar
        let validChannels = ["download-request", "open-folder", "select-folder", "save-settings", "get-settings"];
        if (validChannels.includes(channel)) {
            ipcRenderer.send(channel, data);
        }
    },
    on: (channel, func) => {
        // Allowed inbound channels / İzin verilen gelen kanallar
        let validChannels = ["progress", "complete", "error", "folder-selected", "settings-data"];
        if (validChannels.includes(channel)) {
            ipcRenderer.on(channel, (event, ...args) => func(...args));
        }
    }
});