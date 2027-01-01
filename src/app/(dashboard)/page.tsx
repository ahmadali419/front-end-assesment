import type { Metadata } from "next";
import { DashboardTemplate } from "@/components/templates/dashboard-template";

export const metadata: Metadata = { title: "Dashboard" };

const DashboardPage = () => {
  return <DashboardTemplate />;
};

export default DashboardPage;
