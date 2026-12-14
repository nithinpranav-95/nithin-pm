<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Reuse `Navbar` across all public routes so desktop and mobile navigation remain consistent and accessible.
- Read resume links only from `src/lib/resume.ts`; the admin app overwrites one fixed storage file, so a single source keeps every link current.
- Render resume pages with PDF.js loaded inside an effect and its package-matched worker; fetch fresh file bytes on viewer mount so nested previews avoid Chrome's PDF plugin and overwritten uploads are not reused from browser cache.
- Keep the portfolio read-only: case studies come from `src/lib/projects.ts` plus the admin app's table via `src/lib/case-studies-supabase.ts`; no write paths, browser-stored entries or other sources, so the admin app stays the single place to manage content.
