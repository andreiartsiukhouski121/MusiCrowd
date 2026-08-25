/**
 * Shell loading and parsing utilities
 *
 * Design OS supports multiple named shells, one per distinct navigation/audience
 * (e.g. a "client-panel" shell and a "platform-admin" shell). Each shell lives at:
 * - product/shell/{shellId}/spec.md
 * - src/shell/{shellId}/components/*.tsx
 * - src/shell/{shellId}/ShellPreview.tsx
 */

import type { ShellSpec, ShellInfo } from '@/types/product'
import type { ComponentType, ReactNode } from 'react'

// Load shell spec markdown files at build time
const shellSpecFiles = import.meta.glob('/product/shell/*/spec.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

// Load shell components lazily
const shellComponentModules = import.meta.glob('/src/shell/*/components/*.tsx') as Record<
  string,
  () => Promise<{ default: ComponentType }>
>

// Load shell preview components lazily
const shellPreviewModules = import.meta.glob('/src/shell/*/*.tsx') as Record<
  string,
  () => Promise<{ default: ComponentType }>
>

/**
 * Convert a kebab-case shell id into a display name.
 * e.g. "platform-admin" -> "Platform Admin"
 */
export function shellIdToName(shellId: string): string {
  return shellId
    .split('-')
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')
}

/**
 * Parse shell spec.md content into ShellSpec structure
 *
 * Expected format:
 * # Application Shell Specification: [Name]
 *
 * ## Overview
 * Description of the shell design
 *
 * ## Navigation Structure
 * - Nav Item 1 → Section
 * - Nav Item 2 → Section
 *
 * ## Layout Pattern
 * Description of layout (sidebar, top nav, etc.)
 */
export function parseShellSpec(md: string): ShellSpec | null {
  if (!md || !md.trim()) return null

  try {
    // Extract overview
    const overviewMatch = md.match(/## Overview\s*\n+([\s\S]*?)(?=\n## |\n#[^#]|$)/)
    const overview = overviewMatch?.[1]?.trim() || ''

    // Extract navigation items
    const navSection = md.match(/## Navigation Structure\s*\n+([\s\S]*?)(?=\n## |\n#[^#]|$)/)
    const navigationItems: string[] = []

    if (navSection?.[1]) {
      const lines = navSection[1].split('\n')
      for (const line of lines) {
        const trimmed = line.trim()
        if (trimmed.startsWith('- ')) {
          navigationItems.push(trimmed.slice(2).trim())
        }
      }
    }

    // Extract layout pattern
    const layoutMatch = md.match(/## Layout Pattern\s*\n+([\s\S]*?)(?=\n## |\n#[^#]|$)/)
    const layoutPattern = layoutMatch?.[1]?.trim() || ''

    // Return null if we couldn't parse anything meaningful
    if (!overview && navigationItems.length === 0 && !layoutPattern) {
      return null
    }

    return {
      raw: md,
      overview,
      navigationItems,
      layoutPattern,
    }
  } catch {
    return null
  }
}

/**
 * Get all shell ids that have a spec.md and/or components
 */
export function listShellIds(): string[] {
  const ids = new Set<string>()

  for (const path of Object.keys(shellSpecFiles)) {
    const match = path.match(/\/product\/shell\/([^/]+)\/spec\.md$/)
    if (match) ids.add(match[1])
  }

  for (const path of Object.keys(shellComponentModules)) {
    const match = path.match(/\/src\/shell\/([^/]+)\/components\//)
    if (match) ids.add(match[1])
  }

  return Array.from(ids).sort()
}

/**
 * Check if a shell has AppShell.tsx
 */
export function hasShellComponents(shellId: string): boolean {
  return `/src/shell/${shellId}/components/AppShell.tsx` in shellComponentModules
}

/**
 * Load shell component dynamically
 */
export function loadShellComponent(
  shellId: string,
  componentName: string
): (() => Promise<{ default: ComponentType }>) | null {
  const path = `/src/shell/${shellId}/components/${componentName}.tsx`
  return shellComponentModules[path] || null
}

/**
 * Load AppShell component that can wrap content
 * First tries to load ShellWrapper (designed for wrapping arbitrary content)
 * Falls back to AppShell if ShellWrapper doesn't exist
 */
export function loadAppShell(
  shellId: string
): (() => Promise<{ default: ComponentType<{ children?: ReactNode }> }>) | null {
  const wrapperPath = `/src/shell/${shellId}/components/ShellWrapper.tsx`
  if (wrapperPath in shellComponentModules) {
    return shellComponentModules[wrapperPath] as (() => Promise<{ default: ComponentType<{ children?: ReactNode }> }>)
  }
  const path = `/src/shell/${shellId}/components/AppShell.tsx`
  return shellComponentModules[path] as (() => Promise<{ default: ComponentType<{ children?: ReactNode }> }>) || null
}

/**
 * Load shell preview wrapper dynamically
 */
export function loadShellPreview(shellId: string): (() => Promise<{ default: ComponentType }>) | null {
  return shellPreviewModules[`/src/shell/${shellId}/ShellPreview.tsx`] || null
}

/**
 * Load info for a single shell
 */
export function loadShellInfo(shellId: string): ShellInfo | null {
  const specContent = shellSpecFiles[`/product/shell/${shellId}/spec.md`]
  const spec = specContent ? parseShellSpec(specContent) : null
  const hasComponents = hasShellComponents(shellId)

  if (!spec && !hasComponents) {
    return null
  }

  return { id: shellId, name: shellIdToName(shellId), spec, hasComponents }
}

/**
 * Load info for every defined shell
 */
export function loadAllShellInfo(): ShellInfo[] {
  return listShellIds()
    .map((id) => loadShellInfo(id))
    .filter((info): info is ShellInfo => info !== null)
}

/**
 * Check if any shell has been defined (spec or components)
 */
export function hasShell(): boolean {
  return listShellIds().length > 0
}

/**
 * Get list of shell component names for a given shell
 */
export function getShellComponentNames(shellId: string): string[] {
  const names: string[] = []
  const prefix = `/src/shell/${shellId}/components/`
  for (const path of Object.keys(shellComponentModules)) {
    if (!path.startsWith(prefix)) continue
    const match = path.match(/\/([^/]+)\.tsx$/)
    if (match) names.push(match[1])
  }
  return names
}
