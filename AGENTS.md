# OnPremise manuals

Animated, step-by-step manuals. Each one ships as **one self-contained HTML** (opens offline with a double click) **and two videos**, one with the notebook on Windows and one on Linux. The HTML and the videos are built from the same source and must always be regenerated together.

The repository root holds only `_src/`, one folder per group of manuals, `AGENTS.md` and `.gitignore`.

OnPremise installation manuals (folder `onpremise_instalacao/`, HTMLs and videos):

| Manual | HTML | Videos |
|---|---|---|
| Gateway installation (gateway already on the current build) | `onpremise-manual-instalacao-gateway.html` | `onpremise-manual-instalacao-gateway-windows.mp4`, `-linux.mp4` |
| OnPremise installation, full edition (Factory operator builds images and keys) | `onpremise-manual-instalacao.html` | `onpremise-manual-instalacao-windows.mp4`, `-linux.mp4` |
| OnPremise installation, technician edition (images and keys already built) | `onpremise-manual-instalacao-tecnique.html` | `onpremise-manual-instalacao-tecnique-windows.mp4`, `-linux.mp4` |

Portal Stream manuals (folder `portal_stream/`, made from the PDFs of the Portal Stream manuals): one HTML with a Português/English choice and two videos, `-pt.mp4` and `-en.mp4`, on the Windows screen only.

| Manual | HTML | Videos |
|---|---|---|
| Configurações (Account Settings) | `portal_stream/portal-stream-configuracoes.html` | `portal_stream/portal-stream-configuracoes-pt.mp4`, `-en.mp4` |
| OPC | `portal_stream/portal-stream-opc.html` | `-pt.mp4`, `-en.mp4` (not recorded yet) |
| Dispositivos (Devices) | `portal_stream/portal-stream-dispositivos.html` | `-pt.mp4`, `-en.mp4` (not recorded yet) |
| Análise (Analyze) | `portal_stream/portal-stream-analise.html` | `-pt.mp4`, `-en.mp4` (not recorded yet) |
| Gerenciamento (Management) | `portal_stream/portal-stream-gerenciamento.html` | `-pt.mp4`, `-en.mp4` (not recorded yet) |
| Planejamento (Planning) | `portal_stream/portal-stream-planejamento.html` | `-pt.mp4`, `-en.mp4` (not recorded yet) |
| MySemeq - MTE | `portal_stream/portal-stream-mte.html` | `-pt.mp4`, `-en.mp4` (not recorded yet) |

Collection manuals (folder `portal_colector/`): the same format, for what is used to collect the data. Built by `_src/portal-stream/build.py` (`"dir"` of their `manual.json`).

| Manual | HTML | Videos |
|---|---|---|
| Coletor 722 (the collector itself: 3D, then its screen) | `portal_colector/coletor-722.html` | `-pt.mp4`, `-en.mp4` (not recorded yet) |
| DataCollect (the mobile app) | `portal_colector/datacollect.html` | `-pt.mp4`, `-en.mp4` (not recorded yet) |

Portal OnPremise manuals (folder `portal_onpremise/`): the same format, for the portal that the appliance installs. One manual per item of the top menu, one for the account settings, and OPC and MTE from end to end. They do not replace the ones of `portal_stream/` (cloud): both sets are kept.

| Manual | HTML (`portal_onpremise/`) |
|---|---|
| Admin | `portal-onpremise-admin.html` |
| Gerenciamento | `portal-onpremise-gerenciamento.html` |
| Plano de PdM | `portal-onpremise-plano-de-pdm.html` |
| Dispositivos | `portal-onpremise-dispositivos.html` |
| Análise | `portal-onpremise-analise.html` |
| Planejamento | `portal-onpremise-planejamento.html` |
| Resultados | `portal-onpremise-resultados.html` |
| Analytics | `portal-onpremise-analytics.html` |
| Configurações da conta | `portal-onpremise-configuracoes.html` |
| OPC | `portal-onpremise-opc.html` |
| MTE | `portal-onpremise-mte.html` |

Their videos (`-pt.mp4`, `-en.mp4`) are recorded only after the user approves the HTMLs.

A manual still being written is built as `<name>-on-going.html` (the `file` of its `manual.json`); the suffix is removed when it is done.

## Rebuild

**Any change to `_src/` means rebuilding the HTML and the videos of the manuals it touches, and delivering both.**

```sh
cd _src
python3 build_all.py              # the 3 HTMLs + the 6 videos
python3 build_all.py --no-video   # only the HTMLs (seconds)
python3 build_all.py --only gateway   # all HTMLs, videos of the gateway only (also: instalacao, tecnique)
python3 render_video.py ../onpremise_instalacao/onpremise-manual-instalacao-gateway.html --so linux   # one video
```

Needs `python3`, `google-chrome` and `ffmpeg` (`sudo apt install ffmpeg`).

