# Apply the performance and polish update
This is a full updated source snapshot, not a new Git repository. If your earlier version is already in Git, extract this ZIP in a separate directory and copy the contents of the enclosed project folder into your existing repository root, accepting overwrites. Keep the existing .git folder. Keep any custom backend-config.js you have already configured (this version intentionally leaves it blank).

The 26 PNGs in photos/ and people/ have WebP replacements. After copying the updated WebP assets, remove the old tracked PNGs (only these two directories) using the Git command below in your existing repository:
```
git rm -- 'photos/*.png' 'people/*.png'
git add .
git status
git commit -m "Optimize images and improve typography and navigation"
git push
```
If Git reports no PNG pathspec matches, they are already absent; proceed with git add. Do not delete the whole repository or initialize it again.

## Changes
- Original illustration/photo pixels dimensions preserved; 26 PNG files converted to WebP using quality 86 (portraits) and 91 (posters). JPEG assets retained unchanged. No original crop or aspect-ratio modification.
- Media payload before: 19,336,449 bytes; after: 3,187,014 bytes (83.5% smaller).
- Plus Jakarta Sans via Google Fonts, with Arial/sans-serif as offline fallback. Fluid maximum page width now 1180px (previous effective 1040px). Mixed serif editorial headings and brand colors retained.
- Search all 20 pages from the Menu, or use Ctrl/Cmd+K. Accessible skip link, form focus and reduced-motion styles, favicon.
- Original Admin design, themes, content, all hash routes and Supabase schema preserved.

## Verification
`node --test tests/*.test.cjs`: 15 passing tests (10 mocked Auth/API tests, 5 static asset/typography/navigation tests). All JS files syntax checked. Static assets and dynamic poster-list references resolve. The local browser was unavailable for this update, so visually confirm responsive layout, actual font loading, Menu search, dark mode and scrolling before submitting. The Supabase backend still needs a real project, schema initialization and publishable key; its real flows have not been tested. See README.md.
