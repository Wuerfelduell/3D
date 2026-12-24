// What is taken from the recordings, see tools/takes.mjs.
//  take    recording and, if not all of it, from and to in seconds
//  kind    whole or layer
//  loop    seconds over which the end runs into the start again
//  home    start: stands where its first picture stands
//  travel  shown on the spot, the way is kept as two more numbers
//  back    from its end to its start: getting up becomes sinking down
//  mirror  left and right change places
//  cycles  the recordings a double step is taken from (kinds body and foot)
export const list={
 // Standing about. Each goes round without a seam.
 stand_easy:{take:['140_06'],kind:'layer',loop:1,about:'standing, weight from leg to leg'},
 stand_still:{take:['113_21'],kind:'layer',loop:1,about:'standing almost still'},
 stand_old:{take:['137_32',18],kind:'layer',loop:1,about:'waiting, old and stiff'},
 stand_strong:{take:['137_41',21],kind:'layer',loop:1,about:'waiting, broad and heavy'},
 stand_lady:{take:['137_23',12],kind:'layer',loop:1,about:'waiting, upright and light'},
 stand_restless:{take:['137_19',0,30],kind:'layer',loop:1,about:'waiting, cannot keep still'},
 // Two people in one conversation, and two who speak to a room.
 talk_explain:{take:['18_08'],kind:'layer',loop:1,about:'explaining something to somebody'},
 talk_listen:{take:['19_08'],kind:'layer',loop:1,about:'the other one, listening and answering'},
 talk_teach:{take:['80_14'],kind:'layer',loop:1,about:'teaching'},
 talk_argue:{take:['80_48'],kind:'layer',loop:.7,about:'arguing'},
 sit_easy:{take:['114_05'],kind:'layer',loop:1,about:'sitting on a chair'},
 sit_restless:{take:['13_06',14],kind:'layer',loop:1,about:'sitting, elbows on the knees and up again'},

 guard_sway:{take:['77_03',2.2],kind:'layer',loop:.8,about:'ready to fight, weight from leg to leg'},
 // Walking and running, the mean of many steps of several people.
 walk_body:{cycles:['35_01','35_05','35_30','07_01','08_01','16_15','136_21','136_22'],kind:'body',about:'walking: hips, chest, head'},
 walk_foot:{cycles:['35_01','35_05','35_30','07_01','08_01','16_15','136_21','136_22'],kind:'foot',about:'walking: one foot'},
 run_body:{cycles:['09_01','09_05','09_11','16_35','35_17','35_22'],kind:'body',about:'running: hips, chest, head'},
 run_foot:{cycles:['09_01','09_05','09_11','16_35','35_17','35_22'],kind:'foot',about:'running: one foot'},
 // The detective's roll. The way is the one of step() in src/fight-rules.js.
 roll:{take:['127_24',.27,1.95],kind:'roll',lift:[[0,.06],[.07,.05],[.14,.11],[.21,-.01],[.36,-.02],[.43,.05],[.57,.06],[.7,.06],[.79,.1],[1,.08]],way:u=>{const f=u=>u<.8?8.2*(u-.31*u*u):8.2*(.8-.31*.64)+2*(u-.8);return f(u)/f(1)},about:'the roll in a fight'},
 // Out of balance. The way stands apart, see `travel`.
 reel_back:{take:['76_11',.3,2.1],kind:'whole',home:'start',travel:.5,about:'thrown back, large quick steps'},
 reel_side:{take:['23_12',0,1.4],kind:'whole',home:'start',travel:.5,about:'shoved from the side'},
 reel_hands:{take:['76_03',3.8,6.3],kind:'whole',home:'start',about:'hands at the head, reeling on the spot'},
 reel_drunk:{take:['137_15',30,35],kind:'whole',home:'start',about:'swaying, bending over'},
 hit_left:{take:['76_03',1.7,2.9],kind:'whole',home:'start',about:'ducking to one side, one foot off the ground'},
 hit_right:{take:['76_03',3.6,4.7],kind:'whole',home:'start',about:'turning away from a blow'},
 hit_front:{take:['76_03',6.5,8],kind:'whole',home:'start',about:'doubling up'},
 // Down to the ground. Sampled from the end to the start it is getting up.
 down_knees:{take:['139_17'],back:true,kind:'whole',home:'start',about:'on hands and knees, then flat'},
 down_seat:{take:['140_08'],back:true,kind:'whole',home:'start',about:'one hand, a seat, then on the back'},
 down_side:{take:['139_18'],back:true,kind:'whole',home:'start',about:'one hand, a seat, then on the side'},
 fall_back:{take:['90_18',.5,2],kind:'whole',home:'start',about:'the ground pulled away'},
 // Fighting.
 guard_low:{take:['77_03',2.2],kind:'whole',loop:.8,home:'start',about:'ready to fight, low'},
 cut_down:{take:['02_07',.2,2.3],kind:'whole',home:'start',about:'both hands, from above'},
 cut_side:{take:['02_08',1.5,3.4],kind:'whole',home:'start',about:'from the shoulder across'},
 chop:{take:['79_01',.3,2.4],kind:'whole',home:'start',about:'an axe into wood'},
 punches:{take:['141_14',.75,2],kind:'whole',home:'start',about:'three punches'},
 kicks:{take:['141_14',2,4],kind:'whole',home:'start',about:'three kicks to the front'},
};
