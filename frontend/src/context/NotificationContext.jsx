import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { noticesAPI } from '../api/endpoints';
import { useAuth } from '../hooks/useAuth';

export const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastSeenId, setLastSeenId] = useState(() => {
    return parseInt(localStorage.getItem('lastSeenNoticeId') || '0');
  });

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await noticesAPI.getAll();
      const notices = Array.isArray(res.data) ? res.data : [];
      setNotifications(notices.slice(0, 5)); // Keep latest 5 for dropdown

      // Count unread: notices with id > lastSeenId
      const newCount = notices.filter((n) => n.id > lastSeenId).length;
      setUnreadCount(newCount);
    } catch (err) {
      // Silently fail — notifications are non-critical
    }
  }, [user, lastSeenId]);

  // Fetch on mount and when user changes
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Poll every 60 seconds for new notices
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user, fetchNotifications]);

  const markAsRead = useCallback(() => {
    if (notifications.length > 0) {
      const maxId = Math.max(...notifications.map((n) => n.id));
      localStorage.setItem('lastSeenNoticeId', String(maxId));
      setLastSeenId(maxId);
      setUnreadCount(0);
    }
  }, [notifications]);

  const refresh = useCallback(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, refresh }}>
      {children}
    </NotificationContext.Provider>
  );
};
