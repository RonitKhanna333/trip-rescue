const chatForm = document.getElementById('chat-form');
const chatHistory = [];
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
  const snapshot = [
    'Arrival deadline: ' + el('deadline').value,
    'Budget: ₹' + el('budget').value,
    ...Array.from(el('routes').children, route =>
      Array.from(route.children, detail => detail.textContent).join(' · ')),
    el('trip').textContent,
    el('policy').textContent,
    el('payment').textContent,
  ].join('\n');
  const turn = {role: 'user', content};
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'X-Chat-Access-Code': el('access-code').value},
      body: JSON.stringify({messages: [...chatHistory.slice(-8), turn], scenario: snapshot}),
    });
    const result = await response.json();
    if (!response.ok) {
      status.textContent = result.error || 'Chat unavailable.';
      return;
    }
    addMessage('user', content);
    addMessage('assistant', result.reply);
    chatHistory.push(turn, {role: 'assistant', content: result.reply.slice(0, 1200)});
    question.value = '';
    status.textContent = '';
  } catch {
    status.textContent = 'Chat is unavailable. Try again from the deployed site.';
  } finally {
    send.disabled = false;
    question.disabled = false;
    question.focus();
  }
});
