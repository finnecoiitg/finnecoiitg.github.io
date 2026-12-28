# FEC website

The site of the Finance and Economics Club, IIT Guwahati. Plain HTML, CSS and JavaScript with no build step: GitHub Pages serves this repository as it is.

## Changing content

Everything is in [`app/js/data.js`](app/js/data.js). Edit it on GitHub and commit; the site updates in a minute or two.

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

Every event, course, project and book has `v: [...]`, which names its verticals: `quant`, `capital`, `defi`, `trading`. Events, projects and verticals also have `art`, the 3D object shown with them. Pick one that says what the event is about; the list is at the top of `data.js`.

## Files

- `app/js/models.js`: the 3D objects, such as the trading bot and the merging companies. Each one is a few lines.
- `app/js/world.js`: draws the objects and moves them with the scroll. `app/js/solids.js` holds the basic solids.
- `app/js/shapes.js`: outlines of the partners' logos, which the scene turns into solid 3D symbols. Names and roles are in `partners` in `data.js`.
- `app/js/demos.js`: the working models on the Projects page.
- `app/js/pages/`: one file for each kind of page. `app/js/main.js` moves between them.
- `app/vendor/gsap/`: GSAP animation library, unmodified. `app/fonts/`: Archivo, under the Open Font License.
- `eventspage.html`, `teams.html`, `free_resources_page.html`: send old links to the new pages.
- `alumnipage.html`, `courses/`, `assets/`, `style.css`, `script.js`: from the previous site, still used by older courses.

To preview on your computer, run `npx vite` in this folder. Opening `index.html` directly from disk does not work.
