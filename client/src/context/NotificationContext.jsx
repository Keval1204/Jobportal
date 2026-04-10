import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!user) return;
    fetchNotifications();

    const s = io('/', { transports: ['websocket'] });
    s.on('connect', () => { s.emit('join', user._id); });
    s.on('notification', (notif) => {
      setNotifications(prev => [notif, ...prev]);
      setUnread(prev => prev + 1);
      toast(notif.message, { icon: '🔔' });
    });
    setSocket(s);
    return () => s.disconnect();
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/profile/notifications');
      setNotifications(res.data.notifications || []);
      setUnread((res.data.notifications || []).filter(n => !n.read).length);
    } catch {}
  };

  const markRead = async (id) => {
    try {
      await api.put(`/profile/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
      setUnread(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.put('/profile/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnread(0);
    } catch {}
  };

  return (
    <NotificationContext.Provider value={{ notifications, unread, markRead, markAllRead, fetchNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
