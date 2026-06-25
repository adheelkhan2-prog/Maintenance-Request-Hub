import { Droplets, Zap, Wind, UtensilsCrossed, Building2, Bug, HelpCircle, LucideIcon } from "lucide-react";

export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  let Icon: LucideIcon = HelpCircle;
  switch (category) {
    case "Plumbing": Icon = Droplets; break;
    case "Electrical": Icon = Zap; break;
    case "HVAC": Icon = Wind; break;
    case "Appliances": Icon = UtensilsCrossed; break;
    case "Structural": Icon = Building2; break;
    case "Pest Control": Icon = Bug; break;
  }
  return <Icon className={className} />;
}
