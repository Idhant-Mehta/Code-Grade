import { useAuthStore } from '@/stores';
import { StudentDashboard } from './StudentDashboard';
import { TeacherDashboard } from './TeacherDashboard';

export function Dashboard() {
  const { user } = useAuthStore();

  if (user?.role === 'teacher') {
    return <TeacherDashboard />;
  }

  return <StudentDashboard />;
}

export default Dashboard;
