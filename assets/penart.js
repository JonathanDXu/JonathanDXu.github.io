// Line drawings for the pen case. Each pen points up: its tip is at 0,0 and it is 430 units long.
// "var(--fill)" is the ink loaded in the pen.
// The groups named cap, spin, clip, tip and knob are the parts that move. site.js animates them.
const PENART = (() => {
  const LINE = "#1f262e", GLASS = "#8796a3", STEEL = "#dfe4e8", TRIM = "#141619";
  const p = (d, fill, stroke = LINE, w = 1.5) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const flat = (d, fill, o = 1) => `<path d="${d}" fill="${fill}" opacity="${o}"/>`;
  const NIB = "M0 0C2 11 13 25 13.5 43C13.8 54 12 62 10 71H-10C-12 62 -13.8 54 -13.5 43C-13 25 -2 11 0 0Z";
  const NIBSHADE = "M0 0C2 11 13 25 13.5 43C13.8 54 12 62 10 71H3C6 48 5 22 0 0Z";
  const feed = `${flat("M-6 76H6V134H-6Z", "#30363d")}<path d="M-6 86H6M-6 94H6M-6 102H6M-6 110H6" stroke="#7c8690" stroke-width="1"/>`;
  const part = (name, art) => `<g class="${name}">${art}</g>`;
  const CLEARCAP = "M-18.5 146V8Q-18.5 -11 -8 -14H8Q18.5 -11 18.5 8V146Z", BLUECAP = "M-18.5 152V2L-15 -12H15L18.5 2V152Z";
  return {
    kakuno: p(NIB, STEEL) + flat(NIBSHADE, "#9aa5af", .5) + p("M0 3V31", "none", LINE, 1.1)
      + `<circle cx="-4.6" cy="41" r="1.5" fill="${LINE}"/><circle cx="4.6" cy="41" r="1.5" fill="${LINE}"/>` + p("M-5.5 47.5Q0 54.5 5.5 47.5", "none", LINE, 1.5)
      + p("M-12 71H12L14.5 142H-14.5Z", "#f1f6f9", GLASS) + feed
      + p("M-17 152Q-17 142 -14 142H14Q17 142 17 152V412Q17 430 0 430Q-17 430 -17 412Z", "#f4f8fb", GLASS)
      + flat("M-8 152H8V168H-8Z", "#30363d") + flat("M-8 168H8V318Q8 324 0 324Q-8 324 -8 318Z", "var(--fill)", .92) + flat("M-5 174H-2V314H-5Z", "#fff", .45)
      + p("M-10.5 146V420M10.5 146V420", "none", "#b4c0ca", 1) + flat("M12.5 150H15V408H12.5Z", "#b9c6d0", .6)
      + part("cap", flat(CLEARCAP, "#dfeaf1", .62) + p(CLEARCAP, "none", GLASS) + p("M-10.5 -10V146M10.5 -10V146", "none", "#a9b8c4", 1)
        + flat("M-16 10H-13V140H-16Z", "#fff", .8) + p("M-19.5 145H19.5V153H-19.5Z", "#e8f0f5", GLASS)),

    twsbi: p(NIB, "#596069") + flat(NIBSHADE, "#23282e", .45) + p("M0 3V36", "none", "#15181c", 1.1) + `<circle cx="0" cy="39" r="2.2" fill="#15181c"/>`
      + p("M-12 71H12L14.5 150H-14.5Z", "#f1f6f9", GLASS) + feed
      + p("M-16.5 157H16.5V346H-16.5Z", "#f4f8fb", GLASS)
      + flat("M-12 161H12V264H-12Z", "var(--fill)", .92) + flat("M-8.5 165H-5V260H-8.5Z", "#fff", .4)
      + flat("M-12 264H12V272H-12ZM-12 277H12V284H-12Z", "#262b31") + flat("M-4 284H4V338H-4Z", "#3d444c")
      + p("M-12 312H12M-12 318H12M-12 324H12", "none", "#a9b5bf", 1)
      + p("M-15.5 150H15.5V157H-15.5Z", "#2b3036") + p("M-17 338H17V350H-17Z", "#2b3036")
      + p("M-15 350H15L17 422Q17 430 10 430H-10Q-17 430 -17 422Z", "#5878ad") + flat("M7 351H14L16 422Q16 429 10 429H8Z", "#3a5685", .6) + p("M-6 351L-7 429M7 351L8 429", "none", "#3a5685", 1)
      + part("cap", `<clipPath id="ecocap"><path d="${BLUECAP}"/></clipPath>` + p(BLUECAP, "#5878ad")
        + `<g clip-path="url(#ecocap)">` + part("spin", p("M-32.5 -12V152M-19.5 -12V152M-6.5 -12V152M6.5 -12V152M19.5 -12V152", "none", "#3a5685", 1))
        + part("clip", p("M-8 7Q-8 4 -5 4H5Q8 4 8 7V15H-8Z", "#1d2d49", "#16233a", 1) + p("M-5.2 9H5.2V90Q5.2 98 0 98Q-5.2 98 -5.2 90Z", TRIM) + flat("M-3.2 12H-1.4V88H-3.2Z", "#fff", .35)) + `</g>`
        + flat("M9.5 -11H14.5L17.8 2V140H12V2Z", "#2f4870", .45) + flat("M-16.5 4H-14.5V138H-16.5Z", "#fff", .35) + p("M-18.5 2H18.5", "none", "#3a5685", 1)
        + p("M-19.5 141H19.5V153H-19.5Z", "#2b3036")),

    jinhao: part("tip", p("M0 0C1 7 5 14 5.5 30H-5.5C-5 14 -1 7 0 0Z", STEEL) + p("M0 3V18", "none", LINE, 1))
      + part("knob", p("M-8 392H8V426Q8 430 4 430H-4Q-8 430 -8 426Z", TRIM) + flat("M-5.5 394H-3.5V427H-5.5Z", "#fff", .38))
      + p("M-7 28Q0 24 7 28C11 46 14 70 15 98H-15C-14 70 -11 46 -7 28Z", TRIM) + flat("M-5.5 32L-3.5 31C-7 50 -9.5 72 -10 95H-12.5C-12 72 -9 50 -5.5 32Z", "#fff", .38)
      + p("M-15 98H15L17 262H-17Z", "#36393e") + flat("M9 99H14L16 261H10Z", "#17181a", .7) + flat("M-11.5 104H-9.5L-11 256H-13Z", "#fff", .16)
      + p("M-4 46Q0 38 4 46L5.5 192Q0 201 -5.5 192Z", TRIM, "#7b828a", 1.1) + flat("M-2.4 47L-1 46L-1.6 190L-3.4 189Z", "#fff", .45)
      + p("M-17.5 262H17.5V278H-17.5Z", TRIM) + p("M-17 267H17M-17 273H17", "none", "#7b828a", 1)
      + p("M-17 278H17L14.5 390H-14.5Z", "#36393e") + flat("M10 279H16L13.5 389H9Z", "#17181a", .7) + flat("M-13 284H-11L-9.5 384H-11.5Z", "#fff", .16)
      + p("M-14 390H14L11 402H-11Z", TRIM),

    energel: part("tip", p("M-1.6 0H1.6V12H-1.6Z", STEEL))
      + part("knob", p("M-7 418H7V442Q7 446 3 446H-3Q-7 446 -7 442Z", "#34383d") + flat("M-4.5 420H-2.5V443H-4.5Z", "#fff", .3)) + p("M-3.5 9H3.5L12 48H-12Z", STEEL) + flat("M1.5 9H3.5L12 48H6Z", "#8f9aa4", .6)
      + p("M-12 48H12Q16 90 15.5 152H-15.5Q-16 90 -12 48Z", "#34383d") + p("M-10 66H10M-11 78H11M-11.5 90H11.5M-11.5 102H11.5M-11.5 114H11.5M-11.5 126H11.5", "none", "#7b838b", 1.4)
      + p("M-16 152H16V416Q16 430 8 430H-8Q-16 430 -16 416Z", "#c9d0d6") + flat("M-5.5 156H5.5V400H-5.5Z", "#33373c", .9)
      + flat("M9 153H15.2V416Q15.2 424 11 428Z", "#8d98a2", .6) + flat("M-12 158H-9.5V410H-12Z", "#fff", .7),

    rotring: p("M0 0V8", "none", "#4b5157", 1.6) + p("M-1.8 8H1.8V28H-1.8Z", STEEL, LINE, 1.1) + p("M-5 28H5V43H-5Z", "#3a3d41") + p("M-5 43H5L13.5 55H-13.5Z", "#3a3d41")
      + p("M-14 55H14V150H-14Z", "#303236") + `<path d="M-14 55H14V150H-14Z" fill="url(#knurl)"/>` + flat("M8 56H13.4V149H8Z", "#0f1011", .45)
      + p("M-16.5 150H16.5V430H-16.5Z", "#303236") + flat("M-15.8 151H-8V430H-15.8Z", "#4b4f55") + flat("M8 151H15.8V430H8Z", "#1a1b1d")
      + `<text transform="translate(3.8 330) rotate(-90)" font-family="Hanken Grotesk,sans-serif" font-size="12.5" font-weight="600" fill="#ee4b40">rotring 600</text>`,
  };
})();

