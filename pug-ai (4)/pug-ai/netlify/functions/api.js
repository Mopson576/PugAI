const core = require('../../core.js');

exports.handler = async event => {
  const reply = (statusCode, obj) => ({ statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) });
  const action = core[event.path.split('/').pop()];
  if (event.httpMethod !== 'POST' || !action) return reply(404, { error: 'Не найдено' });
  try {
    return reply(200, await action(JSON.parse(event.body)));
  } catch (e) {
    return reply(500, { error: e.message });
  }
};