Video recording time on this machine (GPU, 1920×1080 at 30 fps, about 80 ms a frame). The video is about 0.7× the timeline, because the playback speeds through the waits.

| Video (each system) | Video length | Recording |
|---|---|---|
| gateway | about 1.5 min (measured: 96 s) | about 4 min (measured: 3.9 min) |
| installation, full edition | about 11–12 min | about 27 min (estimated) |
| installation, technician edition | about 9–10 min | about 22 min (estimated) |

`build_all.py` runs 2 videos at a time, so all 6 take roughly 1 h. If the GPU is not available, set `MANUAL_GL=swiftshader`: it renders on the CPU at about 750 ms a frame, about 9 times slower.

Portal Stream manuals:

```sh
cd _src/portal-stream
python3 sync_portal.py      # copy CSS, fonts, icons and pt-BR texts from ../portal_stream (branch main)
python3 build.py            # the HTMLs, into ../../portal_stream/ and ../../portal_colector/
python3 build.py datacollect   # only one
cd .. && python3 render_video.py ../portal_stream/portal-stream-configuracoes.html   # -pt.mp4 and -en.mp4 (--lang pt|en for one)
```

Portal OnPremise manuals:

```sh
cd _src/portal-onpremise
python3 build.py            # all of them, into ../../portal_onpremise/
python3 build.py analytics  # only one
cd ../portal-stream && python3 check_boxes.py ../../portal_onpremise/portal-onpremise-analytics.html pt   # then en
cd .. && python3 render_video.py ../portal_onpremise/portal-onpremise-analytics.html   # -pt.mp4 and -en.mp4
```

## Sources

- `_src/onpremise-manual-instalacao-gateway/`: gateway installation. `build.py` writes the HTML. It was made from `onpremise-manual-atualizacao-gateway`.
- `_src/onpremise-manual-instalacao/`: installation. `build.py` writes both editions; `EDITION` (`full` or `tecnico`) is fixed at build time.
- `_src/onpremise-manual-atualizacao-gateway/`: the older gateway **update** manual. It is kept but not delivered, and has no video.
- `_src/render_video.py`: records one HTML into `-windows.mp4` and `-linux.mp4`.
- `_src/build_all.py`: builds everything.
- `_src/three_inline.py`: puts three.js inside the page's own script. The manuals are published on a site whose Content Security Policy is `script-src 'unsafe-inline'`: never load code from a `blob:` URL, `import()`, `eval` or an external file, or the page will not open there.

Each manual is plain scripts concatenated by `build.py` into one module, with fonts, pictures and three.js inlined:

- `steps.js` (or `*-steps.js`): the timeline. Each step has a `guide` (the text of the right panel) and a `run` generator that plays it. `D.act(n)` highlights item n of the step while it plays.
- `screens.js`, `webconsole.js`, `*-ui.js`: the screens drawn on the notebook.
- `guide.js`: the right panel.
- `main.js`: playback and controls.
- `os.js`: Windows or Linux, chosen on the "Como usar" card. Each system has its own timeline.

- `_src/portal-stream/`: the Portal Stream manuals.
  - `engine/`: shared by all of them.
    - `portal.js`: the portal frame (header, menus, footer) and its widgets (select2, native select, modal, toast).
    - `screen.js`: the Windows desktop with Chrome, and the explanation boxes.
    - `plot.js`: Plotly-like charts drawn as SVG.
    - `analyze.js`: the parts of the portal's Analyzer (fancytree, breadcrumb, timeline, the aside with filters and tree, the options panel).
    - `actions.js`: what steps do on the portal: `open`, `pickNative`, `pickS2`, `typeIn`, `toastNote`, `menuTo`, `moduleHome`.
    - An overlay with `data-anchor="<selector>"` is placed under that element; with `data-place="top"` it is a tooltip over it, with `data-place="menu"` a dropdown right-aligned under it.
    - The other files are the same parts as above.
  - A manual with `"stage": "device"` in its `manual.json` has no Chrome or desktop: its `screens.js` draws a three.js scene (`"three": true` inlines three.js and its addons from `assets/three/`) behind a transparent page that holds only the anchors of the boxes. The Coletor 722 manual is one; its timeline drives the 3D by keyframed channels (`kset`, `kgo`, `cam` in its `data.js`), so seeking and the video are exact.
    - After "Ligar", the screen shows pictures of the collector's own program, not drawings. `manual/coletor-722/capture/` runs the program in a container without network, with example data only: `docker build -t coletor-capture .`, then `./run.sh <collector repository> <output folder>` (about 3 min) and `python3 pack.py <output folder>`, which writes `scr.js` (pictures, places of the items, touches). Never edit `scr.js` by hand. The system bar, the keyboard and the AnyDesk window are in `img/real/`.
    - In the steps: `show`/`slide`/`play` change the picture, `tap`/`drag`/`type`/`keys` mark the touches (no finger is shown), `sbox` puts a box on an item of the screen.
  - The DataCollect manual (`manual/datacollect/`) was made only from the PDF of the app; there is no app code behind it.
    - The phone is HTML drawn from the pictures of the PDF (`screens.js`, `app/app.css`, 360 x 800, 1 dp = 1 px). Each screen is a function of the view `D.s.v`; `start`/`goTo`/`openS`/`touch`/`typeOn`/`pick` in `steps.js` change it. `icons.js` holds the Material icons.
    - The pictures come from two versions of the app, one blue and one navy: each step uses the theme (`th`) of its picture.
    - The English labels of the app are translations: the PDF has none. The PDF names the badge colors but shows no sample of some (obsolete, late, green).
    - `STAGE.out` keeps the boxes beside the phone, never over it.
  - `manual/<name>/`: one folder per manual, with `manual.json`, `data.js` (parts, example data, the page of each state), `screens.js` and `steps.js`. `manual.json` may list `shared` files (loaded after `data.js`) and extra portal `css`.
  - `portal/` is a copy made by `sync_portal.py`. Never edit it by hand.

