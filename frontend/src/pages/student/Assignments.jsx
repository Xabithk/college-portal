import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { assignmentsAPI } from '../../api/endpoints';
import { FileText, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const res = await assignmentsAPI.getAll();
        setAssignments(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to load assignments', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
      </div>
    );
  }

  const daysUntilDue = (dueDate) => {
    const diff = new Date(dueDate) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const statusInfo = (dueDate) => {
    const days = daysUntilDue(dueDate);
    if (days < 0) {
      return { label: `${Math.abs(days)} days overdue`, variant: 'danger', icon: AlertCircle };
    }
    if (days <= 3) {
      return { label: `${days} days left`, variant: 'warning', icon: Clock };
    }
    return { label: `${days} days left`, variant: 'success', icon: CheckCircle2 };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Assignments</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">View your course assignments</p>
      </div>

      {assignments.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <FileText className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No assignments yet</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => {
            const status = statusInfo(assignment.due_date);
            const StatusIcon = status.icon;
            return (
              <Card key={assignment.id} className="hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">{assignment.title}</h3>
                      <Badge variant="info">{assignment.subject}</Badge>
                    </div>
                    {assignment.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{assignment.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-slate-500 dark:text-slate-400">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-medium">{assignment.department}</span>
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-medium">Semester {assignment.semester}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Due: {formatDate(assignment.due_date)}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <Badge variant={status.variant}>
                      <StatusIcon className="w-3.5 h-3.5 mr-1" />
                      {status.label}
                    </Badge>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

