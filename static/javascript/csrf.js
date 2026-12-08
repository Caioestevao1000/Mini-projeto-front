const csrf = fetch("/csrf-token").then(r => r.json()).then(d => d.token);

async function fetchCsrf(url, o = {}) {
  return fetch(url, { ...o, headers: { ...o.headers, "X-CSRFToken": await csrf } });
}