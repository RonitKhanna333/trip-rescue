const db = require('./demo-db.json');

const minutes = time => {
  const [hours, mins] = time.split(':').map(Number);
  return hours * 60 + mins;
};

function retrieve(messages) {
  const userText = messages.filter(message => message.role === 'user').map(message => message.content).join('\n');
  const budgets = [...userText.matchAll(/(?:₹|rs\.?\s*|(?:budget|under|below|max)\s*[:=]?\s*)(\d[\d,]*)/gi)];
  const deadlines = [...userText.matchAll(/\b(\d{1,2})(?::([0-5]\d))?\s*(am|pm)\b|\b([01]\d|2[0-3]):([0-5]\d)\b/gi)];
  const budget = budgets.length ? Number(budgets.at(-1)[1].replaceAll(',', '')) : db.trip.budget;
  const time = deadlines.at(-1);
  const deadline = time && (!time[3] || (+time[1] >= 1 && +time[1] <= 12))
    ? (time[3] ? (+time[1] % 12 + (time[3].toLowerCase() === 'pm' ? 12 : 0)) * 60 + Number(time[2] || 0) : +time[4] * 60 + +time[5])
    : minutes(db.trip.deadline);
  const deadlineLabel = [Math.floor(deadline / 60), deadline % 60].map(value => String(value).padStart(2, '0')).join(':');
  const routes = db.routes.map(route => {
    const fare = route.legs.reduce((total, leg) => total + leg.fare, 0);
    const arrival = route.legs.at(-1).arrive;
    const transfers = route.transferMinimums.map((minimum, index) => ({
      minimum, available: minutes(route.legs[index + 1].depart) - minutes(route.legs[index].arrive),
    }));
    const blockers = [];
    if (route.legs.some(leg => leg.seats < 1)) blockers.push('sold out');
    if (transfers.some(transfer => transfer.available < transfer.minimum)) blockers.push('transfer too short');
    if (minutes(arrival) > deadline) blockers.push('arrives after ' + deadlineLabel);
    if (fare > budget) blockers.push('over ₹' + budget + ' budget');
    return {...route, fare, arrival, transfers, blockers};
  });
  const best = routes.filter(route => !route.blockers.length).sort((a, b) => a.fare - b.fare)[0];
  const policy = db.policies.find(record => record.id === db.trip.policyId);
  return {trip: db.trip, budget, deadline: deadlineLabel, routes, best: best?.id ?? null, policy, otherPolicies: db.policies.filter(record => record.id !== policy.id), refund: db.refund};
}

function sourceRecords(context) {
  return [
    {id: context.trip.id, title: context.trip.original, detail: context.trip.bookingStatus + ' · ₹' + context.trip.paid + ' paid', record: context.trip},
    ...context.routes.map(route => ({
      id: route.id, title: route.name,
      detail: '₹' + route.fare + ' · ' + route.arrival + ' IST · ' + (route.blockers.join(', ') || 'Fits your constraints'),
      record: route,
    })),
    ...[context.policy, ...context.otherPolicies].map(policy => ({id: policy.id, title: 'Refund policy ' + policy.version, detail: '₹' + policy.eligibleAmount + ' · ' + policy.status, record: policy})),
    {id: context.refund.id, title: 'Refund event', detail: context.refund.lastEvent, record: context.refund},
  ];
}

module.exports = {retrieve, sourceRecords};
