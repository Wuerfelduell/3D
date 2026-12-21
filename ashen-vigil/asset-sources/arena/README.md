# Arena
- `arena.glb`, `arena.json`, `sky.jpg`: what the game loads.
- Rebuild: `python src/textures.py floor|wall|trim|sky`, then `python src/build.py` (about 30 s, or `--draft`). Needs numpy and pillow. Only the statue is made in Blender: `blender --background --factory-startup -t 4 --python src/statue_blender.py` writes `src/statue.npz`.
- Preview: `node preview/serve.mjs`, then open http://localhost:8741/preview/view.html (uses three.js 0.188 from a node_modules folder, adjust the path in preview/serve.mjs).
- Faces that no camera inside the ring can see are removed, so views from outside show gaps.
- build.py stops if the arena goes over 80,000 triangles.
