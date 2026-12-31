# FEC website

The site of the Finance and Economics Club, IIT Guwahati. Plain HTML, CSS and JavaScript with no build step: GitHub Pages serves this repository as it is.

## Changing content

Everything is in [`app/js/data.js`](app/js/data.js). Edit it on GitHub and commit; the site updates in a minute or two.

| To do this | Change this |
|---|---|
| Add an event | Copy a block in `events` |
| Open registrations | Set `opens`, `closes` and `url`. The button and countdown follow the dates |
| Use a photo instead of the 3D shape | Put it in `app/img/` and set `photo: ['file.webp', width, height, 'what it shows']` on the event |
| Add winners | `results: [['Winner', 'Team name']]` on the event |
| Add team members | `people: [['Name', 'Role']]` in `verticals` |
| Add a course | Copy a block in `courses`. `about` is the description, `syllabus` the day-by-day list |
| Run a day-by-day course | `daily: { start, days }` on the course |
| Add a project | Copy a block in `projects`. Use `demo: null` if it has no working model |
| Add a book or blog post | Copy a line in `books` or `posts` |
| Change the figures or the sponsors on the homepage | `summary` and `partners` |
| Change the About page | `intro`, `facts4` and `proud` |
| Add an achievement | Copy a line in `achievements`. Put its picture in `app/img/` and always give a link that proves it |
| Add a testimonial | Add a line to `testimonials`: real words, with the person's consent. It appears on the homepage under Events, Courses or Projects |
| Describe a vertical | `about` and `work` in `verticals` |

Every event, course, project and book has `v: [...]`, which names its verticals: `quant`, `capital`, `defi`, `trading`, `content`. Events, projects and verticals also have `art`, the 3D shape shown with them; the choices are listed at the top of `data.js`.

## Changing code

Browsers keep files for ten minutes. After changing anything in `app/css` or `app/js` other than `data.js`, open `index.html` and replace every `?v=11` with the next number. Visitors then get the whole new set at once, never new pages with old styles.

## Files

- `app/js/world.js`: the 3D shapes. Each one is a few lines.
- `app/js/motion.js`: page changes and what moves on scroll.
- `app/js/shapes.js`: outlines of the partners' logos, which the scene turns into solid 3D symbols. Names and roles are in `partners` in `data.js`.
- `app/js/demos.js`: the working models on the Projects page.
- `app/js/pages/`: one file for each kind of page. `app/js/main.js` moves between them and remembers where you were on each, so Back returns to the exact spot.
- `app/js/glide.js`: how far one turn of the mouse wheel moves the page (`POWER`).
- `app/fonts/`: Archivo, under the Open Font License.
- `eventspage.html`, `teams.html`, `free_resources_page.html`: send old links to the new pages.
- `alumnipage.html`, `courses/`, `assets/`, `style.css`, `script.js`: from the previous site, still used by older courses.

To preview on your computer, run `npx vite` in this folder. Opening `index.html` directly from disk does not work.
