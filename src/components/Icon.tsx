import {
  Activity, AlertTriangle, Award, Banknote, Stethoscope, BarChart3, BookOpen, Bot, Brain, Briefcase, Bug, Building2, Calendar,
  Car, CheckCircle2, ClipboardCheck, ClipboardList, Clock, Code, Compass, Cpu, Database, Eye, Factory,
  FileCheck, FileCode, FileSearch, FileSpreadsheet, FileText, FileWarning, Filter, Fingerprint, Flag,
  GitBranch, Globe, GraduationCap, Handshake, HeartPulse, KeyRound, Landmark, Layers, Library, Lightbulb,
  ListChecks, Lock, Megaphone, MessagesSquare, Network, PenLine, PieChart, Pill, Plane, Presentation,
  Puzzle, Radio, Repeat, Rocket, Scale, ScanSearch, Search, ShieldAlert, ShieldCheck, ShoppingCart, Sparkles,
  Split, Table, Target, TestTube, TrendingUp, Truck, UserCheck, Users, Wand2, Workflow, Wrench, Zap,
  type LucideProps,
} from "lucide-react";

const icons = {
  Activity, AlertTriangle, Award, Banknote, Stethoscope, BarChart3, BookOpen, Bot, Brain, Briefcase, Bug, Building2, Calendar,
  Car, CheckCircle2, ClipboardCheck, ClipboardList, Clock, Code, Compass, Cpu, Database, Eye, Factory,
  FileCheck, FileCode, FileSearch, FileSpreadsheet, FileText, FileWarning, Filter, Fingerprint, Flag,
  GitBranch, Globe, GraduationCap, Handshake, HeartPulse, KeyRound, Landmark, Layers, Library, Lightbulb,
  ListChecks, Lock, Megaphone, MessagesSquare, Network, PenLine, PieChart, Pill, Plane, Presentation,
  Puzzle, Radio, Repeat, Rocket, Scale, ScanSearch, Search, ShieldAlert, ShieldCheck, ShoppingCart, Sparkles,
  Split, Table, Target, TestTube, TrendingUp, Truck, UserCheck, Users, Wand2, Workflow, Wrench, Zap,
};

export type IconName = keyof typeof icons;

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const C = icons[name] ?? Sparkles;
  return <C aria-hidden {...props} />;
}
