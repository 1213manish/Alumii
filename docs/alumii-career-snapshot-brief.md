# Alumii Career Snapshot UI Brief

Create an original, responsive bento-style overview for the signed-in Alumii career portal. Use the visual idea of a modular card grid as inspiration, but implement this as project-native React and CSS rather than copying a third-party component source.

## Product context

Alumii connects LPU students and alumni through skill-based jobs, applications, alumni profiles, and community stories. The public landing page remains untouched. This visual treatment belongs inside the authenticated workspace, especially the student dashboard.

## Visual direction

- Use the existing light workspace, slate text, white surfaces, and warm orange accent.
- Arrange cards in a flexible three-column desktop grid that collapses to two columns and then one.
- Give the career-match card more space than supporting cards. Use concise labels, clear metrics, and small role-specific visual summaries.
- Use subtle pointer-following light and border feedback on fine-pointer devices. Keep keyboard focus equally visible.
- Keep interactions linked to real Alumii routes and real API data: matched roles, application progress, profile skills, alumni directory, and stories.
- Respect reduced-motion preferences and avoid motion that blocks reading or interaction.

## Implementation boundaries

- Reuse the project's React, CSS, and Lucide icon dependency; do not add a component library or icon package for this feature.
- Keep data loading in the dashboard and render the bento as a presentational component.
- Use semantic links for navigable cards, visible focus states, and responsive sizing without fixed-width overflow.
- Preserve existing job, application, directory, and stories workflows. Do not change the public landing page.
