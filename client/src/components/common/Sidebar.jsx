import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  PlusCircle,
  ListFilter,
  FileText,
  CheckSquare,
  Bell,
  User,
  ShieldCheck,
  Users,
  AlertOctagon,
  Activity,
  UserCheck,
} from 'lucide-react';

const Sidebar = () => {
  const { user, isAdmin, isApproved } = useAuth();

  const activeStyle = 'bg-gradient-to-r from-[#6D1A36] to-[#4A1025] text-white font-semibold shadow-sm';
  const inactiveStyle = 'text-[#6B6470] hover:text-[#6D1A36] hover:bg-[#FAF9FB] transition-all';

  if (!user) return null;

  return (
    <aside className="w-64 bg-white border-r border-[#E8E4EC] min-h-[calc(100vh-4rem)] p-4 shrink-0 flex flex-col justify-between">
      <div className="space-y-6">
        {/* Navigation Section */}
        <div>
          <div className="px-3 mb-2 text-[11px] font-bold tracking-wider text-[#6B6470] uppercase">
            {isAdmin ? 'Administration Portal' : 'Student Navigation'}
          </div>

          <nav className="space-y-1">
            {!isAdmin ? (
              <>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </NavLink>

                <NavLink
                  to="/requests"
                  end
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <ListFilter className="w-4 h-4" />
                  <span>Available Requests</span>
                </NavLink>

                {isApproved && (
                  <NavLink
                    to="/requests/create"
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                    }
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Create Request</span>
                  </NavLink>
                )}

                <NavLink
                  to="/requests/my"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <FileText className="w-4 h-4" />
                  <span>My Created Requests</span>
                </NavLink>

                <NavLink
                  to="/requests/accepted"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <CheckSquare className="w-4 h-4" />
                  <span>Accepted Tasks</span>
                </NavLink>

                <NavLink
                  to="/notifications"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <Bell className="w-4 h-4" />
                  <span>Notifications</span>
                </NavLink>

                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <User className="w-4 h-4" />
                  <span>Student Profile</span>
                </NavLink>
              </>
            ) : (
              <>
                <NavLink
                  to="/admin/dashboard"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Admin Overview</span>
                </NavLink>

                <NavLink
                  to="/admin/registrations"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Pending Approvals</span>
                </NavLink>

                <NavLink
                  to="/admin/students"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <Users className="w-4 h-4" />
                  <span>Student Directory</span>
                </NavLink>

                <NavLink
                  to="/admin/requests"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>All Assistance Requests</span>
                </NavLink>

                <NavLink
                  to="/admin/disputes"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <AlertOctagon className="w-4 h-4" />
                  <span>Disputes Center</span>
                </NavLink>

                <NavLink
                  to="/admin/audit-logs"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${isActive ? activeStyle : inactiveStyle}`
                  }
                >
                  <Activity className="w-4 h-4" />
                  <span>System Audit Logs</span>
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Footer Info Box */}
      <div className="p-3 rounded-xl bg-gradient-to-br from-[#FAF9FB] to-[#EDE9FE]/40 border border-[#E8E4EC] text-center">
        <div className="text-[11px] font-bold text-[#6D1A36]">CampusConnect v2.0</div>
        <div className="text-[10px] text-[#6B6470] mt-0.5">Privacy-Aware Peer Platform</div>
      </div>
    </aside>
  );
};

export default Sidebar;
