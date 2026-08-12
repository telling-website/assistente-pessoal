import { Client } from '@notionhq/client';

interface Task {
  id: string;
  pageId: string;
  title: string;
  scheduledTime: string;
  completed: boolean;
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
      const response = await this.notion.databases.query({
        database_id: this.databaseId,
      });

      return response.results
        .map((page: any) => {
          const props = page.properties;
          return {
            id: page.id,
            pageId: page.id,
            title: props.Name?.title?.[0]?.plain_text || 'Sem título',
            scheduledTime: props['Horário']?.time || '',
            completed: props.Status?.status?.name === 'Done',
          };
        })
        .filter((task: Task) => !task.completed);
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
            status: {
              name: 'Done',
            },
          },
        },
      });
      console.log(`✅ Tarefa ${pageId} marcada como completa`);
    } catch (error) {
      console.error('❌ Erro ao marcar tarefa:', error);
    }
  }
}
