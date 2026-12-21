import {
  forwardRef,
  type ComponentProps,
  type HTMLAttributes,
  type Ref
} from 'react'
import { cn } from '@/lib/cn'
import {
  biIcons,
  bsIcons,
  octIcons,
  vscIcons,
  type IconComponent,
  type IconName
} from './icon-registry'

export interface IconProps extends HTMLAttributes<HTMLElement> {
  /**
   * Icon name. Bare "name" or "bs:name" for Bootstrap, "bi:name" for Boxicons, "vsc:name" for VS Code
   * codicons, "go:name" or "octicons:name" for GitHub Octicons, or "/path" or "https://..." for URLs.
   * Icons must be registered in ./icon-registry.ts.
   */
  name: IconName
  /** Size in pixels. Used for icons (default 16) and image URLs (sets width/height). */
  size?: number
}

const isUrl = (str: string): boolean => {
  return str.startsWith('/') || /^https?:\/\//.test(str)
}

type IconType = 'bootstrap' | 'boxicons' | 'octicons' | 'vscode' | 'url'

const libraries: Record<
  Exclude<IconType, 'url'>,
  { icons: Record<string, IconComponent>; label: string }
> = {
  bootstrap: { icons: bsIcons, label: 'Bootstrap icon' },
  boxicons: { icons: biIcons, label: 'Boxicons icon' },
  octicons: { icons: octIcons, label: 'Octicon' },
  vscode: { icons: vscIcons, label: 'VSCode icon' }
}

export const Icon = forwardRef<HTMLElement, IconProps>(
  ({ name, size = 16, className, ...props }, ref) => {
    let iconType: IconType = 'bootstrap'
    let iconName: string = name

    const protocol = name.split(':')[0] || ''
    const iconNamePart = name.split(':')[1]

    switch (protocol) {
      case 'bi':
        iconType = 'boxicons'
        iconName = iconNamePart || name
        break
      case 'bs':
      case 'bootstrap':
        iconType = 'bootstrap'
        iconName = iconNamePart || name
        break
      case 'go':
      case 'octicons':
      case 'octicon':
        iconType = 'octicons'
        iconName = iconNamePart || name
        break
      case 'vscode':
      case 'vsc':
        iconType = 'vscode'
        iconName = iconNamePart || name
        break
      default:
        if (isUrl(name)) {
          iconType = 'url'
        }
    }

    if (iconType === 'url') {
      return (
        <img
          ref={ref as Ref<HTMLImageElement>}
          src={name}
          alt=""
          width={size}
          height={size}
          aria-hidden="true"
          className={className}
          {...props}
        />
      )
    }

    const { icons, label } = libraries[iconType]
    const IconComponent = icons[iconName]

    if (!IconComponent) {
      console.warn(`${label} not found: ${iconName}`)
      return null
    }

    return (
      <IconComponent
        size={size}
        className={cn(className)}
        aria-hidden="true"
        {...(props as ComponentProps<IconComponent>)}
        // Octicons are plain function components and never received a ref.
        {...(iconType === 'octicons' ? {} : { ref })}
      />
    )
  }
)
Icon.displayName = 'Icon'
