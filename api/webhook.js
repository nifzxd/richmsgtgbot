import {
  doc,
  heading,
  paragraph,
  divider,
  blockquote,
  pullquote,
  list,
  table,
  details,
  footer,
  pre,
  math,
  mathBlock,
  photo,
  video,
  audio,
  figure,
  collage,
  slideshow,
  button,
  buttonRow,
  bold,
  italic,
  underline,
  strike,
  code,
  marked,
  sub,
  sup,
  spoiler,
  link,
  emoji,
  unsafeRawInline,
} from '../dist/rich.js';

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;
const BOT_USERNAME = process.env.BOT_USERNAME || 'richmsgtgbot';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || 'bot-assets';
const PROMPT_FILENAME = process.env.PROMPT_FILENAME || 'rich-message-prompt.txt';

const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function tgApi(method, payload) {
  const res = await fetch(`${API_URL}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

async function isChannelAdmin(chatId, userId) {
  const res = await tgApi('getChatMember', {
    chat_id: chatId,
    user_id: userId,
  });
  if (!res.ok) return false;
  const status = res.result?.status;
  return status === 'creator' || status === 'administrator';
}

async function sendTextDocument(chatId, filename, content, caption = '', mimeType = 'text/plain;charset=utf-8') {
  const form = new FormData();
  form.append('chat_id', String(chatId));
  form.append('document', new Blob([content], { type: mimeType }), filename);
  if (caption) {
    form.append('caption', caption);
    form.append('parse_mode', 'HTML');
  }
  const res = await fetch(`${API_URL}/sendDocument`, {
    method: 'POST',
    body: form,
  });
  return res.json();
}

async function sendPromptFromSupabase(chatId) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    throw new Error('Env SUPABASE_URL atau SUPABASE_SERVICE_KEY belum diatur di Vercel.');
  }

  const storageUrl = `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/${SUPABASE_BUCKET}/${PROMPT_FILENAME}`;
  const res = await fetch(storageUrl, {
    headers: {
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase Storage (${res.status}): ${errText}`);
  }

  const content = await res.text();
  return sendTextDocument(
    chatId,
    PROMPT_FILENAME,
    content,
    '📄 <b>System Prompt Generator JSON Rich Message</b>\nKirim file ini ke AI untuk mengubah teks bebas menjadi payload JSON.'
  );
}

function getMainMenu() {
  const text =
    '⚡ <b>Rich Message Builder</b>\n' +
    'Engine: <code>tg-rich-messages</code>\n\n' +
    'Kirim array JSON kapan saja untuk langsung merender Rich Message.\n' +
    'Pilih menu di bawah untuk panduan atau file prompt AI:';

  const reply_markup = {
    inline_keyboard: [
      [
        { text: '📢 Post ke Channel', callback_data: 'menu_post' },
        { text: '🔍 Cek Compile HTML', callback_data: 'menu_html' },
      ],
      [
        { text: '📄 File Prompt JSON', callback_data: 'menu_tpl' },
        { text: '📚 Daftar Tag', callback_data: 'menu_tags' },
      ],
      [
        {
          text: '➕ Add Bot ke Channel',
          url: `https://t.me/${BOT_USERNAME}?startchannel&admin=post_messages`,
        },
        { text: '👤 Developer', url: 'https://t.me/nifzz' },
      ],
    ],
  };

  return { text, reply_markup };
}

function parseInline(node) {
  if (typeof node === 'string' || typeof node === 'number') return node;
  if (Array.isArray(node)) return node.map(parseInline);
  if (!node || typeof node !== 'object') return '';

  if ('b' in node) return bold(parseInline(node.b));
  if ('i' in node) return italic(parseInline(node.i));
  if ('u' in node) return underline(parseInline(node.u));
  if ('s' in node) return strike(parseInline(node.s));
  if ('mark' in node) return marked(parseInline(node.mark));
  if ('sub' in node) return sub(parseInline(node.sub));
  if ('sup' in node) return sup(parseInline(node.sup));
  if ('spoiler' in node) return spoiler(parseInline(node.spoiler));
  if ('code' in node) return code(String(node.code));
  if ('math' in node) return math(String(node.math));
  if ('a' in node || 'link' in node) {
    const a = node.a || node.link;
    return link(parseInline(a.text || a.url), a.url);
  }
  if ('emoji' in node) {
    return emoji(String(node.emoji.id), String(node.emoji.char || '👍'));
  }
  if ('mix' in node) return parseInline(node.mix);
  if ('raw' in node) return unsafeRawInline(String(node.raw));

  return '';
}

