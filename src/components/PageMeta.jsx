import {
  DEFAULT_OG_ALT,
  DEFAULT_OG_IMAGE,
  SITE,
  pageDescription,
} from '../lib/meta'

/**
 * One head block per page: title, description, canonical, Open Graph, Twitter
 * and the article fields a post needs.
 *
 * Why a component and not five tags per page: the shell used to hold the OG
 * block for the whole site, so every shared link showed the home page's card,
 * and no page had an `og:url` at all. Moving the page-specific tags here means
 * the prerendered HTML carries exactly one set, and the shell keeps only the
 * constants (`og:site_name`, `og:locale`, `twitter:card`).
 *
 * `title` and `path` are required; `description` goes through the length budget
 * so a dashboard excerpt cannot exceed it. JSON-LD stays in the page as a
 * sibling — it is not a meta tag and React renders it in place.
 */
export default function PageMeta({
  title,
  description,
  path = '/',
  image,
  imageAlt,
  type = 'website',
  robots,
  article,
}) {
  const url = `${SITE}${path === '/' ? '/' : path}`
  const desc = pageDescription(description)
  const ogImage = image || DEFAULT_OG_IMAGE
  const isDefaultImage = ogImage === DEFAULT_OG_IMAGE

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      {robots ? <meta name="robots" content={robots} /> : null}

      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={desc} />
      <meta property="og:type" content={type} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={imageAlt || DEFAULT_OG_ALT} />
      {isDefaultImage ? (
        <>
          <meta property="og:image:type" content="image/png" />
          <meta property="og:image:width" content="1200" />
          <meta property="og:image:height" content="630" />
        </>
      ) : null}

      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={ogImage} />

      {article?.publishedTime ? (
        <meta property="article:published_time" content={article.publishedTime} />
      ) : null}
      {article?.author ? <meta property="article:author" content={article.author} /> : null}
      {article?.tags?.map((tag) => (
        <meta key={tag} property="article:tag" content={tag} />
      ))}
    </>
  )
}
