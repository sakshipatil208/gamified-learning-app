import React, { useEffect, useState } from 'react';
import { ShieldCheck, Upload, AlertTriangle, Activity, Download, PlusCircle } from 'lucide-react';
import { api } from '../lib/api';

const SAMPLE_CSV = `boardCode,classCode,subjectName,chapterNumber,chapterTitle,topicOrder,topicTitle,sourceReference,verificationStatus
MSB,CLASS_5,English,3,Reading Stories,1,Characters and Setting,Admin Sample CSV,VERIFIED
CBSE,CLASS_8,Mathematics,4,Exponents and Powers,1,Laws of Exponents,Admin Sample CSV,VERIFIED
CBSE,CLASS_10,Biology (Life Processes & Genetics),4,Our Environment,1,Food Chains and Webs,Admin Sample CSV,PENDING_VERIFICATION`;

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [coverage, setCoverage] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [importMsg, setImportMsg] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [chapterNo, setChapterNo] = useState(1);
  const [chapterTitle, setChapterTitle] = useState('');
  const [topicTitle, setTopicTitle] = useState('');
  const [verifyStatus, setVerifyStatus] = useState('PENDING_VERIFICATION');

  const load = () => {
    api.get('/admin/analytics').then((r) => setAnalytics(r.data)).catch(() => {});
    api.get('/curriculum/coverage').then((r) => setCoverage(r.data)).catch(() => {});
    api.get('/admin/users').then((r) => setUsers(r.data)).catch(() => {});
    api.get('/admin/audit-logs').then((r) => setLogs(r.data)).catch(() => {});
    api.get('/curriculum/subjects').then((r) => {
      setSubjects(r.data);
      if (!subjectId && r.data[0]) setSubjectId(String(r.data[0].id));
    }).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const uploadCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const { data } = await api.post('/curriculum/import-csv', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setImportMsg(`Imported ${data.importedTopics} topics! Errors: ${data.errors?.length || 0}`);
      load();
    } catch (err: any) {
      setImportMsg(err.response?.data?.message || 'CSV import failed.');
    }
  };

  const downloadSampleCsv = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'eduquest_sample_syllabus.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const addQuickSyllabus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId || !chapterTitle.trim()) return;
    try {
      const { data: ch } = await api.post('/curriculum/chapters', {
        subjectId: Number(subjectId),
        chapterNumber: Number(chapterNo) || 1,
        title: chapterTitle.trim(),
        summary: 'Added via Admin Console',
        verificationStatus: verifyStatus,
        published: true,
      });
      if (topicTitle.trim()) {
        await api.post('/curriculum/topics', {
          chapterId: ch.id,
          topicOrder: 1,
          title: topicTitle.trim(),
          difficulty: 'MEDIUM',
          estimatedMinutes: 20,
          verificationStatus: verifyStatus,
          published: true,
        });
      }
      setChapterTitle(''); setTopicTitle('');
      setImportMsg(`Added Chapter "${ch.title}"${topicTitle.trim() ? ` + Topic "${topicTitle.trim()}"` : ''}!`);
      load();
    } catch (err: any) {
      setImportMsg(err.response?.data?.message || 'Could not add syllabus entry.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-indigo-600" /> Administrator Console
        </h1>
        <p className="text-sm text-slate-500">Platform analytics, curriculum coverage gaps, bulk CSV syllabus import, users & audit logs</p>
      </div>

      {analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="glass-card p-4"><div className="text-xs text-slate-500">Users</div><div className="text-2xl font-extrabold">{analytics.totalUsers}</div></div>
          <div className="glass-card p-4"><div className="text-xs text-slate-500">Topics / Lessons</div><div className="text-2xl font-extrabold text-indigo-600">{analytics.totalTopics} / {analytics.totalLessons}</div></div>
          <div className="glass-card p-4"><div className="text-xs text-slate-500">Quizzes / Attempts</div><div className="text-2xl font-extrabold text-emerald-600">{analytics.totalQuizzes} / {analytics.totalQuizAttempts}</div></div>
          <div className="glass-card p-4"><div className="text-xs text-slate-500">AI Provider</div><div className="text-sm font-extrabold mt-1 truncate">{analytics.aiConfig?.provider}</div></div>
        </div>
      )}

      {/* CSV Syllabus Import */}
      <div className="glass-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-base flex items-center gap-2"><Upload className="w-4 h-4 text-indigo-600" /> Bulk Official Syllabus Import (CSV)</h2>
            <p className="text-xs text-slate-500">Columns: <code>boardCode,classCode,subjectName,chapterNumber,chapterTitle,topicOrder,topicTitle,sourceReference,verificationStatus</code></p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={downloadSampleCsv} className="px-4 py-2 rounded-xl border border-indigo-300 dark:border-indigo-700 text-indigo-600 dark:text-indigo-300 text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/40">
              <Download className="w-3.5 h-3.5" /> Sample CSV
            </button>
            <label className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer">
              Upload CSV
              <input type="file" accept=".csv" onChange={uploadCsv} className="hidden" />
            </label>
          </div>
        </div>
        {importMsg && <div className="text-xs font-bold text-emerald-600">{importMsg}</div>}
      </div>

      {/* Quick-Add Chapter & Topic */}
      <form onSubmit={addQuickSyllabus} className="glass-card p-5 space-y-3">
        <h2 className="font-bold text-base flex items-center gap-2"><PlusCircle className="w-4 h-4 text-emerald-600" /> Quick-Add Chapter & Topic</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-cosmos-900 text-xs font-semibold">
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.board?.code} • {s.academicClass?.name} • {s.name}</option>)}
          </select>
          <input type="number" min={1} value={chapterNo} onChange={(e) => setChapterNo(Number(e.target.value))} placeholder="Ch #" className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs" />
          <input required value={chapterTitle} onChange={(e) => setChapterTitle(e.target.value)} placeholder="Chapter title" className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs" />
          <input value={topicTitle} onChange={(e) => setTopicTitle(e.target.value)} placeholder="First topic title (optional)" className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs" />
          <select value={verifyStatus} onChange={(e) => setVerifyStatus(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-cosmos-900 text-xs font-semibold">
            <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
            <option value="VERIFIED">VERIFIED</option>
          </select>
        </div>
        <button className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">
          Add to Syllabus
        </button>
      </form>

      {/* Coverage Gaps */}
      {coverage && (
        <div className="glass-card p-5 space-y-3">
          <h2 className="font-bold text-base flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-500" /> Curriculum Coverage Gaps ({coverage.gaps?.length || 0})</h2>
          <div className="max-h-56 overflow-y-auto space-y-2 text-xs">
            {(coverage.gaps || []).map((g: any, i: number) => (
              <div key={i} className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex justify-between gap-3">
                <span><strong>{g.type}</strong> — {g.subject} {g.className ? `(${g.className})` : ''}: {g.message}</span>
                <span className="font-bold text-amber-700 shrink-0">{g.status || 'GAP'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Users */}
        <div className="glass-card p-5">
          <h2 className="font-bold text-base mb-3">Registered Users ({users.length})</h2>
          <div className="overflow-x-auto max-h-64">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr><th className="py-1.5">Name</th><th>Email</th><th>Role</th></tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800/50">
                    <td className="py-2 font-semibold">{u.fullName}</td>
                    <td className="py-2 text-slate-500">{u.email}</td>
                    <td className="py-2"><span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold">{u.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Logs */}
        <div className="glass-card p-5">
          <h2 className="font-bold text-base mb-3 flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-500" /> Security Audit Logs</h2>
          <div className="max-h-64 overflow-y-auto space-y-2 text-xs">
            {logs.map((l) => (
              <div key={l.id} className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div className="font-bold">{l.action} <span className="text-slate-400 font-normal">• {l.actorEmail}</span></div>
                <div className="text-slate-500">{l.details}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
