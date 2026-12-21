import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import pkg from '../../../package.json'
import { Icon } from './Icon'
import {
  biIcons,
  bsIcons,
  octIcons,
  vscIcons,
  type IconName
} from './icon-registry'

const renders = (name: string) => {
  const { container, unmount } = render(<Icon name={name as IconName} />)
  const hasSvg = container.querySelector('svg') !== null
  unmount()
  return hasSvg
}

describe('Icon', () => {
  afterEach(() => vi.restoreAllMocks())

  it.each([
    ['bs:', bsIcons],
    ['bi:', biIcons],
    ['vsc:', vscIcons],
    ['go:', octIcons],
    ['octicons:', octIcons]
  ])('renders every registered %s icon', (prefix, icons) => {
    for (const key of Object.keys(icons)) {
      expect(renders(`${prefix}${key}`), `${prefix}${key}`).toBe(true)
    }
  })

  it('treats a bare name as a Bootstrap icon', () => {
    for (const key of Object.keys(bsIcons)) {
      expect(renders(key), key).toBe(true)
    }
  })

  it('renders an <img> for URLs and absolute paths', () => {
    const { container } = render(
      <Icon name="https://example.com/icon.svg" size={20} />
    )
    const img = container.querySelector('img')
    expect(img?.getAttribute('src')).toBe('https://example.com/icon.svg')
    expect(img?.getAttribute('width')).toBe('20')
  })

  it('renders nothing and warns for an unregistered icon', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(renders('bs:definitely-not-registered')).toBe(false)
    expect(warn).toHaveBeenCalledOnce()
  })

  // package.json is cast to a typed shape in site-config.ts, so tsc cannot check these values.
  it('has every icon configured under package.json `site` registered', () => {
    const site =
      (pkg as { site?: Record<string, { icon?: string }> }).site ?? {}
    const icons = Object.entries(site).flatMap(([key, v]) =>
      v.icon ? [[key, v.icon] as const] : []
    )
    expect(icons.length).toBeGreaterThan(0)
    for (const [key, icon] of icons) {
      expect(renders(icon), `site.${key}.icon = ${icon}`).toBe(true)
    }
  })
})
