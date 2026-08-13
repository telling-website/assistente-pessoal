import axios from 'axios';

export class NtfyService {
  private topic: string;

  constructor() {
    this.topic = process.env.NTFY_TOPIC || '';
  }

  async send(title: string, message: string, priority: 3 | 4 | 5 = 3, tags: string[] = []): Promise<void> {
    if (!this.topic) {
      console.warn('⚠️ NTFY_TOPIC não configurado - notificação não enviada');
      return;
    }

    try {
      await axios.post('https://ntfy.sh', {
        topic: this.topic,
        title,
        message,
        priority,
        tags,
      });
      console.log(`📤 Notificação ntfy enviada: ${title}`);
    } catch (error) {
      console.error('❌ Erro ao enviar notificação ntfy:', error);
    }
  }
}
