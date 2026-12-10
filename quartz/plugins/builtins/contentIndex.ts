import path from "node:path"
import fs from "node:fs/promises"
import { Root } from "hast"
import { toHtml } from "hast-util-to-html"
import { styleText } from "util"
import { dateIsFromFrontmatter as dateIsFromFrontmatterOfType, realDate } from "../../util/dates"
import { ContentIndexConfig, GlobalConfiguration } from "../../cfg"
import { BuildCtx } from "../../util/ctx"
import { escapeHTML } from "../../util/escape"
import { i18n } from "../../i18n"
import { FilePath, FullSlug, SimpleSlug, joinSegments, simplifySlug } from "../../util/path"
import { ContentDetails, ContentIndexExtension, QuartzEmitterPlugin } from "../types"
import { ProcessedContent, QuartzPluginData } from "../vfile"

/**
 * Built-in content index (formerly `@quartz-community/content-index`).
 *
 * Emits `static/contentIndex.json` (read client-side by search, explorer, graph, recent notes …),
 * `sitemap.xml` and an RSS feed.
 *
 * Plugins can add their own fields to every entry of `contentIndex.json` by defining
 * `extendContentIndex` on their plugin instance (any category):
 *
 * ```ts
 * extendContentIndex({ fileData }) {
 *   return { readingTime: fileData.readingTime }
 * }
 * ```
 *
 * Returned fields must be JSON-serialisable. Core fields cannot be overridden, and when two
 * plugins return the same key the first one (in plugin order) wins — both cases print a warning
 * once. Namespacing keys (e.g. `"myPlugin:foo"` or a nested object) avoids collisions.
 */

export const contentIndexDefaults: Required<Omit<ContentIndexConfig, "enabled" | "order">> = {
  enableSiteMap: true,
  enableRSS: true,
  rssLimit: 10,
  rssFullHtml: false,
  rssSlug: "index",
  includeEmptyFiles: true,
}

export type ContentIndexMap = Map<FullSlug, ContentDetails>

/** Last slug segment (`ads/conversion-value` -> `conversion-value`) used as the graph/sidebar label. */
function slugLabel(fullSlug: string): string {
  const simple = simplifySlug(fullSlug)
  if (simple === "/" || simple === "") return "index"
  const segments = simple.split("/").filter(Boolean)
  return segments[segments.length - 1] ?? simple
}

/** Fields core writes for every entry (not overridable by extensions). */
export const CORE_CONTENT_INDEX_FIELDS = new Set([
  "slug",
  "filePath",
  "title",
  "links",
  "tags",
  "content",
  "richContent",
  "date",
  "dateFromFrontmatter",
  "description",
])

interface NamedExtension {
  plugin: string
  extend: ContentIndexExtension
}

/** Every `extendContentIndex` hook of the configured plugin instances, in plugin order. */
export function collectContentIndexExtensions(ctx: BuildCtx): NamedExtension[] {
  const plugins = ctx.cfg?.plugins
  if (!plugins) return []
  const instances = [
    ...plugins.transformers,
    ...plugins.filters,
    ...plugins.emitters,
    ...(plugins.pageTypes ?? []),
  ]
  const extensions: NamedExtension[] = []
  for (const instance of instances) {
    const extend = (instance as { extendContentIndex?: unknown }).extendContentIndex
    if (typeof extend === "function") {
      extensions.push({ plugin: instance.name, extend: extend as ContentIndexExtension })
    }
  }
  return extensions
}

const warned = new Set<string>()
function warnOnce(message: string) {
  if (warned.has(message)) return
  warned.add(message)
  console.warn(styleText("yellow", "⚠") + ` ${message}`)
}

/** Apply extensions to one entry. Exported for tests. */
export function applyContentIndexExtensions(
  ctx: BuildCtx,
  extensions: NamedExtension[],
  entry: ContentDetails,
  fileData: QuartzPluginData,
): ContentDetails {
  if (extensions.length === 0) return entry
  const owners = new Map<string, string>()
  const result: Record<string, unknown> = { ...entry }
  for (const { plugin, extend } of extensions) {
    let fields: Record<string, unknown> | undefined | void
    try {
      fields = extend({ ctx, fileData, entry: Object.freeze({ ...entry }) })
    } catch (err) {
      warnOnce(
        `Content index: "${plugin}".extendContentIndex threw for ${entry.slug}: ${err instanceof Error ? err.message : String(err)}`,
      )
      continue
    }
    if (!fields || typeof fields !== "object") continue
    for (const [key, value] of Object.entries(fields)) {
      if (value === undefined) continue
      if (CORE_CONTENT_INDEX_FIELDS.has(key)) {
        warnOnce(
          `Content index: "${plugin}" tried to override core field "${key}" (ignored). Use a different key.`,
        )
        continue
      }
      const owner = owners.get(key)
      if (owner !== undefined && owner !== plugin) {
        warnOnce(
          `Content index: "${plugin}" and "${owner}" both add field "${key}"; keeping "${owner}"'s value.`,
        )
        continue
      }
      owners.set(key, plugin)
      result[key] = value
    }
  }
  return result as ContentDetails
}

