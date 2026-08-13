import { Client } from '@notionhq/client';
import { getBrasiliaWeekday, getBrasiliaMinutesSinceMidnight, parseStartMinutes, parseTimeRange } from './time.js';

interface Task {
  id: string;
  pageId: string;
  title: string;
  scheduledTime: string;
  completed: boolean;
  isNow: boolean;
  isOverdue: boolean;
}

function getTaskStatus(scheduledTime: string): { isNow: boolean; isOverdue: boolean } {
  const range = parseTimeRange(scheduledTime);
  if (!range) return { isNow: false, isOverdue: false };
  const nowMinutes = getBrasiliaMinutesSinceMidnight();
  return {
    isNow: nowMinutes >= range.start && nowMinutes < range.end,
    isOverdue: nowMinutes >= range.end,
  };
}

export class NotionService {
  private notion: Client;
  private databaseId: string;

  constructor() {
    this.notion = new Client({
      auth: process.env.NOTION_API_KEY,
    });
    this.databaseId = process.env.NOTION_DATABASE_ID || '';
  }

  async getTodayTasks(): Promise<Task[]> {
    if (!this.databaseId) {
      console.error('❌ NOTION_DATABASE_ID não configurado');
      return [];
    }

    try {
      const diaDeHoje = getBrasiliaWeekday();

      const response = await this.notion.databases.query({
        database_id: this.databaseId,
        filter: {
          or: [
            { property: 'Dia da semana', select: { equals: diaDeHoje } },
            { property: 'Dia da semana', select: { equals: 'Todos' } },
          ],
        },
      });

      return response.results
        .map((page: any) => {
          const props = page.properties;
          const scheduledTime = props['Horário']?.rich_text?.[0]?.plain_text || '';
          const { isNow, isOverdue } = getTaskStatus(scheduledTime);
          return {
            id: page.id,
            pageId: page.id,
            title: props['Bloco']?.title?.[0]?.plain_text || 'Sem título',
            scheduledTime,
            completed: props.Status?.select?.name === 'Concluído',
            isNow,
            isOverdue,
          };
        })
        .filter((task: Task) => !task.completed)
        .sort((a: Task, b: Task) => {
          const ta = parseStartMinutes(a.scheduledTime);
          const tb = parseStartMinutes(b.scheduledTime);
          if (ta === null && tb === null) return 0;
          if (ta === null) return 1;
          if (tb === null) return -1;
          return ta - tb;
        });
    } catch (error) {
      console.error('❌ Erro ao buscar tarefas:', error);
      return [];
    }
  }

  async markTaskAsComplete(pageId: string): Promise<void> {
    try {
      await this.notion.pages.update({
        page_id: pageId,
        properties: {
          Status: {
            select: {
              name: 'Concluído',
            },
          },
        },
      });
      console.log(`✅ Tarefa ${pageId} marcada como completa`);
    } catch (error) {
      console.error('❌ Erro ao marcar tarefa:', error);
      throw error;
    }
  }

  async resetDailyStatuses(): Promise<void> {
    if (!this.databaseId) return;

    try {
      const response = await this.notion.databases.query({ database_id: this.databaseId });
      const toReset = response.results.filter(
        (page: any) => page.properties.Status?.select?.name && page.properties.Status.select.name !== 'Não iniciado'
      );

      for (const page of toReset) {
        await this.notion.pages.update({
          page_id: page.id,
          properties: { Status: { select: { name: 'Não iniciado' } } },
        });
      }

      console.log(`🔄 Reset diário: ${toReset.length} tarefa(s) voltaram para "Não iniciado"`);
    } catch (error) {
      console.error('❌ Erro no reset diário de tarefas:', error);
    }
  }
}
