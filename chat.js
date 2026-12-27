const chatForm = document.getElementById('chat-form');
const chatHistory = [];
const el = id => document.getElementById(id);
for (const suggestion of document.querySelectorAll('.suggestions button')) {
  suggestion.onclick = () => {
    el('question').value = suggestion.textContent;
    el('question').focus();
  };
}
function addMessage(role, content) {
  const message = document.createElement('p');
  message.className = 'message ' + role;
  message.textContent = content;
  const thread = document.getElementById('messages');
  thread.append(message);
  thread.scrollTop = thread.scrollHeight;
}
chatForm.addEventListener('submit', async event => {
  event.preventDefault();
  const question = el('question');
  const content = question.value.trim();
  if (!content) return;
  const send = el('send-chat');
  const status = el('chat-status');
  send.disabled = true;
  question.disabled = true;
  status.textContent = 'Checking your trip…';
  const turn = {role: 'user', content};
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'X-Chat-Access-Code': el('access-code').value},
      body: JSON.stringify({messages: [...chatHistory.slice(-8), turn]}),
    });
    const result = await response.json();
    if (!response.ok) {
      status.textContent = result.error || 'Chat unavailable.';
      if (response.status === 401) {
        const access = el('access-code');
        access.closest('details').open = true;
        access.focus();
      }
      return;
    }
    addMessage('user', content);
    addMessage('assistant', result.reply);
    if (result.sources?.length) {
      const sources = document.createElement('details');
      const heading = document.createElement('summary');
      heading.textContent = 'View ' + result.sources.length + ' retrieved demo database records';
      sources.append(heading);
      for (const source of result.sources) {
        const card = document.createElement('details');
        const label = document.createElement('summary');
        label.textContent = source.id + ' · ' + source.title + ' · ' + source.detail;
        const fields = document.createElement('pre');
        fields.textContent = JSON.stringify(source.record, null, 2);
        card.append(label, fields);
        sources.append(card);
      }
      el('messages').append(sources);
      if (result.mode === 'database') status.textContent = 'Answer from database rules.';
    }
    chatHistory.push(turn, {role: 'assistant', content: result.reply.slice(0, 1200)});
    question.value = '';
    status.textContent = result.mode === 'database' ? 'Answer assembled from the demo database.' : 'Groq answer grounded in retrieved records.';
  } catch {
    status.textContent = 'Chat is unavailable. Try again from the deployed site.';
  } finally {
    send.disabled = false;
    question.disabled = false;
    if (document.activeElement !== el('access-code')) question.focus();
  }
});
