# Recorded movements

`takes.bin` is made by `node tools/takes.mjs` from recordings of the Carnegie Mellon University
Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), measured on our own figures, cut, and
stored in 16 bits. No raw recording is part of this repository.

Terms, as the database states them (read on 2026-12-24): "This dataset of motions is free for all
uses." "The motion capture data may be copied, modified, or redistributed without permission."
"You may include this data in commercially-sold products, but you may not resell this data directly,
even in converted form." The BVH version is by Bruce Hahne (cgspeed.com), who places no further
restrictions on it; taken from github.com/meshula/cmu-mocap.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with
funding from NSF EIA-0196217.

How to use them (list: tools/takes-list.mjs, loader: src/takes.js, layout: src/cast-takes.js):

* `whole`: `state.take={name,time,legs,back,arms}` for `update(dt,state)` of a figure. `time` in seconds,
  any moment, also backwards or stretched to our own timing. `legs`, `back` (chest and head) and `arms`
  from 0 to 1 say how far the recording replaces the pose; blend them in and out. In a take with
  `travel` the figure stays on the spot, and numbers 51 and 52 of `sample()` say how far it went, x and z.
* `layer`: small turns and shifts around zero, laid over any pose, and where the feet are set down.
  src/cast-calm.js says who stands, listens, talks and sits like which one, and how strongly.
* A new take: a line in the list, then `node tools/takes.mjs <recordings>`. Everything together stays
  below 1.1 MB (qa/takes.test.mjs).

| Name here | Recording | Seconds | Used for |
|---|---|---|---|
| stand_easy | 140_06 | all | standing, weight from leg to leg |
| stand_still | 113_21 | all | standing almost still |
| stand_old | 137_32 | from 18 | waiting, old and stiff |
| stand_strong | 137_41 | from 21 | waiting, broad and heavy |
| stand_lady | 137_23 | from 12 | waiting, upright and light |
| stand_restless | 137_19 | 0 to 30 | waiting, cannot keep still |
| talk_explain | 18_08 | all | explaining something to somebody |
| talk_listen | 19_08 | all | the other one, listening and answering |
| talk_teach | 80_14 | all | teaching |
| talk_argue | 80_48 | all | arguing |
| sit_easy | 114_05 | all | sitting on a chair |
| sit_restless | 13_06 | from 14 | sitting, elbows on the knees and up again |
| guard_sway | 77_03 | from 2.2 | ready to fight, weight from leg to leg |
| walk_body | 35_01, 35_05, 35_30, 07_01, 08_01, 16_15, 136_21, 136_22 | double steps | walking: hips, chest, head |
| walk_foot | 35_01, 35_05, 35_30, 07_01, 08_01, 16_15, 136_21, 136_22 | double steps | walking: one foot |
| run_body | 09_01, 09_05, 09_11, 16_35, 35_17, 35_22 | double steps | running: hips, chest, head |
| run_foot | 09_01, 09_05, 09_11, 16_35, 35_17, 35_22 | double steps | running: one foot |
| roll | 127_24 | 0.27 to 1.95 | the roll in a fight |
| reel_back | 76_11 | 0.3 to 2.1 | thrown back, large quick steps |
| reel_side | 23_12 | 0 to 1.4 | shoved from the side |
| reel_hands | 76_03 | 3.8 to 6.3 | hands at the head, reeling on the spot |
| reel_drunk | 137_15 | 30 to 35 | swaying, bending over |
| hit_left | 76_03 | 1.7 to 2.9 | ducking to one side, one foot off the ground |
| hit_right | 76_03 | 3.6 to 4.7 | turning away from a blow |
| hit_front | 76_03 | 6.5 to 8 | doubling up |
| down_knees | 139_17, backwards | all | on hands and knees, then flat |
| down_seat | 140_08, backwards | all | one hand, a seat, then on the back |
| down_side | 139_18, backwards | all | one hand, a seat, then on the side |
| fall_back | 90_18 | 0.5 to 2 | the ground pulled away |
| guard_low | 77_03 | from 2.2 | ready to fight, low |
| cut_down | 02_07 | 0.2 to 2.3 | both hands, from above |
| cut_side | 02_08 | 1.5 to 3.4 | from the shoulder across |
| chop | 79_01 | 0.3 to 2.4 | an axe into wood |
| punches | 141_14 | 0.75 to 2 | three punches |
| kicks | 141_14 | 2 to 4 | three kicks to the front |