- `_src/portal-onpremise/`: the Portal OnPremise manuals. `engine/`, `portal/` and `manual/<name>/` work as in `_src/portal-stream/`, but they are copies of their own: a change in one does not reach the other.
  - `manual/_shared/`: what more than one manual uses. A manual lists the files it needs in `shared` of its `manual.json`.
    - `base.js`, `tools.js`: the page, the side menu, tables, the Filtros panel (`filterPanel`, `openPanel`), downloads.
    - `plant.js`: the example plant (areas, machines, techniques, months), the side filters and the "Visão Geral" window (`gridModal`).
    - `charts.js`: bars, lines, donuts, gauge and sunburst as SVG. `tree.js`, `dashboard.js`, `opc.js`, `mte.js`: the parts named after them.
  - Load order: engine, `data.js`, the `shared` files, `screens.js`, `steps.js`. Example data built at the top level from `plant.js` goes in a `rows.js` listed in `shared` after `plant.js`, not in `data.js`.
  - Do not declare a constant named `DEVICE` in a manual: the engine already has it and the page would not open.

## Portal Stream manuals: rules

- **The simulation follows the portal of `portal_stream` on branch main.** The portal is drawn as real HTML with the portal's own CSS. The labels come from the portal's own `.po` files: `T()` for django.po, `TJ()` for djangojs.po. Check the templates and scripts of main for any screen or behaviour. The PDFs say what to document; when they are outdated, follow the portal. A button or feature that is not in the PDF: ask the user.
- `internal-stream.semeq.com` is a test environment on another branch. Use it only to look at the screens.
- **Nothing internal goes into a manual:**
  - no permission names, endpoints, code rules, commits or repository paths;
  - no real data: the user is `USUARIO.USUARIO`, the corporation is `SEMEQ`, the plants are `SEMEQ - M-PED MOBILE` and `PLANTA DEMO`;
  - the portal address shown is `https://portal-stream.semeq.com/`.

  `build.py` strips the source comments and leaves the commit out of the HTML.
- Fields that the PDFs hide or blur get fictitious values.
- The guide documents the use only. Do not compare with other products or systems, and do not mention Linux.
- **Format:** the screen takes the whole page, with no side panel.
  - Each item is explained by a box on the screen (`D.note(sel, title, text, {n, kind})`): a frame on the item, a dashed line and a short text. The items already explained keep their number.
  - Steps follow the paths of the PDF: where it is, each screen item by item, then examples whose title says what is done (e.g. "Exemplo: cadastrar o celular"). Keep the texts short and simple.
- Every box and step title is written in both languages, as `L(pt, en)`. Switching the language keeps the same step, box and moment.
- **The item of every box must be wholly seen.** `D.note` reveals it: it scrolls the boxes that scroll by themselves (a modal, a table sideways, the aside, which the portal scrolls with PerfectScrollbar, class `ps`), then the page. The page footer covers modals and the aside, as in the portal (z-index 9999). A tiny item (an icon, a symbol of a chart) keeps its number mark above it and the pointer beside it. Never point at an element with no size: give it a target of its own (e.g. `#side-btns`, over the floating buttons of the Analyzer).
- After a change, run `python3 check_boxes.py ../../portal_stream/<manual>.html pt` in `_src/portal-stream`: it lists the boxes whose item is cut. Only items larger than the screen may stay on the list.
- The Analyzer timeline follows the portal: measures at the bottom, then pre-analysis, notes, reports and adjustments above them.

## Portal OnPremise manuals: rules

The rules of the Portal Stream manuals apply, with these differences:

