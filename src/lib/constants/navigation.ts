import {
  Building2,
  CalendarClock,
  LayoutDashboard,
  Package,
  Sparkles,
  Users,
} from "lucide-react";
import { ROUTES } from "./routes";

export const sidebarNav = [
  { title: "Dashboard", href: ROUTES.dashboard, icon: LayoutDashboard },
  { title: "Products", href: ROUTES.products, icon: Package },
  { title: "Collections", href: ROUTES.collections, icon: Sparkles },
  { title: "Boutiques", href: ROUTES.boutiques, icon: Building2 },
  { title: "Users", href: ROUTES.users, icon: Users },
  { title: "Appointments", href: ROUTES.appointments, icon: CalendarClock },
];
