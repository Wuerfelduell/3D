// How to get from place to place, in words: the line for a journey, where the way
// out to the city map lies, and every door with its place. t picks the language.
export const directions=t=>({
 ways:{
  revier:t('Kehr ins Revier zurück','Return to the station'),
  nordtor:t('Reise zum Nordtor','Travel to the North Gate'),
  sternwarte:t('Reise zur Sternwarte','Travel to the observatory'),
  ashgrove:t('Reise zur Ashgrove Lane','Travel to Ashgrove Lane'),
  ebba:t('Reise zur Ruine von St. Ebba','Travel to the ruins of St. Ebba'),
  docks:t('Reise zum Kanalhafen','Travel to the canal docks'),
  giesserei:t('Reise zur Glockengießerei Brannock','Travel to Brannock’s bell foundry'),
  ballsaal:t('Reise zur Villa Ashcombe','Travel to the Ashcombe villa'),
  atelier:t('Reise zum Atelier Whitlock','Travel to the Whitlock studio'),
  kontor_thorne:t('Reise zum Kontor Thorne','Travel to Thorne’s counting house')
 },
 exits:{
  revier:t('Verlass das Revier durch die große Doppeltür.','Leave the station through the double doors.'),
  ashgrove:t('Die Stadtkarte öffnest du am Westende der Straße.','Open the city map at the west end of the street.'),
  ebba:t('Das Friedhofstor liegt im Süden. Dort öffnest du die Stadtkarte.','The graveyard gate is in the south. Open the city map there.'),
  docks:t('Die Stadtkarte öffnest du am Westende des Kais.','Open the city map at the west end of the quay.'),
  giesserei:t('Das Tor der Gießerei liegt im Süden.','The foundry gate is in the south.'),
  ballsaal:t('Die Doppeltür liegt im Süden des Saals.','The double doors are at the south end of the hall.'),
  atelier:t('Die Haustür liegt im Süden des Ateliers.','The street door is at the south end of the studio.'),
  nordtor:t('Die Stadtkarte öffnest du am Westende des Platzes.','Open the city map at the west end of the square.'),
  kontor_thorne:t('Die Haustür liegt im Süden des Kontors.','The front door is in the south of the office.'),
  sternwarte:t('Die Tür der Sternwarte liegt im Süden.','The door of the observatory is in the south.')
 },
 through:{
  theater_door:[t('Betritt das Lumen-Theater','Enter the Lumen Theatre'),t('Die Doppeltür unter dem beleuchteten Vordach, im Norden des Platzes.','The double doors under the lit canopy, on the north side of the square.')],
  tower_door:[t('Betritt den Uhrturm','Enter the clock tower'),t('Die Bogentür am Fuß des Turms, östlich vom Theater.','The arched door at the foot of the tower, east of the theatre.')],
  manhole:[t('Steig in die alten Gaskanäle','Climb down into the old gas mains'),t('Der offene Kanaldeckel liegt im Südosten des Platzes, bei Mott.','The open manhole is in the south-east of the square, beside Mott.')],
  theater_out:[t('Verlass das Theater','Leave the theatre'),t('Die Bühnentür liegt ganz im Westen.','The stage door is at the far west end.')],
  trapdoor_down:[t('Steig durch die Falltür','Go down through the trapdoor'),t('Sie liegt in der Mitte der Bühne.','It is in the middle of the stage.')],
  tower_out:[t('Verlass den Uhrturm','Leave the clock tower'),t('Die Treppe liegt im Süden der Uhrkammer.','The stairs are at the south end of the clock room.')],
  cellar:[t('Steig in den Keller hinab','Go down into the cellar'),t('Die Kellertür liegt in der Südostecke der Uhrkammer.','The cellar door is in the south-east corner of the clock room.')],
  ladder:[t('Steig wieder hinauf','Climb back up'),t('Die Leiter ist am Westende des Kanals.','The ladder is at the west end of the main.')],
  to_theater:[t('Steig hinauf zur Bühne','Climb up to the stage'),t('Unter der Falltür, im Westen des Kanals.','Below the trapdoor, in the west of the main.')],
  to_tower:[t('Folge dem Gang zum Uhrturm','Follow the passage to the clock tower'),t('Die Eisentür liegt am Ostende des Kanals.','The iron door is at the east end of the main.')],
  vey_door:[t('Betritt das Haus Vey','Enter the Vey house'),t('Die Tür mit dem Schild VEY liegt am Nordufer, gegenüber der Brücke.','The door with the sign VEY is on the north bank, across from the bridge.')],
  vey_out:[t('Verlass das Haus Vey','Leave the Vey house'),t('Die Haustür liegt im Süden des Salons.','The front door is in the south of the parlour.')],
  kammer:[t('Steig in die Resonanzkammer hinab','Go down into the resonance chamber'),t('Brannock hat die Luke im Osten der Gießerei geöffnet.','Brannock has opened the hatch in the east of the foundry.')],
  up:[t('Steig wieder in die Gießerei hinauf','Climb back up to the foundry'),t('Die Treppe liegt im Süden der Kammer.','The stairs are in the south of the chamber.')],
  out:[t('Verlass das Lagerhaus','Leave the warehouse'),t('Das Tor zum Kai liegt im Süden.','The gate to the quay is in the south.')],
  stairs:[t('Steig wieder hinauf','Climb back up'),t('Die Treppe liegt am Südende der Krypta.','The stairs are at the south end of the crypt.')],
  kabinett_door:[t('Betritt das Spiegelkabinett','Enter the cabinet of mirrors'),t('Die Bude mit den krummen Spiegeln steht an der Südseite des Platzes.','The booth with the bent mirrors stands on the south side of the square.')],
  cabinet_out:[t('Verlass das Spiegelkabinett','Leave the cabinet of mirrors'),t('Der Ausgang liegt im Süden.','The way out is in the south.')],
  brigid_door:[t('Betritt das Waisenhaus St. Brigid','Enter St. Brigid’s Orphanage'),t('Die Tür liegt am Südufer, ein Stück westlich der Brücke. Eine kleine Lampe brennt darüber.','The door is on the south bank, a little west of the bridge. A small lamp burns above it.')],
  brigid_out:[t('Verlass das Waisenhaus','Leave the orphanage'),t('Die Haustür liegt im Süden der Stube.','The front door is in the south of the common room.')],
  cellar_door:[t('Steig in den Keller hinab','Go down into the cellar'),t('Die schwere Tür liegt an der Westwand der Stube.','The heavy door is in the west wall of the common room.')],
  loom_up:[t('Steig wieder ins Waisenhaus hinauf','Climb back up to the orphanage'),t('Die Treppe liegt im Südwesten des Kellers.','The stairs are in the south-west of the cellar.')],
  crypt_door:[t('Steig in die Krypta hinab','Go down into the crypt'),t('Die Steinplatte vor dem Altar liegt über der Treppe.','The slab before the altar covers the stairs.')],
  door7:[t('Betritt Lagerhaus 7','Enter warehouse 7'),t('Das Doppeltor mit der großen Sieben, nördlich vom Kai.','The double doors with the big seven, north of the quay.')]
 }
});
