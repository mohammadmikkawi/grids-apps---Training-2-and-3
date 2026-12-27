const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Open', 'In progress', 'Resolved'];
function validateIssue(title, severity, description) {
  if (typeof title !== 'string' || title.trim().length < 4 || title.trim().length > 80) return 'Title must be 4–80 characters.';
  if (!SEVERITIES.includes(severity)) return 'Choose a valid severity.';
  if (typeof description !== 'string' || description.trim().length < 8 || description.trim().length > 500) return 'Description must be 8–500 characters.';
  return null;
}
function createIssue(title, severity, description, id, createdAt) {
  const error = validateIssue(title, severity, description);
  if (error) throw new Error(error);
  return {id, title:title.trim(), severity, description:description.trim(), status:'Open', createdAt};
}
function nextStatus(status) {
  if (status === 'Open') return 'In progress';
  if (status === 'In progress') return 'Resolved';
  if (status === 'Resolved') return 'Open';
  throw new Error('Invalid status');
}
function filterIssues(issues, filter, query) {
  const key = query.trim().toLowerCase();
  return issues.filter(i => (filter === 'All' || i.status === filter) && (i.title.toLowerCase().includes(key) || i.description.toLowerCase().includes(key)));
}
function getReadiness(issues, checks) {
  const unresolved = issues.filter(i=>i.status !== 'Resolved');
  const blockers = unresolved.filter(i=>i.severity === 'Critical' || i.severity === 'High').length;
  const passed = checks.filter(c=>c.done).length;
  return {total:issues.length, open:unresolved.length, blockers, passed, totalChecks:checks.length, ready:checks.length > 0 && passed === checks.length && blockers === 0};
}
function parseState(raw) {
  const data = JSON.parse(raw);
  if (!data || data.version !== 1 || !Array.isArray(data.issues) || !Array.isArray(data.checks)) throw new Error('Invalid stored data');
  if (!data.issues.every(i=>i && typeof i.id==='string' && typeof i.createdAt==='string' && STATUSES.includes(i.status) && !validateIssue(i.title,i.severity,i.description))) throw new Error('Invalid saved issue');
  if (!data.checks.every(c=>c && typeof c.id==='string' && typeof c.label==='string' && typeof c.done==='boolean')) throw new Error('Invalid saved checklist');
  return data;
}
module.exports = {SEVERITIES,STATUSES,validateIssue,createIssue,nextStatus,filterIssues,getReadiness,parseState};
