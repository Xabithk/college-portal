import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { eventsAPI } from '../../api/endpoints';
import { Calendar, MapPin, Clock } from 'lucide-react';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await eventsAPI.getAll();
        setEvents(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to load events', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48" />)}
        </div>
      </div>
    );
  }

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) +
      ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const isUpcoming = (eventDate) => new Date(eventDate) > new Date();
  const upcoming = events.filter((e) => isUpcoming(e.event_date));
  const past = events.filter((e) => !isUpcoming(e.event_date));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Events</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upcoming college events & activities</p>
      </div>

      {events.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No events scheduled</p>
          </div>
        </Card>
      ) : (
        <>
          {/* Upcoming Events */}
          {upcoming.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Upcoming Events</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcoming.map((event) => (
                  <div key={event.id} className="relative overflow-hidden p-6 rounded-2xl bg-gradient-to-br from-[#0d6b4f] to-[#0a1628] text-white hover:shadow-lg transition-shadow group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#c9a227]/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
                    <div className="relative z-10">
                      <Badge variant="gold">{event.category}</Badge>
                      <h3 className="font-bold text-lg mt-3">{event.title}</h3>
                      {event.description && (
                        <p className="text-sm text-emerald-100/80 mt-2 line-clamp-3">{event.description}</p>
                      )}
                      <div className="mt-4 space-y-2 text-xs text-emerald-200/80">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-[#c9a227]" />
                          <span>{formatDateTime(event.event_date)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#c9a227]" />
                          <span>{event.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Past Events */}
          {past.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Past Events</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {past.map((event) => (
                  <div key={event.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111f38] opacity-80 hover:opacity-100 transition-opacity">
                    <Badge variant="info">{event.category}</Badge>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 mt-3">{event.title}</h3>
                    {event.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2">{event.description}</p>
                    )}
                    <div className="mt-3 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#0d6b4f]" />
                        <span>{formatDateTime(event.event_date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#0d6b4f]" />
                        <span>{event.location}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

