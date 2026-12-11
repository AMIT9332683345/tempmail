import { useCallback, useEffect, useRef, useState } from 'react';
import {
  deleteAllMessagesApi,
  deleteMessageApi,
  fetchInboxApi,
  generateEmailApi,
} from '../services/api';
import { getSocket } from '../services/socket';

const STORAGE_KEY = 'tempbox_inbox_session';
const POLL_INTERVAL_MS = 5000;

function loadStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.email || !parsed?.token || !parsed?.expiresAt) return null;
    if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function useInbox(notify) {
  const [session, setSession] = useState(loadStoredSession);
  const [messages, setMessages] = useState([]);
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const saveSession = useCallback((nextSession) => {
    setSession(nextSession);
    if (nextSession) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const generateNewEmail = useCallback(async (silent = false) => {
    setIsGenerating(true);
    setError(null);
    try {
      const data = await generateEmailApi();
      const next = {
        email: data.email,
        token: data.token,
        expiresAt: data.expiresAt,
        ttlSeconds: data.ttlSeconds || 900,
      };
      saveSession(next);
      setMessages([]);
      setSelectedMessageId(null);
      if (!silent && notify) {
        notify('New temporary email address generated!', 'success');
      }
      return next;
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to generate temporary email. Check backend connection.';
      setError(msg);
      if (notify) notify(msg, 'error');
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, [notify, saveSession]);

  const refreshInbox = useCallback(async (showSpinner = true) => {
    const current = sessionRef.current;
    if (!current?.email || !current?.token) return;

    if (new Date(current.expiresAt).getTime() <= Date.now()) {
      return;
    }

    if (showSpinner) setIsRefreshing(true);
    try {
      const data = await fetchInboxApi(current.email, current.token);
      setMessages(data.messages || []);
      setError(null);
    } catch (err) {
      const status = err.response?.status;
      if (status === 403 || status === 401) {
        // Session expired or invalid on server; generate a fresh one
        await generateNewEmail(true);
      } else if (showSpinner) {
        setError(err.response?.data?.message || 'Failed to refresh inbox.');
      }
    } finally {
      if (showSpinner) setIsRefreshing(false);
    }
  }, [generateNewEmail]);

  const deleteMessage = useCallback(async (id) => {
    const current = sessionRef.current;
    if (!current?.token) return;
    try {
      await deleteMessageApi(id, current.token);
      setMessages((prev) => prev.filter((m) => m._id !== id));
      setSelectedMessageId((prevId) => (prevId === id ? null : prevId));
      if (notify) notify('Message deleted.', 'success');
    } catch (err) {
      if (notify) notify(err.response?.data?.message || 'Failed to delete message.', 'error');
    }
  }, [notify]);

  const deleteAllMessages = useCallback(async () => {
    const current = sessionRef.current;
    if (!current?.email || !current?.token) return;
    try {
      await deleteAllMessagesApi(current.email, current.token);
      setMessages([]);
      setSelectedMessageId(null);
      if (notify) notify('All inbox messages cleared.', 'success');
    } catch (err) {
      if (notify) notify(err.response?.data?.message || 'Failed to clear inbox.', 'error');
    }
  }, [notify]);

  // Initial visitor email generation if no active session exists
  useEffect(() => {
    if (!sessionRef.current) {
      generateNewEmail(true);
    } else {
      refreshInbox(true);
    }
  }, [generateNewEmail, refreshInbox]);

  // Socket.IO real-time subscription
  useEffect(() => {
    if (!session?.email || !session?.token) return undefined;

    const socket = getSocket();

    const joinRoom = () => {
      setIsConnected(true);
      socket.emit('join_inbox', { email: session.email, token: session.token });
    };

    const handleDisconnect = () => setIsConnected(false);

    const handleNewEmail = (incomingMsg) => {
      setMessages((prev) => {
        if (prev.some((m) => m._id === incomingMsg._id)) return prev;
        return [incomingMsg, ...prev];
      });
      if (notify) {
        notify(
          incomingMsg.otpCode
            ? `New email received — OTP ${incomingMsg.otpCode} detected!`
            : `New email from ${incomingMsg.sender}`,
          'info'
        );
      }
    };

    const handleDeleted = ({ id }) => {
      setMessages((prev) => prev.filter((m) => m._id !== id));
      setSelectedMessageId((prevId) => (prevId === id ? null : prevId));
    };

    const handleCleared = () => {
      setMessages([]);
      setSelectedMessageId(null);
    };

    if (socket.connected) {
      joinRoom();
    }

    socket.on('connect', joinRoom);
    socket.on('disconnect', handleDisconnect);
    socket.on('new_email', handleNewEmail);
    socket.on('message_deleted', handleDeleted);
    socket.on('inbox_cleared', handleCleared);

    return () => {
      socket.emit('leave_inbox', { email: session.email });
      socket.off('connect', joinRoom);
      socket.off('disconnect', handleDisconnect);
      socket.off('new_email', handleNewEmail);
      socket.off('message_deleted', handleDeleted);
      socket.off('inbox_cleared', handleCleared);
    };
  }, [session?.email, session?.token, notify]);

  // 5-second automatic inbox refresh
  useEffect(() => {
    if (!session?.email || !session?.token) return undefined;
    const interval = setInterval(() => {
      refreshInbox(false);
    }, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [session?.email, session?.token, refreshInbox]);

  const selectedMessage = messages.find((m) => m._id === selectedMessageId) || null;

  return {
    session,
    messages,
    selectedMessage,
    setSelectedMessageId,
    isGenerating,
    isRefreshing,
    isConnected,
    error,
    generateNewEmail,
    refreshInbox,
    deleteMessage,
    deleteAllMessages,
  };
}