function buildRichDocument(blocks) {
  if (!Array.isArray(blocks)) {
    throw new Error('JSON harus berupa array [ ... ]');
  }

  const nodes = [];

  for (const item of blocks) {
    if (!item || typeof item !== 'object') continue;

    if ('title' in item) {
      nodes.push(heading(1, parseInline(item.title)));
      continue;
    }
    if ('subtitle' in item) {
      nodes.push(heading(2, parseInline(item.subtitle)));
      continue;
    }
    const hKey = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].find((k) => k in item);
    if (hKey) {
      nodes.push(heading(Number(hKey[1]), parseInline(item[hKey])));
      continue;
    }

    const pKey = ['p', 'text', 'body', 'mix'].find((k) => k in item);
    if (pKey) {
      nodes.push(paragraph(parseInline(item[pKey])));
      continue;
    }

    if (item.hr) {
      nodes.push(divider());
      continue;
    }

    if ('blockquote' in item || 'quote' in item) {
      const bq = item.blockquote ?? item.quote;
      if (typeof bq === 'object' && bq !== null) {
        nodes.push(
          blockquote(parseInline(bq.text || ''), bq.cite, {
            expandable: Boolean(bq.expandable),
          })
        );
      } else {
        nodes.push(blockquote(parseInline(bq)));
      }
      continue;
    }

    if ('aside' in item && typeof item.aside === 'object') {
      nodes.push(pullquote(parseInline(item.aside.text || ''), item.aside.cite));
      continue;
    }

    if ('details' in item && typeof item.details === 'object') {
      nodes.push(
        details(
          parseInline(item.details.summary || 'Details'),
          parseInline(item.details.content || ''),
          { open: Boolean(item.details.open) }
        )
      );
      continue;
    }

    if ('ul' in item && Array.isArray(item.ul)) {
      nodes.push(list(item.ul.map(parseInline)));
      continue;
    }
    if ('ol' in item && Array.isArray(item.ol)) {
      nodes.push(list(item.ol.map(parseInline), { ordered: true }));
      continue;
    }
    if ('checkbox' in item && Array.isArray(item.checkbox)) {
      nodes.push(
        list(
          item.checkbox.map((cb) => ({
            content: parseInline(cb.text || ''),
            checkbox: true,
            checked: Boolean(cb.checked),
          }))
        )
      );
      continue;
    }

    if ('table' in item && typeof item.table === 'object') {
      const rows = [];
      if (Array.isArray(item.table.headers)) {
        rows.push(
          item.table.headers.map((h) => ({ content: parseInline(h), header: true }))
        );
      }
      if (Array.isArray(item.table.rows)) {
        for (const r of item.table.rows) {
          rows.push(r.map((cell) => parseInline(cell)));
        }
      }
      nodes.push(
        table(rows, {
          bordered: item.table.bordered ?? true,
          striped: item.table.striped ?? true,
          caption: item.table.caption,
        })
      );
      continue;
    }

    if ('pre' in item && typeof item.pre === 'object') {
      nodes.push(pre(String(item.pre.text || ''), item.pre.lang));
      continue;
    }
    if ('mathBlock' in item) {
      nodes.push(mathBlock(String(item.mathBlock)));
      continue;
    }

    if ('img' in item && typeof item.img === 'object') {
      nodes.push(
        photo(item.img.src, {
          caption: item.img.caption ? parseInline(item.img.caption) : undefined,
          credit: item.img.credit,
          spoiler: item.img.spoiler,
        })
      );
      continue;
    }
    if ('figure' in item && typeof item.figure === 'object') {
      const mediaNode = photo(item.figure.src, {
        credit: item.figure.credit,
        spoiler: item.figure.spoiler,
      });
      nodes.push(
        figure(
          mediaNode,
          item.figure.caption ? parseInline(item.figure.caption) : ''
        )
      );
      continue;
    }
    if ('video' in item && typeof item.video === 'object') {
      nodes.push(video(item.video.src));
      continue;
    }
    if ('audio' in item && typeof item.audio === 'object') {
      nodes.push(audio(item.audio.src));
      continue;
    }
    if ('collage' in item && Array.isArray(item.collage?.items)) {
      nodes.push(collage(item.collage.items, { caption: item.collage.caption }));
      continue;
    }
    if ('slideshow' in item && Array.isArray(item.slideshow?.items)) {
      nodes.push(slideshow(item.slideshow.items));
      continue;
    }

    if ('footer' in item) {
      nodes.push(footer(parseInline(item.footer)));
      continue;
    }

    if ('raw' in item) {
      nodes.push(paragraph(unsafeRawInline(String(item.raw))));
      continue;
    }

    const btnKey = ['buttonsInline', 'buttons'].find((k) => k in item);
    if (btnKey && Array.isArray(item[btnKey])) {
      for (const row of item[btnKey]) {
        if (!Array.isArray(row) || row.length === 0) continue;
        const btns = row.map((b) => {
          const opts = b.url
            ? { type: 'url', url: b.url, style: b.style }
            : b.copy_text
              ? { type: 'copy_text', text: b.copy_text, style: b.style }
              : { type: 'callback_data', data: b.callback_data || 'noop', style: b.style };
          return button(String(b.text || 'Button'), opts);
        });
        nodes.push(buttonRow(btns));
      }
    }
  }

  return doc(...nodes).validate();
}

