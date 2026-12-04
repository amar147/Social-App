"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const app_1 = require("firebase-admin/app");
const messaging_1 = require("firebase-admin/messaging");
const fs_1 = require("fs");
const path_1 = require("path");
class NotificationService {
    app;
    constructor() {
        const secretFile = JSON.parse((0, fs_1.readFileSync)((0, path_1.resolve)('./src/config/social-app-dba19-firebase-adminsdk-fbsvc-4f2f1e6bb9.json'), 'utf-8'));
        this.app = (0, app_1.initializeApp)({
            credential: (0, app_1.cert)(secretFile)
        });
    }
    async sendNotification({ token, title, body }) {
        return (0, messaging_1.getMessaging)(this.app).send({ token, notification: { title, body } });
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
