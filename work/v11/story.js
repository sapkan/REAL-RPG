// Target order and choice indexes persist in saves.
const beats=[
 {
  "id": "Granden",
  "title": "Find Randios",
  "goal": "Ask Granden which way the wagon went",
  "lines": [
   [
    "Granden",
    "Randios was in that wagon, wasn’t she? She used to take in the milk at the kitchen door."
   ],
   [
    "Rowan",
    "They won’t tell me where they’re taking her. Which way did they go?"
   ],
   [
    "Granden",
    "Southwest, down Milkweed Road. Nearly ran me off it. One of the guards dropped a map when he swerved."
   ],
   [
    "Rowan",
    "Do you still have it?"
   ],
   [
    "Granden",
    "Under the big jug in my cart. I had to leave it by the road when the wheel broke. Go on, take it."
   ]
  ],
  "note": "The wagon went southwest. Granden found a guard’s map and put it under the jug in his broken cart on Milkweed Road."
 },
 {
  "id": "cart",
  "title": "The Broken Wheel",
  "goal": "Search Granden’s milk cart",
  "lines": [
   [
    "Narrator",
    "You lift the jug. Half a map sticks to the bottom. In the spilled milk lies a brass tag."
   ],
   [
    "Rowan",
    "Dobby. I put this on her collar myself. She must have followed Randios."
   ],
   [
    "Narrator",
    "A trail of white pawprints leads southeast. A few scraps of wet paper cling to the grass."
   ]
  ],
  "note": "I found half the map and Dobby’s collar tag. Her tracks lead southeast to the ford."
 },
 {
  "id": "Dobby",
  "title": "At the Ford",
  "goal": "Drive the hounds away from Dobby",
  "lines": [
   [
    "Narrator",
    "Dobby has the missing half of the map pinned under one great paw. There’s blood in her fur."
   ],
   [
    "Rowan",
    "Easy, girl. You know me. We used to wait outside the pantry together."
   ],
   [
    "Dobby",
    "You used to shut the door."
   ],
   [
    "Rowan",
    "Aye. And Randios always let you in. I need that map to find her."
   ],
   [
    "Narrator",
    "Dobby lifts her paw. The ink is wet. Across the river, the sails of a mill turn slowly."
   ],
   [
    "Dobby",
    "Try the mill press. If you need supplies later, come see me."
   ]
  ],
  "choices": [
   [
    "What’s in a G, anyway?",
    "If I told you, you’d eat them."
   ],
   [
    "Let me bind that paw.",
    "Loose, mind. There. That’ll do."
   ],
   [
    "Shall I sit with you a while?",
    "Just till the shaking stops."
   ]
  ],
  "note": "Dobby gave me the other half of the map. I can dry it in the press at Willowbrook mill, across the river. She offered to trade with me."
 },
 {
  "id": "mill",
  "title": "The Mill at Willowbrook",
  "goal": "Dry the map in the mill press",
  "lines": [
   [
    "Narrator",
    "You press both halves between sheets of dry linen. The red line runs through Willowbrook square. Beyond the square the ink has washed away."
   ],
   [
    "Rowan",
    "There’s a little dog drawn by the butcher’s stall. Bilbo! The butcher brings him up to the castle every market day."
   ],
   [
    "Rowan",
    "If the wagon went through there, he’ll know her scent."
   ]
  ],
  "note": "The trail on the map ends at Willowbrook square. I’ll look for Bilbo by the butcher’s stall. He knows Randios."
 },
 {
  "id": "Bilbo",
  "title": "An Old Friend",
  "goal": "Find Bilbo in Willowbrook square",
  "lines": [
   [
    "Bilbo",
    "Rowan! Look what I found!"
   ],
   [
    "Narrator",
    "He lays a floury apron across your boots. There’s a patch on the pocket where Randios caught it on a nail."
   ],
   [
    "Rowan",
    "Where did you get this, Bilbo?"
   ],
   [
    "Bilbo",
    "By the forge. A girl dropped it out of a wagon. I ran after her, but the horses were too fast."
   ],
   [
    "Rowan",
    "You did well. I’d have lost her here without you."
   ],
   [
    "Bilbo",
    "I can show you where Izzy works. And if you want to hold on to my collar, I don’t mind."
   ]
  ],
  "note": "Bilbo found Randios’s apron by the forge. Izzy may have seen the wagon. Bilbo will travel with me on safe roads."
 },
 {
  "id": "Izzy",
  "title": "The Smith’s Letter",
  "goal": "Ask Izzy about the prison wagon",
  "lines": [
   [
    "Izzy",
    "If you’ve come for the horseshoes, you’ll have to tell me whose horse. I’ve never seen you before."
   ],
   [
    "Rowan",
    "I’m looking for a friend. She dropped this apron from a prison wagon."
   ],
   [
    "Izzy",
    "The girl who called out to the dog? Aye. I had to mend a lock on that wagon. She asked me where they were going."
   ],
   [
    "Rowan",
    "What did you tell her?"
   ],
   [
    "Izzy",
    "I couldn’t tell her. The order only said where to meet them. There was more in hidden ink. I saw it when I held my blue glass over the page."
   ],
   [
    "Izzy",
    "I hid both under the bellows. The guards are still picking my forge apart. Get them out and the letter’s yours."
   ]
  ],
  "note": "Izzy mended the wagon lock. She hid the order and a blue lens under the bellows. I’ll have to get past the guards."
 },
 {
  "id": "forge",
  "title": "Between the Lines",
  "goal": "Find the letter under the bellows",
  "lines": [
   [
    "Narrator",
    "Through the blue lens you can make out a second message between the lines."
   ],
   [
    "Rowan",
    "“Forty-one prisoners sold. Payment witnessed by Sprinks, clerk of Briarwood.”"
   ],
   [
    "Rowan",
    "Sold? Then someone paid to have her taken. I need to speak to this clerk."
   ]
  ],
  "note": "The letter records the sale of forty-one prisoners. Sprinks witnessed the payment. His camp is southeast of the forge, on the road to Briarwood."
 },
 {
  "id": "Sprinks",
  "title": "A Reluctant Witness",
  "goal": "Ask Sprinks who bought the prisoners",
  "lines": [
   [
    "Sprinks",
    "Shut the flap, will you? Every time it lifts I think it’s a guard."
   ],
   [
    "Rowan",
    "I found your name on a bill of sale. Who bought the people in that wagon?"
   ],
   [
    "Sprinks",
    "I only counted the money. I swear I never saw what was in the wagon till the girl put her hand through the bars."
   ],
   [
    "Sprinks",
    "I pinched the deed. The buyer’s seal is on it. There’s a chest up the road, east of here."
   ],
   [
    "Rowan",
    "How do I open it?"
   ],
   [
    "Sprinks",
    "Cards. The devil’s own invention. Father fitted the lock and now I can’t get at my own papers without risking my soul."
   ]
  ],
  "choices": [
   [
    "I’ll risk mine. What’s the trick?",
    "There’s a rhyme on the lid. Lay the cards out as you read it."
   ],
   [
    "Was the girl hurt?",
    "She had a cut on her hand. She made me promise I’d keep the deed safe. Follow the rhyme on the lid."
   ],
   [
    "Why keep a lock like that?",
    "It was the last thing Father made. I can’t bring myself to change it. He carved the instructions into the lid."
   ]
  ],
  "note": "Sprinks stole the deed. I’ll find it in his chest east of camp. The rhyme on the lid tells me how to open it."
 },
 {
  "id": "cards",
  "title": "The Clerk’s Chest",
  "goal": "Open the chest on the forest road",
  "lines": [
   [
    "Narrator",
    "Three cards lie face down on the lid. Beneath each one, the wood has been worn smooth by a thumb."
   ]
  ],
  "note": "The Warden of Cinder Quarry bought the prisoners. His courier, Cokie, brought the payment. I’ll look for him east of the chest."
 },
 {
  "id": "Cokie",
  "title": "The Courier",
  "goal": "Ask Cokie about Cinder Quarry",
  "lines": [
   [
    "Cokie",
    "Oh là. Put that deed away. I’m off the Warden’s payroll, and I’d like to stay that way."
   ],
   [
    "Rowan",
    "Was Randios alive when you left the quarry?"
   ],
   [
    "Cokie",
    "Mais oui. She was singing over the guards to keep the others calm. Here, look what that pig paid me to carry."
   ],
   [
    "Narrator",
    "He tips out a bag of letters. Each bears a black ribbon. The first announces the death of Randios."
   ],
   [
    "Cokie",
    "He told the bell keeper to flood the lower cells at sundown. Those letters say they’re dead already. That’s how you know a man’s in a hurry."
   ],
   [
    "Rowan",
    "Is there a way to get word to her?"
   ],
   [
    "Cokie",
    "Try Nodles at the parish kitchen. Randios hid a message in an empty bowl and I brought it to him. A free delivery, even. Don’t tell my clients."
   ]
  ],
  "note": "The Warden plans to flood the cells at sundown. Randios got a message out to Nodles, the parish cook east of here."
 },
 {
  "id": "Nodles",
  "title": "The Wooden Bowl",
  "goal": "Ask Nodles for Randios’s message",
  "lines": [
   [
    "Nodles",
    "Well, if it isn’t my old kitchen thief. Still carrying that little knife you stole from me?"
   ],
   [
    "Rowan",
    "I was twelve. You said I could keep it."
   ],
   [
    "Nodles",
    "And you said you’d keep it sharp. Hand it over."
   ],
   [
    "Narrator",
    "As he works the blade over a stone, he slides a bowl across the table. A little door is scratched into the rim."
   ],
   [
    "Rowan",
    "That’s our mark. Randios and I used to draw it on each other’s hands."
   ],
   [
    "Nodles",
    "She asked me to give you this. Her bowl and yours were cut from the same bough of the wishing tree."
   ],
   [
    "Nodles",
    "Dip the rim in the old well and speak into it. She can hear you through hers, even down in the quarry."
   ]
  ],
  "note": "Randios sent me a bowl marked with our childhood sign. At the wishing well I can speak to her through its twin."
 },
 {
  "id": "well",
  "title": "A Voice in the Well",
  "goal": "Dip the bowl in the wishing well",
  "lines": [
   [
    "Narrator",
    "The rim touches the water. Two knocks sound against the wood. You tap twice in answer."
   ],
   [
    "Rowan",
    "Randios? It’s me. Are you hurt?"
   ],
   [
    "Randios",
    "Say that again. The name you called me."
   ],
   [
    "Rowan",
    "Randios. What’s wrong?"
   ],
   [
    "Randios",
    "He made us stand in a line. As he wrote each name in his book, the person beside him forgot it. I thought I could hold on to mine."
   ],
   [
    "Rowan",
    "I’ll remember it for you. Listen, they’re going to flood the cells. Can you get out?"
   ],
   [
    "Randios",
    "The doors are locked. Find Mystery, the black cat with white paws. She carries your mother’s silver needle. I’ve seen her open a lock with it."
   ],
   [
    "Rowan",
    "The king’s assassin? Why would she help us?"
   ],
   [
    "Randios",
    "The Warden pays her to hunt runaways. Tell her he’s already declared us dead."
   ],
   [
    "Narrator",
    "The water goes still. On the bank, Dobby stands up. She’s followed you all the way from the ford."
   ],
   [
    "Dobby",
    "You kept looking for her. I’ll watch your back."
   ]
  ],
  "note": "The Warden’s ledger steals names. Mystery carries Mother’s silver needle, which can unlock the cells. I’ll show her the death notice. Dobby has joined me."
 },
 {
  "id": "Mystery",
  "title": "The King’s Assassin",
  "goal": "Ask Mystery for the silver needle",
  "lines": [
   [
    "Narrator",
    "The black cat steps back as you approach. One white paw slips beneath her cloak."
   ],
   [
    "Mystery",
    "Stop there. Who sent you?"
   ],
   [
    "Rowan",
    "A prisoner at Cinder Quarry. The Warden’s already sent out the death notices."
   ],
   [
    "Narrator",
    "She reads the letter twice. Then she tears a strip of parchment from her belt."
   ],
   [
    "Mystery",
    "One gold coin for every escaped prisoner I bring him. And here’s the part in fine ink. No payment for the dead."
   ],
   [
    "Rowan",
    "I need my mother’s silver needle to open those cells."
   ],
   [
    "Mystery",
    "I knew a woman who used that needle. She hid me from the king’s hounds once. What did she call you?"
   ],
   [
    "Rowan",
    "Rowan."
   ],
   [
    "Narrator",
    "The cat flinches. Her paw comes out from under the cloak, holding a long silver needle."
   ],
   [
    "Mystery",
    "Take it. Your mother hid a map of the quarry under the loose stone at the foot of her grave. Look for a roll of green wool."
   ]
  ],
  "choices": [
   [
    "Why did you flinch when I said my name?",
    "I’ve heard your voice in my sleep. I liked it better when I could wake up."
   ],
   [
    "I’ll see you get the needle back.",
    "Keep it. Your mother would have wanted you to have it."
   ],
   [
    "Will the Warden know you helped me?",
    "He’ll know when he finds his contract nailed to his door."
   ]
  ],
  "note": "Mystery gave me Mother’s needle. She told me to look under the loose stone at the foot of Mother’s grave in the parish churchyard."
 },
 {
  "id": "grave",
  "title": "The Loose Stone",
  "goal": "Look for the map at Mother’s grave",
  "lines": [
   [
    "Narrator",
    "Under the stone lies a roll of green wool. Inside are a map, a strip of felt and a letter addressed to Ada at Reedwater."
   ],
   [
    "Rowan",
    "That’s Mother’s hand. She even drew the little footbridge."
   ],
   [
    "Rowan",
    "“For anyone bringing prisoners out. Go to Ada for beds, Fen for the crossing and Kit for the bells. Take the felt.”"
   ]
  ],
  "note": "Mother left directions for rescuing prisoners. First I need to deliver her letter to Ada at the camp across Reedwater Bridge."
 },
 {
  "id": "lantern",
  "title": "A Bed for the Night",
  "goal": "Give Mother’s letter to Ada",
  "lines": [
   [
    "Ada",
    "Set that pot down if you’re staying to eat. If you’re after a bed, you’ll have to share."
   ],
   [
    "Rowan",
    "I’ve a letter for you. My mother left it with a map of Cinder Quarry."
   ],
   [
    "Ada",
    "I know this hand. She used to smuggle people out through the old quarry drains. How many are you bringing?"
   ],
   [
    "Rowan",
    "Forty-one, if I can get to them."
   ],
   [
    "Ada",
    "Then we’ll sleep on the floor. Fen keeps the ferry west of camp. I can light a lantern for you before you go. Its warmth will give you strength."
   ]
  ],
  "choices": [
   [
    "Please light one.",
    "There. You’ll feel it in your chest first."
   ],
   [
    "I’d sooner go unseen.",
    "As you wish. I’ll keep the kettle on."
   ],
   [
    "Hang it low so the children can find the door.",
    "That’s a good thought. You’ll feel its warmth just the same."
   ]
  ],
  "note": "Mother helped prisoners escape. Ada has room for everyone. Fen knows the crossing west of camp."
 },
 {
  "id": "ferry",
  "title": "The Drowned Road",
  "goal": "Ask Fen for a safe crossing",
  "lines": [
   [
    "Fen",
    "Never seen you on this bank before. You’ll be wanting the ferry, I suppose?"
   ],
   [
    "Rowan",
    "I’m looking for Kit. Ada said you’d know the way."
   ],
   [
    "Fen",
    "Follow the reeds west. There’s a stone road under the water. If you feel mud between your toes, you’ve gone too far."
   ],
   [
    "Fen",
    "Take a marsh charm for the walk. It’ll mend a wound as you go. I ask a warm memory in return."
   ],
   [
    "Rowan",
    "What do you do with the memories?"
   ],
   [
    "Fen",
    "Put them under my children’s blankets. You’ve no idea how cold it gets out here."
   ]
  ],
  "choices": [
   [
    "Give him a morning by the kitchen fire.",
    "Fresh bread. Haven’t smelled that in years. Here’s your charm."
   ],
   [
    "I’d like to keep mine.",
    "Fair enough. Mind the reeds."
   ],
   [
    "Give him an afternoon in the hayloft.",
    "Sun on the rafters. The little ones will sleep sound tonight. Take the charm."
   ]
  ],
  "note": "Fen told me to follow the reeds west along a submerged road to Kit’s camp."
 },
 {
  "id": "rebel",
  "title": "The Bell Keeper",
  "goal": "Ask Kit how to stop the flood",
  "lines": [
   [
    "Kit",
    "Hands where I can see them. Who put you on this road?"
   ],
   [
    "Rowan",
    "Ada and Fen. I’ve come to stop the Warden flooding the cells. My mother left this for you."
   ],
   [
    "Kit",
    "That strip of felt came off my best cloak. I taught your mother how to jam the sluice bells. Now it’s your turn."
   ],
   [
    "Kit",
    "Ring the high bell, then the low, then the middle. That lifts the cover. Stuff the felt under the clapper before it strikes again."
   ],
   [
    "Rowan",
    "And that shuts off the water?"
   ],
   [
    "Kit",
    "Aye. You’ll have to be quick. I can tie a charm round your wrist to lighten your feet. Give me a promise you’ve broken."
   ]
  ],
  "choices": [
   [
    "I swore I’d never leave Thornwall.",
    "The knot took. Give it a tug. There, you’ll move easier now."
   ],
   [
    "I’ll take my chances without it.",
    "Then keep your sleeves clear of the ropes."
   ],
   [
    "I promised Randios I’d be home by supper.",
    "That’ll do. Hold still while I tie it."
   ]
  ],
  "note": "Kit taught me how to stop the flood. Ring high, low, middle, then wedge the felt under the clapper."
 },
 {
  "id": "bell",
  "title": "Before the Last Bell",
  "goal": "Silence the sluice bells",
  "lines": [
   [
    "Narrator",
    "The first bell swings. A gate lifts below you and water pours into the shaft."
   ],
   [
    "Rowan",
    "High, low, middle. Then the felt."
   ]
  ],
  "note": "The sluice is shut. I can use Mother’s needle on the cell lock west of the bells."
 },
 {
  "id": "jail",
  "title": "The Chalk Line",
  "goal": "Unlock the cells and find Randios",
  "lines": [
   [
    "Narrator",
    "A prisoner crawls towards the door. Randios catches him by the shoulders and pulls him back across a line of chalk."
   ],
   [
    "Rowan",
    "Randios! The water’s stopped. We can leave."
   ],
   [
    "Randios",
    "Watch his chest. He couldn’t draw a breath on your side of that line."
   ],
   [
    "Rowan",
    "What’s keeping you here?"
   ],
   [
    "Randios",
    "The chain around the Warden’s neck. When he fastened it, every one of us felt it tighten. Break it, please."
   ]
  ],
  "note": "The cells are open. The prisoners still can’t cross the chalk line. Randios asked me to break the Warden’s chain."
 },
 {
  "id": "Warden",
  "title": "The Warden’s Chain",
  "goal": "Defeat the Warden and break his chain",
  "lines": [
   [
    "Narrator",
    "The last link snaps. From the cells comes a great cheer. The Warden is still breathing."
   ],
   [
    "Warden",
    "Forty-two I paid for. Forty-one they brought me. And here you are at last."
   ],
   [
    "Rowan",
    "You paid for me?"
   ],
   [
    "Warden",
    "Check the first page of my ledger. Your name was there until that damned captain banished you."
   ],
   [
    "Rowan",
    "What difference would that make?"
   ],
   [
    "Warden",
    "The king can only sell his own subjects. Step outside those gates an exile, and you’re a free man."
   ],
   [
    "Narrator",
    "His hand falls away from a key at his belt. Behind him, you spot the iron clasp of a book."
   ]
  ],
  "note": "The Warden paid for me too. He says banishment put me beyond the king’s reach. I’ll check his ledger for proof."
 },
 {
  "id": "ledger",
  "title": "The King’s Roll",
  "goal": "Open the ledger and read the hidden ink",
  "lines": [
   [
    "Narrator",
    "Through Izzy’s lens you see your name crossed out. In the margin is a note in the captain’s hand."
   ],
   [
    "Rowan",
    "“I owed your mother a life. Exile was the only way I could save yours.”"
   ],
   [
    "Narrator",
    "Behind the note are forty-one names. The instructions for releasing them are written inside the cover."
   ],
   [
    "Rowan",
    "“To restore one name, record a memory you share. To release them all, press the book to the royal seal.”"
   ],
   [
    "Rowan",
    "The seal’s on the castle gate. But I can give Randios her name back right here."
   ]
  ],
  "note": "The captain banished me to save my life. I can restore Randios’s name with a shared memory. The royal seal at Thornwall will release the others."
 },
 {
  "id": "Randios",
  "title": "Say It Again",
  "goal": "Help Randios remember her name",
  "lines": [
   [
    "Rowan",
    "We were six. You drew a little door on my palm. Two knocks and you’d come let me out of the pantry."
   ],
   [
    "Randios",
    "You knocked every night for a week. I had to steal the kitchen key."
   ],
   [
    "Narrator",
    "You draw the door in the margin. The ink lifts from the page and runs into her palm."
   ],
   [
    "Randios",
    "Randios. My name’s Randios."
   ],
   [
    "Narrator",
    "Dobby nudges her wrist. Randios kneels and buries her face in the thick black fur."
   ],
   [
    "Randios",
    "I’ll light the waystone back to Thornwall. When the seal frees the other names, how shall we get them to their owners?"
   ]
  ],
  "choices": [
   [
    "Seal each name in a letter.",
    "I’ll fold them. I know everyone’s laundry mark by now."
   ],
   [
    "I’ll hold each page until its owner asks.",
    "Keep them dry. Here, take my oilcloth."
   ],
   [
    "Read each name in private.",
    "I’ll need a quiet room. And you at the door to see nobody listens."
   ]
  ],
  "note": "Randios remembers her name. We can take the waystone to Thornwall and press the ledger to the royal seal outside the gate."
 },
 {
  "id": "mother",
  "title": "Two Knocks",
  "goal": "Press the ledger to the gate seal",
  "lines": [
   [
    "Narrator",
    "You press the ledger against the royal seal. Forty names rise from the book in wet ink. Randios catches each on a clean sheet."
   ],
   [
    "Randios",
    "That’s the last of them. You can let go now."
   ],
   [
    "Narrator",
    "Two knocks on the gate. A black cat sits beside your boot. She lays a parchment over the seal."
   ],
   [
    "Mystery",
    "The god who gave me this said the name would appear when the book was empty. Read it."
   ],
   [
    "Rowan",
    "“Guard the secret of Rowan’s name. Never let the Crown learn what sleeps within it.”"
   ],
   [
    "Mystery",
    "You. All these years, it was you."
   ],
   [
    "Rowan",
    "What did he make you do?"
   ],
   [
    "Mystery",
    "Every winter he took one memory of my sister. Last year I wrote down the colour of her eyes before he could take that too."
   ],
   [
    "Rowan",
    "What colour were they?"
   ],
   [
    "Mystery",
    "Grey. I know six women with grey eyes. I couldn’t tell you which of them she is."
   ],
   [
    "Narrator",
    "She folds the parchment along the same two creases."
   ],
   [
    "Mystery",
    "You can remember a game you played when you were six. I can’t remember my sister’s face."
   ],
   [
    "Mystery",
    "I hate you, Rowan. Don’t follow me."
   ]
  ],
  "note": "All forty-one prisoners have their names back. Mystery learned whose secret the god made her keep. What could be hidden in my name?"
 }
];
const epilogues=[
 "At supper Randios passes out forty sealed letters. A mason saves his for the morning. He wants his daughter to be the first to say his name.",
 "On Milkweed Road a mason asks for his page. He reads his name twice, practising for his daughter. You tuck the other thirty-nine pages inside your coat.",
 "Randios takes the little room behind the kitchen. You stand guard. The first man out is a mason, weeping with laughter. “I’ve spent six years teaching my daughter to spell it wrong.”"
];
