import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { CheckCircle, Wrench, Clock } from 'lucide-react';

const HousekeepingPage = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/housekeeping/tasks');
      setTasks(data.data || []);
    } catch {
      toast.error('Failed to load housekeeping tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const updateStatus = async (id, status, roomStatus) => {
    try {
      await api.patch(`/housekeeping/tasks/${id}/status`, { status, roomStatus });
      toast.success('Task updated & reception notified');
      fetchTasks();
    } catch {
      toast.error('Failed to update task');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Housekeeping &amp; Room Readiness</h2>
        <p className="text-sm text-slate-500">
          Manage cleaning schedules, mark rooms clean, or flag maintenance issues
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <p className="text-sm text-slate-500">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="text-sm text-slate-500">No housekeeping tasks at the moment.</p>
        ) : (
          tasks.map((task) => (
            <div
              key={task._id}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-lg font-bold text-slate-900">
                    Room {task.room?.roomNumber}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      task.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : task.status === 'In Progress'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {task.room?.category} • Floor {task.room?.floor} • {task.taskType}
                </p>
                {task.notes && <p className="text-sm text-slate-600 mt-2">{task.notes}</p>}
              </div>

              {task.status !== 'Completed' && (
                <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                  {task.status === 'Pending' && (
                    <button
                      onClick={() => updateStatus(task._id, 'In Progress')}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Start
                    </button>
                  )}
                  <button
                    onClick={() => updateStatus(task._id, 'Completed', 'Available')}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    Mark Clean
                  </button>
                  <button
                    onClick={() => updateStatus(task._id, 'Completed', 'Under Maintenance')}
                    className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    Maintenance
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HousekeepingPage;
