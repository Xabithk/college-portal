import React, { useState, useEffect } from 'react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Skeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { resultsAPI } from '../../api/endpoints';
import { ClipboardList, Download, GraduationCap } from 'lucide-react';
import { exportElementToPDF } from '../../utils/pdfExport';

export default function Results() {
  const [results, setResults] = useState([]);
  const [cgpa, setCgpa] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resRes, cgpaRes] = await Promise.all([resultsAPI.getAll(), resultsAPI.getCGPA()]);
        setResults(Array.isArray(resRes.data) ? resRes.data : []);
        setCgpa(cgpaRes.data || null);
      } catch (err) {
        console.error('Failed to load results', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const gradeVariant = (grade) => {
    if (grade.startsWith('A')) return 'success';
    if (grade.startsWith('B')) return 'info';
    if (grade.startsWith('C')) return 'warning';
    return 'danger';
  };

  const semesterGroups = results.reduce((acc, result) => {
    if (!acc[result.semester]) acc[result.semester] = [];
    acc[result.semester].push(result);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">My Results</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">View your academic performance</p>
        </div>
        {results.length > 0 && (
          <Button variant="outline" onClick={() => exportElementToPDF('results-slip', 'Results_Slip.pdf')}>
            <Download className="w-4 h-4 mr-2" /> Download PDF
          </Button>
        )}
      </div>

      {/* CGPA Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0d6b4f] to-[#0a1628] text-white p-6">
        <div className="absolute top-0 right-0 w-40 h-40 bg-[#c9a227]/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
        <div className="relative z-10 flex items-center gap-6">
          <div className="p-4 rounded-2xl bg-white/10 border border-white/20">
            <GraduationCap className="w-8 h-8 text-[#c9a227]" />
          </div>
          <div>
            <p className="text-sm text-emerald-200 font-medium">Current CGPA</p>
            <p className="text-4xl font-bold mt-1">{cgpa?.cgpa || '0.00'}</p>
            <p className="text-xs text-emerald-200/80 mt-1">{cgpa?.total_subjects || 0} subjects completed</p>
          </div>
          <div className="flex-1 text-right">
            {cgpa?.semesters && Object.entries(cgpa.semesters).map(([sem, data]) => (
              <div key={sem} className="text-xs text-emerald-200/80">
                <span className="font-semibold">{sem}:</span> GPA {data.gpa} ({data.count} subjects)
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Results Table */}
      {results.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <ClipboardList className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm text-slate-500 dark:text-slate-400">No results published yet</p>
          </div>
        </Card>
      ) : (
        <div id="results-slip" className="space-y-6">
          {Object.entries(semesterGroups).map(([sem, semResults]) => (
            <Card key={sem} title={`Semester ${sem}`} subtitle={`${semResults.length} subjects`}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-left">
                      <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Subject</th>
                      <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Internal</th>
                      <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">External</th>
                      <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Total</th>
                      <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">Grade</th>
                      <th className="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider">GPA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {semResults.map((result) => (
                      <tr key={result.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-100">{result.subject}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{result.internal_marks}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{result.external_marks}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">{result.total_marks}</td>
                        <td className="px-4 py-3">
                          <Badge variant={gradeVariant(result.grade)}>{result.grade}</Badge>
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#0d6b4f] dark:text-[#1a8a70]">{result.gpa}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

