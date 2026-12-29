/* One fish per line:
   name;size;depth;length,height;tail;dorsal fin;eye;pattern;extras;body;fins;accent;value in dollars;rarity;note
   size S M L H. depth s surface, m mid-water, d deep, c cave.
   Locations follow the Cat Goes Fishing wiki and Steam community guides.
   The look codes are explained at the top of art.js. */
const FISH_SRC = {
shore: `
Cuddlefish;S;s;50,46;F;v;9d;-;C;#93b4e0;#6f9fd6;#fff;50;Common;The first fish most cats ever catch.
Swooper;S;s;50,44;f;t;8o;-;C;#b3a4d3;#a77fbd;#fff;200;Common;Darts around the shallows by day.
Roundfin;S;s;44,42;F;n;8s;-;C;#959fd3;#8181b8;#fff;400;Common;Swims in circles just past the shore.
Ember;S;m;50,44;f;r;7o;m;-;#d3802a;#3b3430;#a84f0c;5500;Exotic;Little orange fish with burnt fin tips.
Snobfish;S;m;48,50;F;t;6o;-;C;#c0b2da;#a99bc9;#fff;50;Common;Looks sad and turns up almost everywhere. Good live bait.
Mustardfish;M;s;76,36;f;l;6o;i;J;#dfe57d;#b1bd66;#a9b86a;450;;Common, and a favourite bait for bigger fish.
Cowfish;L;m;74,38;r;r;5o;d;J;#efb06c;#d38f4e;#c98645;2500;Common;Big, slow and easy to hook.
Brimble;L;d;78,46;f;n;5m;s;C;#ec8557;#cc5b40;#d0663f;18500;Exotic;Hugs the slope near the shore.
Cavin;M;d;74,34;f;k;6o;-;t;#cbd42f;#629700;#a7b81d;60000;Exotic;Groups follow the seafloor out from the shore.`,
shorecave: `
Yang;S;c;62,26;w;v;6a;-;C;#5d6362;#d5e2e0;#fff;64000;Exotic;Bring it together with Yin.
Bombat;S;c;48,48;r;r;7o;-;J;#259aa6;#8d3c78;#e85aa8;100;Exotic;Explosive. A Cave Shark can't resist one.
Snoutfish;M;c;58,36;r;l;5s;d;Pk;#6f8fdf;#8fb0ea;#efe25a;24500;Exotic;Cleans the mouths of larger fish.
Stankfin;L;c;74,44;f;k;4s;zm;j;#8f9a2c;#7b5a32;#c3c63c;26000;Common;Lurks under the first cave entrance.
Nightfish Sire;L;c;72,52;f;k;5s;-;JF;#6b5085;#9a82af;#a06cc6;180000;Exotic;Big, purple and spiky. Nightfish follow it.
Cavefish;L;c;72,34;r;l;5o;d;C;#d3b683;#93733f;#eed8ab;5200;Common;Pale brown with yellow eyes.
Thresher;L;c;74,42;c;k;5a;s;tF;#cc5b2c;#f5b84c;#9f3e17;24000;Exotic;Dark red-orange and aggressive.
Bonefish;L;c;76,30;f;n;5o;s;C;#afa78e;#988a68;#d9d7d3;84000;Exotic;Always asleep. Only a nearby bomb wakes it.
Cave Shark;H;c;76,34;f;t;3s;z;C;#9b95a8;#766f89;#b6b0c2;800000;Exotic;Hides in its own pocket. Likes a Bombat on the hook.`,
offshore: `
Gallina;S;s;66,38;F;l;10o;-;C;#c9bdbd;#dfa0a0;#dfa0a0;900;Common;Found near the farther Cowfish.
Kingfish;S;s;54,38;F;v;10o;-;C;#e5bf86;#d18b45;#fff8e6;350;Common;Swarms around the Queenfish.
Queenfish;M;s;66,22;w;v;5o;-;C;#efa052;#e8743b;#7a3212;2500;Exotic;Escorted everywhere by Kingfish.
Sibilfin;M;s;74,32;r;l;5o;b;C;#eeb096;#98b7cc;#fbd3c4;18000;Exotic;Fast, and always running from the Turgeon.
Garump;M;s;74,42;f;t;5a;-;J;#c5fb8a;#ef9c4b;#ef9c4b;5000;Exotic;Green and orange, swims in tight schools.
Spallow;M;s;66,38;r;l;6o;z;LF;#6ea4e6;#3f74d0;#f0dc7a;8600;Exotic;Plays with Skitter schools.
Turgeon;L;s;72,40;f;l;4o;m;J;#ec5a5a;#cc4848;#cc4848;12500;Exotic;Large, red and fast. Chases Sibilfin.
Seraph;L;m;74,28;c;t;6s;l;C;#eaea86;#b6b675;#c2c06c;5800;Exotic;Streamlined, and leaps when hooked.
Gawker;M;m;74,42;f;l;8o;-;J;#b2da90;#93c56c;#d6efc0;8400;Exotic;Nearly blind. Waits for food to come close.
Beakfish;M;m;72,40;f;l;6o;-;J;#b29cb9;#86708f;#fff;1200;Common;Turns against the pull of your line.
Leofish;M;m;66,46;r;l;6o;s;C;#a77fb4;#78557f;#c09fd0;6600;Exotic;Dives when hooked.
Lumina;M;d;74,34;f;t;8o;i;gC;#22b4c8;#4b9a72;#2fa866;12000;Exotic;Always glowing blue. Comes up at night.
Bulbfish;S;d;48,48;c;T;9d;D;gC;#94950f;#ccd050;#d6da62;4200;Exotic;Drifts in a long glowing line in the deep.
Anglerfish;L;d;60,42;r;k;10w;s;tyg;#86b9ae;#5f9a92;#5b8c86;25000;Exotic;Its beacon draws in prey.
Ray;L;d;80,30;p;n;5o;d;Y;#79859a;#5b6b80;#7ab6ac;15000;Exotic;Glides just above the seafloor.
Maw;H;d;78,28;f;t;2d;d;C;#b9b1a1;#999684;#e0dccd;350000;Exotic;Hunts the Bulbfish layer. Hook a Bulbfish it is chasing.
Shark;H;d;78,34;c;t;4a;-;t;#8c8a99;#6f717e;#fff;64000;Exotic;Ignores dead bait. Send a live fish.`,
ocean: `
Skitter;S;s;58,42;f;r;8o;-;C;#d1cb6c;#c19136;#c19136;1400;Common;Swarms led by one red alpha.
Red Skitter;S;s;58,42;f;v;8o;-;C;#df8f6c;#cd3030;#cd3030;12000;Exotic;Alpha of the Skitter swarm.
Tangfin;S;s;52,40;r;h;8o;-;P1;#ecd35f;#dfa84b;#dfa84b;3200;Exotic;Swims just under the surface near Skitters.
Grumper;M;s;74,32;c;t;5a;-;J;#e2e2a2;#c2ba79;#fff;800;Common;Territorial, and will not stop lunging.
Bleaper;M;s;70,38;f;r;8o;-;C;#7dccc6;#8feacb;#a4f2d9;6500;Exotic;Comes out at night and steals bait from the air.
Stalker;M;s;68,34;r;l;8o;s;C;#9388cf;#9a8fd4;#cfc8fb;26000;Exotic;Long and striped. Follows your boat.
Sizzer;M;s;72,30;r;r;6o;-;J;#fdd45e;#f09f70;#fff0c0;3800;Exotic;Snaps fishing lines.
Baby Sizzer;S;s;44,44;f;T;9o;-;L;#fdd45e;#f09f70;#fff0c0;8400;Exotic;Stays close to the grown Sizzers.
Catfin;L;s;76,28;f;r;4o;s;eF;#d2a955;#e2be6a;#8b6632;6500;Exotic;Orange stripes, open water.
Tetra;S;m;64,26;r;t;8o;h;C;#e87d79;#efb9b5;#3cc0c8;4800;Exotic;Schools in mid-water.
Tappy;S;m;64,32;r;l;8o;h;C;#f5d92f;#f2e78c;#b266e2;2800;Exotic;A little deeper than the Tetra.
Trillow;S;m;62,32;f;v;8d;l;C;#74b6e8;#8accfb;#5bb2a6;3200;Exotic;Swims in a loose circle.
Sourfish;M;m;74,38;f;l;8o;l;C;#72c8e0;#afe45f;#afe45f;6800;Exotic;Will chase a hook from a long way off.
Georgian;L;m;74,46;f;l;5m;d;LV;#e3b577;#dda065;#f5dcae;11000;Exotic;Orange and white. Swims alone, slowly.
Tiger Shark;H;m;80,32;f;t;3d;s;C;#c6c6c6;#999;#a2a2a2;85000;Exotic;Long, grey and striped.
Koin;L;m;66,44;s;n;6h;b;C;#cbaa3c;#9f8018;#f7eccd;240000;Exotic;Carries a gold coin on its forehead.
Trumble;L;d;74,40;r;l;6s;s;J;#7ba1d6;#5c80b3;#5e82ba;9400;Exotic;Blue stripes, below the Tiger Shark.
Nightfish;M;d;76,26;f;k;6o;D;C;#70508c;#a184b5;#9a6bbb;17500;Exotic;Rises at night and sinks by day.
Stormy;M;d;70,30;f;k;5s;s;C;#b9a764;#f4e056;#9a8947;38000;Exotic;Brown and yellow, just above the seafloor.
Clownfish;S;d;64,42;r;h;7d;S;C;#e4a22e;#d78c1f;#fff;40000;Exotic;Between the deep and mid-ocean.
Felish;L;d;74,30;c;t;5s;s;e;#cdcf9b;#a6a878;#b6b885;12500;Exotic;Cruises just above the seafloor.
Moga;H;d;70,58;r;l;5o;-;L;#939ca8;#b0b9c4;#b4bdc7;180000;Exotic;Shaped like a sunfish. Hates light.
Noctis;H;d;76,30;f;t;4o;h;CV;#a62750;#dd666a;#b39c9f;250000;Exotic;Surfaces at night and drags hooked fish away.`,
basin: `
Puff;S;m;54,54;r;n;10d;-;KL;#d8c65b;#fdf3aa;#fdf3aa;800;Exotic;Stuns what touches it. Swordfish love it.
Bullfish;M;s;78,32;f;v;4s;b;C;#c6c6dc;#a1a0bd;#e4e5f0;1600;Exotic;Follows boat wakes.
Swordfish;H;s;66,24;c;v;5o;s;U;#a8d0fb;#28649f;#2f70b0;180000;Exotic;Needs a Puff on the hook.
Curby;M;m;58,46;r;k;6o;m;J;#76a77b;#4d7f50;#5a8f60;5600;Exotic;Swarms around and investigates other fish.
Bagu;L;s;72,42;r;l;4a;s;J;#7ba565;#9acb84;#577b47;16000;Exotic;Big-headed pair near the reef wall.
Chompy;L;m;60,40;c;h;7a;m;J;#9ba0b0;#566179;#6e788e;10000;Exotic;Release it and a Crayfin follows.
Crayfin;M;m;62,36;w;r;7s;h;C;#5fccd3;#e4df82;#3fa7ae;34500;Common;Trails behind a Chompy.
Conga;L;m;66,46;f;l;6m;s;C;#de8ab7;#b35fae;#eaa9cb;8800;Exotic;Swims in a conga line.
Torby;L;d;70,46;f;l;5o;h;LV;#c4c0c8;#e3dfe4;#d9ab55;100000;Exotic;Only two exist. Catch both and they are gone.
Yin;S;d;62,26;w;k;7a;-;C;#d8e3e1;#656c6c;#fff;64000;Exotic;Bring it together with Yang.
Gorbon;L;d;70,48;f;t;6s;s;C;#8f9c02;#677100;#768200;11000;Exotic;Near Yin, along the wall.
Gupper;L;d;72,50;f;l;6o;-;C;#e05d5d;#f09090;#cf4a4a;16000;Exotic;Plump and cherry pink, under the drop-off.
Sassy;S;d;50,32;w;v;8d;-;C;#5d9b43;#93bd63;#7db053;850;Exotic;Above the pink coral tree.
Spotter;L;d;72,38;r;k;4s;d;C;#e2a02c;#a26d17;#bb7f1c;18200;Exotic;Sponge-like, beside the pink tree.
Skrimp;S;d;60,30;r;n;6d;s;Z;#f39a80;#ec8468;#fbc3b0;100;Common;Teeny shrimp, useful as live bait.
Kernel;M;d;78,42;r;t;7s;s;J;#777751;#555a38;#5b5f3e;3000;Common;Hides on the weedy rocks near the coral tree.`,
reef: `
Pink Kisser;S;s;50,46;r;T;10s;-;L;#ec7ada;#b81fa4;#b81fa4;9800;Exotic;Bright pink with a kissing face.
Garder;S;s;52,42;f;h;8s;-;C;#8d6a4c;#d19660;#d19660;2200;Common;Pale red with a sharp upper fin.
Celad;S;s;46,42;r;T;9d;-;C;#57c96b;#2f9140;#8be39a;13000;Exotic;Round and green.
Inno;S;s;46,38;r;T;10o;-;L;#fff2dc;#efc88e;#f4c93b;12000;Exotic;Pale white and yellow.
Pennyfin;S;s;48,44;f;T;8d;h;C;#cb92ec;#9c68bb;#dcb4f6;11500;Exotic;Purple, on top of the reef wall.
Sea Jeepy;S;s;52,48;f;h;8o;-;L;#d4d4d4;#bcbcbc;#c6c6c6;16500;Exotic;Pale white, on top of the reef wall.
Lionfish;M;s;72,34;r;F;5o;s;C;#d9ab6e;#f0d1a6;#f4ddbd;8700;Exotic;Rests on top of the reef wall.
Yellowjack;M;s;74,28;c;l;5o;s;C;#f6e465;#dfbc3b;#faf0a0;2200;Exotic;Sits still just past the wall.
Tik Tik;L;s;70,44;r;l;6o;-;C;#f1d767;#dfa744;#fbe797;8500;Exotic;Light golden. Flies out of the water.
Blooper;M;s;76,54;r;r;7d;D;J;#6fcbc8;#8fe5df;#8fded9;5000;Exotic;Soft light blue with a frown.
Skiggle;S;m;72,16;p;Q;6d;i;C;#fff7e2;#efca92;#fbc03d;24000;Exotic;White, yellow and wormy.
Dire Trillow;S;m;74,18;f;v;7d;-;C;#2bc0c4;#1683b7;#fff;18000;Exotic;Swims in large circles.
Bo;M;m;66,44;f;l;7s;b;L;#80bfec;#b9f0fd;#a6daf7;160000;Exotic;Blue, near the reef wall.
Blissy;M;m;60,46;F;h;7o;s;C;#bd83e3;#dba0f4;#9b6bbf;12000;Exotic;Purple stripes.
Spinefish;M;m;72,34;f;k;5o;-;j;#e6da4c;#bf9a33;#c9b33d;4500;Exotic;Spiny and yellow.
Luifin;L;m;74,42;f;l;5o;D;C;#fe9dcd;#ec76ae;#ffc3e0;12000;Exotic;Pink. Its partner is Mizifin.
Mizifin;L;m;74,42;f;l;5o;D;C;#bdb0fa;#9f96eb;#d6cefd;12000;Exotic;Blue. Its partner is Luifin.
Hamahed;H;m;80,24;f;t;4a;-;N;#979386;#7a736c;#b0aa9c;150000;Exotic;A large hammerhead in the middle of the reef.
Dragonfish;L;m;74,36;f;k;6a;b;tP1;#e2b01f;#71294a;#f3cb4a;120000;Exotic;Head like a dragon, on the reef's far side.
Angle;S;d;50,48;f;T;9d;D;C;#97652c;#63390f;#fb9322;27000;Exotic;Like a Bulbfish that never lit up.
Purdy;S;d;60,38;r;n;8s;S;C;#d5e6e9;#8cb6bf;#f3fafb;125000;Exotic;Reel slowly, bigger fish want it too.
Hue;S;d;56,46;f;T;9o;-;C;#e957a4;#b8257c;#b8257c;22000;Exotic;Hot pink and purple.
Casper;S;d;34,34;c;M;8o;-;C;#fff;#bdeee8;#2b8f78;80000;Exotic;White and teal boomerang. Follows a lure a long way.
Rana;S;d;58,52;r;k;8d;-;j;#b3d363;#cf9f68;#cfe58c;9000;Exotic;Right above the reef cave hole.
Gnawer;S;d;58,46;c;r;8d;-;j;#d9ec67;#c0ca58;#e9f7a0;6000;Exotic;On the reef floor beside the cave hole.
Wombler;M;d;74,36;f;l;7o;b;J;#f7e05e;#eda233;#fbeda0;18000;Exotic;Yellow and oddly shaped.
Akuma;M;d;76,28;F;k;7n;-;t;#2c2a2a;#aa2b36;#fff;130000;Exotic;Black with bright red fins.
Swaller;L;d;74,50;r;l;5a;b;C;#ff9580;#ec7762;#ffc0b0;16000;Exotic;Pink with a lighter belly.`,
reefcave: `
Jackfish;S;c;44,42;r;k;6s;-;C;#aecfd1;#8db2b6;#9bbec1;12000;Common;Right of the Lemonback caves.
Crystalfish;S;c;48,46;w;R;8d;-;L;#a3f7ea;#79ccd2;#d6fffa;500000;Exotic;Lives in the Crystal cave.
Lemonback;L;c;74,46;f;l;5o;d;C;#f0cb84;#e8c27c;#fbe6b4;34000;Exotic;Has to be lured out of the cracks.
Santu;L;c;66,38;r;l;5o;h;J;#fcab8c;#dc7a4c;#fcd3c4;16000;Exotic;Pale orange-red, like a carp.
Magnalav;H;c;78,50;f;r;4d;z;tF;#734878;#572a5c;#5c3465;820000;Exotic;Large, purple and slithering.`,
dragon: `
Conpas;S;d;56,38;w;t;6o;-;U1;#c0c0c0;#9c9c9c;#a53636;500;Common;Grey with a pointy, shiny nose.
Ghast;M;d;74,36;r;l;5o;-;J;#b3cdca;#e9e5cc;#f4f1dd;30000;Common;Near the seafloor, left of the Silo drop.
Powerfin;M;d;78,24;p;v;6a;i;C;#e3c42c;#c78800;#a88514;120000;Exotic;Yellow and shaped like lightning.
Mamo;L;d;76,40;r;l;3a;b;C;#a8a68a;#85835f;#efecc1;15000;Exotic;Pale brown giant from the den below the Dragon.
Old Cusper;L;m;80,56;s;n;0n;D;W;#eeeabe;#c8c09c;#faf8de;38000;Exotic;Eyeless and pale yellow.
Shaku;H;d;78,38;c;t;4n;z;W;#d5eefa;#b2cfdb;#adc9d6;780000;Exotic;Has a false eye and a pale blue one.
Dragon;H;m;84,30;w;K;6a;-;Dt;#a02424;#c83c34;#f0c878;1500000;Exotic;Bring an egg and a mega hook.`,
empty: `
Swisher;S;c;50,50;f;T;8d;-;C;#c5e4fc;#93bcf0;#dff2ff;9000;Exotic;At the entrance to The Empty.
Phase;S;c;44,40;f;T;9d;D;x;#958fc8;#7272b8;#cfcae6;50000;Exotic;Two see-through halves with blue fins.
Carver;M;c;74,34;f;l;6o;s;C;#b5676a;#d9b67d;#8f2f38;2100;Common;Drop the hook straight down.
Glacier;M;c;72,40;w;h;5d;-;J;#8dc0c2;#93ece9;#a9d7d8;145000;Exotic;Faint blue glow.
Goldfish;M;c;74,34;F;h;4d;l;C;#fcd22d;#dc9c09;#fff0a0;450000;Exotic;Gold and sparkling.
Underfin;M;c;76,28;f;h;3d;s;C;#23201f;#141212;#3a3634;450000;Exotic;Sleek and black, at the very bottom.
Cuddlecanth;L;c;76,34;f;h;4o;D;V;#1d2a50;#3e5580;#2e4272;220000;Exotic;An ancient cousin of the Cuddlefish.`,
silo: `
Chaw;S;s;58,46;f;r;8d;-;j;#9fda63;#86b34f;#c4ec95;500;Common;Small and aggressive.
Babyjaw;S;s;56,48;f;r;9s;m;E;#a9e26b;#9bc364;#fdf07a;24000;Exotic;Follows the Yellowjaw.
Yellowjaw;M;s;70,42;f;r;6s;m;E;#a9e26b;#9bc364;#fdf07a;5000;Exotic;Green, yellow and a bit elderly.
Piercer;L;s;62,56;f;n;6d;-;uL;#c94db3;#a8359a;#ac3a93;80000;Exotic;Round, hot pink, with a horn.
Bitterfish;M;m;76,30;f;t;7d;-;J;#dcc5bd;#cfb0a8;#ecd9d2;3000;Common;Pale pink, like a gulper eel.
Furrow;M;m;74,40;f;l;7d;s;C;#d0c587;#e0d5a6;#e3dab0;12000;Common;Pale yellow, almost brown.
Snuggler;S;m;50,46;w;v;7d;-;C;#b7b8fb;#a298d8;#cfd0ff;1400;Common;Looks a lot like a Cuddlefish.
Josie;L;m;72,46;r;l;6o;h;C;#7a4fae;#5f3f8f;#9a74c6;1000000;Exotic;Purple, in lower mid-water.
Sodafish;M;m;66,34;r;r;6d;-;S;#fcab3d;#fcda58;#e42a28;1500000;Exotic;Carries a soda can.
Blue Cusper;L;m;80,56;s;n;5o;-;W;#bfc4e4;#a5abd0;#fff;12000;Exotic;Pale grey, whale-like and smiling.
Thistle;L;m;58,38;f;F;5o;h;L;#c553b4;#ef86de;#a83f98;140000;Exotic;Hot pink and beaten up.
Goldbeard;M;d;68,44;f;h;8s;m;E;#ebd569;#cbb140;#dcc04c;250000;Exotic;Bright yellow with a big beard.
Tim;S;d;60,34;s;n;4d;-;gC;#f2f2f2;#bdbdbd;#fff;12000;Common;White, glowing and ghostly.
Slimey;M;d;72,40;r;r;7d;l;J;#99cb8e;#aeefab;#b9e2b0;14000;Exotic;Pale teal-green, very deep.
Lamby;M;d;66,40;r;l;7d;h;tg;#f9ef6c;#4acccb;#fbf59c;18000;Exotic;Subtle yellow glow.
Lampis;L;d;74,36;f;l;3d;Do;g;#79d264;#53a745;#f6f58a;250000;Exotic;Ooze with glowing rings.
Geiger;L;d;72,48;r;t;8o;s;gC;#4a6b32;#507d33;#7dff1f;60000;Exotic;Bomb-shaped, right above the Silo door.
Germ;L;d;66,42;w;r;4a;D;J;#f1fb80;#fc4f08;#fc4f08;220000;Exotic;Left of the Silo door.
Noxius;S;d;50,44;f;F;7d;-;L;#76625d;#588b4e;#b98370;400000;Exotic;Brown with green frills on its head.
Zub;M;d;76,34;f;k;7o;zh;m;#407c9b;#1f355c;#76c3c5;50000;Exotic;Blue, with a hat and a yellow Z.
Abyssal;H;d;74,36;F;t;9r;s;J;#a5a44d;#e0c942;#868532;800000;Exotic;Huge, green and segmented.
Mask Fish;H;d;74,46;r;k;4d;-;tyG;#2b2b2b;#1d1d1d;#4a4a4a;999999;Exotic;Its lure looks exactly like Tim.`,
plateau: `
Orwellian;S;d;60,58;f;r;8d;b;C;#b3834e;#36877b;#44998b;70000;Exotic;Round, brown and blue, on the seabed.
Flechette;S;m;78,26;f;v;5o;l;C;#90a0ae;#cc4a48;#6b7c8c;1000;Exotic;Follows the Rogachev.
Rogachev;M;m;70,30;f;k;5a;-;P;#efb23c;#9c5a5a;#d6902a;450000;Exotic;Yellow with purple-tipped fins.
Caval;M;m;76,34;f;k;5d;c;t;#71964a;#9b4a45;#2e5f28;60000;Common;Green with red webbed fins.
Smarty;M;m;78,34;p;l;6d;l;e;#e0ba65;#a8482c;#cd8f2c;120000;Exotic;Under the Cusper pod.
Young Cusper;M;s;80,56;s;n;6o;-;W;#f29ac3;#d970ac;#fff;5000;Exotic;Small, pink, and travels in a pod.
Bramble;M;d;76,46;f;n;6s;s;C;#ea965a;#c96a42;#d1744a;50000;Exotic;Energetic, just before the rocks.
Great Cusper;H;m;80,56;s;t;6o;D;W;#949fcf;#8088b5;#aeb7e0;500000;Exotic;Like a blue whale, with ringed eyes.
Dunkan;H;m;80,30;p;n;3d;h;tq;#78593d;#94704f;#4c3825;1000000;Exotic;Armoured, like a Dunkleosteus.`,
platcave: `
Chrono;S;c;52,38;F;h;7d;h;C;#b7bee9;#605db2;#f6f7ff;240000;Exotic;Pale blue and wispy.
Newk;S;c;64,34;p;v;8d;h;C;#4fb14b;#e561e6;#80c971;420000;Exotic;Colourful, in a hidden pocket.
Spec;S;c;74,20;p;l;7d;h;x;#4d80bf;#355fb0;#a5ccdb;120000;Exotic;Small, clear and blue.
Fumer;S;c;58,46;f;h;6s;D;c;#d05158;#b02a3c;#a5273a;35000;Common;Red, with a crown symbol.
Minute;M;c;78,30;f;n;6d;z;C;#d3eef8;#3d60b5;#79b4d2;24000;Exotic;Like porcelain with blue swirls.
Swooshers;M;c;72,50;f;r;6d;z;C;#8378b9;#7560a3;#9484da;82000;Common;At the bottom of the second cave.
Lumos;M;c;74,24;w;l;6o;h;g;#06d8fc;#3530c4;#35e7ff;140000;Exotic;Very bright.
Buffalo Fish;L;c;76,40;r;r;5o;D;qJ;#53813f;#476f38;#6d4a37;125000;Common;Its horn breaks cave rocks.
Great Carver;L;c;78,42;c;h;4o;s;J;#b55a5c;#d8bb82;#7d2f38;300000;Exotic;A much larger Carver.
Ancient Kingfish;L;c;76,32;f;k;5o;s;ce;#dba768;#c97a2a;#c99255;1000000;Common;Wears a crown.
Paladin;L;c;76,40;r;l;5a;s;C;#51656f;#7b8f98;#83c4b8;160000;Exotic;Strange and grey.
Primitive;L;c;74,42;f;l;4s;d;jV;#de7c51;#b3bd63;#b0573a;220000;Exotic;Orange with tusks.`,
kelp: `
Rodi;S;m;62,34;f;n;9o;s;C;#fc5c38;#ba2817;#d43f27;50000;Exotic;Orange-red, above the kelp.
Lav;S;m;66,28;p;t;6d;-;C;#dc3245;#a4142b;#ee5564;50000;Exotic;Pinkish-red, swims with Rodi.
Rodilav;L;m;70,46;f;v;5d;s;e;#d9343f;#b82a1b;#fc6238;300000;Exotic;Rodi and Lav in one.
Lil Cheesefin;S;d;62,46;f;l;10d;D;C;#fce994;#d9ab58;#d9ab58;12000;Common;Small, round and yellow.
Elder Cheesefin;L;d;78,54;p;l;4s;D;Cv;#fce994;#d9ab58;#d9ab58;32000;Common;Has a mottled green belly.
Boom Puff;S;s;52,52;f;k;6a;h;K;#efb268;#fb5a5c;#f01b24;1600;Exotic;A red puffer that explodes.
Dijon;M;m;78,40;f;t;6o;i;J;#cea16b;#a38456;#a78050;12000;Common;A larger, browner Mustardfish.
Elder Mustardfish;L;d;76,42;f;l;5o;i;J;#dfe57d;#b1bd66;#a9b86a;4500;Common;Lives above the glowing bulbs.
Cuda;M;m;84,22;f;k;4o;s;tP1;#3c8851;#6cb667;#266030;5000;Common;Green, like a barracuda.
Fin;M;s;74,34;F;h;6d;D;P1;#cd55cf;#eb80f0;#9a3eae;14000;Exotic;Purple, like a dolphin.
Bishop;M;m;80,24;p;t;5d;s;P1;#878787;#666;#5a5a5a;60000;Rare;Circles around the Regina.
Regina;L;m;76,40;f;t;4d;cb;C;#912c2a;#d6a332;#e6bd59;700000;Exotic;Red and yellow, guarded by Bishops.
Volteen;M;m;72,28;r;h;5a;l;C;#51a39e;#dfe978;#65cbdf;140000;Exotic;Energetic, and it glows.
Garm;M;d;72,46;f;t;9o;D;J;#fdd580;#97c55c;#fff5c0;35000;Common;Just before the Labyrinth.
Mossy;L;d;76,34;f;t;5d;H;C;#c43c46;#a52a50;#48794a;150000;Exotic;Green and red.
Lindfin;M;d;60,34;w;F;6d;H;C;#8a2857;#c169bf;#8fd691;150000;Exotic;Purple, green and red.
Tart;L;d;76,34;f;k;5o;sb;C;#5d7857;#cb7c4d;#d3b189;56000;Exotic;Green stripes, orange fins, purple head.
Twohead;L;m;72,46;r;l;6o;d;tJ;#c52e34;#eda55c;#951318;100000;Exotic;Large, red, with an underbite and whiskers.
Problematicus;H;m;84,26;c;t;3d;s;J;#63839f;#4a6684;#8ca2b5;990000;Exotic;Enormous, at the far end of the sea.`,
labyrinth: `
Maize;S;c;46,46;s;h;8o;s;C;#c9c9c9;#838383;#8e8e8e;400000;Exotic;Grey stripes.
Remi;S;c;48,46;f;T;5d;s;L;#a08fb8;#452f68;#47326a;52000;Common;Swims in a line of three.
Feen;S;c;72,34;f;l;6d;s;C;#d4203f;#ec870f;#9d1440;80000;Common;Colourful cave fish.
Centy;S;c;60,44;f;F;5m;-;C;#aaa0d2;#716cb2;#7468b8;50000;Common;Helmet head and a mohawk fin.
Thermo;S;c;60,44;r;T;8d;S;gC;#c5373d;#fb6717;#fcc92c;40000;Exotic;Glows, with vents along its sides.
Flash;M;c;66,14;f;v;5s;b;U;#506aa8;#3a5488;#a5b6ea;450000;Common;A small ancestor of the Swordfish.
Mudback;M;c;76,38;r;k;7s;d;P1;#96784b;#ab9368;#6f5632;70000;Common;Brown and spiny.
Magmer;L;c;74,40;c;n;3d;D;gJe;#983d40;#fc810a;#742b2f;600000;Exotic;Superheated, above the lava vents.
Chook;L;c;76,46;f;h;3d;D;J;#413d38;#2b2421;#5a554f;100000;Common;Dumpy and brown-grey.
Yellow Carp;L;c;74,38;f;l;7o;zh;C;#f9e2cc;#f2ac18;#2b2b2b;320000;Common;Yellow, black and white schools.
Bombig;L;c;78,54;s;l;3o;D;J;#285a70;#6a3c70;#1f425f;320000;Exotic;A very large Bombat.`
};
const FISH = Object.entries(FISH_SRC).flatMap(([region, t]) => t.trim().split('\n').map(l => {
  const [name, size, depth, box, tail, dorsal, eye, pat, ex, c1, c2, c3, value, rarity, note] = l.split(';'), [L, H] = box.split(',').map(Number);
  return { name, region, size, depth, L, H, tail, dorsal, eye, pat, ex, c1, c2, c3, value: +value, rarity, note };
}));
