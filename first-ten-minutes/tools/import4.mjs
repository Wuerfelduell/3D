// What case 4 takes from the original. import.mjs reads one such list per case,
// so cases never edit the same lines. Nothing in the original is changed.
export default {
 // src/data/<file>.json: clues, facts, deductions, endings. story() may leave parts out.
 file:'case_04',story:c=>c,
 // src/data/dialogues/<name>.json
 dialogues:[],
 // Person -> the nodes that are used. More nodes for someone who is there already are fine.
 include:{marlowe:'brief_04'},
 // Names and roles, before the people above are picked: more or renamed people.
 people(npcs){},
 // Changes to the talks, before nodes are picked.
 talks(raw){},
 quests:'case_04',encounters:'',items:'',
 // Map -> the things on it that are used. A new map needs positions in plans4.js, or in moved4 for the lane.
 spots:{},
 // Person with other lines in this place -> the figure that is shown.
 aside:{},
 // Changes to one map, before people and things are picked.
 place(id,map){},
 // Translations that the original does not have.
 english:{}
};