/** Effective content index options from `configuration.contentIndex` (see planBuiltins). */
export function contentIndexOptions(
  ctx: BuildCtx,
): Required<Omit<ContentIndexConfig, "enabled" | "order">> {
  const raw = ctx.cfg?.configuration?.contentIndex
  return { ...contentIndexDefaults, ...(raw && typeof raw === "object" ? raw : {}) }
}

/**
 * Build the index once and put it on `ctx.contentIndex` for the emitters that follow.
 * Called by the emit phase (full builds and incremental rebuilds) after page types have
 * generated their virtual pages.
 */
export function prepareContentIndex(ctx: BuildCtx, content: ProcessedContent[]): ContentIndexMap {
  const index = buildContentIndex(ctx, content, contentIndexOptions(ctx))
  ctx.contentIndex = index
  return index
}

/**
 * Pages without a date, or with one the date plugin filled in with the build time (its
 * `fallbackDates`), get the build time, so RSS and the sitemap keep working as before.
 * Those stand-in dates are remembered here and not written to contentIndex.json, where a
 * build-time date would look like a real one to client-side sorting (explorer, recent notes).
 */
const buildTimeDates = new WeakSet<Date>()
function buildTimeDate(): Date {
  const date = new Date()
  buildTimeDates.add(date)
  return date
}

function entryDate(data: QuartzPluginData): Date {
  // a stand-in date of the date plugin (fallbackDates) is a build-time date as well
  const date = realDate(data, data.defaultDateType as string | undefined)
  if (!date) return buildTimeDate()
  if (dateIsFromFrontmatter(data, date)) frontmatterDates.add(date)
  return date
}

/**
 * Whether the page's `date` is the one its frontmatter sets for the configured date type
 * (`defaultDateType`). See util/dates.
 */
export function dateIsFromFrontmatter(data: QuartzPluginData, date: Date | undefined): boolean {
  return dateIsFromFrontmatterOfType(data, date)
}

/** Pages whose date came from frontmatter (see dateIsFromFrontmatter). */
const frontmatterDates = new WeakSet<Date>()

/** Build the index from processed content (also used by tests and potentially other emitters). */
export function buildContentIndex(
  ctx: BuildCtx,
  content: ProcessedContent[],
  options: Pick<ContentIndexConfig, "includeEmptyFiles" | "rssFullHtml"> = contentIndexDefaults,
): ContentIndexMap {
  const extensions = collectContentIndexExtensions(ctx)
  const index: ContentIndexMap = new Map()
  for (const [tree, file] of content) {
    const data = (file.data ?? {}) as QuartzPluginData
    if (data.unlisted === true) continue
    const text = data.text
    if (!(options.includeEmptyFiles ?? true) && !(text && text !== "")) continue
    const slug = data.slug as FullSlug
    const frontmatter = (data.frontmatter ?? {}) as Record<string, unknown>
    const entry: ContentDetails = {
      slug,
      filePath: data.relativePath as FilePath,
      title: (frontmatter.title as string | undefined) ?? "",
      links: (data.links as SimpleSlug[] | undefined) ?? [],
      tags: (frontmatter.tags as string[] | undefined) ?? [],
      content: text ?? "",
      richContent:
        options.rssFullHtml && data.encrypted !== true
          ? escapeHTML(toHtml(tree as Root, { allowDangerousHtml: true }))
          : undefined,
      date: entryDate(data),
      description: (data.description as string | undefined) ?? "",
    }
    index.set(slug, applyContentIndexExtensions(ctx, extensions, entry, data))
  }
  return index
}

async function write(ctx: BuildCtx, slug: string, ext: string, content: string): Promise<FilePath> {
  const pathToPage = joinSegments(ctx.argv.output, slug + ext) as FilePath
  await fs.mkdir(path.dirname(pathToPage), { recursive: true })
  await fs.writeFile(pathToPage, content)
  return pathToPage
}

function generateSiteMap(cfg: GlobalConfiguration, idx: ContentIndexMap): string {
  const base = cfg.baseUrl ?? ""
  const createURLEntry = (slug: SimpleSlug, content: ContentDetails): string => `<url>
    <loc>https://${joinSegments(base, encodeURI(slug))}</loc>
    ${content.date && `<lastmod>${content.date.toISOString()}</lastmod>`}
  </url>`
  const urls = Array.from(idx)
    .map(([slug, content]) => createURLEntry(simplifySlug(slug), content))
    .join("")
  return `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`
}

