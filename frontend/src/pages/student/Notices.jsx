import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { noticesAPI } from '../../api/endpoints';
import { Bell, Pin, Calendar } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';

export default function Notices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const res = await noticesAPI.getAll();
        setNotices(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to load notices', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotices();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      </div>
    );
  }

  const categoryVariant = {
    Academic: 'info',
    Exam: 'warning',
    Event: 'gold',
    General: 'success',
  };

  const pinned = notices.filter((n) => n.is_pinned);
  const regular = notices.filter((n) => !n.is_pinned);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Notice Board</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Latest announcements from the college</p>
      </div>

      {notices.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <Bell className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No notices published</p>
          </div>
        </Card>
      ) : (
        <>
          {/* Pinned Notices */}
          {pinned.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Pin className="w-4 h-4 text-[#c9a227]" /> Pinned
              </h2>
              {pinned.map((notice) => (
                <div key={notice.id} className="relative overflow-hidden rounded-2xl border-2 border-[#c9a227]/40 bg-amber-50/60 dark:bg-amber-950/20 p-6 hover:shadow-md transition-shadow">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#c9a227]/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-[#c9a227]/15 text-[#c9a227] shrink-0">
                      <Pin className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-800 dark:text-slate-100">{notice.title}</h3>
                        <Badge variant={categoryVariant[notice.category] || 'info'}>{notice.category}</Badge>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{notice.content}</p>
                      <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDate(notice.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Regular Notices */}
          {regular.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Latest Notices</h2>
              {regular.map((notice) => (
                <Card key={notice.id} className="hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-[#0d6b4f]/10 text-[#0d6b4f] dark:text-[#1a8a70] shrink-0">
                      <Bell className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-800 dark:text-slate-100">{notice.title}</h3>
                        <Badge variant={categoryVariant[notice.category] || 'info'}>{notice.category}</Badge>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{notice.content}</p>
                      <div className="flex items-center gap-3 mt-3 text-xs text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDate(notice.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

