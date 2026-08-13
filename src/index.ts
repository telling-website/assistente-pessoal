import express from 'express';
import dotenv from 'dotenv';
import { NotionService } from './services/notion.js';
import { NtfyService } from './services/ntfy.js';
import { NotificationScheduler } from './services/scheduler.js';
import { msUntilNextBrasiliaMidnight } from './services/time.js';

dotenv.config();

// DEBUG
console.log('🔍 Variáveis carregadas:');
console.log('NOTION_API_KEY:', process.env.NOTION_API_KEY ? '✅ OK' : '❌ VAZIO');
console.log('NOTION_DATABASE_ID:', process.env.NOTION_DATABASE_ID ? '✅ OK' : '❌ VAZIO');
console.log('NTFY_TOPIC:', process.env.NTFY_TOPIC ? '✅ OK' : '❌ VAZIO');

const app = express();
app.use(express.json());

const notion = new NotionService();
const ntfy = new NtfyService();
const scheduler = new NotificationScheduler(notion, ntfy);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/task-complete', async (req, res) => {
  try {
    const { pageId } = req.body;
    await notion.markTaskAsComplete(pageId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.post('/task-start', async (req, res) => {
  try {
    const { pageId } = req.body;
    await notion.markTaskAsStarted(pageId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
});

app.post('/task-skip', async (req, res) => {
  try {
    const { pageId } = req.body;
    await notion.markTaskAsSkipped(pageId);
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

function scheduleDailyReset() {
  const runReset = async () => {
    await notion.resetDailyStatuses();
    scheduler.clearSentNotifications();
  };

  setTimeout(() => {
    runReset();
    setInterval(runReset, 24 * 60 * 60 * 1000);
  }, msUntilNextBrasiliaMidnight());
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📱 App pode se conectar a http://localhost:${PORT}`);

  scheduler.start();
  console.log('⏰ Agendador de notificações iniciado!');

  scheduleDailyReset();
  console.log('🔄 Reset diário de tarefas agendado para meia-noite (Brasília)');
});
