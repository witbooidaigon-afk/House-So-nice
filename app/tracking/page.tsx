import { DashboardContent } from "@/components/dashboard/dashboard-content";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";

export default function TrackingPage() {
  return (
    <>
      <Header mode="dashboard" />
      <div className="flex min-h-screen flex-col pt-20 md:flex-row">
        <DashboardSidebar />
        <main className="flex-1 p-4 sm:p-8 lg:p-12 md:ml-64">
          <DashboardContent />
        </main>
      </div>
      <Footer />
    </>
  );
}