function extractJson(rawText) {
  let clean = rawText
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim();
  if (clean.startsWith('```')) {
    clean = clean.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  }
  return JSON.parse(clean);
}

async function handleCallback(cq) {
  const chatId = cq.message?.chat?.id;
  const msgId = cq.message?.message_id;
  const data = cq.data;

  await tgApi('answerCallbackQuery', { callback_query_id: cq.id });

  const backBtn = [[{ text: '⬅️ Kembali ke Menu', callback_data: 'menu_home' }]];

  if (data === 'menu_home') {
    const { text, reply_markup } = getMainMenu();
    await tgApi('editMessageText', {
      chat_id: chatId,
      message_id: msgId,
      text,
      parse_mode: 'HTML',
      reply_markup,
    });
    return;
  }

  if (data === 'menu_post') {
    await tgApi('editMessageText', {
      chat_id: chatId,
      message_id: msgId,
      parse_mode: 'HTML',
      text:
        '📢 <b>Cara Post ke Channel</b>\n\n' +
        '1. Klik tombol <b>➕ Add Bot ke Channel</b> di menu utama.\n' +
        '2. Kirim pesan dengan format <code>/post @channel</code> di baris pertama, lalu paste JSON di baris berikutnya:\n\n' +
        '<pre>/post @channelmu\n[\n  { "h1": "⚠️ JUDUL" },\n  { "p": "Isi pesan..." }\n]</pre>\n' +
        '<i>Untuk private channel, ganti @username dengan ID (-100xxxx). Kamu harus berstatus admin/owner di channel tersebut.</i>',
      reply_markup: { inline_keyboard: backBtn },
    });
    return;
  }

  if (data === 'menu_html') {
    await tgApi('editMessageText', {
      chat_id: chatId,
      message_id: msgId,
      parse_mode: 'HTML',
      text:
        '🔍 <b>Cek Hasil Compile HTML</b>\n\n' +
        'Tambahkan <code>/html</code> sebelum JSON untuk melihat tag HTML hasil compile sebelum diposting:\n\n' +
        '<pre>/html\n[\n  { "h1": "Judul" },\n  { "aside": { "text": "Quote", "cite": "Nifz" } }\n]</pre>',
      reply_markup: { inline_keyboard: backBtn },
    });
    return;
  }

  if (data === 'menu_tpl') {
    try {
      await sendPromptFromSupabase(chatId);
    } catch (err) {
      await tgApi('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: `❌ <b>Gagal kirim file prompt:</b>\n<code>${escapeHtml(err.message || err)}</code>`,
      });
    }
    return;
  }

  if (data === 'menu_tags') {
    await tgApi('editMessageText', {
      chat_id: chatId,
      message_id: msgId,
      parse_mode: 'HTML',
      text:
        '📚 <b>Key JSON yang Didukung</b>\n\n' +
        '• <code>h1</code>–<code>h6</code> : Heading\n' +
        '• <code>p</code> / <code>mix</code> : Paragraf & inline (<code>b</code>, <code>i</code>, <code>u</code>, <code>s</code>, <code>code</code>, <code>spoiler</code>, <code>a</code>)\n' +
        '• <code>hr</code> : Garis pemisah (<code>true</code>)\n' +
        '• <code>aside</code> : Quote dengan <code>text</code> & <code>cite</code>\n' +
        '• <code>blockquote</code> : Kotak kutipan standar\n' +
        '• <code>table</code> : Tabel (<code>headers</code> & <code>rows</code>)\n' +
        '• <code>checkbox</code> / <code>ul</code> / <code>ol</code> : List\n' +
        '• <code>details</code> : Accordion (<code>summary</code> & <code>content</code>)\n' +
        '• <code>figure</code> / <code>img</code> : Media & caption\n' +
        '• <code>footer</code> : Catatan kaki\n' +
        '• <code>buttonsInline</code> : Tombol (<code>primary</code>, <code>success</code>, <code>danger</code>)',
      reply_markup: { inline_keyboard: backBtn },
    });
  }
}