function generateRSSFeed(cfg: GlobalConfiguration, idx: ContentIndexMap, limit?: number): string {
  const base = cfg.baseUrl ?? ""
  const pageTitle = cfg.pageTitle ?? ""
  const createURLEntry = (slug: SimpleSlug, content: ContentDetails): string => `<item>
    <title>${escapeHTML(content.title)}</title>
    <link>https://${joinSegments(base, encodeURI(slug))}</link>
    <guid>https://${joinSegments(base, encodeURI(slug))}</guid>
    <description><![CDATA[ ${content.richContent ?? content.description} ]]></description>
    <pubDate>${content.date?.toUTCString()}</pubDate>
  </item>`

  const items = Array.from(idx)
    .sort(([_, f1], [__, f2]) => {
      if (f1.date && f2.date) return f2.date.getTime() - f1.date.getTime()
      if (f1.date && !f2.date) return -1
      if (!f1.date && f2.date) return 1
      return f1.title.localeCompare(f2.title)
    })
    .map(([slug, content]) => createURLEntry(simplifySlug(slug), content))
    .slice(0, limit ?? idx.size)
    .join("")

  const rss = i18n(cfg.locale).pages.rss
  const description = `${limit ? rss.lastFewNotes({ count: limit }) : rss.recentNotes} on ${escapeHTML(pageTitle)}`

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
    <channel>
      <title>${escapeHTML(pageTitle)}</title>
      <link>https://${base}</link>
      <description>${description}</description>
      <generator>Quartz -- quartz.jzhao.xyz</generator>
      ${items}
    </channel>
  </rss>`
}

/**
 * Entries as written to contentIndex.json. `date` is the page's date (the one
 * `defaultDateType` selects, as shown by ContentMeta and used by RSS) as an ISO 8601 string,
 * left out for pages without a date. `dateFromFrontmatter: true` is added when that date is the
 * one the page's frontmatter sets for the date type (absent otherwise). `description` is
 * RSS-only.
 */
export function serializeContentIndex(idx: ContentIndexMap): string {
  const simplified = Object.fromEntries(
    Array.from(idx).map(([slug, { date, description: _description, ...rest }]) => {
      const hasDate = date instanceof Date && !isNaN(date.getTime()) && !buildTimeDates.has(date)
      if (!hasDate) return [slug, rest]
      return [
        slug,
        frontmatterDates.has(date)
          ? { ...rest, date: date.toISOString(), dateFromFrontmatter: true }
          : { ...rest, date: date.toISOString() },
      ]
    }),
  )
  return JSON.stringify(simplified)
}

export const ContentIndex: QuartzEmitterPlugin<ContentIndexConfig> = (userOpts) => {
  const opts = { ...contentIndexDefaults, ...userOpts }
  const emitAll = async (ctx: BuildCtx, content: ProcessedContent[]): Promise<FilePath[]> => {
    const cfg = ctx.cfg.configuration
    // Reuse the index the emit phase prepared for this build (same content), else build it.
    const index =
      (ctx.contentIndex as ContentIndexMap | undefined) ?? buildContentIndex(ctx, content, opts)

    // Graph / explorer sidebar labels resolve the entry `title`. Replace them with the short
    // English slug segment so the graph reads like Obsidian filenames; page body H1 still comes
    // from frontmatter.title (article-title component), so long Chinese headings are kept on
    // the page itself. Tag pages keep their `#tag` labels.
    for (const [fullSlug, entry] of index) {
      if (fullSlug.startsWith("tags/")) continue
      entry.title = slugLabel(fullSlug)
    }

    const outputs: FilePath[] = []
    if (opts.enableSiteMap) {
      outputs.push(await write(ctx, "sitemap", ".xml", generateSiteMap(cfg, index)))
    }
    if (opts.enableRSS) {
      outputs.push(
        await write(
          ctx,
          opts.rssSlug ?? "index",
          ".xml",
          generateRSSFeed(cfg, index, opts.rssLimit),
        ),
      )
    }
    outputs.push(
      await write(
        ctx,
        joinSegments("static", "contentIndex"),
        ".json",
        serializeContentIndex(index),
      ),
    )
    return outputs
  }

/**
 * The bundled graph plugin loads its d3/pixi deps from jsDelivr with a classic `<script>` tag,
 * but the pinned builds are bare ESM/global-free bundles, so `window.d3` / `window.PIXI` stay
 * undefined and the graph bails out with "Graph could not load". This beforeDOMReady classic
 * script pulls the ESM builds and assigns them to the globals the graph reads:
 *   - d3 non-min keeps the UMD `factory(global.d3 = {})` branch and attaches `window.d3`.
 *   - pixi v8 has no global build, so we import its ESM namespace and expose it as `window.PIXI`
 *     (the plugin only touches stable top-level exports: Application/Container/Graphics/Text/
 *     Ticker and their v8 constructor/object API).
 * A promise race is harmless: if the graph's own classic loader runs first it replaces the
 * globals, otherwise the ESM assignment wins; whichever loads last just needs the deps present.
 */
