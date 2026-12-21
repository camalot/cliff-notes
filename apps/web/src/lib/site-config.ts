import pkg from "../../package.json";
import type { IconName } from "@/components/ui/icon-registry";

type PackageWithSite = typeof pkg & {
  site?: {
    repository?: { url?: string; color?: string; icon?: IconName; };
    issues?: { url?: string; color?: string; icon?: IconName };
    sponsor?: { url?: string; color?: string; icon?: IconName };
    coffee?: { url?: string; color?: string; icon?: IconName };
    discord?: { url?: string; color?: string; icon?: IconName };
    vscmarket?: { url?: string; color?: string; icon?: IconName };
    openvsx?: { url?: string; color?: string; icon?: IconName };
  };
};

const p = pkg as PackageWithSite;

export const siteConfig = {
  repository: {
    url: p.site?.repository?.url ?? "#",
    icon: p.site?.repository?.icon ?? "go:mark-github",
  },
  issues: {
    url: p.site?.issues?.url ?? "#",
    icon: p.site?.issues?.icon ?? "go:bug",
  },
  sponsor: {
    url: p.site?.sponsor?.url ?? "#",
    color: p.site?.sponsor?.color ?? "#c45b95",
    icon: p.site?.sponsor?.icon ?? "go:heart-fill",
  },
  coffee: {
    url: p.site?.coffee?.url ?? "#",
    icon: p.site?.coffee?.icon ?? "bi:coffee-togo",
  },
  discord: {
    url: p.site?.discord?.url ?? "#",
    icon: p.site?.discord?.icon ?? "bi:logo-discord-alt",
  },
  vscmarket: {
    url: p.site?.vscmarket?.url ?? "#",
    icon: p.site?.vscmarket?.icon ?? "vsc:extensions",
  },
  openvsx: {
    url: p.site?.openvsx?.url ?? "#",
    icon: p.site?.openvsx?.icon ?? "vsc:extensions",
  }
} as const;
