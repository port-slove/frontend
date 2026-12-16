import {
  Anchor,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock,
  Map,
  Maximize2,
  PanelLeftClose,
  Radio,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Ship,
  Target,
  TriangleAlert,
  Upload,
  User,
  X,
  type LucideProps,
} from "lucide-react";
import type { ComponentProps } from "react";

/*
 * 포포 디자인 시스템 아이콘 (https://lucide.dev/icons/)
 * 모든 UI 아이콘은 lucide-react 컴포넌트를 사용하며, 색은 부모의 text-* 클래스로 정합니다.
 */
export type IconProps = LucideProps;

export function LogoIcon(props: IconProps) {
  return <Ship size={22} strokeWidth={1.75} aria-hidden {...props} />;
}

export function SearchIcon(props: IconProps) {
  return <Search size={18} strokeWidth={1.75} aria-hidden {...props} />;
}

export function BellIcon(props: IconProps) {
  return <Bell size={20} strokeWidth={1.75} aria-hidden {...props} />;
}

export function UserIcon(props: IconProps) {
  return <User size={20} strokeWidth={1.75} aria-hidden {...props} />;
}

export function ChevronDownIcon(props: IconProps) {
  return <ChevronDown size={16} strokeWidth={1.75} aria-hidden {...props} />;
}

export function ArrowRightIcon(props: IconProps) {
  return <ArrowRight size={16} strokeWidth={1.75} aria-hidden {...props} />;
}

export function ExportIcon(props: IconProps) {
  return <Upload size={16} strokeWidth={1.75} aria-hidden {...props} />;
}

export function ExpandIcon(props: IconProps) {
  return <Maximize2 size={16} strokeWidth={1.75} aria-hidden {...props} />;
}

export function CollapseIcon(props: IconProps) {
  return <PanelLeftClose size={20} strokeWidth={1.75} aria-hidden {...props} />;
}

export function MapIcon(props: IconProps) {
  return <Map size={16} strokeWidth={1.75} aria-hidden {...props} />;
}

export function AlertIcon(props: IconProps) {
  return <CircleAlert size={20} strokeWidth={1.75} aria-hidden {...props} />;
}

export function WarningIcon(props: IconProps) {
  return <TriangleAlert size={20} strokeWidth={1.75} aria-hidden {...props} />;
}

export function RefreshIcon(props: IconProps) {
  return <RefreshCw size={16} strokeWidth={1.75} aria-hidden {...props} />;
}

export function CloseIcon(props: IconProps) {
  return <X size={20} strokeWidth={1.75} aria-hidden {...props} />;
}

export function AnchorIcon(props: IconProps) {
  return <Anchor size={20} strokeWidth={1.75} aria-hidden {...props} />;
}

export function CheckIcon(props: IconProps) {
  return <Check size={16} strokeWidth={1.75} aria-hidden {...props} />;
}

export function TargetIcon(props: IconProps) {
  return <Target size={18} strokeWidth={1.75} aria-hidden {...props} />;
}

export function CalendarIcon(props: IconProps) {
  return <Calendar size={18} strokeWidth={1.75} aria-hidden {...props} />;
}

export function ClockIcon(props: IconProps) {
  return <Clock size={18} strokeWidth={1.75} aria-hidden {...props} />;
}

export function ShieldCheckIcon(props: IconProps) {
  return <ShieldCheck size={18} strokeWidth={1.75} aria-hidden {...props} />;
}

export function SendIcon(props: IconProps) {
  return <Send size={18} strokeWidth={1.75} aria-hidden {...props} />;
}

export function BroadcastIcon(props: IconProps) {
  return <Radio size={18} strokeWidth={1.75} aria-hidden {...props} />;
}

export function ChevronLeftIcon(props: IconProps) {
  return <ChevronLeft size={16} strokeWidth={1.75} aria-hidden {...props} />;
}

export function ChevronRightIcon(props: IconProps) {
  return <ChevronRight size={16} strokeWidth={1.75} aria-hidden {...props} />;
}

/** POPO 로고 마크: 세로 막대+반원(P)과 파란 원(O)만 남긴 모노그램. `src/app/icon.svg`와 같은 도형입니다. */
export function PopoMark(props: ComponentProps<"svg">) {
  return (
    <svg width="22" height="22" viewBox="120 120 400 400" fill="none" aria-hidden {...props}>
      <rect x="120" y="120" width="400" height="400" rx="96" fill="#2d7bf3" />
      <circle cx="320" cy="320" r="112" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="12" />
      <path
        d="M320 170L356 284L470 320L356 356L320 470L284 356L170 320L284 284Z"
        fill="#ffffff"
        stroke="#ffffff"
        strokeWidth="11"
        strokeLinejoin="round"
      />
      <path
        d="M320 170L356 284L320 320L284 284Z"
        fill="#9cc2fa"
        stroke="#9cc2fa"
        strokeWidth="11"
        strokeLinejoin="round"
      />
      <circle cx="320" cy="320" r="14" fill="#2d7bf3" />
    </svg>
  );
}
