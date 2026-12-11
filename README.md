# 707.center

Static site: HTML, CSS, JavaScript. No build step.

| Change                         | File |
|--------------------------------|------|
| Colours, fonts, layout         | `assets/style.css` |
| Navigation, footer, the cat    | `assets/site.js` (`SITE`) |
| Home: facts, projects          | `index.html` |
| About                          | `about.html` |
| Contact address, subject tag   | `connect.html` (`ADDRESS`, `TAG`) |
| Blog posts                     | `assets/posts.js` + `posts/<slug>.md` |
| EEG background                 | `assets/eeg.js` (`EEG_LOOK`) |

The EEG is PhysioNet EEGMMIDB subject S001 (ODC-By); keep the "Repo" credit on the home page.

Contact-form mail goes to `artahashemi003+site@gmail.com` with `#directed` in the subject.

Local preview: `npx serve`, then open the address it prints.
