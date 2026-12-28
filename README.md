# FEC website

The site of the Finance and Economics Club, IIT Guwahati. Plain HTML, CSS and JavaScript with no build step: GitHub Pages serves this repository as it is.

## Changing content

Everything is in [`site/js/data.js`](site/js/data.js). Edit it on GitHub and commit; the site updates in a minute or two.

| To do this | Change this |
|---|---|
| Add an event | Copy a block in `events` |
| Open registrations | Set `opens`, `closes` and `url`. The button and countdown follow the dates |
| Add winners | `results: [['Winner', 'Team name']]` |
| Add team members | `people: [['Name', 'Role']]` in `verticals` |
| Add a course | Copy a block in `courses`. `about` is the description, `syllabus` the day-by-day list |
| Add a book, project or blog post | Copy a line in `books`, `projects` or `posts` |
| Change the homepage introduction or numbers | `intro` and `numbers` |
| Describe a vertical | `about` and `work` in `verticals` |
| Run a day-by-day course | `daily: { start, days }` on the course |

Every event, course, project and book has `v: [...]`, which names its verticals: `quant`, `capital`, `defi`, `trading`.

## Files

- `index.html`, `site/`: the website. `site/js/grid.js` draws the animated pictures and `site/js/gate.js` the page transition.
- `site/vendor/gsap/`: GSAP animation library, unmodified.
- `eventspage.html`, `teams.html`, `free_resources_page.html`: send old links to the new pages.
- `alumnipage.html`, `courses/`, `assets/`, `style.css`, `script.js`: from the previous site, still in use by the alumni page and older courses.

To preview on your computer, run `npx vite` in this folder. Opening `index.html` directly from disk does not work.
