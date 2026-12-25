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

// "shape" picks the drawing: kakuno, jinhao, energel or rotring.
// Fountain pens have an "ink", which must match a name above.
const PENS = [
  { shape: "kakuno", name: "Pilot Kakuno", kind: "Fountain pen", body: "#dfe5ea", ink: "Purple",
    blurb: "A light plastic pen with a smiley face on its nib. The hexagonal body keeps it from rolling off the desk." },
  { shape: "jinhao", name: "Jinhao 20", kind: "Fountain pen, matte black", body: "#2d2d30", ink: "Melancholic Blue",
    blurb: "The quiet one: matte black all over, so the ink gets to be the interesting part." },
  { shape: "energel", name: "Pentel EnerGel X", kind: "Retractable gel pen", body: "#aeb6bf",
    blurb: "Quick-drying gel ink, a soft grip and a click. No filling, no flushing, no inky fingers." },
  { shape: "rotring", name: "Rotring 600", kind: "Mechanical pencil", body: "#c3c8ce",
    blurb: "A metal drafting pencil with a hexagonal barrel and a knurled grip. The only thing in the case that can take back a mistake." },
];
