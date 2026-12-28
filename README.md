# FEC website

The site of the Finance and Economics Club, IIT Guwahati. Plain HTML, CSS and JavaScript with no build step: GitHub Pages serves this repository as it is.

## Changing content

Everything is in [`site/js/data.js`](site/js/data.js). Edit it on GitHub and commit; the site updates in a minute or two.

| To do this | Change this |
|---|---|
| Add an event | Copy a block in `events` |
| Open registrations | Set `opens`, `closes` and `url`. The button and countdown follow the dates |
| Add winners | `results: [['Winner', 'Team name']]` on the event |
| Add team members | `people: [['Name', 'Role']]` in `verticals` |
| Add a course | Copy a block in `courses`. `about` is the description, `syllabus` the day-by-day list |
| Run a day-by-day course | `daily: { start, days }` on the course |
| Add a project | Copy a block in `projects`. Use `demo: null` if it has no working model |
| Add a book or blog post | Copy a line in `books` or `posts` |
| Change what the homepage says about the club | `proud`, `facts4`, `partners` and `intro` |
| Describe a vertical | `about` and `work` in `verticals` |

Every event, course, project and book has `v: [...]`, which names its verticals: `quant`, `capital`, `defi`, `trading`. Events, projects and verticals also have `art`, the landscape shown with them.

## Files

- `site/js/world.js`: the 3D landscape. Each picture is a few lines in `arts`.
- `site/js/demos.js`: the working models on the Projects page.
- `site/js/pages/`: one file for each kind of page. `site/js/main.js` moves between them.
- `site/vendor/gsap/`: GSAP animation library, unmodified. `site/fonts/`: Mona Sans, under the Open Font License.
- `eventspage.html`, `teams.html`, `free_resources_page.html`: send old links to the new pages.
- `alumnipage.html`, `courses/`, `assets/`, `style.css`, `script.js`: from the previous site, still used by older courses.

To preview on your computer, run `npx vite` in this folder. Opening `index.html` directly from disk does not work.