- **The simulation follows the OnPremise portal** (`../onpremise/portal`), with each screen in the menu where it is today. A test appliance may be opened only to look at the screens: never save or delete anything there.
- **Screen proportion:** the simulated screen is 1920×1080 (page 1920×948). Below about 1600 px the portal's header breaks into two lines in Portuguese, so do not make it narrower. `engine/` has its own `screen.js`, `template.html`, `plot.js` and `analyze.js` for this size (a file there wins over the one of `_src/portal-stream/engine/`). Charts are drawn at the real width of their box: a chart of another width looks stretched.
- The portal address shown is `https://onpremise.suaempresa.com.br/`.
- The Filtros panel of a screen starts closed: the step opens it first.
- The Óleo technique, Baseline and Logs are off in OnPremise and stay out of the manuals.
- Write **planta**, never "fábrica".

## Video mode (`?video=1`)

`render_video.py` opens the page with `?video=1&so=windows|linux` in headless Chrome. It drives the DevTools protocol over `--remote-debugging-pipe`, with no extra Python packages. In video mode:

- Nothing about using the page is shown:
  - no "Como usar" card;
  - no Simulação/Pausa, system badge or pause/arrows indicators;
  - no "Espaço pausa · ← → · Ajuda" line;
  - no copy tips.

  Any text that only explains the page (hover, click to copy, the system button) must be written as `VIDEO ? … : …` in the guide, so it stays out of the video.
- The right panel never scrolls. `fitGuide` in `guide.js` shrinks the text of the step (CSS `zoom`, `--fit`) to the largest size that fits, never below 55%.
- No CSS transitions or animations. The page exposes `window.__video.frame(ms)`, which the recorder calls for every frame. The playback speed is the same as Simulação in the HTML, but the time is driven frame by frame, so the video never stutters.
- `?step=N` starts the video at step N. It is for tests: `render_video.py … --step 7 --seconds 2 --frames /tmp/f` writes JPEG frames instead of an mp4.

## Decisions already made

- **Notebook screen of the installation and gateway manuals**: 1536×864 (Full HD at 125 %), `NB_W`/`NB_H` in `term.js`, page zoom 1. A smaller screen makes everything look too big.
  - Installation: the maximized terminal has `SSH_COLS` columns, so that it fills the screen; the first page of the portal is a picture (`assets/portal-home.png`, `portal-foot.png`) of the Portal OnPremise manual at 1920 px.
  - Gateway: the Provisionamento page is a picture of the Portal OnPremise manual (Admin) at 1640 px, made by `portal_shot.py`, which also prints where the fields are; `drawPortal` uses those numbers.
- **Gateway manual**:
  - It is for a gateway whose **build is already updated**. "Já configurado" means the build, not OnPremise. There is no update, SSH or terminal.
  - Flow: portal login → Admin > Gateway > Provisionamento → gateway Wi-Fi → gateway page (`192.168.12.10`) → upload → restart.
  - Use **planta**, never "fábrica". The network is the "rede de conexão da planta onde o gateway se encontra" (example `REDE-PLANTA`).
  - In the portal, tick **Incluir a senha no arquivo** first; only then is the **Senha** field enabled and typed.
  - The **gateway Wi-Fi password** is always masked on screen. It is never written in the text or in the source, which keeps only its length.
- **Installation manuals**:
  - The access key of the console's first login (`https://IP:8443`) is in `onpremise-vm-dashboard-password.txt`, from the Factory Delivery.
  - The key is `openssl rand -base64 18` (`appliance-build/scripts/guest/package.sh`): 24 characters, no separators. It is shown only as 24 `x`.
  - In file dialogs, long file names are shortened in the middle, so the `host-installer` / `deploy-stick` end stays visible.
  - The console shown is **0.9.0**, drawn by `console-ui.js`; its setup asks for the license, then the address, then the package.
  - The last part recovers a forgotten console password: the console makes the `.smqreq` request and takes the `.smqauth` authorization. Only the full edition shows the Factory issuing it.
  - The installation itself ends with the user signing in to the Portal as `admin`; only the password recovery comes after it. There is no backup part (the "3 meses depois" overlay remains in the template, unused).

## Checking a change

Screenshots of a single moment, from the HTML:

```sh
google-chrome --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader \
  --window-size=1600,900 --timeout=30000 --screenshot=s.png \
  "http://127.0.0.1:8791/onpremise_instalacao/onpremise-manual-instalacao-gateway.html?so=linux&step=3&at=14000"
```

Serve the folder first with `python3 -m http.server 8791 --bind 127.0.0.1`.

- `?step=N&end=1` shows the end of step N; `?step=N&at=MS` shows MS milliseconds into step N.
- Headless Chrome sometimes shoots before the page has loaded, giving a small blank picture of about 12 KB. Retry it.
- For the video look, use `render_video.py --frames`.
