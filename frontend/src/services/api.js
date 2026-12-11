import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function generateEmailApi() {
  const { data } = await apiClient.post('/api/email/generate');
  return data;
}

export async function fetchInboxApi(email, token) {
  const { data } = await apiClient.get(`/api/email/inbox/${encodeURIComponent(email)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

export async function fetchMessageApi(id, token) {
  const { data } = await apiClient.get(`/api/email/message/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

export async function deleteMessageApi(id, token) {
  const { data } = await apiClient.delete(`/api/email/message/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

export async function deleteAllMessagesApi(email, token) {
  const { data } = await apiClient.delete(`/api/email/inbox/${encodeURIComponent(email)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

export async function checkHealthApi() {
  const { data } = await apiClient.get('/api/health');
  return data;
}
