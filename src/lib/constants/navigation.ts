import {
  Building2,
  CalendarClock,
  Gift,
  HeartHandshake,
  LayoutDashboard,
  Menu as MenuIcon,
  Package,
  Sparkles,
  Star,
  Tag,
  Ticket,
  Users,
} from "lucide-react";
import { ROUTES } from "./routes";

export const sidebarNav = [
  { title: "Dashboard", href: ROUTES.dashboard, icon: LayoutDashboard },
  { title: "Products", href: ROUTES.products, icon: Package },
  { title: "Categories", href: ROUTES.categories, icon: Tag },
  { title: "Collections", href: ROUTES.collections, icon: Sparkles },
  { title: "Occasions", href: ROUTES.occasions, icon: CalendarClock },
  { title: "Featured Sections", href: ROUTES.featured, icon: Star },
  { title: "Menu (Shop For)", href: ROUTES.menu, icon: MenuIcon },
  { title: "Offers", href: ROUTES.offers, icon: Ticket },
  { title: "Gifts", href: ROUTES.gifts, icon: Gift },
  {
    title: "Shop by relationship",
    href: ROUTES.relationshipSections,
    icon: HeartHandshake,
  },
  { title: "Boutiques", href: ROUTES.boutiques, icon: Building2 },
  { title: "Users", href: ROUTES.users, icon: Users },
  { title: "Appointments", href: ROUTES.appointments, icon: CalendarClock },
];
