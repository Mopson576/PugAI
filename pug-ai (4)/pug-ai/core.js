// общие запросы к API Алисы: для server.js и для Netlify
async function yandex(endpoint, body) {
  const { YANDEX_API_KEY: key, YANDEX_FOLDER_ID: folder } = process.env;
  if (!key || !folder) throw new Error('На сервере не настроены YANDEX_API_KEY и YANDEX_FOLDER_ID');
  const r = await fetch('https://ai.api.cloud.yandex.net/v1/' + endpoint, {
    method: 'POST',
    headers: { Authorization: `Api-Key ${key}`, 'OpenAI-Project': folder, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`API Алисы ответил ${r.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

exports.chat = async ({ messages }) => {
  const data = await yandex('chat/completions', {
    model: `gpt://${process.env.YANDEX_FOLDER_ID}/aliceai-llm`,
    messages: [{ role: 'system', content: 'Ты PugAI, дружелюбный помощник-мопс. Отвечай по делу, на языке пользователя.' }, ...messages.slice(-20)],
    max_tokens: 2000,
  });
  return { text: data.choices[0].message.content };
};

exports.image = async ({ prompt }) => {
  const data = await yandex('images/generations', {
    model: `art://${process.env.YANDEX_FOLDER_ID}/aliceai-image-art-3.0`,
    prompt,
    size: '1024x1024',
  });
  const img = data.data[0];
  if (img.b64_json) return { image: 'data:image/png;base64,' + img.b64_json };
  const file = await fetch(img.url);
  const buf = Buffer.from(await file.arrayBuffer());
  return { image: `data:${file.headers.get('content-type')};base64,${buf.toString('base64')}` };
};
