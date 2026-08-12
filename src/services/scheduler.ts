import { NotionService } from './notion.js';
import { FirebaseService } from './firebase.js';

export class NotificationScheduler {
  private notion: NotionService;
  private firebase: FirebaseService;
  private checkInterval = 60000; // Verifica a cada 1 minuto
  private notificationMinutes = [15, 5, 0]; // 15 min antes, 5 min antes, AGORA
  private sentNotifications = new Map<string, Set<number>>();

  constructor(notion: NotionService, firebase: FirebaseService) {
    this.notion = notion;
    this.firebase = firebase;
  }

  start() {
    console.log('⏰ Scheduler iniciado - verificando tarefas a cada minuto');
    this.checkTasks();
    setInterval(() => this.checkTasks(), this.checkInterval);
  }

  private async checkTasks() {
    try {
      const tasks = await this.notion.getTodayTasks();

      for (const task of tasks) {
        await this.checkTaskNotifications(task);
      }
    } catch (error) {
      console.error('❌ Erro ao verificar tarefas:', error);
    }
  }

  private async checkTaskNotifications(task: any) {
    if (!task.scheduledTime) return;

    const taskTime = this.parseTime(task.scheduledTime);
    if (!taskTime) return;

    const now = new Date();
    const taskDateTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), taskTime.hours, taskTime.minutes);

    for (const minutesBefore of this.notificationMinutes) {
      const notificationTime = new Date(taskDateTime.getTime() - minutesBefore * 60000);
      const timeDiff = Math.abs(notificationTime.getTime() - now.getTime());

      if (timeDiff < 30000) { // 30 segundos de tolerância
        await this.sendNotificationForTask(task, minutesBefore);
      }
    }
  }

  private async sendNotificationForTask(task: any, minutesBefore: number) {
    const key = `${task.pageId}-${minutesBefore}`;

    if (this.sentNotifications.has(key)) {
      const sent = this.sentNotifications.get(key)!;
      if (sent.has(minutesBefore)) return; // Já foi enviada
    }

    let title = '';
    let body = '';

    if (minutesBefore === 15) {
      title = '⏰ Preparando...';
      body = `Em 15 minutos: ${task.title}`;
    } else if (minutesBefore === 5) {
      title = '⚠️ FALTAM 5 MINUTOS!';
      body = `Ir para: ${task.title}`;
    } else {
      title = '🚨 AGORA!';
      body = `Começar: ${task.title}`;
    }

    // TODO: Enviar para dispositivos do usuário
    // Por enquanto, apenas loga
    console.log(`
╔════════════════════════════════════╗
║ 📱 NOTIFICAÇÃO - ${minutesBefore === 0 ? 'AGORA' : `${minutesBefore} MIN`}
╠════════════════════════════════════╣
║ ${title}
║ ${body}
╚════════════════════════════════════╝
    `);

    // Marca como enviada
    if (!this.sentNotifications.has(key)) {
      this.sentNotifications.set(key, new Set());
    }
    this.sentNotifications.get(key)!.add(minutesBefore);

    // Reseta notificações às 23h59
    this.scheduleReset();
  }

  private parseTime(timeString: string): { hours: number; minutes: number } | null {
    const match = timeString.match(/(\d{1,2}):(\d{2})/);
    if (!match) return null;
    return { hours: parseInt(match[1]), minutes: parseInt(match[2]) };
  }

  private scheduleReset() {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const timeUntilReset = tomorrow.getTime() - now.getTime();

    setTimeout(() => {
      this.sentNotifications.clear();
      console.log('🔄 Notificações resetadas para o novo dia');
    }, timeUntilReset);
  }
}
