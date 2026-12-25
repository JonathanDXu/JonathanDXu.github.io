// Everything in the pen case and on the ink shelf. Edit the text and colors here.
// Inks and their colors come from my Fountain Pen Companion collection.
// [name, maker, color, bottle or cartridge]
const INKS = [
  ["Melancholic Blue", "Teranishi Guitar", "#24477b", "bottle"],
  ["Blue Black", "TWSBI", "#333c6c", "bottle"],
  ["Baystate Blue", "Noodler’s", "#2d2acf", "bottle"],
  ["Purple", "Pilot", "#6730a1", "cartridge"],
  ["Monboddo’s Hat", "Diamine", "#471571", "bottle"],
  ["Irori", "Sailor Shikiori", "#f62925", "bottle"],
  ["Nostalgic Honey", "Teranishi Guitar", "#bb782d", "bottle"],
  ["Jet Black", "Diamine", "#2e2b30", "bottle"],
  ["Black Eel", "Noodler’s", "#1d1c1c", "bottle"],
];

// "shape" picks the drawing in penart.js: kakuno, twsbi, jinhao, energel or rotring.
// Fountain pens have an "ink", which must match a name above. Others have a "line" color.
const PENS = [
  { shape: "kakuno", name: "Pilot Kakuno", kind: "Fountain pen, clear", ink: "Purple",
    blurb: "Fully see-through, with a smiley face on the nib. The hexagonal body won’t roll off the desk." },
  { shape: "twsbi", name: "TWSBI Eco", kind: "Fountain pen, Slate Blue with Onyx", ink: "Blue Black",
    blurb: "A piston filler with a clear barrel, so there’s always a view of how much ink is left." },
  { shape: "jinhao", name: "Jinhao 20", kind: "Retractable fountain pen, matte black", ink: "Melancholic Blue",
    blurb: "One click and the nib comes out, no cap needed. The clip sits at the writing end." },
  { shape: "energel", name: "Pentel EnerGel X", kind: "Retractable gel pen", line: "#1d1c1c",
    blurb: "Quick-drying gel ink, a soft grip and a click. No filling, no flushing, no inky fingers." },
  { shape: "rotring", name: "Rotring 600", kind: "Mechanical pencil, black", line: "#74797f",
    blurb: "Metal, with a hexagonal barrel and a knurled grip. The only thing here that can take back a mistake." },
];
