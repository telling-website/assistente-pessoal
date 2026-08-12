import express from 'express';
import dotenv from 'dotenv';
import { NotionService } from './services/notion.js';
import { FirebaseService } from './services/firebase.js';
import { NotificationScheduler } from './services/scheduler.js';

dotenv.config();

const app = express();
app.use(express.json());

const notion = new NotionService();
const firebase = new FirebaseService();
const scheduler = new NotificationScheduler(notion, firebase);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/task-complete', async (req, res) => {
  try {
    const { taskId, notionPageId } = req.body;
    await notion.markTaskAsComplete(notionPageId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.get('/tasks', async (req, res) => {
  try {
    const tasks = await notion.getTodayTasks();
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📱 App pode se conectar a http://localhost:${PORT}`);

  scheduler.start();
  console.log('⏰ Agendador de notificações iniciado!');
});
