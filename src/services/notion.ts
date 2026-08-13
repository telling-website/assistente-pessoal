import { Client } from '@notionhq/client';

interface Task {
  id: string;
  pageId: string;
  title: string;
  scheduledTime: string;
  completed: boolean;
  isNow: boolean;
  isOverdue: boolean;
}

const DIAS_DA_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function startMinutes(scheduledTime: string): number | null {
  const match = scheduledTime.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

function parseTimeRange(scheduledTime: string): { start: number; end: number } | null {
  const match = scheduledTime.match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const start = parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  const end = parseInt(match[3], 10) * 60 + parseInt(match[4], 10);
  if (end <= start) return null; // bloco atravessa a meia-noite, não avaliamos
  return { start, end };
}

function getTaskStatus(scheduledTime: string): { isNow: boolean; isOverdue: boolean } {
  const range = parseTimeRange(scheduledTime);
  if (!range) return { isNow: false, isOverdue: false };
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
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
      const diaDeHoje = DIAS_DA_SEMANA[new Date().getDay()];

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
          const ta = startMinutes(a.scheduledTime);
          const tb = startMinutes(b.scheduledTime);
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
}
