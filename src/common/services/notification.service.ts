import {initializeApp, App, cert} from 'firebase-admin/app'
import { getMessaging } from 'firebase-admin/messaging';
import { readFileSync } from 'fs';
import { resolve } from 'path';

export class NotificationService {
    private readonly app: App;
    constructor() {
        const secretFile = JSON.parse(
        readFileSync(
            resolve('./src/config/social-app-dba19-firebase-adminsdk-fbsvc-4f2f1e6bb9.json'),
            'utf-8'
        )
    ) as unknown as string;
        this.app = initializeApp({
            credential:cert(secretFile)
        });
    }


    async sendNotification({token, title, body}:{token:string , title: string , body:string}){
        return getMessaging(this.app).send({token , notification:{title, body }})
    }
}


export const notificationService = new NotificationService();