// One half of a navy compact zip case: zipper, gray binding, felt panel and two fabric pockets.
const CASEART = {
  back: `<defs>
      <pattern id="knurl" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L5 5M5 0L0 5" stroke="#83898f" stroke-width=".8"/></pattern>
      <clipPath id="inner"><rect x="64" y="314" width="312" height="512" rx="40"/></clipPath>
    </defs>
    <rect x="40" y="290" width="360" height="560" rx="62" fill="#1c2942"/>
    <rect x="43.500" y="293.500" width="353" height="553" rx="58.500" fill="none" stroke="#5a6b8c" stroke-width="4" stroke-dasharray="2.500 3"/>
    <rect x="50" y="300" width="340" height="540" rx="53" fill="#a5a2a8"/>
    <rect x="58" y="308" width="324" height="524" rx="46" fill="none" stroke="#7f7c84" stroke-width="1.200" stroke-dasharray="6 4"/>
    <rect x="64" y="314" width="312" height="512" rx="40" fill="#b3b4a7"/>
    <rect x="64" y="314" width="312" height="512" rx="40" fill="none" stroke="#7c7a80" stroke-width="1.500"/>`,
  front: `<g clip-path="url(#inner)">
      <path d="M60 470Q220 484 380 470V484H60Z" fill="#5f6058" opacity=".45"/>
      <path d="M60 478Q220 492 380 478V830H60Z" fill="#22385b"/>
      <path d="M60 478Q220 492 380 478" fill="none" stroke="#3f5a85" stroke-width="2"/>
      <path d="M60 488Q220 502 380 488M60 500Q220 514 380 500" fill="none" stroke="#5f7aa5" stroke-width="1.300" stroke-dasharray="6 4"/>
      <path d="M60 640Q220 654 380 640V830H60Z" fill="#1d3152"/>
      <path d="M60 640Q220 654 380 640" fill="none" stroke="#3f5a85" stroke-width="2"/>
      <path d="M60 650Q220 664 380 650M60 662Q220 676 380 662" fill="none" stroke="#5f7aa5" stroke-width="1.300" stroke-dasharray="6 4"/>
    </g>
    <g transform="translate(92 750)"><rect width="92" height="56" rx="1.500" fill="#fbfbf9"/><text x="46" y="20" text-anchor="middle" font-family="Hanken Grotesk,sans-serif" font-size="8.5" fill="#1f262e">If found, return to</text><path d="M12 27H80" stroke="#1f262e" stroke-width=".8"/><text x="46" y="45" text-anchor="middle" font-family="Newsreader,Georgia,serif" font-size="13.5" font-weight="500" fill="#1f262e">Jonathan Xu</text></g>`,
};
