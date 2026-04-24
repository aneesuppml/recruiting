import { useState } from "react";
import { useAuthContext } from "../context/AuthContext";
import { useInterviews } from "../hooks/useInterviews";
import { useApplications } from "../hooks/useApplications";
import { useCompanies } from "../hooks/useCompanies";
import { usePermissions } from "../hooks/usePermissions";
import { DataTable } from "../components/DataTable";
import { StatusBadge } from "../components/StatusBadge";
import { FormModal } from "../components/FormModal";

const ROUND_TYPES = ["phone", "screening", "technical", "behavioral", "hr", "final"];
const STATUSES = ["scheduled", "completed", "cancelled", "no_show"];

export function Interviews() {
  const { user } = useAuthContext();
  const { interviews, loading, error, createInterview, updateInterview, setError } = useInterviews();
  const { applications } = useApplications();
  const { users } = useCompanies();
  const { canManageInterviews } = usePermissions();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    application_id: "",
    round_type: "technical",
    interviewer_id: "",
    scheduled_at: "",
    status: "scheduled",
    duration_minutes: 60,
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createInterview({
        ...form,
        application_id: Number(form.application_id),
        interviewer_id: form.interviewer_id ? Number(form.interviewer_id) : null,
        scheduled_at: form.scheduled_at || new Date().toISOString(),
        duration_minutes: Number(form.duration_minutes),
      });
      setModalOpen(false);
      setForm({ application_id: "", round_type: "technical", interviewer_id: "", scheduled_at: "", status: "scheduled", duration_minutes: 60 });
    } catch (_) { }
  };

  const columns = [
    { key: "id", label: "ID" },
    { key: "application_id", label: "Application ID" },
    { key: "round_type", label: "Round" },
    { key: "interviewer_id", label: "Interviewer ID" },
    {
      key: "scheduled_at",
      label: "Scheduled",
      render: (row) => (row.scheduled_at ? new Date(row.scheduled_at).toLocaleString() : "—"),
    },
    { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex items-center space-x-4">
          {row.status === "scheduled" && (
            <>
              <a
                href={`${row.meeting_link}#userInfo.displayName="${encodeURIComponent(user?.name || "Interviewer")}"&config.prejoinPageEnabled=false`}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline flex items-center"
              >
                Join Meet
                <svg className="ml-1 w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
              </a>
              <button
                onClick={() => {
                  if (window.confirm("Mark this interview as completed?")) {
                    updateInterview(row.id, { status: "completed" });
                  }
                }}
                className="text-sm font-bold text-emerald-600 hover:text-emerald-700 underline"
              >
                Finish session
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Interviews</h1>
        {canManageInterviews && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
          >
            Schedule interview
          </button>
        )}
      </div>
      {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {loading && !interviews.length ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <DataTable columns={columns} data={interviews} emptyMessage="No interviews scheduled." />
      )}
      <FormModal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule interview">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Application</label>
            <select
              value={form.application_id}
              onChange={(e) => setForm((f) => ({ ...f, application_id: e.target.value }))}
              required
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select application</option>
              {applications.map((a) => (
                <option key={a.id} value={a.id}>
                  Application #{a.id} (Job {a.job_id}, Candidate {a.candidate_id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Round type</label>
            <select
              value={form.round_type}
              onChange={(e) => setForm((f) => ({ ...f, round_type: e.target.value }))}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {ROUND_TYPES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Interviewer</label>
            <select
              value={form.interviewer_id}
              onChange={(e) => setForm((f) => ({ ...f, interviewer_id: e.target.value }))}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select interviewer (optional)</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Scheduled at</label>
            <input
              type="datetime-local"
              value={form.scheduled_at}
              onChange={(e) => setForm((f) => ({ ...f, scheduled_at: e.target.value ? new Date(e.target.value).toISOString() : "" }))}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Duration (minutes)</label>
            <input
              type="number"
              value={form.duration_minutes}
              onChange={(e) => setForm((f) => ({ ...f, duration_minutes: e.target.value }))}
              required
              min="1"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow-sm hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
              Schedule
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
