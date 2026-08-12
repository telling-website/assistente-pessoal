import admin from 'firebase-admin';

interface NotificationPayload {
  title: string;
  body: string;
  urgency: 'low' | 'normal' | 'high';
}

export class FirebaseService {
  private app: admin.app.App | null = null;

  constructor() {
    this.initialize();
  }

  private initialize() {
    try {
      if (!process.env.FIREBASE_PROJECT_ID) {
        console.warn('⚠️ Firebase não configurado ainda - notificações desabilitadas');
        return;
      }

      const serviceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      };

      this.app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount as any),
      });

      console.log('✅ Firebase inicializado');
    } catch (error) {
      console.error('❌ Erro ao inicializar Firebase:', error);
    }
  }

  async sendNotification(
    deviceToken: string,
    payload: NotificationPayload
  ): Promise<void> {
    if (!this.app) {
      console.warn('⚠️ Firebase não disponível');
      return;
    }

    try {
      const message = {
        notification: {
          title: payload.title,
          body: payload.body,
        },
        android: {
          priority: payload.urgency === 'high' ? 'high' : 'normal',
        },
        apns: {
          headers: {
            'apns-priority': payload.urgency === 'high' ? '10' : '10',
          },
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      };

      await admin.messaging().send({
        ...message,
        token: deviceToken,
      });

      console.log(`📤 Notificação enviada: ${payload.title}`);
    } catch (error) {
      console.error('❌ Erro ao enviar notificação:', error);
    }
  }
}
