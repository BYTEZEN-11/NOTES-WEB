'use strict';

const clients = new Map();

function add(userId, res) {
  if (!clients.has(userId)) clients.set(userId, new Set());
  clients.get(userId).add(res);
}

function remove(userId, res) {
  const set = clients.get(userId);
  if (!set) return;
  set.delete(res);
  if (!set.size) clients.delete(userId);
}

function publish(userId, event, data) {
  const set = clients.get(userId);
  if (!set) return 0;
  const payload = `event: ${event}\ndata: ${JSON.stringify(data || {})}\n\n`;
  let n = 0;
  for (const res of set) {
    try { res.write(payload); n++; } catch {}
  }
  return n;
}

function stats() {
  let total = 0;
  for (const set of clients.values()) total += set.size;
  return { users: clients.size, clients: total };
}

module.exports = { add, remove, publish, stats };