/**
 * Explicit registry of every icon the app renders.
 *
 * Icons are named with strings ("bs:download", "vsc:copy", ...) and looked up at runtime, so the
 * icon packs cannot be tree-shaken on their own. Importing each pack with `import * as` would put
 * every icon in the bundle (several MB). Instead, only the icons listed here are imported.
 *
 * To use a new icon: import it below and add it to the matching map. `IconName` is derived from
 * these maps, so `tsc` fails on any <Icon name="..."> that is not registered.
 */
import type { ComponentType } from "react";
import {
  BsArrowBarLeft,
  BsArrowDown,
  BsArrowUp,
  BsAsterisk,
  BsBoxArrowDown,
  BsCheckCircleFill,
  BsCheck,
  BsCheckLg,
  BsClipboard,
  BsCopy,
  BsDownload,
  BsExclamationCircleFill,
  BsExclamationOctagonFill,
  BsExclamationTriangleFill,
  BsEyeFill,
  BsFileEarmarkArrowUp,
  BsFolder2Open,
  BsFolderPlus,
  BsGearFill,
  BsInfoCircleFill,
  BsLock,
  BsMarkdown,
  BsPlusSquareFill,
  BsShareFill,
  BsShare,
  BsShieldExclamation,
  BsShuffle,
  BsTag,
  BsTrash,
  BsTrash3Fill,
  BsX,
  BsXLg,
} from "react-icons/bs";
import { BiCoffeeTogo, BiLogoDiscordAlt, BiRefresh, BiSolidExtension } from "react-icons/bi";
import {
  VscAccount,
  VscCheck,
  VscChevronDown,
  VscChevronRight,
  VscChevronUp,
  VscChip,
  VscClearAll,
  VscCloudDownload,
  VscCopy,
  VscDiscard,
  VscExtensions,
  VscEye,
  VscEyeClosed,
  VscFolder,
  VscFolderOpened,
  VscGithubInverted,
  VscJson,
  VscNewFile,
  VscTrash,
} from "react-icons/vsc";
import {
  BugIcon,
  GearIcon,
  GitBranchIcon,
  HeartFillIcon,
  MarkGithubIcon,
  SignOutIcon,
} from "@primer/octicons-react";

/** Shape shared by react-icons and @primer/octicons-react components. */
export type IconComponent = ComponentType<{ size?: number; className?: string }>;

/** Bootstrap Icons. Also the default library for bare names ("download"). */
export const bsIcons = {
  "arrow-bar-left": BsArrowBarLeft,
  "arrow-down": BsArrowDown,
  "arrow-up": BsArrowUp,
  asterisk: BsAsterisk,
  "box-arrow-down": BsBoxArrowDown,
  "check-circle-fill": BsCheckCircleFill,
  check: BsCheck,
  "check-lg": BsCheckLg,
  clipboard: BsClipboard,
  copy: BsCopy,
  download: BsDownload,
  "exclamation-circle-fill": BsExclamationCircleFill,
  "exclamation-octagon-fill": BsExclamationOctagonFill,
  "exclamation-triangle-fill": BsExclamationTriangleFill,
  "eye-fill": BsEyeFill,
  "file-earmark-arrow-up": BsFileEarmarkArrowUp,
  "folder2-open": BsFolder2Open,
  "folder-plus": BsFolderPlus,
  "gear-fill": BsGearFill,
  "info-circle-fill": BsInfoCircleFill,
  lock: BsLock,
  markdown: BsMarkdown,
  "plus-square-fill": BsPlusSquareFill,
  "share-fill": BsShareFill,
  share: BsShare,
  "shield-exclamation": BsShieldExclamation,
  shuffle: BsShuffle,
  tag: BsTag,
  trash: BsTrash,
  "trash3-fill": BsTrash3Fill,
  x: BsX,
  "x-lg": BsXLg,
} satisfies Record<string, IconComponent>;

/** Boxicons ("bi:name"). */
export const biIcons = {
  "coffee-togo": BiCoffeeTogo,
  "logo-discord-alt": BiLogoDiscordAlt,
  refresh: BiRefresh,
  "solid-extension": BiSolidExtension,
} satisfies Record<string, IconComponent>;

/** VS Code codicons ("vsc:name"). */
export const vscIcons = {
  account: VscAccount,
  check: VscCheck,
  "chevron-down": VscChevronDown,
  "chevron-right": VscChevronRight,
  "chevron-up": VscChevronUp,
  chip: VscChip,
  "clear-all": VscClearAll,
  "cloud-download": VscCloudDownload,
  copy: VscCopy,
  discard: VscDiscard,
  extensions: VscExtensions,
  eye: VscEye,
  "eye-closed": VscEyeClosed,
  folder: VscFolder,
  "folder-opened": VscFolderOpened,
  "github-inverted": VscGithubInverted,
  json: VscJson,
  "new-file": VscNewFile,
  trash: VscTrash,
} satisfies Record<string, IconComponent>;

/** GitHub Octicons ("octicons:name" or "go:name"). */
export const octIcons = {
  bug: BugIcon,
  gear: GearIcon,
  "git-branch": GitBranchIcon,
  "heart-fill": HeartFillIcon,
  "mark-github": MarkGithubIcon,
  "sign-out": SignOutIcon,
} satisfies Record<string, IconComponent>;

/**
 * Every icon name the <Icon> component accepts: a registered name (bare = Bootstrap),
 * a "library:name" pair, or an image URL / absolute path.
 */
export type IconName =
  | keyof typeof bsIcons
  | `bs:${keyof typeof bsIcons}`
  | `bi:${keyof typeof biIcons}`
  | `vsc:${keyof typeof vscIcons}`
  | `go:${keyof typeof octIcons}`
  | `octicons:${keyof typeof octIcons}`
  | `/${string}`
  | `http://${string}`
  | `https://${string}`;
