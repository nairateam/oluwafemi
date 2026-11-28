import Link from "next/link";
import type { ServerProps } from "payload";

/*
 * The CMS dashboard (admin.components.beforeDashboard): a greeting, live numbers, the
 * newest enquiries, recently edited projects and shortcuts to what gets edited most.
 * Payload's own collection cards follow underneath. Styled by .pf-dash in custom.scss.
 */

const date = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";

const STATUS: Record<string, string> = { new: "New", replied: "Replied", archived: "Archived" };

export async function Dashboard({ payload, user }: ServerProps) {
  const admin = payload.config.routes.admin;
  const [published, drafts, newEnquiries, allEnquiries, images, latest, recent, settings] = await Promise.all([
    payload.count({ collection: "projects", where: { _status: { equals: "published" } } }),
    payload.count({ collection: "projects", where: { _status: { equals: "draft" } } }),
    payload.count({ collection: "enquiries", where: { status: { equals: "new" } } }),
    payload.count({ collection: "enquiries" }),
    payload.count({ collection: "media" }),
    payload.find({ collection: "enquiries", sort: "-createdAt", limit: 5, depth: 0 }),
    payload.find({ collection: "projects", sort: "-updatedAt", limit: 5, depth: 0, draft: true }),
    payload.findGlobal({ slug: "settings", depth: 0 }),
  ]);

  const first = user && "name" in user && typeof user.name === "string" && user.name ? user.name.split(" ")[0] : null;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const stats = [
    { label: "Published projects", value: published.totalDocs, href: `${admin}/collections/projects?where[_status][equals]=published` },
    { label: "Drafts", value: drafts.totalDocs, href: `${admin}/collections/projects?where[_status][equals]=draft` },
    { label: "New enquiries", value: newEnquiries.totalDocs, href: `${admin}/collections/enquiries?where[status][equals]=new`, alert: newEnquiries.totalDocs > 0 },
    { label: "Images", value: images.totalDocs, href: `${admin}/collections/media` },
  ];

  const actions = [
    { label: "New project", href: `${admin}/collections/projects/create`, primary: true },
    { label: "Edit home page", href: `${admin}/globals/home` },
    { label: "Edit about page", href: `${admin}/globals/about` },
    { label: "Experience", href: `${admin}/collections/experience` },
    { label: "Site settings", href: `${admin}/globals/settings` },
    { label: "View the site ↗", href: "/", external: true },
  ];

  return (
    <section className="pf-dash">
      <header className="pf-dash__head">
        <div>
          <p className="pf-dash__eyebrow">Portfolio CMS</p>
          <h1 className="pf-dash__title">{first ? `${greeting}, ${first}.` : `${greeting}.`}</h1>
          <p className="pf-dash__lead">Projects, pages and enquiries in one place. Changes go live the moment you publish.</p>
        </div>
        <Link href={`${admin}/globals/settings`} className={`pf-dash__status ${settings.available ? "is-on" : ""}`}>
          <span className="pf-dash__dot" />
          {settings.available ? settings.availabilityText || "Open to work" : "Not taking work"}
        </Link>
      </header>

      <div className="pf-dash__stats">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className={`pf-dash__stat ${stat.alert ? "is-alert" : ""}`}>
            <span className="pf-dash__stat-value">{stat.value}</span>
            <span className="pf-dash__stat-label">{stat.label}</span>
          </Link>
        ))}
      </div>

      <nav className="pf-dash__actions" aria-label="Shortcuts">
        {actions.map((action) => (
          <Link
            key={action.label}
            href={action.href}
            className={`pf-dash__action ${action.primary ? "is-primary" : ""}`}
            {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {action.label}
          </Link>
        ))}
      </nav>

      <div className="pf-dash__grid">
        <div className="pf-dash__panel">
          <div className="pf-dash__panel-head">
            <h2>Latest enquiries</h2>
            <Link href={`${admin}/collections/enquiries`}>All {allEnquiries.totalDocs} →</Link>
          </div>
          {latest.docs.length ? (
            <ul className="pf-dash__list">
              {latest.docs.map((doc) => (
                <li key={doc.id}>
                  <Link href={`${admin}/collections/enquiries/${doc.id}`}>
                    <span className="pf-dash__list-main">
                      <strong>{doc.name}</strong>
                      <span>{[doc.need, doc.timeline].filter(Boolean).join(" · ") || doc.email}</span>
                    </span>
                    <span className="pf-dash__list-meta">
                      <span className={`pf-dash__pill is-${doc.status}`}>{STATUS[doc.status] ?? doc.status}</span>
                      {date(doc.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pf-dash__empty">No enquiries yet. Briefs from the contact form land here.</p>
          )}
        </div>

        <div className="pf-dash__panel">
          <div className="pf-dash__panel-head">
            <h2>Recently edited</h2>
            <Link href={`${admin}/collections/projects`}>All projects →</Link>
          </div>
          <ul className="pf-dash__list">
            {recent.docs.map((doc) => (
              <li key={doc.id}>
                <Link href={`${admin}/collections/projects/${doc.id}`}>
                  <span className="pf-dash__list-main">
                    <strong>{doc.title}</strong>
                    <span>{doc.role}</span>
                  </span>
                  <span className="pf-dash__list-meta">
                    <span className={`pf-dash__pill is-${doc._status === "published" ? "replied" : "new"}`}>{doc._status === "published" ? "Live" : "Draft"}</span>
                    {date(doc.updatedAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
