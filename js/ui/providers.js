/* Bring your own key: every question to an AI goes through here, whichever company answers it.
   The game speaks one form (messages with tool_calls and role 'tool'); three translators below turn it into what each company expects:
   'chat' (the common OpenAI style), 'responses' (OpenAI itself, whose newest models take tools only there) and 'claude' (Anthropic).
   To add a company, add a line to LIST. If it refuses an optional setting, the layer drops that setting, remembers it and asks again.
   The page asks the service directly, so index.html is all there is: nothing to install or start. The key is the player's own, kept in this
   browser and sent only to the company it belongs to. Keys never go into saves, logs or error messages. */
(function () {
  'use strict';
  const S = window.SAM, ui = S.ui, E = S.esc;
  /* models: the first is used unless the player picks one. chain: how many may be tried in turn. roam: move on when a free limit is reached. */
  const LIST = [
    { id: 'groq', n: 'Groq', t: 'Fast, with a free allowance', form: 'chat', base: 'https://api.groq.com/openai/v1', keys: 'console.groq.com/keys', pre: /^gsk_/, models: ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'], chain: 3, roam: true, nulls: true, set: (m) => Object.assign({ max_completion_tokens: 900, temperature: 0.85 }, /gpt-oss/.test(m) ? { reasoning_effort: /120b/.test(m) ? 'medium' : 'low', include_reasoning: false } : /qwen/.test(m) ? { reasoning_effort: 'none' } : {}) },
    { id: 'openai', n: 'OpenAI', t: 'The maker of ChatGPT', form: 'responses', base: 'https://api.openai.com/v1', keys: 'platform.openai.com/api-keys', pre: /^sk-(proj|svcacct|admin)-/, models: ['gpt-6.2-sol', 'gpt-6.1-terra', 'gpt-6-luna'], chain: 3, set: () => ({ max_output_tokens: 4000, reasoning: { effort: 'low' }, include: ['reasoning.encrypted_content'] }) },
    { id: 'claude', n: 'Claude', t: 'By Anthropic', form: 'claude', base: 'https://api.anthropic.com/v1', keys: 'platform.claude.com/settings/keys', pre: /^sk-ant-/, models: ['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5'], chain: 1, set: (m) => Object.assign({ max_tokens: 8000, output_config: { effort: 'low' }, cache_control: { type: 'ephemeral' } }, /(opus|sonnet|fable)-5/.test(m) ? { fallbacks: 'default' } : {}) },
    { id: 'xai', n: 'Grok', t: 'By xAI. Not the same as Groq', form: 'chat', base: 'https://api.x.ai/v1', keys: 'console.x.ai', pre: /^xai-/, models: ['grok-4.7', 'grok-4.5'], chain: 2, set: () => ({ max_tokens: 4000, reasoning_effort: 'low' }) },
    { id: 'gemini', n: 'Gemini', t: 'By Google', form: 'chat', base: 'https://generativelanguage.googleapis.com/v1beta/openai', keys: 'aistudio.google.com/apikey', pre: /^AIza/, models: ['gemini-3.8-flash', 'gemini-helium'], chain: 2, set: () => ({ max_tokens: 4000, reasoning_effort: 'low' }) },
    { id: 'openrouter', n: 'OpenRouter', t: 'One key for models of many companies', form: 'chat', base: 'https://openrouter.ai/api/v1', keys: 'openrouter.ai/keys', pre: /^sk-or-/, models: ['deepseek/deepseek-v4.1-flash', 'openai/gpt-6.2-sol', 'anthropic/claude-opus-5.6', 'google/gemini-3.8-flash', 'x-ai/grok-4.7', 'openrouter/free'], chain: 1, set: () => ({ max_tokens: 4000, reasoning: { effort: 'low' } }) },
    { id: 'mistral', n: 'Mistral', t: 'From France', form: 'chat', base: 'https://api.mistral.ai/v1', keys: 'console.mistral.ai/api-keys', models: ['mistral-medium-latest', 'mistral-small-latest', 'mistral-large-latest'], chain: 2, set: () => ({ max_tokens: 4000 }) },
    { id: 'deepseek', n: 'DeepSeek', t: 'From China, low prices', form: 'chat', base: 'https://api.deepseek.com', keys: 'platform.deepseek.com/api_keys', models: ['deepseek-flash', 'deepseek-v4-pro'], chain: 1, set: () => ({ max_tokens: 4000 }) },
    { id: 'together', n: 'Together', t: 'Open models', form: 'chat', base: 'https://api.together.xyz/v1', keys: 'api.together.ai/settings/api-keys', models: ['deepseek-ai/DeepSeek-V4.1-Flash', 'zai-org/GLM-5.3-Flash', 'moonshotai/Kimi-K3'], chain: 2, set: () => ({ max_tokens: 4000 }) },
    { id: 'cerebras', n: 'Cerebras', t: 'Very fast open models', form: 'chat', base: 'https://api.cerebras.ai/v1', keys: 'cloud.cerebras.ai', pre: /^csk-/, models: ['gpt-oss-120b', 'qwen-3.8-27b'], chain: 2, roam: true, set: () => ({ max_tokens: 4000 }) },
    { id: 'custom', n: 'Another service', t: 'Any address in the OpenAI style, such as Ollama or LM Studio on this computer', form: 'chat', base: '', models: [], chain: 1, set: () => ({ max_tokens: 4000 }) }
  ];
  const BY = {}; LIST.forEach((p) => (BY[p.id] = p));

  /* ---- what the player has set up. Keys are stored apart from the settings: for good only if asked to, else until the tab closes ---- */
  const cfg = Object.assign({ use: '', model: {}, url: '' }, S.store.get('ai', {})), kept = S.store.get('aikeys', {}), tab = {};
  try { Object.assign(tab, JSON.parse(sessionStorage.getItem('samrajya.aikeys') || '{}')); } catch (e) { /* storage is off */ }
  const keep = () => { S.store.set('ai', cfg); if (Object.keys(kept).length) S.store.set('aikeys', kept); else S.store.del('aikeys'); try { sessionStorage.setItem('samrajya.aikeys', JSON.stringify(tab)); } catch (e) { /* storage is off */ } };
  const keyOf = (id) => tab[id] || kept[id] || '', own = (id) => !!BY[id] && (id === 'custom' ? !!cfg.url : !!keyOf(id));
  const A = (S.llm = { LIST, BY, cfg, own, keyOf });
  A.current = () => (own(cfg.use) ? cfg.use : (LIST.find((p) => own(p.id)) || { id: '' }).id);
  A.refresh = () => { const id = A.current(), M = S.mind; if (M) { M.on = !!id; M.by = id ? (id === 'custom' ? new URL(cfg.url).host : BY[id].n) : ''; M.model = ''; } return id; };
  A.guess = (key) => (LIST.find((p) => p.pre && p.pre.test(key)) || { id: '' }).id;
  /* keys travel only over https, or to a program on this same computer */
  A.cleanUrl = (t) => { let u; try { u = new URL(String(t).trim()); } catch (e) { return ''; } if (u.username || u.password || !(u.protocol === 'https:' || (u.protocol === 'http:' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname)))) return ''; return (u.origin + u.pathname).replace(/\/+$/, '').replace(/\/chat\/completions$/, ''); };
  A.save = (id, key, o) => { o = o || {}; cfg.use = id; if (o.url !== undefined) cfg.url = o.url; if (o.model) cfg.model[id] = o.model; else delete cfg.model[id]; if (key) { delete tab[id]; delete kept[id]; (o.stay ? kept : tab)[id] = key; } else if (keyOf(id) && o.stay !== undefined) { const k = keyOf(id); delete tab[id]; delete kept[id]; (o.stay ? kept : tab)[id] = k; } for (const k in rest) delete rest[k]; keep(); return A.refresh(); };
  A.forget = (id) => { delete tab[id]; delete kept[id]; if (id === 'custom') cfg.url = ''; if (cfg.use === id) cfg.use = ''; keep(); return A.refresh(); };

  /* ---- the three translators. make: our messages to a request. read: an answer to {content, tool_calls, raw} ----
     raw is the answer as it came. Within one turn it is sent back untouched, because some models need their own thinking returned. */
  const plain = (v) => { if (Array.isArray(v)) return v.map(plain); if (!v || typeof v !== 'object') return v; const o = {}; for (const k in v) o[k] = k === 'type' && Array.isArray(v[k]) ? v[k].find((t) => t !== 'null') : plain(v[k]); return o; };
  const START = '(The player enters your court.)', opened = (L) => { const i = L.findIndex((m) => m.role !== 'system'); return i >= 0 && L[i].role === 'assistant' ? L.slice(0, i).concat({ role: 'user', content: START }, L.slice(i)) : L; };
  const call = (id, name, args) => ({ id, type: 'function', function: { name, arguments: args } });
  const FORM = {
    chat: {
      path: '/chat/completions',
      make: (P, m, L, tools, last) => ({ model: m, messages: opened(L).map((q) => (q.raw ? q.raw : q.role === 'tool' ? { role: 'tool', tool_call_id: q.tool_call_id, content: q.content } : Object.assign({ role: q.role, content: q.content }, q.tool_calls ? { tool_calls: q.tool_calls } : {}))), tools: P.nulls ? tools : plain(tools), tool_choice: last ? 'none' : 'auto' }),
      read: (o, P) => {
        const m = o.choices && o.choices[0] && o.choices[0].message; if (!m) throw new Error(P.n + ' sent an answer that could not be read'); if (m.refusal) throw new Error(P.n + ' declined to answer that');
        const text = Array.isArray(m.content) ? m.content.map((q) => (q.type === 'text' ? q.text : '')).join('') : m.content || '', raw = { role: 'assistant', content: m.content || '' }; for (const k of ['tool_calls', 'reasoning_content', 'reasoning_details', 'extra_content']) if (m[k] && (!Array.isArray(m[k]) || m[k].length)) raw[k] = m[k];
        return { content: text, tool_calls: raw.tool_calls, raw: P.id === 'groq' ? undefined : raw, used: o.usage && o.usage.total_tokens };
      }
    },
    responses: {
      path: '/responses',
      make: (P, m, L, tools, last) => {
        const input = []; opened(L).forEach((q, i) => { if (q.role === 'system') { if (i) input.push({ role: 'developer', content: q.content }); } else if (q.raw) input.push(...q.raw); else if (q.role === 'tool') input.push({ type: 'function_call_output', call_id: q.tool_call_id, output: q.content }); else { if (q.content) input.push({ role: q.role, content: q.content }); for (const c of q.tool_calls || []) input.push({ type: 'function_call', call_id: c.id, name: c.function.name, arguments: c.function.arguments }); } });
        return { model: m, instructions: L[0].content, input, tools: tools.map((t) => ({ type: 'function', name: t.function.name, description: t.function.description, parameters: plain(t.function.parameters), strict: false })), tool_choice: last ? 'none' : 'auto', store: false };
      },
      read: (o, P) => {
        if (!Array.isArray(o.output)) throw new Error(P.n + ' sent an answer that could not be read'); const parts = o.output.filter((q) => q.type === 'message').flatMap((q) => q.content || []); if (parts.some((q) => q.type === 'refusal')) throw new Error(P.n + ' declined to answer that');
        const calls = o.output.filter((q) => q.type === 'function_call').map((q) => call(q.call_id, q.name, q.arguments || '{}')); return { content: parts.map((q) => q.text || '').join(''), tool_calls: calls.length ? calls : undefined, raw: o.output, used: o.usage && o.usage.total_tokens };
      }
    },
    claude: {
      path: '/messages',
      make: (P, m, L, tools, last) => {
        const out = [], put = (role, blocks) => { const z = out[out.length - 1]; if (z && z.role === role) z.content.push(...blocks); else out.push({ role, content: blocks.slice() }); };
        opened(L).forEach((q, i) => { if (q.role === 'system') { if (i) put('user', [{ type: 'text', text: q.content }]); } else if (q.raw) put('assistant', q.raw); else if (q.role === 'tool') put('user', [{ type: 'tool_result', tool_use_id: q.tool_call_id, content: q.content }]); else put(q.role, (q.content ? [{ type: 'text', text: q.content }] : []).concat((q.tool_calls || []).map((c) => { let a = {}; try { a = JSON.parse(c.function.arguments) || {}; } catch (e) { /* an empty call will do */ } return { type: 'tool_use', id: c.id, name: c.function.name, input: a }; }))); });
        return { model: m, system: L[0].content, messages: out, tools: tools.map((t) => ({ name: t.function.name, description: t.function.description, input_schema: plain(t.function.parameters) })), tool_choice: { type: last ? 'none' : 'auto' } };
      },
      read: (o, P) => {
        if (o.stop_reason === 'refusal') throw new Error(P.n + ' declined to answer that'); if (!Array.isArray(o.content)) throw new Error(P.n + ' sent an answer that could not be read'); const calls = o.content.filter((q) => q.type === 'tool_use'), u = o.usage || {}; if (calls.length && o.stop_reason === 'max_tokens') throw new Error(P.n + ' did not finish its answer');
        return { content: o.content.filter((q) => q.type === 'text').map((q) => q.text).join(''), tool_calls: calls.length ? calls.map((q) => call(q.id, q.name, JSON.stringify(q.input || {}))) : undefined, raw: o.content, used: (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.output_tokens || 0) };
      }
    }
  };

  /* ---- sending ---- */
  const nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const heads = (P, body) => { const k = keyOf(P.id), h = {}; if (body) h['Content-Type'] = 'application/json'; if (P.form === 'claude') { h['x-api-key'] = k; h['anthropic-version'] = '2026-10-21'; h['anthropic-dangerous-direct-browser-access'] = 'true'; if (body && body.fallbacks) h['anthropic-beta'] = 'server-side-fallback-2026-07-01'; } else if (k) h.Authorization = 'Bearer ' + k; return h; };
  /* one request. body null asks for the list of models. redirect 'error': a key is never carried on to another address */
  const post = async (P, body) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 60000), name = P.id === 'custom' ? 'The service at ' + cfg.url : P.n; let r, text;
    try {
      r = await fetch((P.id === 'custom' ? cfg.url : P.base) + (body ? FORM[P.form].path : '/models'), { method: body ? 'POST' : 'GET', headers: heads(P, body), body: body ? JSON.stringify(body) : undefined, signal: c.signal, redirect: 'error', credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }); text = await r.text();
    } catch (e) { throw new Error(c.signal.aborted ? name + ' took too long to answer' : P.id === 'custom' ? name + ' could not be reached. Is it running, and does it allow requests from web pages' : name + ' could not be reached. Check your internet connection and the key'); } finally { clearTimeout(t); }
    let o = {}; try { o = JSON.parse(text); } catch (e) { /* not JSON */ } if (Array.isArray(o)) o = o[0] || {}; const bad = o.error && typeof o.error === 'object' ? o.error : { code: o.code, type: o.type, param: o.param, message: typeof o.error === 'string' ? o.error : o.message || (typeof o.detail === 'string' ? o.detail : '') }; bad.message = String(bad.message || '');
    const m = bad.message.match(/(?:try again|retry) in (?:(\d+)h)?(?:(\d+)m(?!s))?(?:([\d.]+)(ms|s))?/i), wait = Math.ceil(+r.headers.get('Retry-After') || (m && (m[1] || m[2] || m[3]) ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (m[4] === 'ms' ? 1 : +m[3] || 0) : 0));
    return { ok: r.ok, code: r.status, o, bad, wait };
  };
  const rest = {}, drop = {}, OPTIONAL = ['reasoning_effort', 'include_reasoning', 'reasoning', 'include', 'temperature', 'max_completion_tokens', 'max_tokens', 'max_output_tokens', 'output_config', 'cache_control', 'fallbacks', 'store', 'tool_choice'];
  const hush = (t, P) => { const k = keyOf(P.id); return (k ? String(t).split(k).join('…') : String(t)).replace(/\b(sk|gsk|xai|csk)-?[\w*-]{12,}/g, '…').replace(/\s+/g, ' ').trim().slice(0, 180); };
  const span = (w) => (w > 5400 ? Math.ceil(w / 3600) + ' hours' : w > 90 ? Math.ceil(w / 60) + ' minutes' : Math.ceil(w) + ' seconds');

  /* ask the AI. Gives back {content, tool_calls, raw, model, used} or throws an Error whose words can be shown to the player */
  A.ask = async (messages, tools, last, id) => {
    id = id || A.current(); const P = BY[id]; if (!P) throw new Error('no AI is set up. Open AI settings and add a key'); const F = FORM[P.form], pick = cfg.model[id], chain = pick ? [pick] : P.models.slice(0, P.chain); if (!chain.length) throw new Error('no model is chosen. Open AI settings and name one');
    for (let round = 0; ; round++) {
      let why = '', hold = false, limited = false; const nudge = [];
      for (let i = 0, slips = 0, busy = 0; i < chain.length; i++) {
        const m = chain[i], at = id + ' ' + m, off = drop[at] || (drop[at] = {}); if (rest[at] > Date.now()) { limited = true; continue; }
        const body = Object.assign(F.make(P, m, messages.concat(nudge), tools, last), P.set(m)); if (off.max_tokens && P.form === 'chat') body.max_completion_tokens = body.max_tokens; for (const k in off) delete body[k];
        const r = await post(P, body), code = r.code, say = r.bad.message, kind = r.bad.code + ' ' + r.bad.type + ' ' + r.bad.status + ' ' + r.bad.param;
        if (r.ok && !r.o.error) { const out = F.read(r.o, P); out.model = r.o.model || m; return out; }
        if (code === 401 || /api key not valid|(in)?valid api key|(invalid|wrong)_api_key|incorrect api key/i.test(say + ' ' + kind)) throw new Error(P.n + ' refused the key. Check it in AI settings');
        if (code === 402 || /insufficient_quota|insufficient balance|credit balance is too low/i.test(say + ' ' + kind)) throw new Error('your account with ' + P.n + ' has no credit left');
        if (code === 429) { const w = r.wait || 30; limited = true; if (i === 0 && !hold && w <= 9) { hold = true; await nap(w * 1000 + 300); i--; continue; } rest[at] = Date.now() + w * 1000; if (!P.roam) break; continue; }
        if (code === 404 || /model_not_found|model_decommissioned/.test(kind) || (code < 500 && /\bmodel\b.{0,120}(does not exist|not found|no longer|decommissioned|not available|do not have access)/i.test(say))) { why = 'the model ' + m + ' is not available to you. Choose another in AI settings'; continue; }
        if (code >= 500) { why = P.n + ' has trouble at the moment'; if (!busy++) { await nap(1500); i--; } else busy = 0; continue; }
        if (code === 400 || code === 422) {
          /* Groq turns an answer away when a tool call is a little out of shape. The game checks every term itself, so a call that can be read is used. */
          if (r.bad.code === 'tool_use_failed' && !last) { let t = null; try { t = JSON.parse(r.bad.failed_generation); } catch (e) { /* not readable */ } if (t && typeof t.name === 'string' && t.arguments != null) return { content: '', tool_calls: [call('call_' + Math.random().toString(36).slice(2, 14), t.name, typeof t.arguments === 'string' ? t.arguments : JSON.stringify(t.arguments))], model: m, used: 0 }; }
          const named = OPTIONAL.filter((k) => k in body && new RegExp('\\b' + k + '\\b').test(say + ' ' + kind)); if (named.length) { named.forEach((k) => (off[k] = true)); i--; continue; }
          if (/(tool|function).{0,60}(not supported|unsupported|n.t support)|not support.{0,40}(tool|function)/i.test(say) && !/tool_choice/.test(say)) throw new Error('the model ' + m + ' cannot use the tools the game needs. Choose another in AI settings');
          if (slips++ < 2) { if (id === 'groq') { if (last && !nudge.length) nudge.push({ role: 'system', content: 'Answer now in spoken words only. Call no tool.' }); } else if (slips === 1) OPTIONAL.forEach((k) => { if (k in body && !/^(max_|store|tool_choice)/.test(k)) off[k] = true; }); i--; continue; }
        }
        why = P.n + ' answered with error ' + code + (say ? ' (' + hush(say, P) + ')' : ''); break;
      }
      if (why && !limited) throw new Error(why); const left = Math.max(1, Math.min(...chain.map((m) => (rest[id + ' ' + m] || Infinity) - Date.now())) / 1000); if (left <= 25 && round < 2) { await nap(left * 1000 + 300); continue; }
      throw new Error((why ? why + '. Also, ' : '') + 'the limit of your key at ' + P.n + ' is used up for the moment' + (isFinite(left) ? '. Try again in about ' + span(left) : ''));
    }
  };
  A.models = async (id) => { const r = await post(BY[id], null); if (!r.ok) return []; return (r.o.data || r.o.models || []).map((m) => String(m.id || m.name || '').replace(/^models\//, '')).filter((m) => m && !/embed|whisper|tts|image|audio|moderation|realtime|transcri|dall|sora|veo|guard|lyria|rerank/i.test(m)).sort(); };
  A.test = async (id) => { const t = Date.now(), T = [{ type: 'function', function: { name: 'ready', description: 'Say that you are ready. Call it once.', parameters: { type: 'object', properties: { word: { type: 'string' } }, required: ['word'] } } }], r = await A.ask([{ role: 'system', content: 'This is a short test of a connection.' }, { role: 'user', content: 'Call the tool ready with the word yes.' }], T, false, id); return { model: r.model, tools: !!(r.tool_calls && r.tool_calls.length), s: (Date.now() - t) / 1000 }; };

  /* ---- the window ---- */
  ui.aiKeys = (done) => {
    const dots = '••••••••••••', c = { id: A.current() || 'groq', busy: false, note: '', bad: false, list: {} }; let H = null;
    const link = (u, t) => '<a href="https://' + u + '" target="_blank" rel="noopener">' + t + '</a>';
    const html = () => {
      const P = BY[c.id], mine = !!keyOf(c.id), list = [...new Set(P.models.concat(c.list[c.id] || []))], dis = c.busy ? ' disabled' : '';
      return '<p>Rulers can answer through an AI service of your choice, with your own key.</p><label class="fld"><span>Service</span><select id="aiid" data-i="pick"' + dis + '>' + LIST.map((p) => '<option value="' + p.id + '"' + (p.id === c.id ? ' selected' : '') + '>' + E(p.n) + (own(p.id) ? ' (ready)' : p.id === 'groq' ? ' (recommended)' : '') + '</option>').join('') + '</select><small>' + E(P.t) + '.' + (P.keys ? ' ' + link(P.keys, 'Get a key') : '') + '</small></label>' +
        (c.id === 'custom' ? '<label class="fld"><span>Address</span><input type="url" id="aiurl" autocomplete="off" spellcheck="false" placeholder="http://localhost:11434/v1" value="' + E(cfg.url) + '"' + dis + '><small>It must start with https, unless it runs on this computer.</small></label>' : '') +
        '<label class="fld"><span>Key</span><input type="password" id="aikey" data-i="key" autocomplete="off" spellcheck="false" placeholder="' + (mine ? dots + ' (saved)' : c.id === 'custom' ? 'Only if the service asks for one' : 'Paste your key here') + '"' + dis + '></label>' +
        '<label class="fld"><span>Model</span><input type="text" id="aimodel" list="aimodels" autocomplete="off" spellcheck="false" placeholder="' + E(P.models[0] ? 'Automatic: ' + P.models[0] : 'For example: qwen3') + '" value="' + E(cfg.model[c.id] || '') + '"' + dis + '><datalist id="aimodels">' + list.map((m) => '<option value="' + E(m) + '"></option>').join('') + '</datalist><small>Leave it empty for the usual one. The model must be able to use tools.</small></label>' +
        '<label class="set"><input type="checkbox" id="aistay"' + (kept[c.id] ? ' checked' : '') + dis + '><span><b>Remember the key on this device</b><small>Otherwise it is forgotten when you close this tab. Do not tick this on a shared computer: the key is stored unencrypted in this browser.</small></span></label>' +
        '<p class="ainote ' + (c.bad ? 'bad' : '') + '" id="ainote" role="status">' + E(c.note) + '</p><p class="muted">What you type in a talk, and how your game stands, is sent to ' + (c.id === 'custom' ? 'that address' : E(P.n)) + ', under its terms. Anything it costs goes to your account there. The key goes nowhere else, and is never written into a save.</p>' +
        '<div class="row end">' + (own(c.id) ? '<button data-a="forget"' + dis + '>Forget this ' + (c.id === 'custom' ? 'service' : 'key') + '</button>' : '') + '<button class="primary" data-a="save"' + dis + '>' + (c.busy ? 'Testing…' : 'Save and test') + '</button></div>';
    };
    const val = (id) => { const q = S.$('#' + id, H.el); return q ? q.value.trim() : ''; }, show = (note, bad) => { c.note = note || ''; c.bad = !!bad; if (H.el.isConnected) H.set(html()); }, tell = (t) => { c.note = t; c.bad = true; const q = S.$('#ainote', H.el); q.textContent = t; q.className = 'ainote bad'; };
    H = ui.modal({
      title: 'AI for talks', cls: 'small keys', html: html(), onClose: () => { if (done) done(); },
      on: {
        pick: (d, b) => { c.id = b.value; show(''); },
        /* a key that plainly belongs to another service moves there, so that it is never sent to the wrong one */
        key: (d, b) => { const k = b.value.trim(), to = A.guess(k); if (to && to !== c.id && c.id !== 'custom') { c.id = to; show('This is a key for ' + BY[to].n + ', so that service is now chosen.'); S.$('#aikey', H.el).value = k; } },
        forget: () => { A.forget(c.id); show('Forgotten.'); },
        save: async () => {
          if (c.busy) return; const id = c.id, k = val('aikey'), url = id === 'custom' ? A.cleanUrl(val('aiurl')) : undefined, model = val('aimodel'), stay = S.$('#aistay', H.el).checked;
          if (id === 'custom' && !url) return tell('Enter an address that starts with https, or one on this computer.'); if (id === 'custom' && !model) return tell('Name the model this service should use.'); if (/[^\x21-\x7e]/.test(k)) return tell('That does not look like a key. Copy it again.'); if (!k && id !== 'custom' && !own(id)) return tell('Paste your key first.');
          A.save(id, k, { url, model, stay }); S.cfg.talkAI = true; S.saveCfg(); c.busy = true; show('');
          try { const r = await A.test(id); c.note = BY[id].n + ' answers with ' + r.model + ' in ' + r.s.toFixed(1) + ' s.' + (r.tools ? ' Everything is ready.' : ' It did not use the test tool, so deals in talks may fail. Another model may do better.'); c.bad = !r.tools; } catch (e) { c.note = 'Saved, but it does not work yet: ' + e.message + '.'; c.bad = true; }
          if (!c.list[id] && !c.bad) { try { c.list[id] = await A.models(id); } catch (e) { /* the usual models will do */ } } c.busy = false; show(c.note, c.bad);
        }
      }
    });
    return H;
  };
})();