export default async function handler(req, res) {
  if (!BOT_TOKEN) {
    return res.status(500).json({ ok: false, error: 'BOT_TOKEN is not configured' });
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      service: 'tg-rich-message-bot',
      mode: 'public',
      developer: '@nifzz',
      timestamp: new Date().toISOString(),
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  if (WEBHOOK_SECRET) {
    const incomingSecret = req.headers['x-telegram-bot-api-secret-token'];
    if (incomingSecret !== WEBHOOK_SECRET) {
      return res.status(401).json({ ok: false, error: 'Unauthorized' });
    }
  }

  const update = req.body;

  if (update?.callback_query) {
    await handleCallback(update.callback_query);
    return res.status(200).json({ ok: true });
  }

  const msg = update?.message;
  if (!msg || !msg.text) {
    return res.status(200).json({ ok: true });
  }

  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  const text = msg.text.trim();

  if (text === '/start') {
    const { text: menuText, reply_markup } = getMainMenu();
    await tgApi('sendMessage', {
      chat_id: chatId,
      text: menuText,
      parse_mode: 'HTML',
      reply_markup,
    });
    return res.status(200).json({ ok: true });
  }

  let mode = 'send';
  let targetChat = chatId;
  let rawJson = text;

  if (text.startsWith('/html')) {
    mode = 'html';
    rawJson = text.slice(5).trim();
  } else if (text.startsWith('/post ')) {
    const firstNewline = text.indexOf('\n');
    if (firstNewline === -1) {
      await tgApi('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: 'Format: <code>/post @channelmu\n[{"h1":"Judul"}]</code>',
      });
      return res.status(200).json({ ok: true });
    }
    targetChat = text.slice(6, firstNewline).trim();
    rawJson = text.slice(firstNewline + 1).trim();

    if (!userId || !(await isChannelAdmin(targetChat, userId))) {
      await tgApi('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: `⛔ Kamu harus menjadi admin/owner di <code>${escapeHtml(targetChat)}</code> (dan bot sudah ditambahkan sebagai admin) untuk menggunakan <code>/post</code>.`,
      });
      return res.status(200).json({ ok: true });
    }
  }

  try {
    const blocks = extractJson(rawJson);
    const richDoc = buildRichDocument(blocks);
    const richPayload = richDoc.toInputRichMessage();

    if (mode === 'html') {
      const escaped = escapeHtml(richPayload.html);
      if (escaped.length > 3900) {
        await sendTextDocument(
          chatId,
          'compiled-rich-message.html',
          richPayload.html,
          '🔍 <b>Hasil Compile HTML</b> (dikirim sebagai file karena melebihi batas karakter pesan)',
          'text/html;charset=utf-8'
        );
      } else {
        await tgApi('sendMessage', {
          chat_id: chatId,
          parse_mode: 'HTML',
          text: `<pre><code class="language-html">${escaped}</code></pre>`,
        });
      }
      return res.status(200).json({ ok: true });
    }

    const tgRes = await tgApi('sendRichMessage', {
      chat_id: targetChat,
      rich_message: richPayload,
    });

    if (!tgRes.ok) {
      await tgApi('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: `❌ <b>Telegram API Error:</b>\n<pre>${escapeHtml(JSON.stringify(tgRes, null, 2))}</pre>`,
      });
    } else if (targetChat !== chatId) {
      await tgApi('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: `✅ Rich Message terkirim ke <code>${escapeHtml(targetChat)}</code>`,
      });
    }
  } catch (err) {
    await tgApi('sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: `❌ <b>Error:</b>\n<code>${escapeHtml(err.message || err)}</code>`,
    });
  }

  return res.status(200).json({ ok: true });
}