const graphDepsGlobal: string = `
(function () {
  function assignPixi(mod) {
    // Copy the frozen ESM namespace into a plain mutable object so downstream code can replace
    // exports; the namespace itself rejects property writes ("Cannot assign to property
    // 'Application' of [object Module]").
    var P = Object.keys(mod || {}).reduce(function (acc, k) {
      acc[k] = mod[k]
      return acc
    }, {})
    // Do NOT wrap P.Application here. The graph chunk constructs it with the new operator, and v8's
    // Application is itself a thin wrapper around its internal init pipeline; a second
    // Reflect.construct-based layer recurses through that pipeline and throws
    // "Maximum call stack size exceeded". Retention of the app reference is handled by the
    // afterDOMReady patch instead, which matches the retained app to its canvas.
    // Assign through every available global reference; in some browser worlds the
    // classic-script window is a different realm, so a plain window.PIXI assignment can
    // silently land on the wrong object.
    var globals = [window, globalThis, self, this]
    for (var gi = 0; gi < globals.length; gi++) {
      var g = globals[gi]
      if (!g) continue
      try {
        g.PIXI = P
      } catch (err) {}
    }
  }
  // The graph plugin loads its own pinned pixi.min.js classic script after our ESM assignment; that
  // classic build overwrites window.PIXI with its own global. Re-apply the plain namespace copy to
  // whatever Application lands on window.PIXI whenever it changes; no Application wrapping.
  (function watchPinned() {
    var iv = setInterval(function () {
      var sources = [window, globalThis, self]
      for (var si = 0; si < sources.length; si++) {
        var P = sources[si] && sources[si].PIXI
        if (P && P.Application && P.Application.__wrapped) {
          try {
            // Unwrap: the wrapped ctor only existed to retain the app, which is now unnecessary.
            P.Application = P.Application.prototype.constructor || P.Application
          } catch (err) {}
        }
      }
    }, 100)
  })()
  function assignD3(mod) {
    // d3 ESM namespace is frozen too; copy onto a plain object so downstream plugins that mutate
    // d3 properties do not hit "[object Module]" assignment errors.
    var D = Object.keys(mod || {}).reduce(function (acc, k) {
      acc[k] = mod[k]
      return acc
    }, {})
    var globals = [window, globalThis, self, this]
    for (var gi = 0; gi < globals.length; gi++) {
      var g = globals[gi]
      if (!g) continue
      try {
        g.d3 = D
      } catch (err) {}
    }
  }
  import("https://cdn.jsdelivr.net/npm/d3@7.9.2/+esm").then(assignD3).catch(function () {});
  import("https://cdn.jsdelivr.net/npm/pixi.js@8.23.0/+esm").then(assignPixi).catch(function () {});

  // Mirror every assigned dependency onto globalThis/self as well: the graph chunk (a
  // production ESM module) reads window.d3 / window.PIXI, and in some browser worlds the
  // classic-script realm and the module realm expose different global objects.
  setInterval(function () {
    var sources = [window, globalThis, self]
    for (var si = 0; si < sources.length; si++) {
      var s = sources[si]
      if (!s) continue
      try {
        if (s.d3) { window.d3 = window.d3 || s.d3; globalThis.d3 = globalThis.d3 || s.d3; self.d3 = self.d3 || s.d3 }
        if (s.PIXI) { window.PIXI = window.PIXI || s.PIXI; globalThis.PIXI = globalThis.PIXI || s.PIXI; self.PIXI = self.PIXI || s.PIXI }
      } catch (err) {}
    }
  }, 100)
})();
`

/**
 * UMD d3 classic script kept as a fallback: the ESM import above can be CSP/offline-blocked,
 * while this non-min UMD build writes to window.d3 on its own.
 */
const d3ClassicFallback: string =
  "https://cdn.jsdelivr.net/npm/d3@7.9.2/dist/d3.js"

  // Label visibility / focus dimming is handled inside the local graph plugin's own tick loop
  // (quartz/plugins/graph): labels are always solid when nothing is focused, and fade to 0.2
  // for nodes not directly linked to the focused node. No postscript needed.

  return {
    name: "ContentIndex",
    emit: (ctx, content) => emitAll(ctx, content),
    partialEmit: (ctx, content) => emitAll(ctx, content),
    externalResources: () => ({
      js: [
        {
          loadTime: "beforeDOMReady",
          contentType: "external",
          src: d3ClassicFallback,
          spaPreserve: true,
        },
        {
          loadTime: "beforeDOMReady",
          contentType: "inline",
          spaPreserve: true,
          script: graphDepsGlobal,
        },
      ],
    }),
  }
}
