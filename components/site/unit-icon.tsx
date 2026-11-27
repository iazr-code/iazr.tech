import { BarChart3, Bot, Briefcase, CloudCog, Code2, GraduationCap, Landmark, ShieldCheck, TrendingUp, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  bot: Bot,
  code: Code2,
  chart: BarChart3,
  shield: ShieldCheck,
  cloud: CloudCog,
  growth: TrendingUp,
  briefcase: Briefcase,
  landmark: Landmark,
  graduation: GraduationCap,
};

/** The technical icon of a business unit (one Lucide glyph per unit). */
export function UnitIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = ICONS[icon] ?? Code2;
  return <Icon className={cn("size-5", className)} strokeWidth={1.75} aria-hidden="true" />;
}
