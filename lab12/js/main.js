import { api } from './mockApi.js';
import { onSubmit } from './ui.js';

const els = {
  form: document.getElementById('form'),
  input: document.getElementById('numbers'),
  limit: document.getElementById('limit'),
  submit: document.getElementById('submit'),
  cancel: document.getElementById('cancel'),
  status: document.getElementById('status'),
  progress: document.getElementById('progress'),
  results: document.getElementById('results'),
};

els.form.addEventListener('submit', (e) =>
  onSubmit(e, els, { api, limit: Number(els.limit.value) }));
