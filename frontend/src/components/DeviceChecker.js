// simple device id helper
export function getDeviceId() {
    let id = localStorage.getItem('deviceId');
    if (!id) {
        if (window.crypto && window.crypto.randomUUID) id = window.crypto.randomUUID();
        else id = Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem('deviceId', id);
    }
    return id;
}