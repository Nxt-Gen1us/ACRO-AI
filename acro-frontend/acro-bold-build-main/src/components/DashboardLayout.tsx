import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen flex w-full" style={{ backgroundColor: '#030304' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col" style={{ marginLeft: '0px' }}>
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
