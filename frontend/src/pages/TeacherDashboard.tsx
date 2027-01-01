import React, { useEffect, useState } from 'react';
import { GraduationCap, Plus, UserPlus, ClipboardList } from 'lucide-react';
import { api } from '../lib/api';

export default function TeacherDashboard() {
  const [classrooms, setClassrooms] = useState<any[]>([]);
  const [newClassName, setNewClassName] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [assignTitle, setAssignTitle] = useState('');
  const [selectedClassroom, setSelectedClassroom] = useState<number | null>(null);
  const [msg, setMsg] = useState('');

  const load = () => api.get('/teacher/classrooms').then((r) => {
    setClassrooms(r.data);
    if (!selectedClassroom && r.data[0]) setSelectedClassroom(r.data[0].id);
  }).catch(() => {});

  useEffect(() => { load(); }, []);

  const createClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/teacher/classrooms', { name: newClassName });
    setNewClassName(''); setMsg('Classroom created!'); load();
  };

  const addStudent = async (e: React.FormEvent) => {
    e.preventDefault(); if (!selectedClassroom) return;
    try {
      await api.post(`/teacher/classrooms/${selectedClassroom}/add-student`, { studentCode });
      setStudentCode(''); setMsg('Student enrolled!'); load();
    } catch (err: any) {
      setMsg(err.response?.data?.message || 'Error adding student');
    }
  };

  const createAssignment = async (e: React.FormEvent) => {
    e.preventDefault(); if (!selectedClassroom) return;
    await api.post('/teacher/assignments', {
      classroomId: selectedClassroom,
      title: assignTitle,
      assignmentType: 'HOMEWORK',
      description: 'Assigned via Teacher Dashboard',
    });
    setAssignTitle(''); setMsg('Assignment posted and students notified!'); load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-indigo-600" /> Teacher Classroom Portal
        </h1>
        <p className="text-sm text-slate-500">Manage classrooms, enroll students by secure code, assign work & spot learning gaps</p>
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold">{msg}</div>}

      <div className="grid md:grid-cols-3 gap-4">
        <form onSubmit={createClassroom} className="glass-card p-4 space-y-2">
          <div className="text-xs font-bold flex items-center gap-1.5"><Plus className="w-4 h-4 text-indigo-600" /> New Classroom</div>
          <input required value={newClassName} onChange={(e) => setNewClassName(e.target.value)} placeholder="e.g. Class 8 Science A" className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs" />
          <button className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">Create</button>
        </form>
        <form onSubmit={addStudent} className="glass-card p-4 space-y-2">
          <div className="text-xs font-bold flex items-center gap-1.5"><UserPlus className="w-4 h-4 text-emerald-600" /> Add Student to Batch</div>
          <input required value={studentCode} onChange={(e) => setStudentCode(e.target.value)} placeholder="Student code (e.g. EQ-DEMO08)" className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs" />
          <button className="w-full py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Enroll</button>
        </form>
        <form onSubmit={createAssignment} className="glass-card p-4 space-y-2">
          <div className="text-xs font-bold flex items-center gap-1.5"><ClipboardList className="w-4 h-4 text-purple-600" /> Assign Homework</div>
          <input required value={assignTitle} onChange={(e) => setAssignTitle(e.target.value)} placeholder="Assignment title" className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs" />
          <button className="w-full py-2 rounded-xl bg-purple-600 text-white text-xs font-bold">Post Assignment</button>
        </form>
      </div>

      <div className="space-y-4">
        {classrooms.map((c) => (
          <div key={c.id} className="glass-card p-5 space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div>
                <h2 className="font-display font-bold text-lg">{c.name}</h2>
                <p className="text-xs text-slate-500">Invite Code: <strong>{c.inviteCode}</strong> • {c.studentCount} students</p>
              </div>
              <button onClick={() => setSelectedClassroom(c.id)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${selectedClassroom === c.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                {selectedClassroom === c.id ? 'Active Batch' : 'Select Batch'}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Student</th>
                    <th className="py-2 pr-4">Code</th>
                    <th className="py-2 pr-4">XP / Level</th>
                    <th className="py-2 pr-4">Avg Mastery</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(c.students || []).map((s: any) => (
                    <tr key={s.studentId} className="border-b border-slate-100 dark:border-slate-800/50">
                      <td className="py-2.5 pr-4 font-semibold">{s.fullName}</td>
                      <td className="py-2.5 pr-4">{s.studentCode}</td>
                      <td className="py-2.5 pr-4">{s.xp} XP • Lv.{s.level}</td>
                      <td className="py-2.5 pr-4">{s.avgMastery}%</td>
                      <td className="py-2.5">
                        {s.needsAssistance
                          ? <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">Needs Help</span>
                          : <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold">On Track</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
