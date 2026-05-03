import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import admin from 'firebase-admin';
import firebaseConfig from './firebase-applet-config.json' assert { type: 'json' };

import { getFirestore } from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    projectId: firebaseConfig.projectId,
  });
}
const db = getFirestore(firebaseConfig.firestoreDatabaseId);

let lastSeenUpdates: any[] = [];

const escapeHtml = (text: string) => {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Telegram Webhook Endpoint
  app.post('/api/telegram-webhook', async (req, res) => {
    const update = req.body;
    
    // Fetch settings from Firestore for dynamic bot token
    const settingsDoc = await db.collection('settings').doc('site').get();
    const settings = settingsDoc.exists ? settingsDoc.data() : {};
    
    console.log('--- TELEGRAM WEBHOOK INCOMING ---');
    // ... rest of logic uses botToken which we will fetch inside the block below if needed
    
    // Store for debugging
    lastSeenUpdates.unshift({
      chat_id: update.message?.chat?.id || update.callback_query?.message?.chat?.id,
      chat_title: update.message?.chat?.title || update.message?.chat?.username || 'Personal',
      user: update.message?.from?.first_name || update.callback_query?.from?.first_name,
      text: update.message?.text || (update.callback_query ? `Button: ${update.callback_query.data}` : 'Unknown'),
      date: new Date().toLocaleString()
    });
    if (lastSeenUpdates.length > 20) lastSeenUpdates.pop();

    const { callback_query } = update;
    
    if (callback_query) {
      const { data, message, from, id: callbackQueryId } = callback_query;
      console.log(`Callback Query received: ${data} from ${from.first_name}`);
      
      const [action, orderId] = data.split(':');
      const botToken = settings?.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN?.trim();

      if (!botToken) {
        console.error('Webhook Error: TELEGRAM_BOT_TOKEN missing');
        return res.sendStatus(200); // Still send 200 to Telegram
      }

      try {
        const orderRef = db.collection('orders').doc(orderId);
        const orderDoc = await orderRef.get();

        if (!orderDoc.exists) {
          console.error(`Order not found in Firestore: ${orderId}`);
          await axios.post(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
            callback_query_id: callbackQueryId,
            text: '❌ Order not found in database!',
            show_alert: true
          });
          return res.sendStatus(200);
        }

        let newStatus = '';
        let statusText = '';
        if (action === 'confirm') {
          newStatus = 'processing';
          statusText = '✅ Confirmed';
        } else if (action === 'reject') {
          newStatus = 'cancelled';
          statusText = '❌ Rejected';
        }

        if (newStatus) {
          console.log(`Updating order ${orderId} to status: ${newStatus}`);
          await orderRef.update({ 
            status: newStatus,
            updatedBy: `Telegram: ${from.first_name}`,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });

          // Reconstruct message with status
          const originalText = message.text || '';
          // Remove the "Please confirm..." line if it exists
          const cleanText = originalText.split('━━━━━━━━━━━━━━━━━━━━')[0] || originalText;
          
          const updatedText = `${cleanText.trim()}\n\n━━━━━━━━━━━━━━━━━━━━\n<b>Status: ${statusText}</b>\n<i>Action by: ${from.first_name}${from.username ? ` (@${from.username})` : ''}</i>\n━━━━━━━━━━━━━━━━━━━━`;

          console.log('Updating Telegram message UI...');
          await axios.post(`https://api.telegram.org/bot${botToken}/editMessageText`, {
            chat_id: message.chat.id,
            message_id: message.message_id,
            text: updatedText,
            parse_mode: 'HTML',
            reply_markup: { inline_keyboard: [] } // This REMOVES the buttons
          });

          await axios.post(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
            callback_query_id: callbackQueryId,
            text: `Order ${action === 'confirm' ? 'Confirmed' : 'Rejected'} Successfully!`,
          });
          
          console.log('Webhook processing completed successfully');
        }
      } catch (error: any) {
        console.error('Telegram Webhook Logic Error:', error.response?.data || error.message);
        // Try to answer the callback even if logic failed so the loading spinner stops in Telegram
        try {
          await axios.post(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
            callback_query_id: callbackQueryId,
            text: '⚠️ Error processing request. Please try again.',
          });
        } catch (e) {}
      }
    }
    
    res.sendStatus(200);
  });

  // Delete Webhook (Fixes getUpdates issues)
  app.get('/api/telegram-delete-webhook', async (req, res) => {
    const settingsDoc = await db.collection('settings').doc('site').get();
    const settings = settingsDoc.exists ? settingsDoc.data() : {};
    const botToken = settings?.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!botToken) return res.status(400).json({ error: 'Token missing' });
    try {
      const response = await axios.get(`https://api.telegram.org/bot${botToken}/deleteWebhook?drop_pending_updates=true`);
      res.send(`<h1>Webhook Deleted</h1><p>Success: ${response.data.ok}</p><p><a href="/api/telegram-debug">Go back to Debugger</a></p>`);
    } catch (error: any) {
      res.status(500).json({ error: error.message, details: error.response?.data });
    }
  });

  // Set Webhook Manually
  app.get('/api/telegram-set-webhook', async (req, res) => {
    const settingsDoc = await db.collection('settings').doc('site').get();
    const settings = settingsDoc.exists ? settingsDoc.data() : {};
    const botToken = settings?.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN?.trim();
    const appUrl = process.env.APP_URL?.trim();
    if (!botToken || !appUrl) return res.status(400).json({ error: 'Token or App URL missing' });
    try {
      const webhookUrl = `${appUrl}/api/telegram-webhook`;
      const response = await axios.post(`https://api.telegram.org/bot${botToken}/setWebhook`, {
        url: webhookUrl
      });
      res.send(`<h1>Webhook Set</h1><p>URL: ${webhookUrl}</p><p>Success: ${response.data.ok}</p><p><a href="/api/telegram-debug">Go back to Debugger</a></p>`);
    } catch (error: any) {
      res.status(500).json({ error: error.message, details: error.response?.data });
    }
  });

  // Debug endpoint to find Chat ID
  app.get('/api/telegram-debug', async (req, res) => {
    const settingsDoc = await db.collection('settings').doc('site').get();
    const settings = settingsDoc.exists ? settingsDoc.data() : {};
    const botToken = settings?.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = settings?.telegramChatId || process.env.TELEGRAM_CHAT_ID?.trim();

    if (!botToken) {
      return res.status(500).json({ 
        error: 'Bot Token missing', 
        advice: 'Go to Settings > Secrets and add TELEGRAM_BOT_TOKEN' 
      });
    }

    try {
      const botInfo = await axios.get(`https://api.telegram.org/bot${botToken}/getMe`);
      const webhookInfo = await axios.get(`https://api.telegram.org/bot${botToken}/getWebhookInfo`);
      
      let chatAccess: any = null;
      if (chatId) {
        try {
          const chatRes = await axios.get(`https://api.telegram.org/bot${botToken}/getChat?chat_id=${chatId}`);
          chatAccess = chatRes.data.result;
        } catch (e: any) {
          chatAccess = { error: e.response?.data?.description || e.message };
        }
      }

      let updates: any[] = [];
      let getUpdatesError = null;
      try {
        const response = await axios.get(`https://api.telegram.org/bot${botToken}/getUpdates?timeout=1`);
        updates = response.data.result.map((u: any) => {
          const message = u.message || u.channel_post || u.callback_query?.message;
          return {
            chat_id: message?.chat?.id,
            chat_type: message?.chat?.type,
            chat_title: message?.chat?.title || message?.chat?.username || 'Personal Chat',
            from_user: message?.from?.username || message?.from?.first_name || 'N/A',
            text_received: message?.text || 'N/A',
            date: new Date(message?.date * 1000).toLocaleString(),
            source: 'getUpdates'
          };
        });
      } catch (e: any) {
        getUpdatesError = e.response?.data?.description || e.message;
      }

      const allRecentChats = [...lastSeenUpdates.map(u => ({ ...u, source: 'Webhook' })), ...updates];

      res.send(`
        <html>
          <head>
            <title>Telegram Debugger</title>
            <style>
              body { font-family: 'Courier New', monospace; background: #f4f4f9; padding: 20px; color: #333; line-height: 1.6; }
              .card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); margin-bottom: 20px; border-left: 5px solid #0088cc; }
              h1 { color: #0088cc; border-bottom: 2px solid #0088cc; padding-bottom: 10px; }
              h2 { font-size: 1.2em; margin-top: 0; color: #555; }
              pre { background: #222; color: #0f0; padding: 15px; border-radius: 5px; overflow-x: auto; font-size: 13px; }
              .btn { display: inline-block; padding: 10px 20px; background: #0088cc; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; margin-right: 10px; }
              .btn-red { background: #cc0000; }
              .success { color: green; font-weight: bold; }
              .error { color: red; font-weight: bold; }
              .chat-item { border-bottom: 1px solid #eee; padding: 10px 0; }
              .chat-id { font-weight: bold; color: #0088cc; background: #eef; padding: 2px 5px; border-radius: 3px; cursor: pointer; }
            </style>
          </head>
          <body>
            <h1>Telegram Bot Debugger</h1>
            
            <div class="card">
              <h2>1. Bot Identity (Check if this is the right bot!)</h2>
              <p><b>Name:</b> ${botInfo.data.result.first_name}</p>
              <p><b>Username:</b> @${botInfo.data.result.username}</p>
              <p><b>Bot ID:</b> ${botInfo.data.result.id}</p>
              <p><b>Can Join Groups:</b> ${botInfo.data.result.can_join_groups}</p>
            </div>

            <div class="card">
              <h2>2. Current Configuration & Access Check</h2>
              <p><b>Chat ID in Secrets:</b> <code class="chat-id">${chatId || 'NOT SET'}</code></p>
              <p><b>Webhook URL:</b> ${webhookInfo.data.result.url || '<span class="error">None</span>'}</p>
              <div style="background: #eee; padding: 10px; border-radius: 5px; margin: 10px 0;">
                <h3>Access Verification Result:</h3>
                ${chatAccess ? (chatAccess.error ? 
                  `<p class="error">❌ Bot cannot find this chat: ${chatAccess.error}</p>` : 
                  `<p class="success">✅ Bot has access to: ${chatAccess.title || chatAccess.first_name || 'Chat'}</p>
                   <p>Type: ${chatAccess.type} | ID: ${chatAccess.id}</p>`) : 
                  '<p>No Chat ID provided in Secrets.</p>'}
              </div>
              <p>
                <a href="/api/telegram-set-webhook" class="btn">Force Set Webhook</a>
                <a href="/api/telegram-delete-webhook" class="btn btn-red">Reset Webhook</a>
                <a href="${process.env.APP_URL}/api/send-telegram-test?chatId=${chatId}" class="btn" target="_blank">Test Current ID</a>
              </p>
              <p><small>If buttons in Telegram don't work, click "Force Set Webhook" above.</small></p>
            </div>

            <div class="card">
              <h2>3. Recent Activity (Find your Chat ID here)</h2>
              <p>Send a message to your bot in the group, then refresh this page.</p>
              ${allRecentChats.length === 0 ? '<p class="error">No messages received yet.</p>' : ''}
              ${allRecentChats.map(c => `
                <div class="chat-item">
                  <p><b>Source:</b> ${c.source} | <b>Date:</b> ${c.date}</p>
                  <p><b>From:</b> ${c.user || c.from_user} | <b>Chat:</b> ${c.chat_title}</p>
                  <p><b>Message:</b> ${c.text || c.text_received}</p>
                  <p><b>COPY THIS CHAT ID:</b> <code class="chat-id" onclick="navigator.clipboard.writeText('${c.chat_id}')">${c.chat_id}</code></p>
                </div>
              `).join('')}
              ${getUpdatesError ? `<p class="error">Note: getUpdates is blocked by webhook. Use the red button above to fix.</p>` : ''}
            </div>

            <div class="card">
              <h2>4. Troubleshooting</h2>
              <ul>
                <li>Make sure the bot is an <b>ADMIN</b> in the group.</li>
                <li>Make sure you copied the <b>MINUS SIGN (-)</b> if the ID has one.</li>
                <li>If you changed the bot, you MUST update the <b>TELEGRAM_BOT_TOKEN</b> in Secrets.</li>
              </ul>
            </div>
          </body>
        </html>
      `);
    } catch (error: any) {
      res.status(500).send(`<h1>Connection Failed</h1><p class="error">${error.response?.data?.description || error.message}</p><p>Check your Bot Token in Secrets.</p>`);
    }
  });

  // Test endpoint for Telegram
  app.get('/api/send-telegram-test', async (req, res) => {
    const { chatId: queryChatId } = req.query;
    const settingsDoc = await db.collection('settings').doc('site').get();
    const settings = settingsDoc.exists ? settingsDoc.data() : {};
    const botToken = settings?.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = queryChatId || settings?.telegramChatId || process.env.TELEGRAM_CHAT_ID?.trim();
    
    if (!botToken || !chatId) {
      return res.status(400).json({ error: 'Missing token or chatId' });
    }

    try {
      const formattedChatId = !isNaN(Number(chatId)) ? Number(chatId) : chatId;
      const response = await axios.post(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        chat_id: formattedChatId,
        text: '<b>✅ Debug Test</b>\nIf you see this, your Chat ID and Token are correct!',
        parse_mode: 'HTML'
      });
      res.json({ success: true, data: response.data });
    } catch (error: any) {
      res.status(500).json({ 
        success: false, 
        error: error.response?.data?.description || error.message,
        chat_id_attempted: chatId
      });
    }
  });

  // Proxy for sending Telegram messages (to keep token secret)
  app.post('/api/send-telegram', async (req, res) => {
    const { message, orderId } = req.body;
    
    const settingsDoc = await db.collection('settings').doc('site').get();
    const settings = settingsDoc.exists ? settingsDoc.data() : {};
    
    const botToken = settings?.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = settings?.telegramChatId || process.env.TELEGRAM_CHAT_ID?.trim();

    console.log('Attempting to send Telegram message for order:', orderId);
    console.log('Bot Token exists:', !!botToken);
    console.log('Chat ID exists:', !!chatId);

    if (!botToken || !chatId) {
      console.error('Telegram configuration missing!');
      return res.status(500).json({ error: 'Telegram Bot Token or Chat ID is missing in Secrets' });
    }

    // Convert string ID to number if it's a numeric ID (Telegram requirement)
    // This handles negative IDs (groups/channels) correctly as numbers
    const formattedChatId = !isNaN(Number(chatId)) ? Number(chatId) : chatId;

    try {
      console.log('Sending to Formatted Chat ID:', formattedChatId);
      const response = await axios.post(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        chat_id: formattedChatId,
        text: message,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              { text: '✅ Order Confirmed', callback_data: `confirm:${orderId}` },
              { text: '❌ Rejected', callback_data: `reject:${orderId}` }
            ]
          ]
        }
      });
      console.log('Telegram message sent successfully. Response:', response.data);
      res.json(response.data);
    } catch (error: any) {
      const telegramError = error.response?.data;
      console.error('Telegram API Error Details:', JSON.stringify(telegramError, null, 2));
      res.status(500).json({ 
        error: 'Telegram API Error', 
        details: telegramError?.description || error.message,
        errorCode: telegramError?.error_code
      });
    }
  });

  // Setup Webhook on startup
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const appUrl = process.env.APP_URL;
  console.log('Telegram Setup - Bot Token exists:', !!botToken);
  console.log('Telegram Setup - APP_URL:', appUrl);
  
  if (botToken && appUrl) {
    try {
      await axios.post(`https://api.telegram.org/bot${botToken}/setWebhook`, {
        url: `${appUrl}/api/telegram-webhook`
      });
      console.log('Telegram Webhook set successfully');
    } catch (error) {
      console.error('Failed to set Telegram Webhook:', error);
    }
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
