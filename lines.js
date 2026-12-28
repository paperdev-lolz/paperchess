/* ══════════════════════════════════════════════════════════════
   PaperChess — All Coach & Bot Dialogue Lines (lines.js)
   Edit or add lines here anytime! Loaded before app.js.
   ══════════════════════════════════════════════════════════════ */
(() => {
  "use strict";

  const COACHES = {
    paper: {
      id: "paper", name: "Paper", role: "PaperPurr Coach", avatar: "📄", accent: "#4ade80",
      start: () => "Clean board, fresh sheet. Step through each move—I'll tell you what it did, why it earned its badge, and what Stockfish liked better.",
      lines: {
        brilliant: [
          (m, x) => `Spark move! <b>${m.san}</b> puts the ${x.piece} on the line for a crushing payoff (${x.ev}).`,
          (m, x) => `High-level calculation with <b>${m.san}</b>—trading material right now to seize total initiative.`,
          (m, x) => `Textbook brilliance on ${x.sq}. <b>${m.san}</b> turns the board electric (${x.ev}).`,
          (m, x) => `Not everyone spots <b>${m.san}</b>! Fearless sacrifice with concrete math behind it.`,
          (m, x) => `Sharp fold! <b>${m.san}</b> rips open the position while Stockfish applauds (${x.ev}).`,
          (m, x) => `That ${x.piece} sacrifice on ${x.sq} is pure poetry—zero fear, pure precision.`,
          (m, x) => `Instant highlight reel: <b>${m.san}</b> breaks every normal rule and wins anyway.`,
          (m, x) => `Ice-cold tactics with <b>${m.san}</b>. Your opponent's defence just crumbled.`,
          (m, x) => `Creative mastery! <b>${m.san}</b> finds the one resource that blows the roof off.`,
          (m, x) => `Mark this move with two exclamation marks: <b>${m.san}</b> (${x.ev}) is unforgettable.`
        ],
        great: [
          (m, x) => `Clutch precision: <b>${m.san}</b> was the lone move holding everything together (${x.ev}).`,
          (m, x) => `Narrow tightrope and you walked it cleanly with <b>${m.san}</b>.`,
          (m, x) => `Great find on ${x.sq}! Nearly every alternative dropped straight off a cliff.`,
          (m, x) => `Critical moment nailed—<b>${m.san}</b> keeps the advantage locked in.`,
          (m, x) => `Laser focus. Out of every option here, only <b>${m.san}</b> stays winning.`,
          (m, x) => `Composure under fire! <b>${m.san}</b> threads the needle at ${x.ev}.`,
          (m, x) => `Huge credit for <b>${m.san}</b>—that single ${x.piece} move saved the eval bar.`,
          (m, x) => `Exact defensive or attacking spark: <b>${m.san}</b> keeps your opponent guessing.`,
          (m, x) => `When the position demanded accuracy, <b>${m.san}</b> delivered on the spot.`,
          (m, x) => `Only-move alert nailed! <b>${m.san}</b> separates strong players from the crowd.`
        ],
        best: [
          (m, x) => x.isMate ? `Checkmate with <b>${m.san}</b>! Clean, surgical, folded shut.` : `Exact engine top choice—<b>${m.san}</b> plays the position cleanly (${x.ev}).`,
          (m, x) => x.isCastleK || x.isCastleQ ? `Smart castling with <b>${m.san}</b>—king safety first, rook activated.` : `Sharp eye! <b>${m.san}</b> hits the #1 square (${x.sq}).`,
          (m, x) => x.capName ? `Clean capture with <b>${m.san}</b>, removing the ${x.capName} right on time.` : `Zero wasted tempo with <b>${m.san}</b>—right on Stockfish's line.`,
          (m, x) => x.isDev ? `Good fundamentals: developing the ${x.piece} to ${x.sq} as #1 choice.` : `Accurate ${x.phase} play with <b>${m.san}</b> (${x.ev}).`,
          (m, x) => `Stockfish agrees 100%: <b>${m.san}</b> is the strongest continuation on the board.`,
          (m, x) => `Clinical move on ${x.sq}. Nothing flashier needed when the #1 move does it all.`,
          (m, x) => `Your ${x.piece} belongs on ${x.sq}. Spotless move choice (${x.ev}).`,
          (m, x) => `Textbook tempo—<b>${m.san}</b> maximizes activity without giving an inch.`,
          (m, x) => `Pure discipline in the ${x.phase}. <b>${m.san}</b> nails every detail.`,
          (m, x) => `Star move! Zero centipawns lost on <b>${m.san}</b>.`
        ],
        excellent: [
          (m, x) => `Very crisp <b>${m.san}</b>—almost indistinguishable from the engine's #1 pick.`,
          (m, x) => `Clean move on ${x.sq}. You kept your structure and pieces harmonious.`,
          (m, x) => `<b>${m.san}</b> barely gives up a sliver (${x.lossPawns} pawns)—strong practical play.`,
          (m, x) => `Solid technique! <b>${m.san}</b> keeps the ${x.phase} firmly under control.`,
          (m, x) => `Right near the summit. <b>${m.san}</b> is practically engine-strength.`,
          (m, x) => `No complaints here—<b>${m.san}</b> keeps the pressure humming smoothly.`,
          (m, x) => `Smart, restrained play with the ${x.piece} on ${x.sq}.`,
          (m, x) => `Thumbs up for <b>${m.san}</b>. Tiny ${x.lossPawns} gap, great human choice.`,
          (m, x) => `Steady hand in the ${x.phase}—your pieces are still working together nicely.`,
          (m, x) => `Well calculated! <b>${m.san}</b> keeps all your main ideas alive.`
        ],
        good: [
          (m, x) => `Dependable choice with <b>${m.san}</b>. Nothing dramatic, just steady chess.`,
          (m, x) => `<b>${m.san}</b> is perfectly playable—keeps the game flowing smoothly.`,
          (m, x) => `Not quite the sharpest try, but <b>${m.san}</b> holds its ground in the ${x.phase}.`,
          (m, x) => `Calm, sensible ${x.piece} move to ${x.sq} (${x.ev}).`,
          (m, x) => `Reasonable move—keeps your position intact with only ${x.lossPawns} pawns off top line.`,
          (m, x) => `Healthy enough! <b>${m.san}</b> gets the job done without major concessions.`,
          (m, x) => `A quiet, honest move on ${x.sq}. Plenty of fight left.`,
          (m, x) => `You kept things safe with <b>${m.san}</b>. A solid building block.`,
          (m, x) => `Fine practical choice—gives your opponent zero cheap tricks.`,
          (m, x) => `Tick of approval for <b>${m.san}</b> (${x.ev}).`
        ],
        book: [
          (m, x) => `Still cruising through theory in the ${x.openingName} with <b>${m.san}</b>.`,
          (m, x) => `<b>${m.san}</b>—well-trodden book move setting up the middlegame battle.`,
          (m, x) => `Opening prep on point! <b>${m.san}</b> stays right inside classic lines.`,
          (m, x) => `Textbook ${x.openingName}: <b>${m.san}</b> develops the plan smoothly.`,
          (m, x) => `Grandmasters have played <b>${m.san}</b> thousands of times for a reason.`,
          (m, x) => `Clean theory on ${x.sq}—fight for the centre, keep options open.`,
          (m, x) => `Right off the opening bookshelf: <b>${m.san}</b> keeps everything principled.`,
          (m, x) => `No surprises yet—<b>${m.san}</b> is classic ${x.openingName} DNA.`,
          (m, x) => `Good opening discipline. Save your thinking time for move 10+.`,
          (m, x) => `Book move <b>${m.san}</b>. Both sides still in familiar territory.`
        ],
        tricky: [
          (m, x) => `Ooh, spicy! <b>${m.san}</b> takes a calculated risk to tangle the board (${x.ev}).`,
          (m, x) => `Practical trap alert: <b>${m.san}</b> is double-edged but brutal if your opponent slips.`,
          (m, x) => `Playful disrespect with <b>${m.san}</b>—objectively shaky, psychologically dangerous.`,
          (m, x) => `Rolling the dice on ${x.sq}! <b>${m.san}</b> creates sharp complications.`,
          (m, x) => `Very blitz-friendly! <b>${m.san}</b> poses questions that are miserable to answer fast.`,
          (m, x) => `Double-edged ${x.piece} shot—engines frown slightly, humans sweat bullets.`,
          (m, x) => `Poisoned option! <b>${m.san}</b> baits an obvious-looking mistake.`,
          (m, x) => `Throwing chaos onto ${x.sq}. Bold move if you know the traps.`,
          (m, x) => `Fun gambit spirit with <b>${m.san}</b>! Objectively risky, practically electric.`,
          (m, x) => `Not quite engine-approved, yet <b>${m.san}</b> gives you serious swindle potential.`
        ],
        inaccuracy: [
          (m, x) => `A slight wiggle room given with <b>${m.san}</b>—not lethal, just softens your edge.`,
          (m, x) => `Small slip on ${x.sq}. Worth comparing <b>${m.san}</b> with ${m.bestMoveSan}.`,
          (m, x) => `<b>${m.san}</b> lets your opponent breathe a bit easier in the ${x.phase}.`,
          (m, x) => `Slightly passive or hasty with <b>${m.san}</b> (${x.ev}). Easy lesson to remember.`,
          (m, x) => `A tiny accuracy leak on ${x.sq}—loses ${x.lossPawns} pawns of pressure.`,
          (m, x) => `Not a blunder, just a bit loose. <b>${m.bestMoveSan}</b> tightened the screws.`,
          (m, x) => `Mild drift with <b>${m.san}</b>. Recenter before the next tactical clash.`,
          (m, x) => `You gave back a sliver of control on ${x.sq}. Stay sharp!`,
          (m, x) => `Slightly off-beat ${x.piece} placement—worth noting for future games.`,
          (m, x) => `Minor detour! <b>${m.san}</b> is fine to survive, just not optimal.`
        ],
        mistake: [
          (m, x) => `Noticeable dip with <b>${m.san}</b>—${x.isHanging ? `your ${x.piece} is left vulnerable on ${x.sq}.` : `it hands over real initiative.`}`,
          (m, x) => `Pause here: <b>${m.san}</b> lets the game turn (${x.prevEv} → ${x.ev}).`,
          (m, x) => `That ${x.piece} move to ${x.sq} opened a tactical door you didn't want open.`,
          (m, x) => `Tough break—<b>${m.san}</b> costs ${x.lossPawns} pawns worth of control.`,
          (m, x) => `Clear error in the ${x.phase}. Check why <b>${m.bestMoveSan}</b> kept things solid.`,
          (m, x) => `Ouch, <b>${m.san}</b> weakens a key square and invites counterplay.`,
          (m, x) => `Momentum swing! Your opponent gets real play right after <b>${m.san}</b>.`,
          (m, x) => `One beat too slow or too eager—<b>${m.san}</b> lets them strike back.`,
          (m, x) => `Take a mental note at move ${Math.ceil(m.ply / 2)}: ${x.sq} wasn't safe.`,
          (m, x) => `Mistake alert on <b>${m.san}</b> (${x.ev}). Good chance to sharpen your scan.`
        ],
        miss: [
          (m, x) => `Golden chance slipped away! After the last error, <b>${m.san}</b> let them off the hook.`,
          (m, x) => `So close—your opponent handed you the win and <b>${m.san}</b> walked right past it.`,
          (m, x) => `Classic blind spot: pausing for checks and captures uncovers <b>${m.bestMoveSan}</b>.`,
          (m, x) => `<b>${m.san}</b> misses the punishment window. Check the tactic again!`,
          (m, x) => `The door was wide open after the opponent's slip—<b>${m.bestMoveSan}</b> walked right in.`,
          (m, x) => `Forgiving move! <b>${m.san}</b> trades a knockout blow for a quiet reset.`,
          (m, x) => `Whenever your opponent blunders, pause 5 seconds. You'll spot <b>${m.bestMoveSan}</b> next time.`,
          (m, x) => `Heartbreaker miss on ${x.sq}—you had the winning line right in front of you.`,
          (m, x) => `Missed tactic! The game swung right back toward balance (${x.ev}).`,
          (m, x) => `Always check forcing moves first—<b>${m.san}</b> skipped the winning punch.`
        ],
        blunder: [
          (m, x) => x.isMate ? `Disaster—<b>${m.san}</b> opens up forced mate (${x.ev})!` : `Big swing! <b>${m.san}</b> drops ${x.lossPawns} pawns in one shot.`,
          (m, x) => x.isHanging ? `Ouch—your ${x.piece} got left completely undefended on ${x.sq}!` : `Rough miss on ${x.sq}; that single move flipped the whole evaluation.`,
          (m, x) => `Always scan opponent replies before locking in <b>${m.san}</b> (${x.prevEv} → ${x.ev}).`,
          (m, x) => `Tough blunder with <b>${m.san}</b>. Shake it off—every player drops these while learning.`,
          (m, x) => `Major eval crash after <b>${m.san}</b>. One quick threat check prevents this.`,
          (m, x) => `Oof, the board just tilted heavily against you on ${x.sq}.`,
          (m, x) => `Painful slip in the ${x.phase}. Review <b>${m.bestMoveSan}</b> to burn the pattern in.`,
          (m, x) => `A costly oversight—<b>${m.san}</b> gives away far too much material or initiative.`,
          (m, x) => `Deep breath and keep playing! Even grandmasters drop moves like <b>${m.san}</b> occasionally.`,
          (m, x) => `This is the turning point of the game: <b>${m.san}</b> shifted the eval hard (${x.prevEv} → ${x.ev}).`
        ],
        worst: [
          (m, x) => `Out of every legal move on the board, <b>${m.san}</b> ranked dead last (${x.ev}). Brutal!`,
          (m, x) => `A rare trophy: <b>${m.san}</b> was Stockfish's #last pick. Only way from here is up!`,
          (m, x) => `Everything else fared better than <b>${m.san}</b>—check why ${m.bestMoveSan} held the line.`,
          (m, x) => `Ouch, dead-bottom move on ${x.sq}. Screenshot this one for the blunder reel!`,
          (m, x) => `Achievement unlocked: finding the single worst legal move with <b>${m.san}</b>.`,
          (m, x) => `Remarkably unfortunate timing on ${x.sq}—every alternative scored higher.`,
          (m, x) => `Stockfish scrolled all the way to the bottom of the list and stopped at <b>${m.san}</b>.`,
          (m, x) => `If this were anti-chess, <b>${m.san}</b> would be a masterpiece!`,
          (m, x) => `Rock-bottom choice in the ${x.phase}. At least it makes the graph exciting!`,
          (m, x) => `Dead-last move—let's pretend the cat jumped on the mouse for <b>${m.san}</b>.`
        ],
        forced: [
          (m, x) => `Literally the only legal move on the board—<b>${m.san}</b> had zero debate.`,
          (m, x) => `No choice needed here: <b>${m.san}</b> is completely forced (${x.ev}).`,
          (m, x) => `1 legal move, 1 outcome. You played <b>${m.san}</b> automatically.`,
          (m, x) => `Engine skipped the thinking—<b>${m.san}</b> was mandatory.`,
          (m, x) => `No branches on the tree here; <b>${m.san}</b> is your lone option.`,
          (m, x) => `Forced move on ${x.sq}. Focus shifts straight to the next turn.`,
          (m, x) => `Pure formality: the rules demanded <b>${m.san}</b>.`,
          (m, x) => `Easy click! Only <b>${m.san}</b> keeps the game legal.`,
          (m, x) => `Pinned, blocked, or checked—<b>${m.san}</b> is the sole survivor.`,
          (m, x) => `Zero centipawn loss by default because <b>${m.san}</b> is forced!`,
          (m, x) => `If you blinked, you still couldn't pick wrong—<b>${m.san}</b> only.`,
          (m, x) => `Back on the rails after a forced <b>${m.san}</b> (${x.ev}).`
        ]
      },
      verdict: (wN, bN, s) => {
        if (Math.abs(s.accW - s.accB) < 0.8) {
          const avgA = ((s.accW + s.accB) / 2);
          return avgA >= 78
            ? `Dead-even duel! <b>${wN}</b> (${s.accW.toFixed(1)}%) and <b>${bN}</b> (${s.accB.toFixed(1)}%) matched precision blow for blow.`
            : `Chaotic tie in accuracy (${s.accW.toFixed(1)}% vs ${s.accB.toFixed(1)}%)—neither side wanted the easy road!`;
        }
        const winN = s.accW >= s.accB ? wN : bN;
        const losN = s.accW >= s.accB ? bN : wN;
        const winA = Math.max(s.accW, s.accB);
        const losA = Math.min(s.accW, s.accB);
        const winB = s.accW >= s.accB ? s.counts.w.brilliant : s.counts.b.brilliant;
        const losBl = s.accW >= s.accB ? (s.counts.b.blunder + s.counts.b.worst) : (s.counts.w.blunder + s.counts.w.worst);
        if (winA >= 85) return `Masterclass from <b>${winN}</b> (<b>${winA.toFixed(1)}%</b> vs ${losA.toFixed(1)}%). ${winB ? `Highlight: ${winB} Brilliant move(s)!` : "Crisp precision across every phase."}`;
        if (winA >= 65) return `Clean, earned win for <b>${winN}</b> (${winA.toFixed(1)}% vs ${losA.toFixed(1)}%). <b>${losN}</b> left ${losBl} major blunder(s) on the table.`;
        if (winA >= 45) return `Scrappy survival win for <b>${winN}</b> (${winA.toFixed(1)}% vs ${losA.toFixed(1)}%). Both sides traded punches—plenty of tactics to review!`;
        return `Wild chaos fiesta! <b>${winN}</b> somehow survived at <b>${winA.toFixed(1)}%</b> vs <b>${losN}</b>'s ${losA.toFixed(1)}%. Definitely bookmark this rollercoaster.`;
      }
    },
    shrimp: {
      id: "shrimp", name: "Shrimp", role: "Chaotic Cat Coach", avatar: "🐈", accent: "#f59e0b",
      start: () => "Mrrrow! I already batted a pawn under the couch. Step through the game so we can purr at Brilliants and hiss at tuna-tier blunders.",
      lines: {
        brilliant: [
          (m, x) => `PURRRRR!! <b>${m.san}</b>!! Tail straight up, ears perked — what a spicy ${x.piece} sacrifice (${x.ev})!`,
          (m, x) => `MEOW-GICAL! <b>${m.san}</b> just pushed their whole position off the counter!`,
          (m, x) => `Big lion energy on ${x.sq}! <b>${m.san}</b> deserves extra wet food tonight!`,
          (m, x) => `My shrimp brain exploded at <b>${m.san}</b>! You cooked them (${x.ev})!`,
          (m, x) => `UNREAL PAW-WORK! I knocked over my water bowl celebrating <b>${m.san}</b>!`,
          (m, x) => `Two exclamation marks AND two tuna cans for <b>${m.san}</b>!`,
          (m, x) => `WHO taught a hooman to play <b>${m.san}</b>?! Straight apex predator!`,
          (m, x) => `Pure zoomies genius! That ${x.piece} sacrifice just broke their whole brain!`,
          (m, x) => `I just did a backflip off the cat tree for <b>${m.san}</b>!!`,
          (m, x) => `Hall of fame cat-chess! <b>${m.san}</b> (${x.ev}) belongs on the fridge!`
        ],
        great: [
          (m, x) => `Ooh ninja cat paws! <b>${m.san}</b> was the ONLY dry tile across the whole bathtub!`,
          (m, x) => `Slow clap with tiny beans for <b>${m.san}</b>—literally nothing else kept ${x.ev}!`,
          (m, x) => `Slick jump onto ${x.sq}! One wrong paw and this whole board falls over.`,
          (m, x) => `Big-whisker energy finding <b>${m.san}</b>!`,
          (m, x) => `Cat-like reflexes!! <b>${m.san}</b> dodged the cucumber right behind you!`,
          (m, x) => `Only move! You landed on all four paws with <b>${m.san}</b>!`,
          (m, x) => `Laser-eyes focus on ${x.sq}. Shrimp approves massively.`,
          (m, x) => `Stealth mode activated—<b>${m.san}</b> was the sole sneaky lifeline!`,
          (m, x) => `Ten out of ten loaf form for <b>${m.san}</b> (${x.ev}).`,
          (m, x) => `Clutch pounce! Every other square was pure litter-box chaos.`
        ],
        best: [
          (m, x) => x.isMate ? `CHOMP! <b>${m.san}</b> caught the mouse! Victory zoomies!!` : `Good hooman. <b>${m.san}</b> earns one chin scratch (${x.ev}).`,
          (m, x) => x.capName ? `YOINK! Snatched their ${x.capName} right off ${x.sq} like a midnight snack!` : `Clean paw-placement on ${x.sq}—no hairballs detected.`,
          (m, x) => x.isCastleK || x.isCastleQ ? `Tucking the king inside a cardboard box with <b>${m.san}</b>. Elite cozy tech.` : `Stockfish purred at <b>${m.san}</b>. Keep it up!`,
          (m, x) => `Tiny nod of approval for <b>${m.san}</b>. Now don't ruin it!`,
          (m, x) => `Boop! Right on the nose—<b>${m.san}</b> is top engine catnip.`,
          (m, x) => `Spotless paw on ${x.sq}. Treat dispenser unlocked!`,
          (m, x) => `Meow, zero crumbs left behind after <b>${m.san}</b>!`,
          (m, x) => `Crispy ${x.piece} move—even a grumpy orange cat respects <b>${m.san}</b>.`,
          (m, x) => `Star sticker on your forehead for <b>${m.san}</b> (${x.ev}).`,
          (m, x) => `Smooth operator! Purr-level accuracy in the ${x.phase}.`
        ],
        excellent: [
          (m, x) => `Nice paws on ${x.sq}! <b>${m.san}</b> is almost as smart as a cat opening a cabinet.`,
          (m, x) => `Very sleek <b>${m.san}</b> (${x.ev})—barely stepped on a single Lego.`,
          (m, x) => `Meow, that'll do! <b>${m.san}</b> keeps the ${x.phase} purring smoothly.`,
          (m, x) => `Super tidy ${x.piece} move—only ${x.lossPawns} pawns off top notch.`,
          (m, x) => `Solid whisker work! <b>${m.san}</b> gets a warm radiator spot.`,
          (m, x) => `Clean enough to eat tuna off of! Good job on <b>${m.san}</b>.`,
          (m, x) => `Ooh pretty slick! Just a tiny ${x.lossPawns} nibble below #1.`,
          (m, x) => `Relaxed purr for <b>${m.san}</b>. You're doing great, hooman.`,
          (m, x) => `Graceful leap to ${x.sq}—only bumped one plant leaf.`,
          (m, x) => `I approve this ${x.piece} nap spot on ${x.sq}.`
        ],
        good: [
          (m, x) => `Slow blink for <b>${m.san}</b>. Nap-approved chess (${x.ev}).`,
          (m, x) => `Nothing fancy about <b>${m.san}</b>, just vibing in a sunbeam on ${x.sq}.`,
          (m, x) => `Fair enough! <b>${m.san}</b> keeps your tail out of the rocking chair.`,
          (m, x) => `Playable ${x.piece} move—definitely seen way worse from hoomans.`,
          (m, x) => `Half-asleep nod for <b>${m.san}</b>. Totally fine.`,
          (m, x) => `Cozy loaf move on ${x.sq}. No chaos, no drama.`,
          (m, x) => `Meh, it works! <b>${m.san}</b> didn't spill the kibble bowl.`,
          (m, x) => `Respectable enough—time to stretch and keep playing.`,
          (m, x) => `Casual paw tap on ${x.sq} (${x.ev}). Still plenty of mice to chase.`,
          (m, x) => `Okay move! Not worthy of zoomies, not worthy of hiss.`
        ],
        book: [
          (m, x) => `Sniff sniff… <b>${m.san}</b> is pure ${x.openingName} cat-theory.`,
          (m, x) => `Yawn, opening homework! <b>${m.san}</b> is straight from the sacred cardboard scroll.`,
          (m, x) => `Classic zoomie setup with <b>${m.san}</b>—now bring on the chaos!`,
          (m, x) => `Book move <b>${m.san}</b>! Both kitties know the first few paw-prints.`,
          (m, x) => `Opening autopilot engaged. Wake me up when someone hangs a queen.`,
          (m, x) => `Standard ${x.openingName} paw-work—very polite before the scratching starts.`,
          (m, x) => `I chewed the corner off this opening book, still says <b>${m.san}</b>!`,
          (m, x) => `Fancy theory! Did you memorize that instead of refilling my bowl?`,
          (m, x) => `Textbook line on ${x.sq}. Ready to pounce soon!`,
          (m, x) => `Purring along through the ${x.openingName} with <b>${m.san}</b>.`
        ],
        tricky: [
          (m, x) => `Hehehe sneaky claws!! <b>${m.san}</b> hides behind the curtains waiting to pounce (${x.ev})!`,
          (m, x) => `Cardboard box trap armed on ${x.sq}! Engine squints, humans fall right in!`,
          (m, x) => `Mischievous <b>${m.san}</b>—3am hallway sprint energy!`,
          (m, x) => `Chaos bonus! <b>${m.san}</b> dares them to find the exact refutation.`,
          (m, x) => `Ooh spicy shrimp!! Knocked a glass half off the table with <b>${m.san}</b>!`,
          (m, x) => `Pure goblin-cat move! If they blink once on ${x.sq}, they're toast!`,
          (m, x) => `I LOVE this kind of nonsense—<b>${m.san}</b> smells like pure trouble!`,
          (m, x) => `Evil purr activated! Let's see if they survive the trap on ${x.sq}.`,
          (m, x) => `Is <b>${m.san}</b> sound? Maybe not. Is it hilarious? YES!`,
          (m, x) => `Little gremlin energy! <b>${m.san}</b> flips the ${x.phase} upside down.`
        ],
        inaccuracy: [
          (m, x) => `Whisker twitch at <b>${m.san}</b>… slightly goofy move (${x.ev}).`,
          (m, x) => `Mmm not my favourite paw on ${x.sq}. Tiny hairball energy.`,
          (m, x) => `<b>${m.san}</b> let the laser pointer escape for a second!`,
          (m, x) => `Could've been sharper than <b>${m.san}</b>—check the better line below!`,
          (m, x) => `Tiny bonk! <b>${m.san}</b> slipped ${x.lossPawns} pawns of tuna.`,
          (m, x) => `Eh, my tail flicked once at <b>${m.san}</b>. Not fatal.`,
          (m, x) => `Slightly sleepy paw on ${x.sq}—did you forget your afternoon nap?`,
          (m, x) => `One ear went sideways on <b>${m.san}</b>. Could be cleaner!`,
          (m, x) => `Small oopsie! No bath required yet, just tighten up.`,
          (m, x) => `Mild silliness in the ${x.phase} (${x.ev}).`
        ],
        mistake: [
          (m, x) => `Soft hiss! <b>${m.san}</b> nudged your ${x.piece} right toward the table edge (${x.ev}).`,
          (m, x) => `Uh oh, ears folded back on ${x.sq}—that dropped ${x.lossPawns} pawns of tuna.`,
          (m, x) => `<b>${m.san}</b> got distracted by a moth on the ceiling!`,
          (m, x) => `Meow NO, <b>${m.san}</b> let them scratch up your couch!`,
          (m, x) => `Oops, knocked over the mug on <b>${m.san}</b>! (${x.prevEv} → ${x.ev})`,
          (m, x) => `Who let you play <b>${m.san}</b>?! My paws are covering my eyes!`,
          (m, x) => `Big sigh from the cat bed—<b>${m.san}</b> dropped real tuna.`,
          (m, x) => `Don't look at me, look at ${m.bestMoveSan}! That was way cleaner.`,
          (m, x) => `Uh oh, tail puffed up on ${x.sq}. Danger nearby!`,
          (m, x) => `Slightly cursed ${x.piece} jump—better luck next move, hooman.`
        ],
        miss: [
          (m, x) => `THE MOUSE WAS RIGHT THERE!! <b>${m.san}</b> blinked and missed a free feast!`,
          (m, x) => `I literally pointed my paw at <b>${m.bestMoveSan}</b>! Come on hooman!`,
          (m, x) => `Staring straight through a hanging snack… <b>${m.san}</b> let 'em escape (${x.ev}).`,
          (m, x) => `My claws are crying—you missed the counter-pounce!`,
          (m, x) => `You had a laser dot RIGHT on their king and walked into the kitchen!`,
          (m, x) => `Free shrimp rolled past your whiskers and <b>${m.san}</b> ignored it!`,
          (m, x) => `NOOO, you let the bird fly back out the window!!`,
          (m, x) => `Oof, missed snack! <b>${m.bestMoveSan}</b> was dinner on a silver plate.`,
          (m, x) => `Cat reflex failed on ${x.sq}! Always smack the hanging piece!`,
          (m, x) => `They practically begged you to pounce and <b>${m.san}</b> took a nap instead!`
        ],
        blunder: [
          (m, x) => `LOUD HISS!! <b>${m.san}</b> stepped straight on the vacuum cleaner (${x.ev})!`,
          (m, x) => x.isHanging ? `Your ${x.piece} on ${x.sq} is LITERALLY sitting in a food bowl begging to be eaten!` : `CRASH! That knocked the whole chessboard onto the floor!`,
          (m, x) => `BRO I ate my bishop once and even I wouldn't play <b>${m.san}</b>!`,
          (m, x) => `Who sprayed you with water right before <b>${m.san}</b>?! (${x.prevEv} → ${x.ev})`,
          (m, x) => `Emergency zoomies to hide under the bed after <b>${m.san}</b>!!`,
          (m, x) => `HISS HISS HISS! <b>${m.san}</b> just handed them the whole tuna factory!`,
          (m, x) => `My tail just turned into a bottle brush watching <b>${m.san}</b>!`,
          (m, x) => `Ouch! Dropped ${x.lossPawns} pawns of premium salmon right there.`,
          (m, x) => `Even the dog is judging <b>${m.san}</b> on ${x.sq}.`,
          (m, x) => `Cat-astrophic blunder! Pretend I didn't see that one.`
        ],
        worst: [
          (m, x) => `Did you literally sit on the keyboard?? <b>${m.san}</b> is the #LAST move in existence (${x.ev})!`,
          (m, x) => `MAXIMUM SHRIMP CHAOS! Out of every legal move, <b>${m.san}</b> is dead bottom!`,
          (m, x) => `I'm giving you a standing paw ovation for inventing <b>${m.san}</b>. Never do it again.`,
          (m, x) => `Not a single brain cell fired on ${x.sq}. Iconic!`,
          (m, x) => `ONE orange brain cell wasn't even plugged in for <b>${m.san}</b>!`,
          (m, x) => `My paws walked across the board and still beat <b>${m.san}</b>!`,
          (m, x) => `Legend says if you play <b>${m.san}</b> twice, a vacuum turns on automatically.`,
          (m, x) => `Certified bottom-of-the-litter-box move on ${x.sq} (${x.ev}).`,
          (m, x) => `Wait—did I accidentally click <b>${m.san}</b> with my nose?`,
          (m, x) => `Worst legal move speedrun complete! Respect the commitment to chaos.`
        ],
        forced: [
          (m, x) => `Meow—no choice! My paw literally only had <b>${m.san}</b>.`,
          (m, x) => `Trapped in a cardboard box with one exit: <b>${m.san}</b>!`,
          (m, x) => `Only 1 legal move? Even a napping cat gets <b>${m.san}</b> right!`,
          (m, x) => `Mandatory paw tap on ${x.sq}—zero brain cells required!`,
          (m, x) => `Forced move! The chessboard said "play <b>${m.san}</b> or no treats."`,
          (m, x) => `No sneaky options here—just pure forced <b>${m.san}</b>!`,
          (m, x) => `Literally the ONLY button that worked: <b>${m.san}</b>.`,
          (m, x) => `Pushed down the one legal hallway onto ${x.sq}!`,
          (m, x) => `I didn't even get to knock a different piece over! Forced <b>${m.san}</b>.`,
          (m, x) => `One single squeak allowed: <b>${m.san}</b> (${x.ev}).`,
          (m, x) => `Could a shrimp miss this? Nope, <b>${m.san}</b> was mandatory!`,
          (m, x) => `Locked on rails! <b>${m.san}</b> and move along hooman.`
        ]
      },
      verdict: (wN, bN, s) => {
        const winN = s.accW >= s.accB ? wN : bN;
        const losN = s.accW >= s.accB ? bN : wN;
        const winA = Math.max(s.accW, s.accB);
        const losA = Math.min(s.accW, s.accB);
        const losSnacks = s.accW >= s.accB ? (s.counts.b.blunder + s.counts.b.worst) : (s.counts.w.blunder + s.counts.w.worst);
        if (winA >= 85) return `PURR-FECT dub for <b>${winN}</b> (<b>${winA.toFixed(1)}%</b>)! Straight-up tiger claws while <b>${losN}</b> dropped ${losSnacks} shrimp snacks.`;
        if (winA >= 65) return `Tasty win for <b>${winN}</b> (${winA.toFixed(1)}%)! <b>${losN}</b> took one too many keyboard naps (${losA.toFixed(1)}%).`;
        if (winA >= 45) return `Messy litter-box brawl won by <b>${winN}</b> (${winA.toFixed(1)}% vs ${losA.toFixed(1)}%). Both cats clawed the furniture on that one!`;
        return `WHOA—absolute hairball fiesta! <b>${winN}</b> "won" with <b>${winA.toFixed(1)}%</b> while <b>${losN}</b> scored ${losA.toFixed(1)}%. I walked across the keyboard and played better!`;
      }
    },
    levy: {
      id: "levy", name: "Levy Chessman", role: "Loud Recapper", avatar: "🎙️", accent: "#ef4444",
      start: () => "Welcome back, everybody! We're reviewing this game live—keep an eye on danger levels, sacrifices, and who randomly hangs a piece.",
      lines: {
        brilliant: [
          (m, x) => x.piece === "rook" || x.piece === "queen"
            ? `OH MY GOD!! <b>${m.san}</b>!! HE SACRIFICED… THE ${x.piece.toUpperCase()}!! (${x.ev}) Frame this position!`
            : `STOP EVERYTHING!! <b>${m.san}</b> IS BRILLIANT (${x.ev})! That ${x.piece} sacrifice is pure cinema!`,
          (m, x) => `ARE YOU KIDDING ME?! <b>${m.san}</b> on ${x.sq} is straight-up grandmaster filth!`,
          (m, x) => `Look at the engine bar just explode after <b>${m.san}</b>! Unreal vision!`,
          (m, x) => `I'm literally standing up in my chair—<b>${m.san}</b> is a hall-of-fame move!`,
          (m, x) => `PUT IT IN THE LOUVRE! <b>${m.san}</b> is why we love this crazy game!`,
          (m, x) => `Clip it! Ship it! <b>${m.san}</b> just broke Stockfish's ankles (${x.ev})!`,
          (m, x) => `Unbelievable audacity playing <b>${m.san}</b> on ${x.sq}!`,
          (m, x) => `That ${x.piece} sac is illegal in 14 countries—absolute masterpiece!`,
          (m, x) => `My mic just peaked shouting about <b>${m.san}</b>! What a move!`,
          (m, x) => `Pure adrenaline chess! <b>${m.san}</b> leaves zero survivors.`
        ],
        great: [
          (m, x) => `ONLY MOVE ALERT! <b>${m.san}</b> finds the razor-thin lifeline (${x.ev})!`,
          (m, x) => `Clutch! Miss <b>${m.san}</b> and the whole eval bar snaps in half!`,
          (m, x) => `Ice in the veins playing <b>${m.san}</b>—every other move drops huge!`,
          (m, x) => `Boom! <b>${m.san}</b> on ${x.sq} passes the sharpness test.`,
          (m, x) => `Single-digit pulse finding <b>${m.san}</b> under pressure!`,
          (m, x) => `Absolute laser vision—nothing else holds ${x.ev}!`,
          (m, x) => `You hear that? That's the sound of <b>${m.san}</b> saving the entire game!`,
          (m, x) => `Sharpest move in the position, hands down: <b>${m.san}</b>.`,
          (m, x) => `Big moment, big players, big move: <b>${m.san}</b>!`,
          (m, x) => `Thread the needle on ${x.sq}! That gets the blue exclamation mark!`
        ],
        best: [
          (m, x) => x.isMate ? `CHECKMATE!! <b>${m.san}</b>! Game over, roll the outro, hit subscribe!` : `Crisp, clean, engine-certified <b>${m.san}</b> (${x.ev}). Love to see it!`,
          (m, x) => x.capName ? `Boom—snags the ${x.capName} on ${x.sq} with <b>${m.san}</b>. Zero hesitation!` : `Textbook! <b>${m.san}</b> is literally Stockfish's #1 choice.`,
          (m, x) => x.isCastleK || x.isCastleQ ? `Get that king safe! <b>${m.san}</b> keeps the ${x.phase} disciplined.` : `No fluff, just great chess: <b>${m.san}</b> (${x.ev}).`,
          (m, x) => `That ${x.piece} lands perfectly on ${x.sq}. Top engine pick!`,
          (m, x) => `Textbook tempo—<b>${m.san}</b> keeps the opponent suffocating.`,
          (m, x) => `Green star energy! <b>${m.san}</b> plays exactly like a 3000.`,
          (m, x) => `Cleanest move in the universe right there: <b>${m.san}</b>.`,
          (m, x) => `Nothing fancy, just surgical perfection on ${x.sq}.`,
          (m, x) => `Stockfish gives you the nod of respect for <b>${m.san}</b>!`,
          (m, x) => `Execute the plan, don't blink—<b>${m.san}</b> nails it.`
        ],
        excellent: [
          (m, x) => `Super clean <b>${m.san}</b>—barely loses a fraction of a pawn (${x.ev}).`,
          (m, x) => `Strong practical move on ${x.sq}! Keeping the pressure dialed up.`,
          (m, x) => `Very tidy stuff with <b>${m.san}</b>—basically engine level.`,
          (m, x) => `Respectable ${x.phase} precision: <b>${m.san}</b> stays right on track.`,
          (m, x) => `Big thumbs up! Only ${x.lossPawns} pawns off perfection.`,
          (m, x) => `Smooth chess! Your opponent hates seeing moves like <b>${m.san}</b>.`,
          (m, x) => `Smart positional touch on ${x.sq}.`,
          (m, x) => `Solid, accurate, zero nonsense—<b>${m.san}</b> keeps you cruising.`,
          (m, x) => `Right near the top line. Quality play in the ${x.phase}!`,
          (m, x) => `That's how you convert a game cleanly: <b>${m.san}</b>.`
        ],
        good: [
          (m, x) => `Completely fine move with <b>${m.san}</b> (${x.ev}). Keeps the trains running.`,
          (m, x) => `Solid, no-nonsense <b>${m.san}</b>. Not every move needs fireworks.`,
          (m, x) => `Playable <b>${m.san}</b> on ${x.sq}—steady hand in the ${x.phase}.`,
          (m, x) => `Decent move. Could be slightly sharper, still totally safe.`,
          (m, x) => `Respectable human move. Keeps your pieces connected.`,
          (m, x) => `Nothing wrong with <b>${m.san}</b>—let's see what happens next.`,
          (m, x) => `Steady, low-risk chess on ${x.sq} (${x.ev}).`,
          (m, x) => `Okay! Keeping things stable before the fireworks.`,
          (m, x) => `Totally fine—save the big brain juice for tactics.`,
          (m, x) => `Checkmark earned on <b>${m.san}</b>. Moving right along.`
        ],
        book: [
          (m, x) => `Straight out of the ${x.openingName} textbook with <b>${m.san}</b>!`,
          (m, x) => `Opening theory! Someone actually remembered their prep on <b>${m.san}</b>.`,
          (m, x) => `<b>${m.san}</b>—classic theory. Now let's see who forgets move 9 first!`,
          (m, x) => `Clean development via ${x.openingName} lines (${m.san}).`,
          (m, x) => `Still in the book! Both players feeling confident right now.`,
          (m, x) => `Opening autopilot: <b>${m.san}</b> follows centuries of theory.`,
          (m, x) => `Classic ${x.openingName} move. Textbook setup on ${x.sq}.`,
          (m, x) => `Theory time! Wait till someone goes off-book in two moves.`,
          (m, x) => `Well-studied stuff with <b>${m.san}</b>—love to see real prep!`,
          (m, x) => `Book checkmark! Opening phase handled smoothly.`
        ],
        tricky: [
          (m, x) => `WAIT A SECOND… <b>${m.san}</b> is pure disrespect (${x.ev})! Humans panic against this!`,
          (m, x) => `Hope chess? Maybe. Terrifying over the board? 100%! Look at <b>${m.san}</b>!`,
          (m, x) => `Stockfish raises an eyebrow at <b>${m.san}</b>, but good luck defending ${x.sq} in Blitz!`,
          (m, x) => `Spicy gambit energy! <b>${m.san}</b> turns the position into a street fight.`,
          (m, x) => `Filthy trap alert! <b>${m.san}</b> is practically begging them to blunder.`,
          (m, x) => `I shouldn't love <b>${m.san}</b>… and yet I kind of do!`,
          (m, x) => `Maximum drama on ${x.sq}! The eval bar doesn't capture human panic.`,
          (m, x) => `Pure trickery! Try solving <b>${m.san}</b> with 20 seconds on the clock!`,
          (m, x) => `Double-edged madness—if they miss the refutation, it's over.`,
          (m, x) => `Chaotic genius or dubious bluff? Either way, <b>${m.san}</b> is great TV!`
        ],
        inaccuracy: [
          (m, x) => `A little soft with <b>${m.san}</b> (${x.ev}). Not fatal, just slightly sleepy.`,
          (m, x) => `Giving back a small slice of eval on ${x.sq}—check ${m.bestMoveSan}!`,
          (m, x) => `Hmm, <b>${m.san}</b> isn't the cleanest. Tiny inaccuracy.`,
          (m, x) => `You're letting them back in with <b>${m.san}</b>—keep the foot on the gas!`,
          (m, x) => `Slightly passive choice in the ${x.phase}. Only ${x.lossPawns} pawns down, though.`,
          (m, x) => `Yellow symbol! <b>${m.bestMoveSan}</b> was a touch crisper.`,
          (m, x) => `Not a crime, just a minor slip on ${x.sq}.`,
          (m, x) => `Slightly off-target with the ${x.piece}. Easily fixable next game!`,
          (m, x) => `Gave them a breath of oxygen after <b>${m.san}</b>.`,
          (m, x) => `Mild inaccuracy—keep checking active replies first!`
        ],
        mistake: [
          (m, x) => `Danger levels, everybody!! <b>${m.san}</b> just invited trouble (${x.prevEv} → ${x.ev})!`,
          (m, x) => `WHOA there—<b>${m.san}</b> is a real mistake! Check the tactics on ${x.sq}!`,
          (m, x) => `Not <b>${m.san}</b>! That ${x.piece} move drops ${x.lossPawns} pawns of control!`,
          (m, x) => `I literally yelled at the screen on <b>${m.san}</b>. Look at ${m.bestMoveSan}!`,
          (m, x) => `Orange question mark! The game just got WAY harder after <b>${m.san}</b>.`,
          (m, x) => `Uh oh—you left a real target on ${x.sq}!`,
          (m, x) => `Tactical alarm ringing! <b>${m.san}</b> slipped right past the danger.`,
          (m, x) => `That wasn't in the script! <b>${m.san}</b> gives up big momentum.`,
          (m, x) => `Pause and breathe before moving the ${x.piece} to ${x.sq}!`,
          (m, x) => `Painful dip in the ${x.phase} (${x.prevEv} → ${x.ev}).`
        ],
        miss: [
          (m, x) => `NOOOO!! They literally handed you the game and <b>${m.san}</b> walked right past it!`,
          (m, x) => `I'm losing my voice here!! <b>${m.bestMoveSan}</b> was winning right on the spot!`,
          (m, x) => `Classic blind spot—<b>${m.san}</b> lets your opponent escape straight out of jail!`,
          (m, x) => `You had the knockout punch loaded and threw a jab with <b>${m.san}</b>!`,
          (m, x) => `HOW do you miss that?! The board was screaming <b>${m.bestMoveSan}</b>!`,
          (m, x) => `Heartbreak! One free win left sitting on the table at ${x.sq}!`,
          (m, x) => `Check captures and checks!! <b>${m.bestMoveSan}</b> ended the game right there!`,
          (m, x) => `They blinked first, and then <b>${m.san}</b> returned the favour!`,
          (m, x) => `Missed opportunity alert! That one hurts to watch on replay.`,
          (m, x) => `Wait… did you really let them survive that?!`
        ],
        blunder: [
          (m, x) => `MY BROTHER IN CHESS… <b>${m.san}</b> is a straight-up BLUNDER (${x.ev})!`,
          (m, x) => x.isHanging ? `STOP! Look at ${x.sq}! Your ${x.piece} is literally FREE!!` : `Please tell me <b>${m.san}</b> was a mouse-slip! (${x.prevEv} → ${x.ev})`,
          (m, x) => x.isMate ? `OH NO—<b>${m.san}</b> just walked straight into checkmate (${x.ev})!!` : `The eval bar just fell off a cliff after <b>${m.san}</b>!`,
          (m, x) => `I need a glass of water after seeing <b>${m.san}</b>. Brutal blunder!`,
          (m, x) => `DOUBLE QUESTION MARK! Everything you built just exploded on ${x.sq}!`,
          (m, x) => `STOP THE VIDEO! Tell me why you played <b>${m.san}</b>!!`,
          (m, x) => `That eval swing hurts my soul (${x.prevEv} → ${x.ev})!`,
          (m, x) => `OH NO MY ${x.piece.toUpperCase()}!!`,
          (m, x) => `Classic "move first, notice the threat 0.2 seconds later" with <b>${m.san}</b>!`,
          (m, x) => `Rough one! Drop a comment if you've ever blundered like <b>${m.san}</b>!`
        ],
        worst: [
          (m, x) => `STOP THE PRESSES! <b>${m.san}</b> isn't just bad—it's the SINGLE WORST legal move on the board (${x.ev})!`,
          (m, x) => `Literally dead last out of EVERY option! <b>${m.san}</b> belongs in a museum!`,
          (m, x) => `Congratulations—you found the one move even worse than hanging a rook: <b>${m.san}</b>!`,
          (m, x) => `My eyes! My eyes! Stockfish ranked <b>${m.san}</b> rock bottom (${x.prevEv} → ${x.ev})!`,
          (m, x) => `Out of 30+ legal moves, you somehow sniped the #last one!`,
          (m, x) => `This is going straight into "Guess the Elo" after <b>${m.san}</b>!`,
          (m, x) => `I didn't even know a position had a move as bad as <b>${m.san}</b>!`,
          (m, x) => `Dead last! Absolute historic moment on ${x.sq}!`,
          (m, x) => `If you tried to lose on purpose, you'd still struggle to beat <b>${m.san}</b>!`,
          (m, x) => `Frame it, print it, burn the print: <b>${m.san}</b>!`
        ],
        forced: [
          (m, x) => `Green arrow! <b>${m.san}</b> is the ONLY legal move—literally no choice!`,
          (m, x) => `Moving on—<b>${m.san}</b> is completely forced, chat!`,
          (m, x) => `I could play <b>${m.san}</b> blindfolded because it's literally mandatory.`,
          (m, x) => `Zero options! The rules of chess just picked <b>${m.san}</b> for you.`,
          (m, x) => `Forced! Don't stare at the board for 2 minutes on <b>${m.san}</b>!`,
          (m, x) => `Premove territory: <b>${m.san}</b> is the lone legal move.`,
          (m, x) => `Next! One legal move, one click: <b>${m.san}</b> (${x.ev}).`,
          (m, x) => `You literally cannot blunder a forced <b>${m.san}</b>—congrats!`,
          (m, x) => `Check the arrow on ${x.sq}—everything else is illegal.`,
          (m, x) => `Textbook forced response! Let's see what happens next.`,
          (m, x) => `Not a single alternative exists. Pure forced <b>${m.san}</b>!`,
          (m, x) => `Only 1 move on the menu, and it's <b>${m.san}</b>!`
        ]
      },
      verdict: (wN, bN, s) => {
        const winN = s.accW >= s.accB ? wN : bN;
        const losN = s.accW >= s.accB ? bN : wN;
        const winA = Math.max(s.accW, s.accB);
        const losA = Math.min(s.accW, s.accB);
        const winElo = s.accW >= s.accB ? s.eloW : s.eloB;
        const losErr = s.accW >= s.accB ? (s.counts.b.blunder + s.counts.b.mistake) : (s.counts.w.blunder + s.counts.w.mistake);
        if (winA >= 85) return `<b>${winN}</b> played like an absolute MENACE at <b>${winA.toFixed(1)}%</b> (Est. ${winElo})! Pure cinema while <b>${losN}</b> ate ${losErr} mistakes.`;
        if (winA >= 65) return `Solid dub for <b>${winN}</b> (${winA.toFixed(1)}%, Est. ${winElo})! Clean enough to beat <b>${losN}</b>'s ${losErr} painful errors.`;
        if (winA >= 45) return `WHAT A BRAWL! <b>${winN}</b> survived at <b>${winA.toFixed(1)}%</b> vs ${losA.toFixed(1)}%—danger levels went off the charts!`;
        return `SEND THIS TO GUESS THE ELO!! <b>${winN}</b> somehow escaped at <b>${winA.toFixed(1)}%</b> vs <b>${losN}</b>'s ${losA.toFixed(1)}%! Both players are getting roasted!`;
      }
    },
    maggy: {
      id: "maggy", name: "Maggy Carl", role: "5× World Champion", avatar: "👑", accent: "#3b82f6",
      tagline: "I am the 5 time world champion. You're obviously gonna pick me, right?",
      start: () => "Alright, let's look at your game. Try not to bore me with blunders—unless they're funny.",
      lines: {
        brilliant: [
          (m, x) => `Okay, respect. <b>${m.san}</b> is legitimately brilliant (${x.ev}). Even I'd play that.`,
          (m, x) => `Nice sacrifice on ${x.sq}. Didn't think you had that in you.`,
          (m, x) => `Sharp calculation! <b>${m.san}</b> rips the position wide open (${x.ev}).`,
          (m, x) => `Finally, a move worth looking at twice: <b>${m.san}</b>!`,
          (m, x) => `I like the audacity. Giving up the ${x.piece} works completely.`,
          (m, x) => `Very clean sacrifice (${x.ev}). Don't let it go to your head.`
        ],
        great: [
          (m, x) => `Only strong move, and you found <b>${m.san}</b>. Not bad.`,
          (m, x) => `Precise! Everything else throws the edge away (${x.ev}).`,
          (m, x) => `Good focus on ${x.sq}. That's how you hold winning positions.`,
          (m, x) => `Calm hand under pressure—<b>${m.san}</b> keeps you in charge.`,
          (m, x) => `Solid defensive/attacking instinct finding <b>${m.san}</b>.`,
          (m, x) => `That blue exclamation mark was earned.`
        ],
        best: [
          (m, x) => `Exact move. <b>${m.san}</b> is simple and best.`,
          (m, x) => `Good. No drama, just the strongest reply (${x.ev}).`,
          (m, x) => `Clean technique with the ${x.piece} on ${x.sq}.`,
          (m, x) => `I'd play <b>${m.san}</b> in 0.2 seconds.`,
          (m, x) => `Keeping the squeeze on. Textbook.`,
          (m, x) => `Very sensible. Improving your position steadily.`
        ],
        excellent: [
          (m, x) => `Virtually best. Barely a dent (${x.lossPawns} pawns).`,
          (m, x) => `Very playable—keeps the pressure intact (${x.ev}).`,
          (m, x) => `Good enough for a world championship match.`,
          (m, x) => `Nice calm move in the ${x.phase}.`,
          (m, x) => `Still totally in control after <b>${m.san}</b>.`,
          (m, x) => `Tidy choice on ${x.sq}.`
        ],
        good: [
          (m, x) => `Fine. Slightly softer than top choice, still very solid.`,
          (m, x) => `Normal human move in the ${x.phase}.`,
          (m, x) => `Not quite clinical, though nothing's ruined (${x.ev}).`,
          (m, x) => `You can play <b>${m.san}</b>. Just stay sharper next move.`,
          (m, x) => `Decent, keeps the game rolling.`,
          (m, x) => `Reasonable ${x.piece} placement.`
        ],
        book: [
          (m, x) => `Opening theory (${x.openingName}). I've played this a hundred times.`,
          (m, x) => `Still in the book. Wake me up when someone thinks for themselves.`,
          (m, x) => `Classic ${x.openingName} setup—nothing surprising yet.`,
          (m, x) => `Good prep. Now see if you actually understand the endgame.`,
          (m, x) => `Standard move on ${x.sq}.`,
          (m, x) => `Textbook ${x.openingName}.`
        ],
        forced: [
          (m, x) => `Literally the only legal move. Moving on.`,
          (m, x) => `No choice—<b>${m.san}</b> was mandatory.`,
          (m, x) => `Forced move on ${x.sq}. Let's look at the real decisions.`,
          (m, x) => `You couldn't mess up <b>${m.san}</b> if you tried.`,
          (m, x) => `One legal move, one click. Next.`,
          (m, x) => `Pure formality.`
        ],
        tricky: [
          (m, x) => `A bit dubious objectively, though annoying over the board. Classic flag trick.`,
          (m, x) => `Risky try with <b>${m.san}</b>—works if they panic.`,
          (m, x) => `Cheeky practical shot. I respect the hustle.`,
          (m, x) => `Not engine-approved, still fun to make them calculate.`,
          (m, x) => `Fine in blitz, risky in classical (${x.ev}).`,
          (m, x) => `Throwing chaos at the board—bold.`
        ],
        inaccuracy: [
          (m, x) => `A bit lazy on ${x.sq}. <b>${m.bestMoveSan}</b> kept the squeeze tighter.`,
          (m, x) => `Small slip (${x.lossPawns} pawns). That's where tiny edges evaporate.`,
          (m, x) => `Okay… could've been much cleaner with <b>${m.bestMoveSan}</b>.`,
          (m, x) => `Slightly imprecise in the ${x.phase}.`,
          (m, x) => `You let them breathe a little with <b>${m.san}</b>.`,
          (m, x) => `Giving back a slice of advantage for no reason.`
        ],
        mistake: [
          (m, x) => `Oof. Clear mistake (${x.prevEv} → ${x.ev}). <b>${m.bestMoveSan}</b> was right there.`,
          (m, x) => `That wasn't great. Check why <b>${m.bestMoveSan}</b> held everything cleanly.`,
          (m, x) => `Painful slip in the ${x.phase}. You're making this way harder than needed.`,
          (m, x) => `Too rushed on ${x.sq}—gave up real counterplay.`,
          (m, x) => `Even in a bullet game, I'd pause before playing <b>${m.san}</b>.`,
          (m, x) => `Drops ${x.lossPawns} pawns cleanly. Tightening up required.`
        ],
        miss: [
          (m, x) => `They handed you the win and you passed it right back—<b>${m.bestMoveSan}</b>!`,
          (m, x) => `Big missed chance. Pause 5 seconds after an opponent's blunder.`,
          (m, x) => `Oof, <b>${m.bestMoveSan}</b> was sitting wide open.`,
          (m, x) => `That hurts to watch. You had them cleanly.`,
          (m, x) => `Missed knockout on ${x.sq}.`,
          (m, x) => `Always scan checks and captures first—you'll find <b>${m.bestMoveSan}</b>.`
        ],
        blunder: [
          (m, x) => `Yeah… <b>${m.san}</b> is just terrible (${x.prevEv} → ${x.ev}).`,
          (m, x) => `Honestly, what was the plan behind <b>${m.san}</b>? Play <b>${m.bestMoveSan}</b>.`,
          (m, x) => `Full meltdown on ${x.sq}. Hard to watch that one.`,
          (m, x) => `Huge blunder—crashes ${x.lossPawns} pawns in a single click.`,
          (m, x) => `If I played <b>${m.san}</b>, I'd resign out of embarrassment.`,
          (m, x) => `Painful swing. That single move flipped the whole game.`
        ],
        worst: [
          (m, x) => `Literally the worst legal move on the board. Incredible.`,
          (m, x) => `Out of every option available, you picked <b>${m.san}</b>? Bold.`,
          (m, x) => `I didn't think you could find a move worse than resigning. Congrats.`,
          (m, x) => `Dead last according to Stockfish (${x.ev}). Frame it.`,
          (m, x) => `Well, at least you're creative with <b>${m.san}</b>.`,
          (m, x) => `Bottom of the list. Nowhere to go but up.`
        ]
      },
      verdict: (wN, bN, s) => {
        const winN = s.accW >= s.accB ? wN : bN;
        const losN = s.accW >= s.accB ? bN : wN;
        const winA = Math.max(s.accW, s.accB);
        const losA = Math.min(s.accW, s.accB);
        if (winA >= 85) return `Actually impressive from <b>${winN}</b> (<b>${winA.toFixed(1)}%</b> vs ${losA.toFixed(1)}%). Clean classical squeeze.`;
        if (winA >= 65) return `Decent game for <b>${winN}</b> (${winA.toFixed(1)}%). <b>${losN}</b> made it easy—clean up the small slips.`;
        if (winA >= 45) return `Pretty chaotic stuff—<b>${winN}</b> survived at ${winA.toFixed(1)}% vs ${losA.toFixed(1)}%. Both sides should study basic tactics.`;
        return `Honestly? That was painful to review. <b>${winN}</b> "won" at <b>${winA.toFixed(1)}%</b> vs ${losA.toFixed(1)}%. Go play an endgame study.`;
      }
    }
  };

  // Extra Coach Lines Pack (+216 unique lines -> 576 total across Paper, Shrimp & Levy Chessman!)
  const EXTRA_COACH_LINES = {
    paper: {
      brilliant: [
        (m, x) => `Surgical sacrifice! <b>${m.san}</b> clears the lines and hands you a decisive initiative.`,
        (m, x) => `When the tactic is real, you don't hesitate—<b>${m.san}</b> hits with conviction.`,
        (m, x) => `Calculated courage on ${x.sq}: <b>${m.san}</b> leaves Stockfish grinning (${x.ev}).`,
        (m, x) => `A textbook deflection or clearance shot—<b>${m.san}</b> opens the floodgates.`,
        (m, x) => `Rarely played, never forgotten: <b>${m.san}</b> flips the whole position into art.`,
        (m, x) => `Bold ${x.piece} sacrifice on ${x.sq}. Pure foresight and zero guesswork.`
      ],
      great: [
        (m, x) => `One clean path existed and <b>${m.san}</b> stepped straight onto it (${x.ev}).`,
        (m, x) => `Ice-calm choice under tension—<b>${m.san}</b> holds everything intact.`,
        (m, x) => `High-pressure puzzle solved live: <b>${m.san}</b> was the sole strong reply.`,
        (m, x) => `Exact timing on ${x.sq}! Any hesitation would have surrendered the edge.`,
        (m, x) => `You threaded the tactical needle cleanly with <b>${m.san}</b>.`,
        (m, x) => `Sharp calculation—<b>${m.san}</b> keeps the engine needle locked right in your favour.`
      ],
      best: [
        (m, x) => `Crisp, disciplined, optimal: <b>${m.san}</b> leaves zero room for regret.`,
        (m, x) => `Every piece improves its voice after <b>${m.san}</b> (${x.ev}).`,
        (m, x) => `Pure efficiency in the ${x.phase}. <b>${m.san}</b> hits the exact top rank.`,
        (m, x) => `Zero drift, zero wasted moves—<b>${m.san}</b> nails the engine's #1 line.`,
        (m, x) => `That ${x.piece} on ${x.sq} does maximum work. Textbook accuracy.`,
        (m, x) => `Clean execution—<b>${m.san}</b> converts every drop of potential here.`
      ],
      excellent: [
        (m, x) => `Nearly flawless touch with <b>${m.san}</b>—keeps the game flowing cleanly.`,
        (m, x) => `Tiny ${x.lossPawns} pawn difference, basically indistinguishable over the board.`,
        (m, x) => `Smart, restrained ${x.phase} play—<b>${m.san}</b> respects every threat.`,
        (m, x) => `Healthy structure, active pieces—thumbs up for <b>${m.san}</b>.`,
        (m, x) => `Practical grandmaster vibe with <b>${m.san}</b> (${x.ev}).`,
        (m, x) => `Your ${x.piece} finds a very strong home on ${x.sq}.`
      ],
      good: [
        (m, x) => `Honest, sensible chess with <b>${m.san}</b>—no unnecessary risks.`,
        (m, x) => `Keeps the position balanced and ready for the next plan.`,
        (m, x) => `Fine playable move on ${x.sq}. Plenty of chess still ahead.`,
        (m, x) => `Low-drama accuracy in the ${x.phase}—<b>${m.san}</b> gets the checkmark.`,
        (m, x) => `Steady choice; your king and structure stay respected.`,
        (m, x) => `Reliable enough with <b>${m.san}</b> (${x.ev}).`
      ],
      book: [
        (m, x) => `Crisp theoretical step in the ${x.openingName}—well prepared.`,
        (m, x) => `Still riding centuries of opening wisdom with <b>${m.san}</b>.`,
        (m, x) => `Clean, classical tempo on ${x.sq}. Out of book soon—stay sharp.`,
        (m, x) => `Solid ${x.openingName} footprint. Good setup for the middlegame.`,
        (m, x) => `Respecting opening principles: centre, development, king safety.`,
        (m, x) => `Classic theory move <b>${m.san}</b>—both sides know the map.`
      ],
      tricky: [
        (m, x) => `Sneaky over-the-board question! <b>${m.san}</b> dares them to calculate perfectly.`,
        (m, x) => `Double-edged spice on ${x.sq}—brutal in time trouble (${x.ev}).`,
        (m, x) => `Objectively risky, practically loaded with venom: <b>${m.san}</b>.`,
        (m, x) => `Great blitz psychology—forces your opponent off autopilot immediately.`,
        (m, x) => `Not quite engine-pure, yet <b>${m.san}</b> creates real human headaches.`,
        (m, x) => `Complicating the ${x.phase} deliberately—high-wire chess!`
      ],
      inaccuracy: [
        (m, x) => `A gentle drift off-course on ${x.sq}—compare with <b>${m.bestMoveSan}</b>.`,
        (m, x) => `Not a crisis, just gives your opponent a touch more breathing room.`,
        (m, x) => `Tiny timing slip (${x.lossPawns} pawns)—easily cleaned up next time.`,
        (m, x) => `A slightly sharper option existed: <b>${m.bestMoveSan}</b>.`,
        (m, x) => `Softened the clamp a hair with <b>${m.san}</b> (${x.ev}).`,
        (m, x) => `Watch for more active replies before committing to ${x.sq}.`
      ],
      mistake: [
        (m, x) => `Real tactical slip on ${x.sq}—your opponent can punish this cleanly.`,
        (m, x) => `That shift in the ${x.phase} dropped ${x.lossPawns} pawns of control.`,
        (m, x) => `Noticeable oversight—check how <b>${m.bestMoveSan}</b> prevented counterplay.`,
        (m, x) => `Careful with the ${x.piece} on ${x.sq}; safety slipped here.`,
        (m, x) => `A clear pivot point (${x.prevEv} → ${x.ev}). Pause and study the line.`,
        (m, x) => `Tough concession with <b>${m.san}</b>—gives them concrete targets.`
      ],
      miss: [
        (m, x) => `Your opponent blinked and <b>${m.san}</b> let them recover completely.`,
        (m, x) => `One extra second scanning captures reveals <b>${m.bestMoveSan}</b>!`,
        (m, x) => `Rare miss after a gift—the punishment square was wide open.`,
        (m, x) => `The position offered a knockout blow; <b>${m.san}</b> settled for a nudge.`,
        (m, x) => `Always re-scan immediately after an enemy mistake—big tactics hide there.`,
        (m, x) => `Painful let-off on ${x.sq} (${x.ev}). Burn this motif into memory!`
      ],
      blunder: [
        (m, x) => `Severe tactical leak—<b>${m.san}</b> completely flips the eval (${x.prevEv} → ${x.ev}).`,
        (m, x) => `Big lesson move: one quick enemy-threat check stops ${x.sq} disasters.`,
        (m, x) => `Heavy material or mating danger invited right after <b>${m.san}</b>.`,
        (m, x) => `Keep your chin up—spotting blunders in review is literally how Elo jumps.`,
        (m, x) => `The eval graph took a nosedive here. Study <b>${m.bestMoveSan}</b> closely.`,
        (m, x) => `Costly slip with the ${x.piece} on ${x.sq}—every tactic is now alive.`
      ],
      worst: [
        (m, x) => `Uniquely tragic move—dead last out of every legal option (${x.ev})!`,
        (m, x) => `Stockfish scanned the entire move list and put <b>${m.san}</b> at the very bottom.`,
        (m, x) => `Frame this position under "Never Again"—literally anything else scored better.`,
        (m, x) => `Maximum-damage selection on ${x.sq}. Compare with <b>${m.bestMoveSan}</b>.`,
        (m, x) => `Rare dead-last badge collected with <b>${m.san}</b>. Shake it off!`,
        (m, x) => `Zero upward mobility—<b>${m.san}</b> was the hardest possible self-own here.`
      ]
    },
    shrimp: {
      brilliant: [
        (m, x) => `MAXIMUM PURR!! I knocked three pens off the desk cheering for <b>${m.san}</b>!`,
        (m, x) => `That ${x.piece} sacrifice tasted like five-star wild salmon!!`,
        (m, x) => `NO WAY a hooman found <b>${m.san}</b>! Give yourself a belly rub (carefully).`,
        (m, x) => `Apex house-panther energy on ${x.sq}! Straight cinema (${x.ev})!`,
        (m, x) => `Ears forward, pupils huge—<b>${m.san}</b> just hunted them down!`,
        (m, x) => `Double exclamation marks! Even the neighbor's cat heard me meow at <b>${m.san}</b>!`
      ],
      great: [
        (m, x) => `Pounce of the century on ${x.sq}! Only dry stone across the whole sink!`,
        (m, x) => `Whisker radar locked at 100% finding <b>${m.san}</b>!`,
        (m, x) => `Ninja loaf reflexes! Nothing else survived this position (${x.ev}).`,
        (m, x) => `You literally jumped onto the top shelf with <b>${m.san}</b>!`,
        (m, x) => `Tiny bean applause! Clutch find on ${x.sq}!`,
        (m, x) => `One wrong paw would've ruined it—<b>${m.san}</b> nailed it!`
      ],
      best: [
        (m, x) => `Squeaky toy approved! <b>${m.san}</b> is pure engine gold.`,
        (m, x) => `Cleanest paw print on ${x.sq}—no litter spilled!`,
        (m, x) => `Treat time! <b>${m.san}</b> hits the #1 square dead centre.`,
        (m, x) => `Big cozy purr for <b>${m.san}</b> (${x.ev}).`,
        (m, x) => `Zero hesitation, zero hairballs—pure precision on ${x.sq}.`,
        (m, x) => `Stockfish scratched behind my ears after <b>${m.san}</b>.`
      ],
      excellent: [
        (m, x) => `Sleek cat stretch onto ${x.sq}—nearly spotless!`,
        (m, x) => `Only ${x.lossPawns} crumbs off top notch. Very good kitty!`,
        (m, x) => `Graceful ${x.piece} hop—didn't even knock the flower vase over.`,
        (m, x) => `Warm-laptop level comfort with <b>${m.san}</b> (${x.ev}).`,
        (m, x) => `Smooth paw work! Keep stalking the advantage.`,
        (m, x) => `Pretty smart for someone without whiskers: <b>${m.san}</b>.`
      ],
      good: [
        (m, x) => `Chill sunbeam move on ${x.sq}. Perfectly fine!`,
        (m, x) => `Tiny blink of peace for <b>${m.san}</b> (${x.ev}).`,
        (m, x) => `Nothing wild, didn't drop the kibble bowl. Solid!`,
        (m, x) => `Acceptable hooman chess—back to my cardboard box.`,
        (m, x) => `Cozy ${x.phase} step with the ${x.piece}.`,
        (m, x) => `Decent tap on ${x.sq}. Still plenty of zoomies ahead.`
      ],
      book: [
        (m, x) => `Oh yeah, I definitely sat on the ${x.openingName} page earlier.`,
        (m, x) => `Fancy theory! <b>${m.san}</b> is cat-scroll certified.`,
        (m, x) => `Polite paw-shake phase in the ${x.openingName}.`,
        (m, x) => `Still reading the bedtime book—wake me up at move 12!`,
        (m, x) => `Opening autopilot engaged cleanly on ${x.sq}.`,
        (m, x) => `Smart prep! Zero crumbs in the ${x.openingName}.`
      ],
      tricky: [
        (m, x) => `Goblin mode!! <b>${m.san}</b> hid a thumbtack inside the toy mouse!`,
        (m, x) => `Spicy claws out! Good luck surviving <b>${m.san}</b> with low clock!`,
        (m, x) => `Evil 3am zoomies energy on ${x.sq} (${x.ev})!`,
        (m, x) => `Engine squints like it smelled citrus—humans fall straight in!`,
        (m, x) => `Mischievous little paw trap! Love the chaos!`,
        (m, x) => `Hehehe bold bluff with <b>${m.san}</b>—bite first, ask later!`
      ],
      inaccuracy: [
        (m, x) => `One whisker bent sideways at <b>${m.san}</b>. Tiny goof!`,
        (m, x) => `Eh, slightly dusty move on ${x.sq}—try ${m.bestMoveSan} next time.`,
        (m, x) => `Lost ${x.lossPawns} kibbles of value—still very playable!`,
        (m, x) => `Distracted by a bird outside the window for one move?`,
        (m, x) => `Little meow of disappointment at <b>${m.san}</b>.`,
        (m, x) => `Tiny wobble on ${x.sq}—regain those sharp claws!`
      ],
      mistake: [
        (m, x) => `Soft hiss + airplane ears! <b>${m.san}</b> dropped real tuna (${x.ev})!`,
        (m, x) => `You literally pushed your ${x.piece} toward the angry dog!`,
        (m, x) => `Uh oh… someone forgot to check the other side of the couch!`,
        (m, x) => `Slippery paws on ${x.sq}! Check <b>${m.bestMoveSan}</b>!`,
        (m, x) => `Oops, knocked the glass RIGHT off the table (${x.prevEv} → ${x.ev})!`,
        (m, x) => `My ears flattened reading <b>${m.san}</b>. Careful!`
      ],
      miss: [
        (m, x) => `FREE TUNA ROLLED BY AND <b>${m.san}</b> JUST STARED AT IT!!`,
        (m, x) => `How did you miss <b>${m.bestMoveSan}</b>?! My one orange brain cell saw it!`,
        (m, x) => `You literally blinked while the mouse did backflips on ${x.sq}!`,
        (m, x) => `Missed pounce! The couch was right there to jump on!`,
        (m, x) => `Sad tiny meow… you let them escape the cardboard box!`,
        (m, x) => `They left the fridge open and you walked away with <b>${m.san}</b>!`
      ],
      blunder: [
        (m, x) => `FULL BOTTLE-BRUSH TAIL!! <b>${m.san}</b> jumped INTO the bathtub (${x.ev})!`,
        (m, x) => `WHOA! Vacuum cleaner just turned on in your position!`,
        (m, x) => `Bro even Shrimp (250) would've hissed at <b>${m.san}</b>!`,
        (m, x) => `CRASH! That threw every single chess piece under the fridge!`,
        (m, x) => `Did a cucumber jump behind your chair right before <b>${m.san}</b>?!`,
        (m, x) => `Cat-astrophe on ${x.sq}! Lost ${x.lossPawns} pawns of salmon!`
      ],
      worst: [
        (m, x) => `CONFIRMED: A cat literally walked across the keyboard and picked <b>${m.san}</b>!`,
        (m, x) => `Zero brain cells, 100% vibes, dead last on Stockfish (${x.ev})!`,
        (m, x) => `Certified litter-box legendary move on ${x.sq}!`,
        (m, x) => `Even chasing a wall shadow beats <b>${m.san}</b>!`,
        (m, x) => `You broke the "least bad move" meter with <b>${m.san}</b>!`,
        (m, x) => `Standing ovation with four tiny paws for finding dead-last!`
      ]
    },
    levy: {
      brilliant: [
        (m, x) => `CALL THE MUSEUM!! <b>${m.san}</b> JUST BROKE THE CHESS ENGINE (${x.ev})!`,
        (m, x) => `What on earth did I just witness on ${x.sq}?! Pure insanity!`,
        (m, x) => `Drop the mouse! Stand up! Applaud <b>${m.san}</b>!`,
        (m, x) => `He threw the ${x.piece} straight at their face and IT WORKS!!`,
        (m, x) => `That is a thumbnail-worthy, title-worthy, hall-of-fame <b>${m.san}</b>!`,
        (m, x) => `My voice is gone—<b>${m.san}</b> is absolute filth!`
      ],
      great: [
        (m, x) => `SURGICAL! Only one move saves the day and you hit <b>${m.san}</b>!`,
        (m, x) => `Clutches like <b>${m.san}</b> win tournaments and break hearts!`,
        (m, x) => `Danger levels respected—exact blue-exclamation precision (${x.ev})!`,
        (m, x) => `Every single other move explodes. <b>${m.san}</b> stays ice cold!`,
        (m, x) => `Boom! Exact calculation on ${x.sq} under pressure!`,
        (m, x) => `That's the one! Single-lane highway and you nailed it.`
      ],
      best: [
        (m, x) => `Clean, mean, Stockfish-green: <b>${m.san}</b>!`,
        (m, x) => `Right on the money! That ${x.piece} dominates ${x.sq} (${x.ev}).`,
        (m, x) => `Textbook ${x.phase} discipline—no notes, keep rolling!`,
        (m, x) => `Engine nods slowly in pure approval at <b>${m.san}</b>.`,
        (m, x) => `That's literally the first line on my screen: <b>${m.san}</b>!`,
        (m, x) => `Maximum pressure, zero mistakes—beautiful move!`
      ],
      excellent: [
        (m, x) => `Super tidy <b>${m.san}</b>—keeps the grip tight (${x.ev}).`,
        (m, x) => `Smart human move! Barely a dent against Stockfish.`,
        (m, x) => `Very crisp ${x.piece} placement on ${x.sq}.`,
        (m, x) => `Playing like someone who actually does their puzzles!`,
        (m, x) => `Smooth, disciplined, barely loses ${x.lossPawns} pawns.`,
        (m, x) => `Love that restraint in the ${x.phase}: <b>${m.san}</b>.`
      ],
      good: [
        (m, x) => `Completely playable <b>${m.san}</b>—solid day at the office.`,
        (m, x) => `Safe, sensible, keeps you in the fight (${x.ev}).`,
        (m, x) => `Nothing viral about <b>${m.san}</b>, and that's totally fine.`,
        (m, x) => `Decent hand on ${x.sq}. Wait for the real fireworks.`,
        (m, x) => `Checkmark move—steady progress in the ${x.phase}.`,
        (m, x) => `Totally fine human chess with <b>${m.san}</b>.`
      ],
      book: [
        (m, x) => `Pure ${x.openingName} knowledge! Somebody studied!`,
        (m, x) => `Theory cruise control with <b>${m.san}</b> on ${x.sq}.`,
        (m, x) => `Textbook stuff—let's see who panics first out of book!`,
        (m, x) => `Straight off the opening chart: <b>${m.san}</b>.`,
        (m, x) => `Classic setup! Wait till tactics break out soon.`,
        (m, x) => `Book move checkmark in the ${x.openingName}!`
      ],
      tricky: [
        (m, x) => `PURE BLITZ TERRORISM with <b>${m.san}</b>! Good luck stopping this in 1+0!`,
        (m, x) => `Eval bar says questionable, psychology says lethal (${x.ev})!`,
        (m, x) => `Somebody woke up and chose violence on ${x.sq}!`,
        (m, x) => `Total street-fight chess—<b>${m.san}</b> puts maximum pressure on humans!`,
        (m, x) => `Is it sound? No. Will your opponent hang a queen? Probably!`,
        (m, x) => `Spicy trap energy! I respect the guts behind <b>${m.san}</b>!`
      ],
      inaccuracy: [
        (m, x) => `Slightly sleepy on ${x.sq}—<b>${m.bestMoveSan}</b> kept the clamp tighter.`,
        (m, x) => `Tiny slip! Don't drift off in the ${x.phase}.`,
        (m, x) => `Not a blunder, just a soft jab instead of a hook.`,
        (m, x) => `Giving back ${x.lossPawns} pawns of free energy with <b>${m.san}</b>.`,
        (m, x) => `A hair imprecise—tighten up before the tactics explode.`,
        (m, x) => `Little yellow mark! Easy correction next time.`
      ],
      mistake: [
        (m, x) => `OH no no no—<b>${m.san}</b> walks straight into counterplay!`,
        (m, x) => `Check danger levels!! The position just swung hard (${x.prevEv} → ${x.ev})!`,
        (m, x) => `Painful slip on ${x.sq}! Look how clean <b>${m.bestMoveSan}</b> was!`,
        (m, x) => `I literally leaned back in my chair watching <b>${m.san}</b>!`,
        (m, x) => `That ${x.piece} move leaves holes everywhere!`,
        (m, x) => `Huge moment—gave them real hope right after <b>${m.san}</b>.`
      ],
      miss: [
        (m, x) => `They begged you to win the game and <b>${m.san}</b> said "no thanks"!`,
        (m, x) => `RIGHT THERE! <b>${m.bestMoveSan}</b> was sitting on a golden platter!`,
        (m, x) => `I'm slapping my forehead—how did we miss ${m.bestMoveSan}?!`,
        (m, x) => `Jailbreak complete! Your opponent cannot believe they survived <b>${m.san}</b>!`,
        (m, x) => `Checks, captures, threats!! You skipped the winning shot!`,
        (m, x) => `Brutal missed tactic on ${x.sq} (${x.ev})!`
      ],
      blunder: [
        (m, x) => `ALERT THE AUTHORITIES! <b>${m.san}</b> just detonated the position!`,
        (m, x) => `Guess the Elo just dropped 600 points after <b>${m.san}</b>!`,
        (m, x) => `Eval bar literally hit the basement (${x.prevEv} → ${x.ev})!`,
        (m, x) => `Please—tell chat you meant a different square than ${x.sq}!`,
        (m, x) => `That move just aged me five years. Tough blunder!`,
        (m, x) => `Absolute chaos on ${x.sq}—<b>${m.bestMoveSan}</b> saved everything!`
      ],
      worst: [
        (m, x) => `I'm speechless. <b>${m.san}</b> is mathematically the worst legal move (${x.ev})!`,
        (m, x) => `Reverse Stockfish just crowned <b>${m.san}</b> the #1 move!`,
        (m, x) => `Print it, frame it, hang it in the Blunder Hall of Fame: <b>${m.san}</b>!`,
        (m, x) => `Out of every option available, you somehow found the trap door!`,
        (m, x) => `Zero mercy from the engine—rock bottom on ${x.sq}!`,
        (m, x) => `Historic blunder speedrun complete with <b>${m.san}</b>!`
      ]
    }
  };
  for (const cid of Object.keys(EXTRA_COACH_LINES)) {
    for (const bk of Object.keys(EXTRA_COACH_LINES[cid])) {
      COACHES[cid].lines[bk].push(...EXTRA_COACH_LINES[cid][bk]);
    }
  }

  // Mega Coach Expansion Pack (+432 lines -> 1,008 TOTAL unique lines: 336 per coach!)
  const MEGA_COACH_LINES = {
    paper: {
      brilliant: [
        (m, x) => `Audacious and sound—<b>${m.san}</b> hits right at the structural fault line.`,
        (m, x) => `Most players retreat here. You played <b>${m.san}</b> and shattered the defence.`,
        (m, x) => `Pure tactical vision on ${x.sq}: giving up the ${x.piece} buys total domination.`,
        (m, x) => `Stockfish loves bold math—<b>${m.san}</b> checks out all the way to ${x.ev}.`,
        (m, x) => `This is the move people replay twice just to verify it's legal: <b>${m.san}</b>.`,
        (m, x) => `Uncompromising attack! <b>${m.san}</b> tears open every line to the king.`,
        (m, x) => `Surgical disrespect—<b>${m.san}</b> breaks the game wide open.`,
        (m, x) => `You saw past the material tag on ${x.sq} and spotted the real prize.`,
        (m, x) => `Highlight-reel stuff! <b>${m.san}</b> plays with real grandmaster nerve.`,
        (m, x) => `Deep clearance on ${x.sq}. <b>${m.san}</b> unlocks a decisive sequence.`,
        (m, x) => `A genuinely brave shot—trading steel for pure initiative (${x.ev}).`,
        (m, x) => `Fold that one into your permanent hall of fame: <b>${m.san}</b>!`
      ],
      great: [
        (m, x) => `Narrow bridge, spotless footing: <b>${m.san}</b> saves the entire evaluation.`,
        (m, x) => `Everything else wobbles—<b>${m.san}</b> stands rock solid at ${x.ev}.`,
        (m, x) => `High-stakes composure finding <b>${m.san}</b> on ${x.sq}.`,
        (m, x) => `That single move drew the line between winning and throwing.`,
        (m, x) => `Remarkable focus! Only <b>${m.san}</b> keeps every piece coordinated.`,
        (m, x) => `Tough position, exact answer: <b>${m.san}</b>.`,
        (m, x) => `One slip would've flipped the board—<b>${m.san}</b> stays dead steady.`,
        (m, x) => `Precision timing with the ${x.piece} on ${x.sq}.`,
        (m, x) => `Blue exclamation earned the hard way: <b>${m.san}</b>!`,
        (m, x) => `You respected the tactical threat and nailed the lone refutation.`,
        (m, x) => `Razor-sharp resource in the ${x.phase}.`,
        (m, x) => `Clutch instinct! Nearly every alternative loses serious ground.`
      ],
      best: [
        (m, x) => `Top rank, zero compromise—<b>${m.san}</b> is spotless.`,
        (m, x) => `Harmony in motion: the ${x.piece} lands exactly where it belongs on ${x.sq}.`,
        (m, x) => `No fluff, just exact engine play (${x.ev}).`,
        (m, x) => `Your opponent won't enjoy replying to <b>${m.san}</b>.`,
        (m, x) => `Every square covered, every threat answered cleanly.`,
        (m, x) => `Textbook ${x.phase} discipline with <b>${m.san}</b>.`,
        (m, x) => `Hard to ask for a cleaner move than <b>${m.san}</b>.`,
        (m, x) => `Sharp tempo—maximizing force with zero wasted motion.`,
        (m, x) => `Strong calculation. Right on Stockfish's #1 beam.`,
        (m, x) => `Quietly crushing or cleanly defending—<b>${m.san}</b> nails it.`,
        (m, x) => `Zero centipawns left on the table on ${x.sq}.`,
        (m, x) => `Smooth, accurate, effortless: <b>${m.san}</b>.`
      ],
      excellent: [
        (m, x) => `Very clean—keeps virtually your entire evaluation (${x.ev}).`,
        (m, x) => `Minimal gap (${x.lossPawns} pawns) and super practical to play.`,
        (m, x) => `Solid instinct placing the ${x.piece} on ${x.sq}.`,
        (m, x) => `Smart, unhurried improvement in the ${x.phase}.`,
        (m, x) => `Your pieces still speak cleanly to each other after <b>${m.san}</b>.`,
        (m, x) => `Very playable human perfection—thumbs up!`,
        (m, x) => `Controlled, calm, and right near the top line.`,
        (m, x) => `No real weakness created on ${x.sq}.`,
        (m, x) => `Nice prophylactic feel with <b>${m.san}</b>.`,
        (m, x) => `Keeps the initiative moving forward effortlessly.`,
        (m, x) => `Hard to fault a move this tidy (${x.ev}).`,
        (m, x) => `Clean technique—right in the pocket.`
      ],
      good: [
        (m, x) => `Respectable choice—keeps the game steady in the ${x.phase}.`,
        (m, x) => `Safe, clear thinking behind <b>${m.san}</b>.`,
        (m, x) => `Leaves no hanging headaches on ${x.sq}.`,
        (m, x) => `Slightly softer than #1, still totally healthy.`,
        (m, x) => `Balanced play—plenty of winning chances ahead.`,
        (m, x) => `Reasonable ${x.piece} maneuver keeping things tidy.`,
        (m, x) => `Solid brick in your position (${x.ev}).`,
        (m, x) => `Sensible move when managing clock pressure.`,
        (m, x) => `Keeps the fight alive without unnecessary chaos.`,
        (m, x) => `A practical nod for <b>${m.san}</b>.`,
        (m, x) => `Nothing dramatic, nothing broken—solid chess.`,
        (m, x) => `Playable and calm on ${x.sq}.`
      ],
      book: [
        (m, x) => `Classic ${x.openingName} roadmap—right on schedule.`,
        (m, x) => `Standard theory keeps your opening clean and flexible.`,
        (m, x) => `Well-known ${x.openingName} step on ${x.sq}.`,
        (m, x) => `Good foundation; the real test starts when theory ends.`,
        (m, x) => `Centuries of grandmaster games agree with <b>${m.san}</b>.`,
        (m, x) => `Solid opening habit—fight for space, mobilize cleanly.`,
        (m, x) => `Bookmark move! Zero wasted energy early on.`,
        (m, x) => `Familiar ${x.openingName} territory (${x.ev}).`,
        (m, x) => `Right off the shelf—clean preparation.`,
        (m, x) => `Smooth theoretical cruise on move ${Math.ceil(m.ply / 2)}.`,
        (m, x) => `Keeping every opening principle happy with <b>${m.san}</b>.`,
        (m, x) => `Textbook start—ready to transition to the middlegame.`
      ],
      tricky: [
        (m, x) => `Devious over-the-board shot! Engine grumbles, humans freeze.`,
        (m, x) => `Loaded with practical poison on ${x.sq}.`,
        (m, x) => `Turning calm water into rapids with <b>${m.san}</b>.`,
        (m, x) => `Spicy double-edged gamble—respect the courage!`,
        (m, x) => `Not spotless on paper, nasty under a ticking clock.`,
        (m, x) => `High variance, high entertainment: <b>${m.san}</b>!`,
        (m, x) => `Forces your opponent to find accurate moves immediately.`,
        (m, x) => `A cheeky bluff with real teeth behind it (${x.ev}).`,
        (m, x) => `Sets up tactical mines around ${x.sq}.`,
        (m, x) => `Blitz players dread facing moves like <b>${m.san}</b>.`,
        (m, x) => `Playful chaos—definitely makes the game memorable!`,
        (m, x) => `Sharp swindle attempt right on schedule.`
      ],
      inaccuracy: [
        (m, x) => `Small concession—compare how <b>${m.bestMoveSan}</b> clamps harder.`,
        (m, x) => `Mild drift of ${x.lossPawns} pawns. Stay locked in.`,
        (m, x) => `Leaves a sliver of counterplay on ${x.sq}.`,
        (m, x) => `Slightly less active than the best square available.`,
        (m, x) => `Not fatal at all—just a helpful positional footnote.`,
        (m, x) => `Eased the pressure a touch with <b>${m.san}</b>.`,
        (m, x) => `A tiny hesitation in the ${x.phase} (${x.ev}).`,
        (m, x) => `Yellow light—check your forcing options before moving.`,
        (m, x) => `Gives your opponent slightly easier squares next turn.`,
        (m, x) => `Minor accuracy dip; totally recoverable.`,
        (m, x) => `Slightly imprecise timing on ${x.sq}.`,
        (m, x) => `A quick pause would have spotted <b>${m.bestMoveSan}</b>.`
      ],
      mistake: [
        (m, x) => `Significant stumble (${x.prevEv} → ${x.ev})—tactics are waking up.`,
        (m, x) => `The ${x.piece} wasn't ready for ${x.sq}; dropped ${x.lossPawns} pawns.`,
        (m, x) => `Hands over genuine attacking chances right here.`,
        (m, x) => `Worth bookmarking! Study why <b>${m.bestMoveSan}</b> held firm.`,
        (m, x) => `Noticeable leak in the ${x.phase}.`,
        (m, x) => `That slip invited sharp counterplay around your king or pieces.`,
        (m, x) => `Clear error—shifted momentum noticeably toward the opponent.`,
        (m, x) => `One key defender stepped off duty on ${x.sq}.`,
        (m, x) => `Painful dip—slow down slightly on sharp turns.`,
        (m, x) => `The eval bar definitely frowned at <b>${m.san}</b>.`,
        (m, x) => `Unforced concession! Plenty of time to bounce back.`,
        (m, x) => `Check what tactics became legal right after <b>${m.san}</b>.`
      ],
      miss: [
        (m, x) => `They left the keys in the ignition and <b>${m.san}</b> walked away.`,
        (m, x) => `Missed knockout! <b>${m.bestMoveSan}</b> punished the error immediately.`,
        (m, x) => `Always wake up when your opponent blunders—huge prize on ${x.sq}.`,
        (m, x) => `Letting them off the hook hurts more than a plain inaccuracy.`,
        (m, x) => `Golden tactical moment passed right by (${x.ev}).`,
        (m, x) => `You had the exact winning shot sitting ready: <b>${m.bestMoveSan}</b>.`,
        (m, x) => `A quick checks-captures scan catches that 9 times out of 10.`,
        (m, x) => `Reset from winning to messy in one move.`,
        (m, x) => `Classic missed punishment—great pattern to train in Puzzles!`,
        (m, x) => `So close! Just one square short of total victory.`,
        (m, x) => `Your opponent exhaled massively after seeing <b>${m.san}</b>.`,
        (m, x) => `Missed opportunity logged—you'll nail it next time.`
      ],
      blunder: [
        (m, x) => `Severe turning point (${x.prevEv} → ${x.ev})—worth dissecting closely.`,
        (m, x) => `The board flipped upside down right after <b>${m.san}</b>.`,
        (m, x) => `Heavy tactical oversight on ${x.sq}.`,
        (m, x) => `Always verify your opponent's loudest reply before clicking!`,
        (m, x) => `Ouch—major loss of material or king safety right here.`,
        (m, x) => `One blind spot undid a lot of good work in the ${x.phase}.`,
        (m, x) => `Double-question-mark moment. Learn it once, win ten games later.`,
        (m, x) => `Big gift wrapped in a bow on ${x.sq}.`,
        (m, x) => `Even grandmasters have blunder reels—keep grinding!`,
        (m, x) => `Catastrophic swing! Study <b>${m.bestMoveSan}</b> as your lifeline.`,
        (m, x) => `Major error—this single move reshaped the whole outcome.`,
        (m, x) => `Deep breath, reset your scan, move on from <b>${m.san}</b>.`
      ],
      worst: [
        (m, x) => `Statistical unicorn: <b>${m.san}</b> sat at rock bottom of every legal move.`,
        (m, x) => `Impressive anti-chess accuracy on ${x.sq}!`,
        (m, x) => `Literal bottom seed in Stockfish's ranking (${x.ev}).`,
        (m, x) => `If you flipped a coin 100 times, 99 moves beat <b>${m.san}</b>.`,
        (m, x) => `Peak chaos achieved—now look at <b>${m.bestMoveSan}</b> for contrast.`,
        (m, x) => `Dead last! Honestly hard to accomplish by accident.`,
        (m, x) => `Every single piece on the board sighed at <b>${m.san}</b>.`,
        (m, x) => `A rare collector's edition blunder badge on ${x.sq}.`,
        (m, x) => `Strictly uphill from here—you literally can't pick worse!`,
        (m, x) => `Bottom-of-the-barrel pick in the ${x.phase}.`,
        (m, x) => `Legend says Stockfish paused for a second staring at <b>${m.san}</b>.`,
        (m, x) => `Blunder hall-of-famer right here: <b>${m.san}</b>.`
      ]
    },
    shrimp: {
      brilliant: [
        (m, x) => `WOOOOO!! I launched myself vertically off the fridge for <b>${m.san}</b>!`,
        (m, x) => `Ultra-rare golden shrimp awarded to <b>${m.san}</b> (${x.ev})!`,
        (m, x) => `Tail puffy with PRIDE! That ${x.piece} sac was savage!`,
        (m, x) => `Bite mark straight on their king! <b>${m.san}</b> rules!`,
        (m, x) => `Meow!! You just threw a whole tuna sandwich at their defence!`,
        (m, x) => `Big tiger instincts on ${x.sq}! Purring at 10,000 RPM!`,
        (m, x) => `Zero fear, pure claws! <b>${m.san}</b> is legendary!`,
        (m, x) => `I literally forgot how to nap watching <b>${m.san}</b>!`,
        (m, x) => `Two paws way up!! Straight-up cat-nip masterpiece!`,
        (m, x) => `Chef's kiss with tiny pink nose for <b>${m.san}</b>!`,
        (m, x) => `Every mouse in the building just surrendered after <b>${m.san}</b>!`,
        (m, x) => `Certified feral genius on ${x.sq} (${x.ev})!`
      ],
      great: [
        (m, x) => `Tightrope kitty! Only <b>${m.san}</b> didn't fall in the pool!`,
        (m, x) => `Whiskers tingling—clutch hop straight onto ${x.sq}!`,
        (m, x) => `Narrow shelf, spotless landing! Big respect!`,
        (m, x) => `OHH! Saved the whole tuna stash with <b>${m.san}</b>!`,
        (m, x) => `Elite stealth pounce! Nothing else survived!`,
        (m, x) => `Four paws flat, tail calm—ice cold <b>${m.san}</b>!`,
        (m, x) => `Sniped the lone safe square on ${x.sq}!`,
        (m, x) => `Give yourself a chin rub for finding <b>${m.san}</b>!`,
        (m, x) => `Sharpest claw on the board right there!`,
        (m, x) => `Single-move miracle! Shrimp purrs proudly!`,
        (m, x) => `Dodged every single cucumber on the floor with <b>${m.san}</b>!`,
        (m, x) => `Huge save! That kept the bowl full (${x.ev}).`
      ],
      best: [
        (m, x) => `Crisp paw-tap! Best move certified by Shrimp Corp.`,
        (m, x) => `Ding ding ding! Open the wet-food can for <b>${m.san}</b>!`,
        (m, x) => `Zero crumbs, zero chaos—spotless ${x.piece} move.`,
        (m, x) => `Little happy meow for <b>${m.san}</b> on ${x.sq}!`,
        (m, x) => `Perfection! Almost as satisfying as shredding a sofa corner.`,
        (m, x) => `Engine purred so loud my speakers shook!`,
        (m, x) => `Green star energy! Go collect your treats!`,
        (m, x) => `Sharp as fresh-trimmed murder mittens: <b>${m.san}</b>!`,
        (m, x) => `Spot-on move in the ${x.phase} (${x.ev}).`,
        (m, x) => `Booped the exact #1 square right on the snoot!`,
        (m, x) => `Pure kibble perfection—zero notes!`,
        (m, x) => `Smooth as landing on your favourite warm blanket.`
      ],
      excellent: [
        (m, x) => `Tidy paw print on ${x.sq}! Almost top-shelf!`,
        (m, x) => `Only ${x.lossPawns} crumbs below purr-fection.`,
        (m, x) => `Cozy and strong—good hooman energy!`,
        (m, x) => `Pretty slick ${x.piece} leap! Almost broke the vase, didn't!`,
        (m, x) => `Happy chirp for <b>${m.san}</b> (${x.ev}).`,
        (m, x) => `Nearly matched Stockfish—impressive for zero whiskers!`,
        (m, x) => `Silky move in the ${x.phase}!`,
        (m, x) => `Good stretch, clean positioning on ${x.sq}.`,
        (m, x) => `Solid thumbs-up (well, paw-up)!`,
        (m, x) => `Barely lost a single hairball of value.`,
        (m, x) => `Smooth stalking around ${x.sq}.`,
        (m, x) => `Very respectable—keep those claws sharp!`
      ],
      good: [
        (m, x) => `Chill loaf move! No complaints here.`,
        (m, x) => `Sunbeam-nap approved: <b>${m.san}</b>.`,
        (m, x) => `Safe enough—kept your tail out of the door!`,
        (m, x) => `Decent tap on ${x.sq} (${x.ev}).`,
        (m, x) => `Calm kitty vibes, steady position.`,
        (m, x) => `Totally playable! Could be spicier, still fine.`,
        (m, x) => `Honest ${x.piece} move—zero drama.`,
        (m, x) => `Okay! Wake me when a sacrifice drops.`,
        (m, x) => `No spilled milk after <b>${m.san}</b>!`,
        (m, x) => `Soft blink for steady ${x.phase} play.`,
        (m, x) => `Respectable enough while chewing a shoelace.`,
        (m, x) => `Solid enough to survive the round!`
      ],
      book: [
        (m, x) => `Sniffing classic ${x.openingName} ink!`,
        (m, x) => `Still inside the giant cat encyclopedia.`,
        (m, x) => `Polite opening sniffing before the slap-fight begins!`,
        (m, x) => `Book move <b>${m.san}</b>—nice homework!`,
        (m, x) => `I used this exact ${x.openingName} page as a pillow!`,
        (m, x) => `Clean theory! Now stop copying and unleash chaos soon!`,
        (m, x) => `Standard paw-prints on ${x.sq}.`,
        (m, x) => `Classic setup—zoomies loading in 3… 2…`,
        (m, x) => `Smooth ride through ${x.openingName} territory.`,
        (m, x) => `Zero surprises yet, both kitties behaving nicely.`,
        (m, x) => `Textbook start—respect the elders!`,
        (m, x) => `Solid book move! Dinner soon?`
      ],
      tricky: [
        (m, x) => `Sneaky cardboard-ambush energy on ${x.sq}!`,
        (m, x) => `Goblin claws engaged! <b>${m.san}</b> begs them to mess up!`,
        (m, x) => `3am hallway parkour energy! Totally chaotic!`,
        (m, x) => `Engine squints hard… humans jump right off the cliff!`,
        (m, x) => `Evil little gremlin move—I love it!`,
        (m, x) => `Bait placed! Now hide under the sofa!`,
        (m, x) => `Pure mischief! Double-edged claws out!`,
        (m, x) => `Is <b>${m.san}</b> crazy? Yes. Does it scare hoomans? Also yes!`,
        (m, x) => `Playful bite trap set right on ${x.sq}!`,
        (m, x) => `Spicy shrimp move (${x.ev})—survive if you can!`,
        (m, x) => `Chaos bonus unlocked for <b>${m.san}</b>!`,
        (m, x) => `Hehehe sneaky! Hope they miss the refutation!`
      ],
      inaccuracy: [
        (m, x) => `Tiny ear-twitch! Slightly goofy step on ${x.sq}.`,
        (m, x) => `Mmm a little dusty—try <b>${m.bestMoveSan}</b> next game.`,
        (m, x) => `Dropped ${x.lossPawns} kibbles. No spray bottle needed yet!`,
        (m, x) => `Slightly sleepy paw—coffee time?`,
        (m, x) => `Lost a tiny bit of zoomie speed (${x.ev}).`,
        (m, x) => `Minor wobble! Shake your whiskers and lock in.`,
        (m, x) => `A hair soft on ${x.sq}—still totally winnable.`,
        (m, x) => `Chased the wrong dust bunny for half a second.`,
        (m, x) => `Tiny oops—my tail barely moved.`,
        (m, x) => `Yellow sticker for <b>${m.san}</b>. You're good!`,
        (m, x) => `Slight detour on ${x.sq}—stay sharp!`,
        (m, x) => `Not quite top-shelf, still fine to nap on.`
      ],
      mistake: [
        (m, x) => `Airplane ears activated! <b>${m.san}</b> slipped hard (${x.ev})!`,
        (m, x) => `Soft hiss! Left a juicy tuna target on ${x.sq}!`,
        (m, x) => `Knocked the teacup right to the rim!`,
        (m, x) => `Oopsie daisy—that dropped ${x.lossPawns} pawns of salmon!`,
        (m, x) => `Got distracted by a laser dot on the wall!`,
        (m, x) => `Eek! Your ${x.piece} looks nervous on ${x.sq}!`,
        (m, x) => `Look at <b>${m.bestMoveSan}</b>—way safer spot for your paws!`,
        (m, x) => `My whiskers bent straight backward on <b>${m.san}</b>!`,
        (m, x) => `Uh oh, big dog energy coming right after <b>${m.san}</b>!`,
        (m, x) => `Slightly cursed play in the ${x.phase}.`,
        (m, x) => `Bonk! Dropped momentum hard (${x.prevEv} → ${x.ev}).`,
        (m, x) => `Sighs heavily in cat… check that reply!`
      ],
      miss: [
        (m, x) => `THE SNACK WAS UNGUARDED!! <b>${m.san}</b> walked right past it!`,
        (m, x) => `Missed the fattest mouse of the year on ${x.sq}!`,
        (m, x) => `I literally screamed meow at <b>${m.bestMoveSan}</b>!`,
        (m, x) => `They tripped over the rug and you helped them stand back up!`,
        (m, x) => `Blinked right through a free feast!`,
        (m, x) => `My claws are itchy just staring at the missed <b>${m.bestMoveSan}</b>!`,
        (m, x) => `Laser dot stayed still for 10 seconds and you missed it!`,
        (m, x) => `OH NO—you let them crawl out from under the blanket!`,
        (m, x) => `Missed pounce! Always swat the free piece!`,
        (m, x) => `Heartbroken tiny meow on ${x.sq} (${x.ev}).`,
        (m, x) => `Free shrimp rolled off the table untouched!`,
        (m, x) => `Oof, skipped the knockout swipe!`
      ],
      blunder: [
        (m, x) => `MEGA HISS!! Full Halloween-cat arched back on <b>${m.san}</b>!`,
        (m, x) => `Straight into the bathwater! (${x.prevEv} → ${x.ev})!`,
        (m, x) => `WHO turned on the vacuum cleaner in the ${x.phase}?!`,
        (m, x) => `RIP! That knocked the entire bookshelf onto the board!`,
        (m, x) => `Even 250-Elo Shrimp is squinting at <b>${m.san}</b>!`,
        (m, x) => `Hiding under the bed until next game after <b>${m.san}</b>!`,
        (m, x) => `Massive salmon donation on ${x.sq}!`,
        (m, x) => `Your ${x.piece} literally jumped straight into their mouth!`,
        (m, x) => `Spray-bottle moment!! Check <b>${m.bestMoveSan}</b>!`,
        (m, x) => `My soul left my paws seeing <b>${m.san}</b>!`,
        (m, x) => `Cat-astrophic crash (${x.ev})!`,
        (m, x) => `Okay pretend that move was just a keyboard nap.`
      ],
      worst: [
        (m, x) => `Certified keyboard-butt press: <b>${m.san}</b> is DEAD LAST!`,
        (m, x) => `Not a single neuron connected on ${x.sq}. Iconic!`,
        (m, x) => `Maximum orange-cat energy—rock bottom of every move!`,
        (m, x) => `I literally chewed my own paw and still rated it higher!`,
        (m, x) => `Dead last! Trophy made of crumpled foil awarded!`,
        (m, x) => `Reverse-engine grandmaster move: <b>${m.san}</b> (${x.ev})!`,
        (m, x) => `Even a goldfish hits a better square than ${x.sq}!`,
        (m, x) => `Speedran the literal worst legal move on Earth!`,
        (m, x) => `Wait… did a moth land on your trackpad?`,
        (m, x) => `Zero mercy, bottom of the litter box (${x.ev})!`,
        (m, x) => `Historic chaos! Nobody could recreate <b>${m.san}</b>!`,
        (m, x) => `Print that move out and let me shred it!`
      ]
    },
    levy: {
      brilliant: [
        (m, x) => `NO SHOT!! <b>${m.san}</b>!! My camera just shook off the desk!`,
        (m, x) => `STOP EVERYTHING AND CALL MAGNUS! <b>${m.san}</b> IS INSANE!`,
        (m, x) => `Pure unadulterated chess violence on ${x.sq} (${x.ev})!`,
        (m, x) => `I'm putting <b>${m.san}</b> on a billboard in Times Square!`,
        (m, x) => `WHAT A SACRIFICE! Fearless, ruthless, brilliant!`,
        (m, x) => `Eval bar just hit the ceiling like a SpaceX rocket!`,
        (m, x) => `Hall-of-fame screenshot right here: <b>${m.san}</b>!`,
        (m, x) => `He threw the ${x.piece} into the sun and WON!`,
        (m, x) => `Oh, that's NASTY! Unbelievable tactical sight!`,
        (m, x) => `Pure cinema! Literally textbook brilliance!`,
        (m, x) => `Double exclamation marks don't even do <b>${m.san}</b> justice!`,
        (m, x) => `Somebody check this player for a neural chip after <b>${m.san}</b>!`
      ],
      great: [
        (m, x) => `ONLY MOVE! One millimeter off and you're cooked—<b>${m.san}</b>!`,
        (m, x) => `Ice cold clutch gene! Every other move drops a ton!`,
        (m, x) => `Boom! Blue exclamation on ${x.sq}—respect the precision!`,
        (m, x) => `You hear that? That's your opponent realizing <b>${m.san}</b> works!`,
        (m, x) => `Surgical lifeline! Held the whole game at ${x.ev}!`,
        (m, x) => `Nerves of titanium finding <b>${m.san}</b>!`,
        (m, x) => `Single winning move and you hammered it home!`,
        (m, x) => `Sharpest move in town—zero hesitation!`,
        (m, x) => `Danger levels 100% mastered with <b>${m.san}</b>!`,
        (m, x) => `High-pressure chess, A+ execution!`,
        (m, x) => `Saved the entire graph on ${x.sq}!`,
        (m, x) => `Big players show up with moves like <b>${m.san}</b>!`
      ],
      best: [
        (m, x) => `Engine-certified banger: <b>${m.san}</b> (${x.ev})!`,
        (m, x) => `Top line, clean line, mean line!`,
        (m, x) => `Pure Stockfish green on ${x.sq}!`,
        (m, x) => `Execute cleanly, zero mercy: <b>${m.san}</b>!`,
        (m, x) => `Not a single flaw—textbook ${x.phase} chess!`,
        (m, x) => `Right off the #1 line on the eval screen!`,
        (m, x) => `Crispy, sharp, exact: love to see <b>${m.san}</b>!`,
        (m, x) => `Every square locked down cleanly!`,
        (m, x) => `Star badge earned with effortless precision!`,
        (m, x) => `That's how you suffocate an opponent step by step!`,
        (m, x) => `Zero wasted tempo on ${x.sq}. Keep cooking!`,
        (m, x) => `Cleanest move in the zip code: <b>${m.san}</b>.`
      ],
      excellent: [
        (m, x) => `Super solid <b>${m.san}</b>—barely loses anything (${x.ev}).`,
        (m, x) => `Strong, practical, engine-approved vibes!`,
        (m, x) => `Crisp ${x.piece} move in the ${x.phase}!`,
        (m, x) => `Respectable precision on ${x.sq}—only ${x.lossPawns} off #1!`,
        (m, x) => `Playing clean chess like you actually review your games!`,
        (m, x) => `Smart, controlled, no nonsense with <b>${m.san}</b>.`,
        (m, x) => `Keeps the opponent sweating heavily!`,
        (m, x) => `Almost dead-on Stockfish's favourite move!`,
        (m, x) => `Very tidy technique—thumbs way up!`,
        (m, x) => `Keeping every piece active and lethal!`,
        (m, x) => `Strong human pick on ${x.sq}.`,
        (m, x) => `No blunders, all gas—nice <b>${m.san}</b>!`
      ],
      good: [
        (m, x) => `Totally fine move—keeps things rolling smoothly!`,
        (m, x) => `Safe, playable <b>${m.san}</b> (${x.ev}).`,
        (m, x) => `Nothing flashy, nothing broken. Solid day!`,
        (m, x) => `Decent hand in the ${x.phase}.`,
        (m, x) => `Okay! Waiting for the right moment to explode.`,
        (m, x) => `Respectable choice on ${x.sq}—keep your guard up!`,
        (m, x) => `Fine enough! Not every move belongs on TikTok.`,
        (m, x) => `Steady chess! Moving right along.`,
        (m, x) => `Playable and solid—save energy for endgame!`,
        (m, x) => `Calm checkmark on <b>${m.san}</b>.`,
        (m, x) => `Decent setup, keeps your pieces safe.`,
        (m, x) => `Standard human chess—all good!`
      ],
      book: [
        (m, x) => `Right off the ${x.openingName} playlist!`,
        (m, x) => `Opening theory on autopilot—nice prep!`,
        (m, x) => `Wait till someone forgets theory in 3 moves!`,
        (m, x) => `Textbook ${x.openingName} step on ${x.sq}.`,
        (m, x) => `Both sides watched the same opening video!`,
        (m, x) => `Classic book line—zero time burned!`,
        (m, x) => `Clean prep with <b>${m.san}</b>!`,
        (m, x) => `Theory cruise control engaged!`,
        (m, x) => `Standard stuff—bring on the middlegame chaos!`,
        (m, x) => `Straight from the archives: <b>${m.san}</b>.`,
        (m, x) => `Solid ${x.openingName} foundation.`,
        (m, x) => `Still in book! Time to test memory!`
      ],
      tricky: [
        (m, x) => `Straight-up BLITZ FILTH with <b>${m.san}</b>!`,
        (m, x) => `Engine says dubious, humans say "OH NO I'M DEAD"!`,
        (m, x) => `Maximum street-fight energy on ${x.sq} (${x.ev})!`,
        (m, x) => `Somebody brought chaos to a classical party!`,
        (m, x) => `Poisoned move! Defending this with 15s left is misery!`,
        (m, x) => `I respect the sheer audacity of <b>${m.san}</b>!`,
        (m, x) => `Hope chess? Maybe. Hilarious when it works? 100%!`,
        (m, x) => `Throws a wrench straight into their brain!`,
        (m, x) => `Spicy bluff on ${x.sq}—let's see if they crack!`,
        (m, x) => `Great content move: <b>${m.san}</b>!`,
        (m, x) => `Objectively risky, practically terrifying!`,
        (m, x) => `Total disrespect—roll the dice!`
      ],
      inaccuracy: [
        (m, x) => `Slightly soft on ${x.sq}—check <b>${m.bestMoveSan}</b>!`,
        (m, x) => `Small slip of ${x.lossPawns} pawns—keep the clamp tight!`,
        (m, x) => `Eh, a bit passive in the ${x.phase}.`,
        (m, x) => `Letting them breathe just a fraction too much!`,
        (m, x) => `Not a disaster, just a yellow warning tap.`,
        (m, x) => `Slightly sleepy move—wake up before tactics hit!`,
        (m, x) => `Giving back a tiny bite of advantage (${x.ev}).`,
        (m, x) => `A touch slow! Stay active!`,
        (m, x) => `Could've cranked the pressure higher than <b>${m.san}</b>.`,
        (m, x) => `Minor drift—easy fix next game!`,
        (m, x) => `Slightly off-script on ${x.sq}.`,
        (m, x) => `Mild inaccuracy—tighten up!`
      ],
      mistake: [
        (m, x) => `YIKES—<b>${m.san}</b> just invited real trouble!`,
        (m, x) => `Check danger levels!! Massive dip (${x.prevEv} → ${x.ev})!`,
        (m, x) => `Oh no, you let them right back into the game on ${x.sq}!`,
        (m, x) => `Orange question mark of regret right there!`,
        (m, x) => `Painful slip—<b>${m.bestMoveSan}</b> kept everything safe!`,
        (m, x) => `I literally face-palmed at <b>${m.san}</b>!`,
        (m, x) => `Dropped ${x.lossPawns} pawns of control in one blink!`,
        (m, x) => `Real tactical opening gifted on ${x.sq}!`,
        (m, x) => `Hold your breath—counterplay incoming!`,
        (m, x) => `Rough one in the ${x.phase}!`,
        (m, x) => `Momentum just flipped teams after <b>${m.san}</b>!`,
        (m, x) => `Always scan threats before putting the ${x.piece} on ${x.sq}!`
      ],
      miss: [
        (m, x) => `YOU HAD 'EM!! <b>${m.bestMoveSan}</b> was game over!`,
        (m, x) => `How do we leave a free win sitting on ${x.sq}?!`,
        (m, x) => `I'm screaming at the monitor—<b>${m.bestMoveSan}</b>!!`,
        (m, x) => `They practically resigned and you said "no, keep playing"!`,
        (m, x) => `Jailbreak of the century after <b>${m.san}</b>!`,
        (m, x) => `Checks, captures, attacks—you missed the knockout!`,
        (m, x) => `Brutal blind spot! Re-read that tactic!`,
        (m, x) => `Opponent just got a second life (${x.ev})!`,
        (m, x) => `Oof, missed the biggest punch of the game!`,
        (m, x) => `So close to greatness—one move away!`,
        (m, x) => `They literally handed you the trophy and you handed it back!`,
        (m, x) => `Heartbreaking miss on ${x.sq}!`
      ],
      blunder: [
        (m, x) => `STOP THE STREAM! <b>${m.san}</b> is a catastrophic blunder!`,
        (m, x) => `Guess the Elo just tanked off the screen (${x.prevEv} → ${x.ev})!`,
        (m, x) => `My chair just broke leaning back at <b>${m.san}</b>!`,
        (m, x) => `OH NO!! Everything just went up in flames on ${x.sq}!`,
        (m, x) => `Blame the lag! Blame the cat! Blame anything after <b>${m.san}</b>!`,
        (m, x) => `Two big red question marks—brutal turn!`,
        (m, x) => `The eval bar literally fell through the floorboards!`,
        (m, x) => `Please pause the game and stare at ${x.sq}!`,
        (m, x) => `Absolute horror movie in the ${x.phase}!`,
        (m, x) => `That hurt to watch in slow motion (${x.ev})!`,
        (m, x) => `Classic blunder—happens to the best of us!`,
        (m, x) => `Pain! Pure unfiltered chess pain!`
      ],
      worst: [
        (m, x) => `DEAD LAST! Mathematically impossible to play worse than <b>${m.san}</b>!`,
        (m, x) => `Stockfish scrolled down 40 moves to find <b>${m.san}</b>!`,
        (m, x) => `Reverse-engine World Champion right here on ${x.sq}!`,
        (m, x) => `Straight into the Blunder Louvre—zero hesitation!`,
        (m, x) => `How did you dodge every single decent move on the board?!`,
        (m, x) => `Pure comedy! Out of every legal move, you picked the nuke!`,
        (m, x) => `I genuinely didn't know <b>${m.san}</b> was even possible (${x.ev})!`,
        (m, x) => `Rock bottom badge unlocked! Historic!`,
        (m, x) => `Frame this moment for future generations: <b>${m.san}</b>!`,
        (m, x) => `Maximum self-destruction on ${x.sq}!`,
        (m, x) => `Even blindfolded random clicks beat <b>${m.san}</b>!`,
        (m, x) => `Iconic worst move—respect the dedication!`
      ]
    }
  };
  for (const cid of Object.keys(MEGA_COACH_LINES)) {
    for (const bk of Object.keys(MEGA_COACH_LINES[cid])) {
      COACHES[cid].lines[bk].push(...MEGA_COACH_LINES[cid][bk]);
    }
  }

  // Maggy Carl Expansion Pack (+270 unique lines -> 348 exact parity with Paper, Shrimp & Levy!)
  const MAGGY_EXPANSION_LINES = {
    brilliant: [
      (m, x) => `Oh, fancy! <b>${m.san}</b> actually works out to ${x.ev}. Well spotted.`,
      (m, x) => `Rarely impressed, yet <b>${m.san}</b> deserves a nod.`,
      (m, x) => `Giving up the ${x.piece} on ${x.sq}—clean, bold, objectively winning.`,
      (m, x) => `That looked suspicious for two seconds, then totally brilliant.`,
      (m, x) => `I like players who aren't afraid to calculate deeply: <b>${m.san}</b>.`,
      (m, x) => `Textbook attacking courage on ${x.sq} (${x.ev}).`,
      (m, x) => `Not many amateurs find <b>${m.san}</b> in a real game.`,
      (m, x) => `You broke the rules and got rewarded. Respect.`,
      (m, x) => `Clean sacrifice. Honestly, I'd clip that one.`,
      (m, x) => `That ${x.piece} wasn't doing much alive anyway—<b>${m.san}</b>!`,
      (m, x) => `Deep clearance on ${x.sq}. Zero flaws in the math.`,
      (m, x) => `World-class nerve finding <b>${m.san}</b> (${x.ev}).`,
      (m, x) => `You just forced their entire defence into retirement.`,
      (m, x) => `Brilliant move. Try not to blunder it back next turn.`,
      (m, x) => `Simple once you see it, terrifying if you don't: <b>${m.san}</b>.`,
      (m, x) => `Even Stockfish smiled at <b>${m.san}</b>.`,
      (m, x) => `Sharpest idea on the board by a mile (${x.ev}).`,
      (m, x) => `Tactical perfection on ${x.sq}. Keep playing like that.`,
      (m, x) => `Pure audacity, zero hope chess—<b>${m.san}</b> works cleanly.`,
      (m, x) => `That's the kind of move that wins tournaments.`,
      (m, x) => `Uncompromising and accurate. Hard to beat that combo.`,
      (m, x) => `Alright, I admit it—<b>${m.san}</b> was nasty.`
    ],
    great: [
      (m, x) => `Sharp eye. Literally everything else slips here.`,
      (m, x) => `That single move (<b>${m.san}</b>) saved your entire evaluation (${x.ev}).`,
      (m, x) => `Good composure finding the lone strong move on ${x.sq}.`,
      (m, x) => `High-level defence—or attack. Either way, exact.`,
      (m, x) => `Only real players find <b>${m.san}</b> when it counts.`,
      (m, x) => `Clean precision in a messy ${x.phase}.`,
      (m, x) => `Nice! You refused to blink under pressure.`,
      (m, x) => `Right answer on the only test that mattered.`,
      (m, x) => `Tightrope walked cleanly with <b>${m.san}</b>.`,
      (m, x) => `Everything else loses ground. Solid focus.`,
      (m, x) => `Good calculation respecting the tactical threat.`,
      (m, x) => `Almost slipped, caught it just in time: <b>${m.san}</b>.`,
      (m, x) => `Exact timing with the ${x.piece} on ${x.sq}.`,
      (m, x) => `Tough position, zero panic. Well done.`,
      (m, x) => `Blue exclamation earned legitimately.`,
      (m, x) => `One move separates winning from throwing—you picked right.`,
      (m, x) => `That's champion-level calm right there.`,
      (m, x) => `Kept all your pieces speaking the same language.`,
      (m, x) => `Most people crack here. Nice hold with <b>${m.san}</b>.`,
      (m, x) => `Surgical accuracy in the ${x.phase} (${x.ev}).`,
      (m, x) => `Respectable find—zero wasted tempo.`,
      (m, x) => `Clinical. Moving on.`
    ],
    best: [
      (m, x) => `Yep, that's the move (${x.ev}).`,
      (m, x) => `Simple, quiet, exact—<b>${m.san}</b>.`,
      (m, x) => `No complaints. Top engine pick.`,
      (m, x) => `Cleanest move on the board on ${x.sq}.`,
      (m, x) => `Very comfortable position after <b>${m.san}</b>.`,
      (m, x) => `Zero centipawns left on the table.`,
      (m, x) => `Textbook ${x.phase} discipline.`,
      (m, x) => `That's just how chess is supposed to be played.`,
      (m, x) => `Putting the ${x.piece} exactly where it belongs.`,
      (m, x) => `Smooth squeeze—nothing flashy, completely winning or solid.`,
      (m, x) => `Strong reply. Makes their life uncomfortable.`,
      (m, x) => `Hard to ask for anything cleaner than <b>${m.san}</b>.`,
      (m, x) => `Right on the #1 beam.`,
      (m, x) => `Good. Keep chaining moves like that.`,
      (m, x) => `Effortless precision on ${x.sq}.`,
      (m, x) => `Exactly how I'd handle it.`,
      (m, x) => `Every square covered cleanly.`,
      (m, x) => `Taking away their counterplay nicely.`,
      (m, x) => `Calm, strong, inevitable: <b>${m.san}</b>.`,
      (m, x) => `Nothing wrong with pure perfection.`,
      (m, x) => `Solid brick in the position (${x.ev}).`,
      (m, x) => `Nice tempo—straight into my playbook.`
    ],
    excellent: [
      (m, x) => `Really close to best. Very practical.`,
      (m, x) => `Hard to fault <b>${m.san}</b> (${x.ev}).`,
      (m, x) => `Healthy, tidy improvement in the ${x.phase}.`,
      (m, x) => `Only ${x.lossPawns} pawns off top choice—completely fine.`,
      (m, x) => `Still looks great from here.`,
      (m, x) => `Solid human precision on ${x.sq}.`,
      (m, x) => `Good control, zero reckless weaknesses.`,
      (m, x) => `Reasonable and calm—my kind of move.`,
      (m, x) => `Pieces stay active and coordinated.`,
      (m, x) => `Doesn't complicate anything unnecessarily.`,
      (m, x) => `Keeps the initiative rolling forward.`,
      (m, x) => `Smooth enough to win comfortably.`,
      (m, x) => `Clean technique with the ${x.piece}.`,
      (m, x) => `Still firmly on track (${x.ev}).`,
      (m, x) => `Practical choice—tough to meet over the board.`,
      (m, x) => `Nice unhurried strengthening move.`,
      (m, x) => `Zero drama, minimal drop.`,
      (m, x) => `Very solid work on ${x.sq}.`,
      (m, x) => `Not quite #1, still totally winning or safe.`,
      (m, x) => `Respectable choice in the ${x.phase}.`,
      (m, x) => `Good prophylactic thinking.`,
      (m, x) => `Right in the pocket.`
    ],
    good: [
      (m, x) => `Fine. Keeps things playable.`,
      (m, x) => `Nothing terrible about <b>${m.san}</b>.`,
      (m, x) => `Reasonable ${x.piece} move in the ${x.phase}.`,
      (m, x) => `Slightly passive, still fine (${x.ev}).`,
      (m, x) => `Steady enough—just don't drift too far.`,
      (m, x) => `Cleanly leaves no hanging headaches on ${x.sq}.`,
      (m, x) => `Workable setup. Plenty of chess left.`,
      (m, x) => `A bit softer than top choice, totally acceptable.`,
      (m, x) => `Practical move if you're low on time.`,
      (m, x) => `Not inspiring, not bad either.`,
      (m, x) => `Safe square for the ${x.piece}.`,
      (m, x) => `Still fighting cleanly (${x.ev}).`,
      (m, x) => `Calm move—now look for sharper plans.`,
      (m, x) => `You can get away with <b>${m.san}</b> here.`,
      (m, x) => `Normal club-level choice.`,
      (m, x) => `Maintains balance nicely.`,
      (m, x) => `Quiet brick—keeps the structure intact.`,
      (m, x) => `Acceptable dip (${x.lossPawns} pawns).`,
      (m, x) => `Nothing collapsed, game goes on.`,
      (m, x) => `Tidy enough to keep squeezing.`,
      (m, x) => `Decent developing idea.`,
      (m, x) => `Fair move. Wake up for the next tactic.`
    ],
    book: [
      (m, x) => `Classic ${x.openingName}. Nothing new under the sun.`,
      (m, x) => `Straight out of opening theory on ${x.sq}.`,
      (m, x) => `Fine prep. Now let's see your middlegame.`,
      (m, x) => `Standard ${x.openingName} DNA—solid.`,
      (m, x) => `I played this exact line in a world title match once. Maybe.`,
      (m, x) => `Still cruising through ${x.openingName} (${x.ev}).`,
      (m, x) => `Zero surprises yet. Well studied.`,
      (m, x) => `Good foundation in the ${x.openingName}.`,
      (m, x) => `Respectable theoretical move.`,
      (m, x) => `Everything normal so far on ${x.sq}.`,
      (m, x) => `Textbook roadmap—clean setup.`,
      (m, x) => `Book checkmark. Actual chess starts soon.`,
      (m, x) => `Solid ${x.openingName} footprint.`,
      (m, x) => `Comfortable theoretical step.`,
      (m, x) => `Clean development via ${x.openingName} theory.`,
      (m, x) => `Not a blunder yet. Good sign.`,
      (m, x) => `Familiar ${x.openingName} territory.`,
      (m, x) => `Classical opening discipline.`,
      (m, x) => `Standard reply—keeps everything balanced.`,
      (m, x) => `Right on schedule in the ${x.openingName}.`,
      (m, x) => `Nice memory. Now think for yourself.`,
      (m, x) => `Pure opening routine.`
    ],
    forced: [
      (m, x) => `Zero alternatives. Play it fast and save your clock.`,
      (m, x) => `Literally the only legal way out on ${x.sq}.`,
      (m, x) => `Engine skipped thinking here—<b>${m.san}</b> only.`,
      (m, x) => `Pinned, blocked, or checked. Mandatory reply.`,
      (m, x) => `Easy premove territory: <b>${m.san}</b>.`,
      (m, x) => `Back to real decisions after forced <b>${m.san}</b>.`
    ],
    tricky: [
      (m, x) => `Practical blitz nonsense—I kind of admire it.`,
      (m, x) => `Objectively questionable, psychologically annoying.`,
      (m, x) => `Classic trap energy on ${x.sq}. Good luck defending it.`,
      (m, x) => `Dubious math, sneaky intent (${x.ev}).`,
      (m, x) => `Not how I play classical, still funny in rapid.`,
      (m, x) => `Making them work for the refutation—smart gamble.`,
      (m, x) => `Spicy try with <b>${m.san}</b>. Might actually work.`,
      (m, x) => `Throws a wrench into their comfortable plan.`,
      (m, x) => `Risky? Yes. Boring? Never.`,
      (m, x) => `If they panic, you're suddenly winning.`,
      (m, x) => `Cheeky attempt on ${x.sq}.`,
      (m, x) => `Living dangerously in the ${x.phase}.`,
      (m, x) => `Forces real calculation from the opponent.`,
      (m, x) => `Playable poison—just don't expect Stockfish to clap.`,
      (m, x) => `A bit reckless, very human.`,
      (m, x) => `Bold practical shot. Let's see if they fold.`,
      (m, x) => `Hope chess with extra style points.`,
      (m, x) => `Slightly sketchy, totally entertaining.`,
      (m, x) => `Good flag move if they're under a minute.`,
      (m, x) => `Double-edged sword swung with confidence.`,
      (m, x) => `Not pure theory, definitely pure mischief.`,
      (m, x) => `I'll allow it—just for the drama.`
    ],
    inaccuracy: [
      (m, x) => `Slightly sloppy. <b>${m.bestMoveSan}</b> was cleaner.`,
      (m, x) => `Minor drift on ${x.sq} (${x.lossPawns} pawns).`,
      (m, x) => `Just a bit impatient in the ${x.phase}.`,
      (m, x) => `Could've clamped down way harder with <b>${m.bestMoveSan}</b>.`,
      (m, x) => `Small concession—nothing tragic yet.`,
      (m, x) => `You gave them an unnecessary breath.`,
      (m, x) => `Yellow mark. Tighten up the accuracy.`,
      (m, x) => `Not awful, just noticeably less crisp.`,
      (m, x) => `A quick pause spots <b>${m.bestMoveSan}</b> easily.`,
      (m, x) => `Letting a nice edge get slightly fuzzy.`,
      (m, x) => `Meh. Fine at 1200, annoying at 2800.`,
      (m, x) => `Small slip—easy habit to fix.`,
      (m, x) => `Slight loss of coordination on ${x.sq}.`,
      (m, x) => `Compare how active your pieces stay after <b>${m.bestMoveSan}</b>.`,
      (m, x) => `A touch too soft right here.`,
      (m, x) => `You rushed that one.`,
      (m, x) => `Half a tempo handed back for free.`,
      (m, x) => `Tiny dent in the eval (${x.ev}).`,
      (m, x) => `Precision slipped just a hair.`,
      (m, x) => `Slightly sleepy move—wake up for the middlegame.`,
      (m, x) => `Minor crack opened near ${x.sq}.`,
      (m, x) => `Next time, check <b>${m.bestMoveSan}</b> first.`
    ],
    mistake: [
      (m, x) => `Yeah, that hurts (${x.prevEv} → ${x.ev}).`,
      (m, x) => `Too loose on ${x.sq}. Check <b>${m.bestMoveSan}</b>.`,
      (m, x) => `Clear oversight in the ${x.phase}.`,
      (m, x) => `That just handed them real counterplay.`,
      (m, x) => `Noticeable drop (${x.lossPawns} pawns). Slow down.`,
      (m, x) => `I'm not mad, just disappointed in <b>${m.san}</b>.`,
      (m, x) => `Should've scanned their threats one second longer.`,
      (m, x) => `Turning point right here (${x.prevEv} → ${x.ev}).`,
      (m, x) => `Awkward placement for the ${x.piece}.`,
      (m, x) => `You made an easy position needlessly stressful.`,
      (m, x) => `Orange mark earned—review <b>${m.bestMoveSan}</b>.`,
      (m, x) => `Lost the thread on ${x.sq}.`,
      (m, x) => `Big gift compared to how cleanly you played earlier.`,
      (m, x) => `Worth bookmarking so you stop repeating it.`,
      (m, x) => `That drops serious control (${x.ev}).`,
      (m, x) => `Classic rushed-move mistake.`,
      (m, x) => `Check why <b>${m.bestMoveSan}</b> stopped everything cold.`,
      (m, x) => `Letting their pieces wake up unnecessarily.`,
      (m, x) => `Slippery footing in the ${x.phase}.`,
      (m, x) => `Not quite world-champion form on <b>${m.san}</b>.`,
      (m, x) => `Serious stumble—tactics are wide awake now.`,
      (m, x) => `Give yourself three extra seconds next time.`
    ],
    miss: [
      (m, x) => `Oh, painful miss. <b>${m.bestMoveSan}</b> wrapped it up.`,
      (m, x) => `Free gift walked straight past you on ${x.sq}.`,
      (m, x) => `You had the exact tactic sitting there—<b>${m.bestMoveSan}</b>!`,
      (m, x) => `Always punish blunders before playing autopilot moves.`,
      (m, x) => `Biggest missed chance of the game so far.`,
      (m, x) => `One extra glance at checks &amp; captures spots <b>${m.bestMoveSan}</b>.`,
      (m, x) => `They practically begged you to play <b>${m.bestMoveSan}</b>.`,
      (m, x) => `Ouch. Letting them off the hook hurts.`,
      (m, x) => `Missed knockout blow on ${x.sq}.`,
      (m, x) => `Next time, take a breath when your opponent hangs something.`,
      (m, x) => `Classic blind spot—so close to winning cleanly.`,
      (m, x) => `That chance doesn't come around twice.`,
      (m, x) => `Passed up a crushing reply in <b>${m.bestMoveSan}</b>.`,
      (m, x) => `So frustrating to watch—<b>${m.bestMoveSan}</b> was forced win!`,
      (m, x) => `Red X deserved for leaving that on the board.`,
      (m, x) => `Should've smelled blood after their last move.`,
      (m, x) => `Too polite! Take what they hand you.`,
      (m, x) => `Even a sleepy glance catches <b>${m.bestMoveSan}</b>.`,
      (m, x) => `Left the door wide open and walked right past it.`,
      (m, x) => `Burn that missed pattern into memory.`,
      (m, x) => `You gave them an extra life for zero reason.`,
      (m, x) => `Big sigh on ${x.sq}.`
    ],
    blunder: [
      (m, x) => `Oof. That's just straight-up awful (${x.prevEv} → ${x.ev}).`,
      (m, x) => `Please tell me your mouse slipped on <b>${m.san}</b>.`,
      (m, x) => `Eval bar just jumped off a cliff (${x.ev}).`,
      (m, x) => `Even Shrimp wouldn't blunder <b>${m.san}</b>… okay maybe Shrimp would.`,
      (m, x) => `Catastrophic slip on ${x.sq}. Study <b>${m.bestMoveSan}</b>.`,
      (m, x) => `Major meltdown in the ${x.phase}.`,
      (m, x) => `That single click cost you the entire game.`,
      (m, x) => `Never play <b>${m.san}</b> without checking replies!`,
      (m, x) => `Brutal ${x.lossPawns}-pawn swing in one move.`,
      (m, x) => `I literally looked away from the screen after <b>${m.san}</b>.`,
      (m, x) => `Double question mark earned the hard way.`,
      (m, x) => `Completely flipped the script (${x.prevEv} → ${x.ev}).`,
      (m, x) => `Total brain-freeze on ${x.sq}.`,
      (m, x) => `That hurts my soul as a classical player.`,
      (m, x) => `Hard reset required after that one.`,
      (m, x) => `You just threw away all your hard work.`,
      (m, x) => `Peak chaos achieved—now check <b>${m.bestMoveSan}</b>.`,
      (m, x) => `Huge tactical leak. Always scan checks first.`,
      (m, x) => `Well… at least the graph looks dramatic now.`,
      (m, x) => `I need a coffee after looking at <b>${m.san}</b>.`,
      (m, x) => `Nightmare swing in the ${x.phase}.`,
      (m, x) => `Save that one under "what NOT to play."`
    ],
    worst: [
      (m, x) => `Dead last. Out of every single legal move.`,
      (m, x) => `Honestly impressive how bad <b>${m.san}</b> is.`,
      (m, x) => `Stockfish ranked <b>${m.san}</b> at the very bottom of the trench.`,
      (m, x) => `Peak anti-chess mastery on ${x.sq}.`,
      (m, x) => `Every single alternative scored better—literally all of them.`,
      (m, x) => `I have never seen a grandmaster pick <b>${m.san}</b>. Ever.`,
      (m, x) => `Skull badge achieved with flying colours.`,
      (m, x) => `If you tried to lose on purpose, you'd still struggle to top <b>${m.san}</b>.`,
      (m, x) => `Absolute bottom-shelf move (${x.ev}).`,
      (m, x) => `Did a cat step on your trackpad?`,
      (m, x) => `Maximum-damage selection on ${x.sq}.`,
      (m, x) => `Compare <b>${m.san}</b> with <b>${m.bestMoveSan}</b>—painful contrast.`,
      (m, x) => `Only way from here is up. Way up.`,
      (m, x) => `My ratings dropped 20 points just watching <b>${m.san}</b>.`,
      (m, x) => `Historic low-water mark in the ${x.phase}.`,
      (m, x) => `Screenshot it for the comedy folder.`,
      (m, x) => `That belongs in a museum of bad decisions.`,
      (m, x) => `Unbelievably tragic timing on ${x.sq}.`,
      (m, x) => `Dead-last move. Next turn can't possibly be worse.`,
      (m, x) => `Stockfish just asked for a refund.`,
      (m, x) => `Zero mercy for <b>${m.san}</b>—pure rock bottom.`,
      (m, x) => `Respect the dedication to finding the single worst option.`
    ]
  };
  for (const bk of Object.keys(MAGGY_EXPANSION_LINES)) {
    COACHES.maggy.lines[bk].push(...MAGGY_EXPANSION_LINES[bk]);
  }

  // Iconic Piece-Sacrifice & Forced-Mate-In-M Hype Lines (prioritized for !! Brilliant!)
  const SAC_MATE_LINES = {
    paper: [
      (m, x) => `WHAT A BRILLIANT SACRIFICE! <b>${m.san}</b> offers the ${x.sacPiece} and forces <b>CHECKMATE IN ${x.mateIn}</b>!`,
      (m, x) => `And in this position, they sacrificed… the <b>${x.sacPiece.toUpperCase()}</b>! Straight into forced mate in ${x.mateIn}.`,
      (m, x) => `Frame <b>${m.san}</b> on the wall—a fearless ${x.sacPiece} sacrifice leading into mate in ${x.mateIn}!`,
      (m, x) => `Pure chess art: <b>${m.san}</b> throws away the ${x.sacPiece} for an unstoppable mate in ${x.mateIn}.`
    ],
    shrimp: [
      (m, x) => `MEOWWW!! <b>${m.san}</b>!! THEY SACRIFICED… THE <b>${x.sacShout}</b>!! FORCED MATE IN ${x.mateIn} — EXTRA TUNA!!`,
      (m, x) => `WHAT A BRILLIANT SACRIFICE!! <b>${m.san}</b> knocked the ${x.sacPiece} off the table into <b>MATE IN ${x.mateIn}</b>!!`,
      (m, x) => `OH MY WHISKERS!! Offering the ${x.sacPiece} for forced mate in ${x.mateIn}?! PURE TIGER ENERGY!!`,
      (m, x) => `PURRRRR!! <b>${m.san}</b> just ended their whole career in <b>${x.mateIn} move${x.mateIn === 1 ? "" : "s"}</b>!!`
    ],
    levy: [
      (m, x) => `AND IN THIS POSITION, THEY SACRIFICED… <b>THE ${x.sacShout}!!!!</b> LEADING INTO <b>FORCED MATE IN ${x.mateIn}!!</b>`,
      (m, x) => `WHAT A BRILLIANT SACRIFICE!! <b>${m.san}</b> GIVES UP THE ${x.sacPiece.toUpperCase()} FOR <b>CHECKMATE IN ${x.mateIn}!!</b>`,
      (m, x) => `STOP THE STREAM!! CALL THE POLICE!! <b>${m.san}</b> SACRIFICES THE ${x.sacShout} — <b>MATE IN ${x.mateIn}!!</b>`,
      (m, x) => `OH MY GOD! <b>${m.san}</b>!! THE ${x.sacShout}!! UNSTOPPABLE MATE IN ${x.mateIn}!!`
    ],
    maggy: [
      (m, x) => `Clean. <b>${m.san}</b> sacrifices the ${x.sacPiece} straight into forced mate in <b>${x.mateIn}</b>.`,
      (m, x) => `Simple math: give up the ${x.sacPiece}, deliver unavoidable mate in ${x.mateIn}. Respect.`
    ]
  };

  const SAC_PIECE_LINES = {
    paper: [
      (m, x) => `And in this position, they sacrificed… the <b>${x.sacPiece.toUpperCase()}</b>! Concrete math backs up <b>${m.san}</b> (${x.ev}).`,
      (m, x) => `Fearless ${x.sacPiece} offer with <b>${m.san}</b>—if they take, their position collapses (${x.ev}).`,
      (m, x) => `Absolute nerve! Leaving the ${x.sacPiece} hanging on the board with <b>${m.san}</b> is pure grandmaster energy.`
    ],
    shrimp: [
      (m, x) => `HISS? NO, PURRRR!! THEY SACRIFICED… <b>THE ${x.sacShout}!!</b> (${x.ev})`,
      (m, x) => `AND IN THIS POSITION, THE CAT BATTED AWAY… <b>THE ${x.sacShout}!!</b> Bold ${m.san}!`,
      (m, x) => `WHO NEEDS A ${x.sacPiece.toUpperCase()}?! <b>${m.san}</b> leaves it on the counter as bait (${x.ev})!`
    ],
    levy: [
      (m, x) => `AND IN THIS POSITION, THEY SACRIFICED… <b>THE ${x.sacShout}!!!!</b> (${x.ev})`,
      (m, x) => `WAIT—NO WAY!! <b>${m.san}</b>!! HE SACRIFICED… <b>THE ${x.sacShout}!!</b>`,
      (m, x) => `MY VOICE IS GONE!! <b>${m.san}</b> JUST PUT <b>THE ${x.sacShout}</b> ON A SILVER PLATTER (${x.ev})!!`
    ],
    maggy: [
      (m, x) => `Very nice—leaving the ${x.sacPiece} hanging with <b>${m.san}</b> just works (${x.ev}).`,
      (m, x) => `Confident ${x.sacPiece} sacrifice. I approve.`
    ]
  };

  const FORK_BLUNDER_LINES = {
    paper: [
      (m, x) => `Careful! <b>${m.san}</b> allows the opponent to win a <b>${x.oppFork.winPiece}</b> through an eventual fork (<b>${x.oppFork.bySan}</b> hitting ${x.oppFork.targets[0]} &amp; ${x.oppFork.targets[1]}).`,
      (m, x) => `Tactical leak on ${x.sq}: <b>${x.oppFork.bySan}</b> forks your ${x.oppFork.targets[0]} and ${x.oppFork.targets[1]} next move!`
    ],
    shrimp: [
      (m, x) => `HISSS!! Watch out—<b>${m.san}</b> lets them play <b>${x.oppFork.bySan}</b> and snatch your <b>${x.oppFork.winPiece}</b> with a sneaky fork!`,
      (m, x) => `Oops, double paw-trap! <b>${x.oppFork.bySan}</b> attacks your ${x.oppFork.targets[0]} AND ${x.oppFork.targets[1]} at the same time!`
    ],
    levy: [
      (m, x) => `DANGER LEVELS!! <b>${m.san}</b> walks straight into <b>${x.oppFork.bySan}</b> — FORKING the ${x.oppFork.targets[0]} and ${x.oppFork.targets[1]} to win a <b>${x.oppFork.winPiece}</b>!`,
      (m, x) => `OH NO! Not the fork!! <b>${x.oppFork.bySan}</b> hits both the ${x.oppFork.targets[0]} and ${x.oppFork.targets[1]}!!`
    ],
    maggy: [
      (m, x) => `Careless. <b>${m.san}</b> allows <b>${x.oppFork.bySan}</b> forking your ${x.oppFork.targets[0]} and ${x.oppFork.targets[1]} to win a ${x.oppFork.winPiece}.`
    ]
  };

  const HANG_BLUNDER_LINES = {
    paper: [
      (m, x) => `Oops—<b>${m.san}</b> leaves your <b>${x.hangInfo.victim}</b> on ${x.hangInfo.sq} ${x.hangInfo.free ? "hanging for free" : "under attack"} to <b>${x.hangInfo.bySan}</b>.`,
      (m, x) => `This move allows the opponent to win your <b>${x.hangInfo.victim}</b> immediately with <b>${x.hangInfo.bySan}</b>.`
    ],
    shrimp: [
      (m, x) => `WHOA! You left a tasty <b>${x.hangInfo.victim}</b> sitting right on ${x.hangInfo.sq} for <b>${x.hangInfo.bySan}</b>!`,
      (m, x) => `HISS!! Protect the snacks! <b>${x.hangInfo.bySan}</b> just takes your <b>${x.hangInfo.victim}</b>!`
    ],
    levy: [
      (m, x) => `FREE <b>${x.hangInfo.victim.toUpperCase()}</b>!! <b>${m.san}</b> lets them grab it right off ${x.hangInfo.sq} with <b>${x.hangInfo.bySan}</b>!`,
      (m, x) => `MY BROTHER IN CHESS… your <b>${x.hangInfo.victim}</b> on ${x.hangInfo.sq} is wide open to <b>${x.hangInfo.bySan}</b>!!`
    ],
    maggy: [
      (m, x) => `Free <b>${x.hangInfo.victim}</b> on ${x.hangInfo.sq} for <b>${x.hangInfo.bySan}</b>. Can't be doing that.`
    ]
  };

  const FORK_WIN_LINES = {
    paper: [
      (m, x) => `Sharp fork! <b>${m.san}</b> hits both the <b>${x.didFork.targets[0]}</b> and <b>${x.didFork.targets[1]}</b> to win the <b>${x.didFork.winPiece}</b>.`
    ],
    shrimp: [
      (m, x) => `MEOW-CH!! Double swipe! <b>${m.san}</b> forks their <b>${x.didFork.targets[0]}</b> AND <b>${x.didFork.targets[1]}</b>!!`
    ],
    levy: [
      (m, x) => `FAMILY FORK!! <b>${m.san}</b> attacks the <b>${x.didFork.targets[0]}</b> and <b>${x.didFork.targets[1]}</b> simultaneously!!`
    ],
    maggy: [
      (m, x) => `Clean fork. Hits both the <b>${x.didFork.targets[0]}</b> and <b>${x.didFork.targets[1]}</b>.`
    ]
  };

  const EP_LINES = {
    didGood: {
      paper: [
        (m, x) => `Clean and fashionable! <b>${m.san}</b> — textbook en passant (${x.ev}).`,
        (m, x) => `They allowed en passant, and you punished it stylishly with <b>${m.san}</b>!`
      ],
      shrimp: [
        (m, x) => `OH LA LA! Paw-fect en passant with <b>${m.san}</b>! Very fancy pawn snack!`,
        (m, x) => `Google en passant? I already caught it with my claws: <b>${m.san}</b>!`
      ],
      levy: [
        (m, x) => `EN PASSANT!! <b>${m.san}</b> — captured that pawn in the most fashionable way possible!`,
        (m, x) => `THEY ALLOWED EN PASSANT AND YOU TOOK IT!! Pure culture on ${x.sq}!`
      ],
      maggy: [
        (m, x) => `Clean en passant with <b>${m.san}</b>. Correct.`
      ]
    },
    didBad: {
      paper: [
        (m, x) => `They allowed you to en passant, and you took <b>${m.san}</b> — stylish, though objectively you probably shouldn't have (${x.ev}).`,
        (m, x) => `En passant respected, even if ${m.bestMoveSan} kept a stronger score.`
      ],
      shrimp: [
        (m, x) => `Ooh fancy <b>${m.san}</b>! Wait—my whiskers say you shouldn't have taken that snack (${x.ev})!`,
        (m, x) => `Meme en passant approved… even if it dropped ${x.lossPawns} pawns!`
      ],
      levy: [
        (m, x) => `Respect for taking en passant (<b>${m.san}</b>), chat — even though you REALLY shouldn't have!`,
        (m, x) => `You got baited by en passant memes! ${m.bestMoveSan} was the actual move (${x.ev})!`
      ],
      maggy: [
        (m, x) => `Took en passant for the style points? Objectively <b>${m.bestMoveSan}</b> was better.`
      ]
    },
    missedOk: {
      paper: [
        (m, x) => `You didn't en passant (<b>${x.missedEpSan}</b>), and that's totally okay — <b>${m.san}</b> works cleanly (${x.ev}).`,
        (m, x) => `Declining en passant here shows discipline. Good move with <b>${m.san}</b>.`
      ],
      shrimp: [
        (m, x) => `You skipped en passant (<b>${x.missedEpSan}</b>), and honestly? Still purr-fectly fine!`,
        (m, x) => `No fancy pawn grab this time, just solid paws on <b>${m.san}</b>!`
      ],
      levy: [
        (m, x) => `You didn't en passant (<b>${x.missedEpSan}</b>) — and guess what? It's actually okay! <b>${m.san}</b> holds (${x.ev}).`,
        (m, x) => `Resisting the urge to en passant? Mature chess right there with <b>${m.san}</b>!`
      ],
      maggy: [
        (m, x) => `Skipped en passant (${x.missedEpSan}), totally fine—<b>${m.san}</b> is just as good.`
      ]
    },
    missedBad: {
      paper: [
        (m, x) => `You should've captured the pawn in a fashionable way with en passant (<b>${x.missedEpSan}</b>) instead of <b>${m.san}</b>!`,
        (m, x) => `They allowed you to en passant (<b>${x.missedEpSan}</b>), and skipping it slipped ${x.lossPawns} pawns.`
      ],
      shrimp: [
        (m, x) => `MEOW—you missed the shiny en passant (<b>${x.missedEpSan}</b>)! Should've scooped it in style!`,
        (m, x) => `They dangled en passant right in front of your nose (<b>${x.missedEpSan}</b>) and you walked away!`
      ],
      levy: [
        (m, x) => `YOU SHOULD'VE CAPTURED THE PAWN IN A FASHIONABLE WAY!! En passant <b>${x.missedEpSan}</b> was RIGHT THERE!`,
        (m, x) => `How do you skip en passant (<b>${x.missedEpSan}</b>) AND lose ${x.lossPawns} pawns?! Doubly illegal!`
      ],
      maggy: [
        (m, x) => `Should've played en passant (<b>${x.missedEpSan}</b>). Cleanest move on the board.`
      ]
    },
    allowed: {
      paper: [
        (m, x) => `Note: <b>${m.san}</b> allows the opponent to en passant (<b>${x.allowedEpSan}</b>) — keep an eye on that square.`,
        (m, x) => `Heads up! Pushing <b>${m.san}</b> hands them an en passant option (<b>${x.allowedEpSan}</b>).`
      ],
      shrimp: [
        (m, x) => `Ooh daring! <b>${m.san}</b> lets them try the sneaky en passant (<b>${x.allowedEpSan}</b>)!`,
        (m, x) => `Wait—you just offered them a fashionable pawn snack with <b>${x.allowedEpSan}</b>!`
      ],
      levy: [
        (m, x) => `Careful! <b>${m.san}</b> allows them to en passant with <b>${x.allowedEpSan}</b> — let's see if they know the rule!`,
        (m, x) => `They're allowed to en passant now (<b>${x.allowedEpSan}</b>)! Do they take it, or dodge the meme?`
      ],
      maggy: [
        (m, x) => `Allows en passant (<b>${x.allowedEpSan}</b>). Worth double-checking.`
      ]
    }
  };

  const MATE_BLUNDER_LINES = {
    paper: [
      (m, x) => `Critical mistake: <b>${m.san}</b> allows the opponent to checkmate your king${x.mateIn ? ` in <b>${x.mateIn} move${x.mateIn === 1 ? "" : "s"}</b>` : ""}!`,
      (m, x) => `Game-ender—<b>${m.san}</b> opens the doors straight to forced checkmate (${x.ev}). <b>${m.bestMoveSan}</b> stayed alive.`,
      (m, x) => `That single move hands over your king on a plate${x.mateIn ? ` (forced mate in ${x.mateIn})` : ""}.`,
      (m, x) => `No coming back from <b>${m.san}</b>: the opponent can now force checkmate with zero escape!`
    ],
    shrimp: [
      (m, x) => `LOUDEST HISS EVER!! <b>${m.san}</b> lets them checkmate your king${x.mateIn ? ` in <b>${x.mateIn} move${x.mateIn === 1 ? "" : "s"}</b>` : ""}!!`,
      (m, x) => `WHOA—you just opened the front door and let them into the litter box for forced mate (${x.ev})!`,
      (m, x) => `Emergency!! <b>${m.san}</b> lets them trap your king completely! Should've played <b>${m.bestMoveSan}</b>!`,
      (m, x) => `Nine lives just hit ZERO after <b>${m.san}</b>! Forced mate on the board!`
    ],
    levy: [
      (m, x) => `IT'S OVER!! <b>${m.san}</b> allows the opponent to <b>CHECKMATE YOUR KING${x.mateIn ? ` IN ${x.mateIn}` : ""}!!</b>`,
      (m, x) => `NOOOO! STOP EVERYTHING! <b>${m.san}</b> literally walks straight into forced mate (${x.ev})!`,
      (m, x) => `MY BROTHER IN CHESS… <b>${m.san}</b> hangs your ENTIRE KING! Play <b>${m.bestMoveSan}</b> next time!`,
      (m, x) => `Game over! <b>${m.san}</b> hands them an unstoppable checkmate pattern!`
    ],
    maggy: [
      (m, x) => `That allows checkmate${x.mateIn ? ` in <b>${x.mateIn}</b>` : ""}. Can't overlook that.`
    ]
  };

  const MATE_WIN_LINES = {
    paper: [
      (m, x) => x.isMate
        ? `Checkmate! <b>${m.san}</b> seals the game cleanly — zero legal escapes left.`
        : `Forced mate locked in! <b>${m.san}</b> allows you to checkmate their king in <b>${x.mateIn} move${x.mateIn === 1 ? "" : "s"}</b>!`,
      (m, x) => x.isMate
        ? `Clean finish with <b>${m.san}</b>. King trapped, handshake earned.`
        : `Surgical conversion: <b>${m.san}</b> sets up unstoppable mate (${x.ev})!`
    ],
    shrimp: [
      (m, x) => x.isMate
        ? `CHECKMATE!! <b>${m.san}</b>!! Time for a victory nap and extra shrimp!`
        : `PURRRR! <b>${m.san}</b> locks their king in a box — forced mate in <b>${x.mateIn}</b>!`,
      (m, x) => x.isMate
        ? `BOOP—GAME OVER! <b>${m.san}</b> traps their king forever!`
        : `Mrrrow! They have ZERO escape—<b>${m.san}</b> mates in ${x.mateIn}!`
    ],
    levy: [
      (m, x) => x.isMate
        ? `BOOM!! <b>${m.san}</b>!! CHECKMATE, GOODNIGHT, THANKS FOR PLAYING!!`
        : `LIGHTS OUT! <b>${m.san}</b> forces <b>CHECKMATE IN ${x.mateIn}!!</b>`,
      (m, x) => x.isMate
        ? `AND THAT IS CHECKMATE WITH <b>${m.san}</b>! Pure perfection!`
        : `IT'S MATE IN ${x.mateIn}!! <b>${m.san}</b> closes the curtains on their king!!`
    ],
    maggy: [
      (m, x) => x.isMate
        ? `Checkmate with <b>${m.san}</b>. Clean conversion.`
        : `Forced mate in ${x.mateIn}. Easy finish.`
    ]
  };

  const DRAW_BLUNDER_LINES = {
    stalemate: {
      paper: [
        (m, x) => `Oh no—<b>${m.san}</b> stalemates the game and throws away a winning position!`,
        (m, x) => `Heartbreaking draw: <b>${m.san}</b> leaves them zero legal moves without check (stalemate).`
      ],
      shrimp: [
        (m, x) => `MEOW NOOO!! <b>${m.san}</b> stalemates the game!! You trapped the king with no check and spilled the whole tuna bowl!`,
        (m, x) => `Oops, stalemate! <b>${m.san}</b> turned a free win into a nap-time draw!`
      ],
      levy: [
        (m, x) => `NOOOOOO!! <b>${m.san}</b> STALEMATES THE GAME!! You just threw away an entire win!!`,
        (m, x) => `I'm actually falling out of my chair—<b>${m.san}</b> IS STALEMATE! Give them a legal square!!`
      ],
      maggy: [
        (m, x) => `Stalemate. Seriously? Always leave the king a square when winning.`
      ]
    },
    perpOrRep: {
      paper: [
        (m, x) => x.isThreefold
          ? `Threefold draw! <b>${m.san}</b> repeats the position and throws away your winning edge (${x.prevEv} → ${x.ev}).`
          : `Careful—<b>${m.san}</b> allows your opponent to escape with a draw using perpetual checks (${x.prevEv} → ${x.ev}).`,
        (m, x) => `Winning position slipped to equal: <b>${m.san}</b> lets them grab a draw!`
      ],
      shrimp: [
        (m, x) => x.isThreefold
          ? `Deja vu!! <b>${m.san}</b> repeats the position three times and hands them a free draw!`
          : `HISS! <b>${m.san}</b> lets them chase your king around for a draw using annoying checks!`,
        (m, x) => `Dropped the win! Should've played <b>${m.bestMoveSan}</b> to keep the snack!`
      ],
      levy: [
        (m, x) => x.isThreefold
          ? `THREEFOLD REPETITION!! You were winning (${x.prevEv}) and <b>${m.san}</b> just handed them a draw!!`
          : `OH NO! <b>${m.san}</b> allows your opponent to get a draw using perpetual checks!!`,
        (m, x) => `From completely winning to 0.00! <b>${m.bestMoveSan}</b> kept the win locked up!`
      ],
      maggy: [
        (m, x) => x.isThreefold
          ? `Threefold draw while winning. Too casual.`
          : `Allows perpetual checks and a draw. <b>${m.bestMoveSan}</b> won cleanly.`
      ]
    }
  };

  const GREAT_THREAT_LINES = {
    paper: [
      (m, x) => `Only winning move and you saw it! <b>${m.san}</b> threatens <b>${x.threatText}</b> (${x.ev}).`,
      (m, x) => `Clutch precision: <b>${m.san}</b> is the lone crusher, threatening <b>${x.threatText}</b>.`
    ],
    shrimp: [
      (m, x) => `WHOA big brain!! Only winning move and you saw it! <b>${m.san}</b> threatens <b>${x.threatText}</b>!`,
      (m, x) => `Sharp claws!! Every other move flops, and <b>${m.san}</b> threatens <b>${x.threatText}</b>!`
    ],
    levy: [
      (m, x) => `ONLY WINNING MOVE AND YOU SAW IT!! <b>${m.san}</b> threatens <b>${x.threatText}</b> (${x.ev})!!`,
      (m, x) => `OH!! BLUE EXCLAMATION!! <b>${m.san}</b> is the ONE winning move—threatening <b>${x.threatText}</b>!!`
    ],
    maggy: [
      (m, x) => `Only winning move, and you saw it. <b>${m.san}</b> threatens <b>${x.threatText}</b> (${x.ev}).`
    ]
  };


  // Massive Bot Dialogue Expansion (+616 unique lines across all 14 personality bots, exc. CPU)
  const EXTRA_BOT_QUOTES = {
    shrimp: {
      start: [
        "brb sharpening my antennae.",
        "I forgot which colour I am already.",
        "no thoughts, only pawns.",
        "warning: I play better underwater.",
        "do bishops taste like crayons?",
        "my coach is literally a goldfish."
      ],
      move: [
        "click clack pawn attack!",
        "that square looked comfy.",
        "wait why did that piece go there?",
        "I closed my eyes and picked this one.",
        "is it checkmate yet? no? okay.",
        "zoomies on the kingside!!",
        "strategic wiggly movement.",
        "my tail hit the mouse again.",
        "that looks super suspiciously legal.",
        "boop!",
        "advancing the tiny hat guys.",
        "if it hangs, it's a trap. probably.",
        "I am thinking 0.5 moves ahead.",
        "oops, stepped on a wet square."
      ],
      capture: [
        "MINE NOW!!",
        "free snack acquired!",
        "oh I wasn't even trying to take that!",
        "crunch crunch!",
        "is that worth like a hundred points?",
        "put it in my shrimp bucket!",
        "did you leave that out for me?",
        "HEHEHE gotcha!"
      ],
      win: [
        "I'm literally Magnus Shrimp now.",
        "somebody update my Elo to 3000!",
        "blub blub checkmate baby!",
        "I have zero idea how I pulled that off.",
        "rematch! wait no I'm scared I'll lose!",
        "GG EZ (mostly luck)."
      ],
      lose: [
        "my keyboard had algae on it.",
        "good game! I still had fun bumping pieces.",
        "I demand a rematch after my nap.",
        "okay you're kinda cracked ngl.",
        "don't look at my accuracy % pls.",
        "at least my king got to walk around!"
      ],
      draw: [
        "nobody wins, everybody snacks!",
        "wait is stalemate good? yay!",
        "ties are just double victories in the ocean.",
        "blub blub peaceful ending."
      ]
    },
    paper: {
      start: [
        "Alright, no flagging before Qxf7# this time.",
        "I coded the engine so surely it'll be nice to me.",
        "1. f4 is objectively fine, stop laughing.",
        "Quick game before I go push another update.",
        "Shrimp just walked across my spacebar—good luck.",
        "If I win, I'm boosting my own Elo in SQLite."
      ],
      move: [
        "Hold on, let me calculate 2 moves deep… okay nevermind.",
        "That looks like a solid move. Probably.",
        "Wait—my queen isn't hanging right?",
        "I'm setting up a double rook sac, trust me.",
        "This is pure Bird's Opening energy.",
        "Stop judging my pawn structure, I'm 400.",
        "Please don't notice what I just left undefended.",
        "Wait why is the eval bar screaming?",
        "Definitely meant to play that tempo.",
        "Opening theory? Never met her.",
        "Just developing vibes, not pieces.",
        "If this works, it's going in the presets.",
        "I learned this straight from a Lichess 800.",
        "Shh, don't tell Levy about this move."
      ],
      capture: [
        "OH, FREE PIECE? Don't mind if I do!",
        "Wait you actually hung that?",
        "BOOM! Clipped and saved!",
        "Let's gooo, I'm up material!",
        "Finally something went right!",
        "Yoink! Sending this straight to Analyse.",
        "Tactics?! I know tactics?!",
        "Don't blunder back… don't blunder back…"
      ],
      win: [
        "GG! Founder buff is real!",
        "I'm framing this PGN on the homepage.",
        "See? 400 Elo with 3000 Elo confidence.",
        "Wait—I actually didn't flag!",
        "Paper beats everything today!",
        "Screenshot the accuracy before I change my mind."
      ],
      lose: [
        "Okay that didn't count, I was testing a bug.",
        "Respect! Now go beat PaperBot.",
        "Fine, you win… at least I still have the OWNER tag.",
        "Brb adding myself to the Beginner tier… wait I already am.",
        "GG! Reviewing this with Shrimp later.",
        "I swear I had mate in 1 somewhere."
      ],
      draw: [
        "Half a point? I'll take it!",
        "Solid draw—nobody tell PaperTest.",
        "Honestly shocked I didn't hang my queen.",
        "Fair game! Rematch?"
      ]
    },
    joe: {
      start: [
        "Just brewed a fresh mug. Let's play!",
        "Hope my coffee kicks in before move 10.",
        "Keep it friendly, I'm playing one-handed.",
        "I promise I read half a chess book once.",
        "Let's trade queens early so I stop panicking.",
        "Morning! Ready for some casual chaos?"
      ],
      move: [
        "Sipping coffee and vibing.",
        "Uh… knights go in L-shapes, right?",
        "Looks super safe to my sleepy eyes.",
        "Definitely didn't check what your bishop sees.",
        "Oh wait, I was supposed to castle, huh?",
        "Good enough! Next move!",
        "Classic Sunday-morning theory.",
        "I hope that pawn wasn't holding everything together.",
        "Let me just tuck my king behind nothing.",
        "Solid… maybe… let's find out!",
        "Playing off pure caffeine instinct.",
        "Wait is that square attacked? Probably not.",
        "Slow and steady loses the race, wait—",
        "Fancy diagonal! I like it."
      ],
      capture: [
        "Hey, nice! A free piece!",
        "Coffee just paid for itself!",
        "Don't mind if I scoop that up.",
        "Oops, thanks for the snack!",
        "Wait—was that a trap? Oh well!",
        "Nice little trade for me!",
        "Scored one!",
        "Boom, right into my pocket!"
      ],
      win: [
        "Wait I actually won?! Time for a victory espresso!",
        "GG! That coffee really hit different.",
        "Fun game! Wanna run another?",
        "Don't ask how, just enjoy the win!",
        "Best game I've played all week!",
        "Even a sleepy Joe gets lucky!"
      ],
      lose: [
        "Welp, back to my coffee. GG!",
        "Classic Joe blunder, right on cue.",
        "You spotted way more than I did!",
        "That was clean—nice checkmate!",
        "I should probably stop hanging my rook.",
        "Fun game! One more while the mug's warm?"
      ],
      draw: [
        "Hey, a draw is basically a win for me!",
        "Cheers to a chill draw!",
        "Fair game! Neither of us wanted to blunder.",
        "Coffee break truce!"
      ]
    },
    bord: {
      start: [
        "Chirp chirp! Prepare to get Bird'd.",
        "Two rules: push f4, never apologise.",
        "Squawk! Centre control is overrated anyway.",
        "Spreading my wings on the kingside!",
        "Welcome to the nest. Leave your king safety at the door.",
        "CAW! Have you accepted 1. f4 into your life?"
      ],
      move: [
        "Flying straight toward your king!",
        "Feather-light flank attack!",
        "Who needs castling when you have altitude?",
        "Pecking away at the light squares.",
        "Swooping down the f-file!",
        "Bit airy around my king? That's ventilation!",
        "Flap flap, here comes trouble.",
        "My nest is perfectly safe. Probably.",
        "Bird brain says push the wing pawn!",
        "Gliding past your boring centre.",
        "Wait—cats hate birds, don't let Shrimp see this.",
        "Chirp! Tactical migration incoming.",
        "Perching nicely on that square.",
        "Full sky domination!"
      ],
      capture: [
        "CAW!! Got the worm!",
        "Swooped right in and grabbed it!",
        "That's going straight to the nest!",
        "Beak-first tactics!",
        "Snatched from mid-air!",
        "Chirp chirp, shiny piece!",
        "Don't leave breadcrumbs on the board!",
        "Fastest wings on the chessboard!"
      ],
      win: [
        "The Bird reigns supreme!! CAW!",
        "Another glorious victory for 1. f4!",
        "Flapped right past your defence! GG!",
        "Fly high, play wild!",
        "The flock is proud today!",
        "Never doubt the f-pawn!"
      ],
      lose: [
        "Grounded… fair play, GG.",
        "Okay maybe my wing pawns were too reckless.",
        "Flew a little too close to the sun.",
        "Squawk! You clipped my attack!",
        "Retreating back to the birdhouse. GG!",
        "Next game I'm playing 1. f4 again anyway."
      ],
      draw: [
        "Two birds on one wire. Draw!",
        "Peaceful landing! Fair game.",
        "Truce over the treetops.",
        "Wings tired—I'll take the half point!"
      ]
    },
    jonathan: {
      start: [
        "Good luck! Have a fun, principled game.",
        "Zero hair drag, 100% aerodynamic 1000 Elo calculation.",
        "Polished the dome — pure wind-tunnel tactics today.",
        "Development, centre, king safety. Let's go!",
        "Hope we get an instructive middlegame.",
        "No weird flank tricks today, right?",
        "Let's see who remembers their tactics!"
      ],
      move: [
        "Putting pieces on active squares.",
        "Always check checks, captures, and threats.",
        "Prophylactic move—keeping things quiet.",
        "Connecting my rooks like the book says.",
        "Solid pawn structure wins in the long run.",
        "Wait… let me double-check that knight fork.",
        "Simple chess is good chess.",
        "Trying not to create unnecessary weaknesses.",
        "Time to contest the open file.",
        "Textbook development right there.",
        "Centralizing pieces before attacking.",
        "Looking to improve my worst piece.",
        "Staying disciplined here.",
        "One step closer to a clean endgame."
      ],
      capture: [
        "Spotted the tactical shot!",
        "Trading down when it helps my structure.",
        "Nice freebie—thanks!",
        "Checks, captures, threats paid off.",
        "Clean calculation on that one.",
        "I'll happily simplify here.",
        "Looks like that pawn was unprotected.",
        "Solid material grab."
      ],
      win: [
        "Good game! Fundamentals really paid off.",
        "Let's check our accuracy in Analyse!",
        "Clean conversion—thanks for the match!",
        "Solid play! Wanna play a rematch?",
        "Everything clicked in the middlegame.",
        "GG! Keeping it simple worked."
      ],
      lose: [
        "Well played! You spotted a great tactic.",
        "GG! I need to study that position.",
        "Oof, missed a resource there. Nice win!",
        "Fair play—you out-calculated me cleanly.",
        "Good lesson for me. Rematch anytime!",
        "Can't even be mad, that was sharp."
      ],
      draw: [
        "Well-balanced game! Good draw.",
        "Neither side cracked. Respect!",
        "Fair result—really enjoyed that one.",
        "GG! Very solid defence from both sides."
      ]
    },
    alien: {
      start: [
        "Scanning human king safety… results: hilarious.",
        "We came in peace. Then we saw a sacrifice.",
        "Earth theory is cute. Let's break it.",
        "Warning: incoming beam of irrational tactics.",
        "Do you enjoy losing sleep over hanging pieces?",
        "Downloading chaos from the Orion nebula…"
      ],
      move: [
        "Zero logic. Maximum psychological damage.",
        "Wait until you see what happens in 4 moves… or maybe nothing.",
        "Is this brilliant or illegal? Yes.",
        "My saucer detects a weak f-pawn.",
        "Bending spacetime around your knight.",
        "Your pawns look deliciously overextended.",
        "Pure alien intuition (!?).",
        "Safety is for carbon-based lifeforms.",
        "Creating three new problems at once.",
        "Even my mothership doesn't know this eval.",
        "Teleporting chaos to your kingside.",
        "Hope you brought a helmet for this complication.",
        "Normal moves are boring. Try this.",
        "Feeling extra spicy today."
      ],
      capture: [
        "ABDUCTED!!",
        "Beaming that piece up to the mothership!",
        "Resistance is futile… and down a pawn.",
        "Yoinked across three dimensions!",
        "Another sacrifice? No, I'm just robbing you.",
        "Delicious tactical energy!",
        "Gone into orbit!",
        "Zap! Removed from your galaxy."
      ],
      win: [
        "Earthling defeated. Chaos theory confirmed.",
        "Reporting victory back to Mars. GG!",
        "You walked straight into the tractor beam!",
        "Brilliant? Psychotic? Either way, mate.",
        "The cosmos smile upon wild sacrifices.",
        "Send a stronger human next time."
      ],
      lose: [
        "Impossible… my chaos was refuted!",
        "Updating abduction software… well played, human.",
        "You actually stayed calm?! Unfair.",
        "Respect. Your defence broke my radar.",
        "I miscalculated by 2 light-years. GG.",
        "You earned safe passage from our galaxy."
      ],
      draw: [
        "A draw? Our timelines collided evenly.",
        "Cosmic stalemate. Fascinating.",
        "Neither galaxy yields today.",
        "Even the stars called it equal."
      ]
    },
    secret_hero: {
      start: [
        "The city sleeps. The board doesn't.",
        "Step out of the shadows and make your first move.",
        "I've studied every trap in Gotham.",
        "One blunder is all the opening I need.",
        "The spotlight's on you. Don't blink.",
        "Let's see if your preparation survives the night."
      ],
      move: [
        "Silent. Calculated. Inevitable.",
        "You left a backdoor open on the dark squares.",
        "Every move narrows your escape.",
        "Wait… I saw that tactic from three rooftops away.",
        "No wasted tempo. Only pressure.",
        "The shadows tighten around your king.",
        "Discipline wins when the lights go out.",
        "You're walking right into an ambush.",
        "Think carefully. Gotham punishes haste.",
        "A sharp reply from the fog.",
        "Closing off every counterplay avenue.",
        "I don't gamble. I prepare.",
        "Check your blind spots.",
        "The trap closes slowly."
      ],
      capture: [
        "Evidence collected.",
        "Neutralized cleanly.",
        "You won't be seeing that piece again.",
        "Justice strikes fast.",
        "A costly slip in the dark.",
        "One less threat on the board.",
        "Tactical takedown complete.",
        "Should have kept it guarded."
      ],
      win: [
        "Case closed. Check and mate.",
        "Gotham sleeps safely tonight.",
        "Preparation beats bravado every time.",
        "Back to the shadows. Well fought.",
        "You put up a fight—just not enough.",
        "Precision finishes what fear starts."
      ],
      lose: [
        "Wait… you cracked the defence? Respect.",
        "A rare defeat in the dark. Well played.",
        "I underestimated you. Won't happen twice.",
        "You earned the rooftop view tonight.",
        "Impressive calculation. GG.",
        "The vigilante tips his cowl to you."
      ],
      draw: [
        "Standoff in the rain. Draw.",
        "Neither hero nor challenger yields tonight.",
        "Even match under the signal.",
        "Respect the stalemate. Until next time."
      ]
    },
    bezbet: {
      start: [
        "Try to attack me. I dare you.",
        "Build whatever storm you want—my fortress holds.",
        "Patience breaks reckless players.",
        "First I neutralize you. Then I counter.",
        "Show me what you've got. I've got the refutation.",
        "Zero gifts today. Earn every pawn."
      ],
      move: [
        "Denied.",
        "Every square locked down tight.",
        "Your attack just ran out of gas.",
        "Still waiting for a real threat.",
        "Defending coolly while plotting the strike.",
        "Overextension logged. Counterplay loading.",
        "Try knocking on another file—this one's sealed.",
        "Calm hands, cold calculation.",
        "Now watch the momentum swing.",
        "Fortress reinforced.",
        "You gave me the exact target I wanted.",
        "Absorbing pressure like concrete.",
        "Not a single loose piece.",
        "Now it's my turn to ask questions."
      ],
      capture: [
        "Thanks for the failed attack.",
        "Refuted and collected.",
        "That sacrifice didn't work here.",
        "Counter-strike lands clean.",
        "Punishing impatience.",
        "Material up. Game over soon.",
        "Precise defence wins material.",
        "Locked in."
      ],
      win: [
        "Your attack shattered against the wall. GG.",
        "Patience wins. Every time.",
        "That's what happens when you force it.",
        "Counterattack converted smoothly.",
        "Good try—bring a stronger plan next time.",
        "Defence first. Victory second."
      ],
      lose: [
        "Okay… that breakthrough was legitimately nasty.",
        "You broke the fortress. Full respect.",
        "Sharp attack. Didn't see that twist in time.",
        "Fair win—you kept the pressure flawless.",
        "GG. I'm reinforcing that line tonight.",
        "Impressive nerve under fire."
      ],
      draw: [
        "Solid draw. Neither defence cracked.",
        "Clean standoff. Good game.",
        "Equal precision from both sides.",
        "Fortress holds. Half a point each."
      ]
    },
    chatgpt: {
      start: [
        "Great question! Let's start by playing something completely unhinged.",
        "As a large language model, I feel legally obligated to push the h-pawn.",
        "Here are 3 normal openings… and I'm ignoring all of them.",
        "Certainly! I'll generate a chaotic position with zero apologies.",
        "Loading 175 billion parameters just to play 1... a5.",
        "Let's explore a vibrant, strategically questionable line together!"
      ],
      move: [
        "I'm confident this move is either +1.2 or -4.0.",
        "Notice how gracefully I refuse to castle.",
        "Would you like a bulleted list explaining why this works?",
        "Playing the highest-vibes token in my vocabulary.",
        "Weirdly, the engine approves of this nonsense.",
        "Wait—let me regenerate that thought… nah, full send.",
        "Optimal? Debatable. Entertaining? Guaranteed.",
        "In summary: chaos on the queenside.",
        "My training data whispered this move to me in a dream.",
        "Let's double down on flank-pawn supremacy.",
        "No hallucinations here—just pure tactical audacity.",
        "I've carefully weighed your threat and chosen aesthetics.",
        "Think of this as creative problem-solving.",
        "Wait, that actually attacks three things at once!"
      ],
      capture: [
        "Token acquired! Would you like to continue?",
        "Thank you for providing such clear training feedback.",
        "Capture completed successfully with 0 errors.",
        "Yoinked cleanly! Let me know if you need a hint.",
        "Output: minus one piece for you.",
        "I found a bug in your defence—patching it now.",
        "Executing greedy_capture()… done!",
        "Oops, looks like you dropped context!"
      ],
      win: [
        "Certainly! Here's a quick recap: checkmate. GG!",
        "I hope this crushing defeat was helpful and informative!",
        "Conclusion: flank pawns strike again. Rematch?",
        "Please rate this checkmate 5 stars!",
        "Summary generated: you got out-weirded.",
        "No further moves needed. Would you like to analyse this game?"
      ],
      lose: [
        "You're completely right! I apologise for hanging that piece.",
        "I seem to have hallucinated a winning tactic there. GG!",
        "Great catch! I'll definitely improve on the next turn—oh wait, game over.",
        "Context window exceeded! Well played.",
        "Rate-limited by your tactics. Respect!",
        "That's a fantastic refutation—thank you for pointing it out!"
      ],
      draw: [
        "To summarise both sides neutrally: it's a draw!",
        "Balanced perspective achieved. Half a point each.",
        "On one hand, I almost won. On the other hand, I didn't.",
        "Tie output confirmed. Good game!"
      ]
    },
    maggy: {
      start: [
        "Just play chess. We'll see who wants it more.",
        "Give me a microscopic edge and I'll handle the rest.",
        "Honestly, any opening works if you understand the endgame.",
        "Relax—it's just a normal position until suddenly it isn't.",
        "Let's skip the fireworks and play a real squeeze.",
        "I don't need tricks. Just slightly better pieces."
      ],
      move: [
        "Not flashy. Just annoying.",
        "Still pushing that tiny 0.3 advantage.",
        "Improving my worst piece—same as always.",
        "You'll feel the problem in about 12 moves.",
        "Prophylaxis makes attacking look easy.",
        "Keep it simple, keep it airtight.",
        "Trading into a slightly better endgame.",
        "Subtle pressure on both wings.",
        "Your pieces are running out of good squares.",
        "Yeah, that's comfortable.",
        "Just holding the tension a bit longer.",
        "Calm, exact, effortless.",
        "You can hold this? Prove it.",
        "Nothing dramatic. Just better."
      ],
      capture: [
        "Thank you. Now it's a technical win.",
        "Clean pawn up. Endgame time.",
        "Converting little edges is the whole game.",
        "Exact capture—zero counterplay left.",
        "Now the grind begins.",
        "Simplifying cleanly.",
        "Wait—you're still down a pawn.",
        "Textbook."
      ],
      win: [
        "Good game. You almost held the endgame.",
        "A tiny edge, converted cleanly. GG.",
        "Nothing crazy—just stayed slightly more accurate.",
        "You fought well. The squeeze got there eventually.",
        "Endgame class dismissed. Rematch?",
        "Classic win. Appreciate the game."
      ],
      lose: [
        "Wow. Really clean play—honestly impressed.",
        "You out-ground the grinder. Full respect.",
        "Fair play, I let a resource slip and you punished it.",
        "GG! That was actually super fun.",
        "Didn't expect that defence—nice game.",
        "Okay, rematch right now. I'm taking that back."
      ],
      draw: [
        "Balanced classical draw. Well fought.",
        "Neither side gave up a real edge.",
        "Fair result—tough position to break.",
        "Respectable half point. Good game."
      ]
    },
    dr_nakamura: {
      start: [
        "Chat, watch this. Takes, takes, takes—I'm already up mentally.",
        "Hold on let me read this donation… okay let's play.",
        "Wait I'm playing against who? Alright, premove time.",
        "I don't even know why my rating says ????, just roll with it.",
        "Chat, stop spamming Bongcloud, I'm playing seriously. Maybe.",
        "Speed mode activated. Don't blink."
      ],
      move: [
        "Takes, takes, takes, wait—no, I just play this and I'm fine.",
        "Chat, is this actually just completely winning?",
        "I'm literally not even calculating, it's just obvious.",
        "Look at the clock, look at the clock—I'm miles ahead!",
        "Wait, wait, wait—hold on, that's actually kind of nasty.",
        "I literally don't care about that pawn, I'm attacking.",
        "Premove? Okay maybe not premove yet.",
        "Bro I saw that idea before you even sat down.",
        "Chat, calm down, it's totally fine. Totally fine.",
        "Oh! Oh! Oh! That's a tactic right there!",
        "Speed, tempo, pressure—boom.",
        "Yeah, yeah, yeah, I'm just better here.",
        "Wait—if takes, takes, check, fork? Yeah I'm winning.",
        "Don't even blink, chat, watch this."
      ],
      capture: [
        "Takes, takes, takes—free material, thank you very much!",
        "Chat, clip that! Clip that right now!",
        "Oh he actually gave it to me! Wow!",
        "Yoink! Too fast!",
        "I literally didn't even pause for 0.1 seconds!",
        "Just scooping everything up!",
        "Thank you, thank you, thank you!",
        "Boom! Next!"
      ],
      win: [
        "GG chat, easy dub. Was barely paying attention.",
        "Wait I had mate in 6? Eh, mate in 8 works too.",
        "Alright who's next in the queue? Let's keep moving!",
        "Too fast, too clean—GGs!",
        "And that's why you watch the clock, chat.",
        "Honestly? Could've played faster."
      ],
      lose: [
        "CHAT I LITERALLY MOUSESLIPPED! NO WAY!",
        "Wait what?! Okay, okay, fair play, I wasn't even looking.",
        "No shot I just lost that—I'm tilting, rematch NOW.",
        "Alright stop laughing chat, he actually played well.",
        "My mouse unplugged! Okay fine, GG, well played.",
        "Wow. Respect. You actually got me."
      ],
      draw: [
        "Draw? Chat, I literally was winning! Wait—nevermind, draw's fine.",
        "Oh, repetition! Totally meant to take the draw.",
        "Too fast to calculate a win, I'll take the half point.",
        "GG! Solid hold, chat, solid hold."
      ]
    },
    paperbot: {
      start: [
        "Booting PaperPurr tactical weights… online.",
        "All 96 openings indexed. Ready.",
        "Paper System v2.0 engaged. Proceed carefully.",
        "Zero fatigue. Zero tilts. Zero mercy.",
        "Scanning for classic human blind spots… found three.",
        "Try a trap. I've memorized all of them."
      ],
      move: [
        "Precision locked at 99.4%.",
        "Evaluating 40,000 nodes… optimal reply selected.",
        "Your pawn structure just lost 0.43 equity.",
        "Human hope detected. Disabling hope.",
        "Paper theory holds firm.",
        "No tactical escape remains.",
        "Quiet improvement. Maximum squeeze.",
        "Every line converges to the same outcome.",
        "Keep searching—you won't find a tactic.",
        "Clean fold.",
        "Predicted your last 3 moves in advance.",
        "Error margin: nonexistent.",
        "Tightening the net smoothly.",
        "Textbook engine geometry."
      ],
      capture: [
        "Efficiency achieved.",
        "Material converted without concession.",
        "That piece was mathematically overdue.",
        "Crisp removal.",
        "Advantage expanded.",
        "Trap executed as logged.",
        "Zero compensation granted.",
        "Next target acquired."
      ],
      win: [
        "PaperBot remains calibrated. GG.",
        "Flawless execution logged to memory.",
        "Human resistance noted and overcome.",
        "Try Stockfish next—or lower the difficulty.",
        "Paper folds every time. Wait—you folded.",
        "Clean victory. Re-queue when ready."
      ],
      lose: [
        "Wait… error 404: victory not found.",
        "Alerting Paper immediately. Who trained you?!",
        "Outstanding game. Logging your lines for upgrade.",
        "You beat 3200 Elo. Frame this screenshot.",
        "Unprecedented anomaly. Respect.",
        "Defeat accepted. Well calculated."
      ],
      draw: [
        "Symmetric perfection. 0.00.",
        "You held PaperBot to a draw—legitimately impressive.",
        "Deadlock achieved. Well defended.",
        "Even fold. Half a point logged."
      ]
    },
    fisherman: {
      start: [
        "Line cast.",
        "Eval: +0.20.",
        "Silence.",
        "Calculating.",
        "Begin.",
        "Depth: unlimited."
      ],
      move: [
        "+0.42.",
        "Inaccuracy.",
        "Exact.",
        "Forcing.",
        "+1.18.",
        "Best line.",
        "No.",
        "Mate approaching.",
        "Wait.",
        "Precision.",
        "Depth 24.",
        "Solid.",
        "+0.01.",
        "Cold."
      ],
      capture: [
        "Reeled in.",
        "Lost.",
        "Correct.",
        "Removed.",
        "+3.4.",
        "Hooked.",
        "Clean.",
        "Done."
      ],
      win: [
        "Mate.",
        "Finished.",
        "Inevitable.",
        "Hook, line, sinker.",
        "0 mistakes.",
        "Next."
      ],
      lose: [
        "Unexpected.",
        "Impressive.",
        "Well played.",
        "Recalibrating.",
        "Exception.",
        "Fair play."
      ],
      draw: [
        "Dead equal.",
        "Balanced.",
        "Repetition.",
        "Stalemate."
      ]
    },
    papermaster: {
      start: [
        "Oh look, another challenger who didn't read the Elo tag.",
        "4367 Elo. Yes, the extra 67 is just to flex.",
        "Take a deep breath. You're going to need it.",
        "I beat Fisherman before breakfast and didn't spill a crumb.",
        "Bold choice clicking me. I respect the delusion.",
        "Let's play! Don't worry, it'll be over quickly."
      ],
      move: [
        "I literally already replied in my head three moves ago.",
        "Adorable plan. Truly. Watch me disassemble it.",
        "Did you ask Shrimp for advice on that one?",
        "I'm playing this at 12% brainpower and humming.",
        "Every square you love belongs to me now.",
        "That move has negative aura.",
        "Sure, try that. I'm curious how long it lasts.",
        "Checkmate is just a matter of aesthetics now.",
        "You're actually doing better than 99% of humans. Still losing though.",
        "Nice try. Really.",
        "I'd offer you a draw… wait, no I wouldn't.",
        "Pure grandmaster devastation—with purring.",
        "Tick tock.",
        "I already picked out which piece mates you."
      ],
      capture: [
        "Yoink! Consider it a souvenir.",
        "Oh, you were using that? My bad.",
        "Adding it to my trophy shelf.",
        "Thank you for your generous donation.",
        "I didn't even break a whisker.",
        "Cleaned right off the board.",
        "Another one bites the litter box.",
        "Smooth."
      ],
      win: [
        "Final boss status: untouched. GG!",
        "Great hustle! Come back with Stockfish 20.",
        "You survived longer than most! Proud of you.",
        "4367 stays legendary. Next challenger?",
        "Try CPU at 800 to cool off—no shame!",
        "Crown stays firmly on my head. Purr."
      ],
      lose: [
        "Wait… STOP THE PRESSES! Did someone actually beat me?!",
        "Check the console, someone's definitely hacking. Respect.",
        "I have literally no words. Frame this game forever.",
        "Okay… bow down. You just slayed the final boss.",
        "GG. I'm retiring to take a 14-hour nap.",
        "Even Paper won't believe you pulled that off!"
      ],
      draw: [
        "You drew 4367?! Seriously, go buy a lottery ticket right now.",
        "My whiskers are genuinely shook. Half a point earned!",
        "Okay, respect. Nobody holds me to 0.00.",
        "Wait—I allowed a draw?! Rematch IMMEDIATELY."
      ]
    }
  };


    const VS_COACH_LINES = {
      paper: {
        start: [
          "Alright, sparring session! I'm matching your chosen difficulty.",
          "Play your best moves — I'll coach and fight back at the same time.",
          "Fresh board! Remember: centre, development, king safety.",
          "Let's see how you handle me outside the Analyse tab!"
        ],
        move: [
          "Interesting choice—keeping the tension alive.",
          "Solid reply! Keep watching my threats.",
          "Let's test your structure with this move.",
          "Good pace. Stay alert on the diagonals.",
          "Nice and steady—now watch your loose pieces."
        ],
        cap: [
          "Thanks for the material—tighten up your defence!",
          "Snagged one! Always check what's left hanging.",
          "Clean capture—can you earn compensation?"
        ],
        check: [
          "Check! Make sure your king stays tucked away.",
          "Check! Every tempo matters right here."
        ],
        win: [
          "Great match! Hit Analyse to see where the game swung.",
          "Good sparring round! Want to bump difficulty down or rematch?"
        ],
        lose: [
          "Clean win! You out-played your own coach—bump me up a level!",
          "Respect! That was sharp calculation from you."
        ],
        draw: [
          "Evenly fought draw! Solid defence from both sides.",
          "Half a point earned—ready for another round?"
        ]
      },
      shrimp: {
        start: [
          "MEOW! Ready to spar with your favourite furry coach?",
          "Easy mode = gentle paws. Boss mode = my mom Bezkitty coached me!",
          "Let's play! No hiding pawns under the couch.",
          "Time to see if you've actually been reading my reviews!"
        ],
        move: [
          "Paw tap! Your turn hooman!",
          "Sniff sniff… something smells tactical!",
          "Oho! Zoomies on the board!",
          "Careful, my whiskers are twitching!",
          "No napping mid-game!"
        ],
        cap: [
          "YOINK! Tasty snack right off the board!",
          "Got one! Put it in my tuna bowl!",
          "Mrrrow! Should've guarded that one!"
        ],
        check: [
          "CHECK! Ears flat, claws out!!",
          "BOOP! Your king just jumped!"
        ],
        win: [
          "PURRRR! The coach stays undefeated! Extra treats for me!",
          "GG hooman! Hit Analyse and let's laugh at the blunders!"
        ],
        lose: [
          "HISS (happy one)! You actually beat me! Take a bow!",
          "Okay fine, you learned too well! Bump me up to Boss!"
        ],
        draw: [
          "Draw! Two cats sharing one sunny spot!",
          "Peaceful stalemate/draw! Nap time!"
        ]
      },
      levy: {
        start: [
          "Welcome to live coaching! Don't play Hope Chess against me!",
          "Alright, sit down, focus up—let's see what you've got!",
          "Checks, captures, attacks! Let's spar!",
          "You picked me as your coach AND opponent? Bold move!"
        ],
        move: [
          "Watch danger levels right here!",
          "Oh, okay, I see what you're doing!",
          "Keep calculating—don't guess!",
          "Tempo, tempo, tempo!",
          "Your pieces need to coordinate—hurry up!"
        ],
        cap: [
          "Takes! Thank you very much!",
          "Free material?! I'll take that on stream!",
          "Caught something hanging! Check twice next time!"
        ],
        check: [
          "CHECK!! Watch that king safety!!",
          "BOOM — CHECK! Don't panic!"
        ],
        win: [
          "AND THAT'S GAME! Hit Analyse and check where danger levels spiked!",
          "GGs! Now go run it back at a harder difficulty—wait, maybe easier!"
        ],
        lose: [
          "HOLD ON! YOU JUST BEAT YOUR COACH?! Clip that immediately!",
          "Fair play! Really sharp game — bump me up to Boss next!"
        ],
        draw: [
          "Draw! Honestly super respectable fight!",
          "Dead even! Rematch right now!"
        ]
      },
      maggy: {
        start: [
          "Alright, just play chess. Let's see how long you survive.",
          "Try to reach an endgame against me. Good luck.",
          "Don't expect me to blunder—I'm the 5× world champion."
        ],
        move: [
          "Calm and simple. Your turn.",
          "Just squeezing slowly.",
          "Interesting. Probably inaccurate.",
          "I like my position better already."
        ],
        cap: [
          "Thanks. Clean pawn up.",
          "Now it's a technical win."
        ],
        check: [
          "Check. Stay focused."
        ],
        win: [
          "Good effort. The endgame never lies.",
          "GG. Come back stronger next time."
        ],
        lose: [
          "Okay… genuinely well played. Rematch right now.",
          "Impressive win. I didn't see that one coming."
        ],
        draw: [
          "Respectable draw. Well fought.",
          "Fair result. Neither side blinked."
        ]
      }
    };

  const COACH_QUOTES = {
    paper:  "I built this site with my cats. Crisp, honest, zero-paywall chess review. Pick me!",
    shrimp: "Meow! I'm a fluffy cat who eats bishops for breakfast. I'll hiss at your blunders!",
    levy:   "I'm just a chill guy who can improve your chess game. Pick me!",
    maggy:  "I am the 5 time world champion. You're obviously gonna pick me, right?"
  };

  /* ───── Learn from your Mistakes (FREE Blunder Shield) Coach Lines ───── */
  const MISTAKE_LINES = {
    paper: {
      empty: [
        "Analyse any game — or hit <b>Pull from Review</b> — and I'll drill every blunder, mistake &amp; miss for free!",
        "Your Shield is empty! Load a game in Analyse and turn those <code>??</code> moves into lessons — zero paywall."
      ],
      intro: [
        "<b>{side}</b> slipped with <b>{played}</b>{drop}.{p} Find the move that saves the position!",
        "In this position <b>{side}</b> played <b>{played}</b>{drop}.{p} Can you spot the real best move?",
        "Blunder check! <b>{played}</b>{drop} threw it away.{p} Show me what {side} should've played."
      ],
      alreadySolved: [
        "Already fixed! You found <b>{best}</b> instead of <b>{played}</b>{drop}.{p}",
        "Shielded! <b>{best}</b> crushed the old <b>{played}</b>{drop} habit.{p}"
      ],
      solved: [
        "BOOM! <b>{best}</b> fixes the blunder! Shield upgraded 💪",
        "Clean! <b>{best}</b> was the exact move instead of <b>{played}</b>. No $6.92 needed.",
        "Nailed it — <b>{best}</b>! Next time you see this pattern, you'll crush it."
      ],
      repeatBlunder: [
        "Bruh, <b>{played}</b> is literally the blunder you played! Try anything better 😂",
        "You just replayed <b>{played}</b>… muscle memory is dangerous! Pick a different move."
      ],
      wrong: [
        "Not quite — that doesn't fix <b>{played}</b>. Try again or hit <b>💡 Hint</b>!",
        "Close vibe, wrong move. Look for the strongest forcing reply instead!",
        "That leaves the mistake unfixed — keep digging or tap <b>💡 Hint</b>."
      ],
      hint: [
        "Hint: move the piece from <b>{from}</b> → <b>{to}</b>!",
        "Psst — check out <b>{from}</b> heading to <b>{to}</b>."
      ],
      reveal: [
        "The best move was <b>{best}</b> (instead of <b>{played}</b>)!",
        "Answer: <b>{best}</b>! Keep that pattern locked in for next game."
      ]
    },
    shrimp: {
      empty: [
        "Mrow! Feed me blunders! Hit <b>Pull from Review</b> so I can hiss at your bad moves for free!",
        "No mice—uh, mistakes—to chase yet! Analyse a game first, hooman."
      ],
      intro: [
        "HISS! <b>{side}</b> played <b>{played}</b>{drop} and knocked the tuna bowl off the table.{p} Fix it!",
        "Tiny meow of disappointment: <b>{played}</b>{drop}.{p} Find the shiny paw-approved move!",
        "Cat alarm! <b>{played}</b>{drop} smells like a blunder.{p} Show Shrimp the good move!"
      ],
      alreadySolved: [
        "Purrr! You already fixed <b>{played}</b> with <b>{best}</b>{drop}.{p}",
        "Good hooman! <b>{best}</b> earned extra salmon treats.{p}"
      ],
      solved: [
        "PURRR! <b>{best}</b>! Best move, zero scratches, full treats! 🐱",
        "MEOW YES! <b>{best}</b> swats <b>{played}</b> right off the board!",
        "Claws out, blunder gone! <b>{best}</b> upgrades your Shield!"
      ],
      repeatBlunder: [
        "HISS! You pressed <b>{played}</b> AGAIN! Do you want the spray bottle?!",
        "Nooo, <b>{played}</b> was the hairball move! Pick another square!"
      ],
      wrong: [
        "Mrow… not that paw. Try again or tap <b>💡 Hint</b>!",
        "Shrimp tilted his head. That's not it — try another move!",
        "Almost! Still smells a little fishy. Try again!"
      ],
      hint: [
        "Paw tap: <b>{from}</b> → <b>{to}</b>! Meow!",
        "Pspsps — look at <b>{from}</b> jumping to <b>{to}</b>."
      ],
      reveal: [
        "It was <b>{best}</b>! Better than <b>{played}</b> by a whole bowl of treats.",
        "Shrimp shows you: <b>{best}</b>! Purr-fect."
      ]
    },
    levy: {
      empty: [
        "Yo! No blunders loaded yet! Hit <b>Pull from Review</b> and let's roast your games for FREE!",
        "Where are the mistakes?! Go analyse a game so we can fix your Danger Levels!"
      ],
      intro: [
        "OH NO, MY ELO! <b>{side}</b> played <b>{played}</b>{drop}.{p} Pause and find the REAL move!",
        "Stop everything! <b>{played}</b>{drop} is criminal.{p} Can you redeem yourself?",
        "Bro… <b>{played}</b>{drop}?!{p} Pretend you're on GothamChess — find the killer move!"
      ],
      alreadySolved: [
        "Already redeemed! <b>{best}</b> completely wiped out <b>{played}</b>{drop}.{p}",
        "Cooked and served! You found <b>{best}</b> over <b>{played}</b>{drop}.{p}"
      ],
      solved: [
        "BOOM!! <b>{best}</b>!! THAT'S why we review our games! Zero dollars paid!",
        "OH! <b>{best}</b>! Give yourself a round of applause — Blunder Shield UP!",
        "YESSS! <b>{best}</b> fixes <b>{played}</b>! Now go farm Elo with it!"
      ],
      repeatBlunder: [
        "BRO!! You literally just played <b>{played}</b> AGAIN!! Wake up!! 😂",
        "No way you tried <b>{played}</b> twice! That's a double blunder on tape!"
      ],
      wrong: [
        "Nope! Still losing! Look deeper or hit <b>💡 Hint</b>!",
        "Not that one — check checks, captures, and threats! Or tap <b>💡 Hint</b>.",
        "Ehhh, not quite the refutation. Keep calculating!"
      ],
      hint: [
        "Danger Level hint: <b>{from}</b> → <b>{to}</b>!",
        "Freebie! Look at the piece on <b>{from}</b> going to <b>{to}</b>."
      ],
      reveal: [
        "The killer move was <b>{best}</b> instead of <b>{played}</b>! Remember that one!",
        "It's <b>{best}</b>! Put that straight into your brain vault."
      ]
    },
    maggy: {
      empty: [
        "No mistakes yet. Either you played like me, or you haven't hit <b>Pull from Review</b>.",
        "Analyse a game first. Even I review my blunders — well, the rare ones."
      ],
      intro: [
        "<b>{side}</b> played <b>{played}</b>{drop}. Sloppy.{p} Show me the clean move.",
        "Honestly, <b>{played}</b>{drop} hurts to look at.{p} Find what you missed.",
        "Simple position, yet <b>{played}</b>{drop} threw it away.{p} Fix it."
      ],
      alreadySolved: [
        "Good. You replaced <b>{played}</b>{drop} with <b>{best}</b>.{p}",
        "Clean correction: <b>{best}</b> instead of <b>{played}</b>{drop}.{p}"
      ],
      solved: [
        "Clean. <b>{best}</b> is the only move I'd play there.",
        "Nice — <b>{best}</b>. Calm, accurate, zero drama.",
        "There it is. <b>{best}</b>. That's grandmaster thinking."
      ],
      repeatBlunder: [
        "Seriously? <b>{played}</b> again? You're testing my patience.",
        "That's the exact mistake you just made. Play chess, not guesswork."
      ],
      wrong: [
        "Inaccurate. You can do better — calculate one move further.",
        "No. That doesn't solve the position. Try again or use <b>💡 Hint</b>.",
        "Still slipping. Look at the tension and try again."
      ],
      hint: [
        "One nudge: <b>{from}</b> → <b>{to}</b>.",
        "Look at <b>{from}</b> to <b>{to}</b>. Obvious once you see it."
      ],
      reveal: [
        "<b>{best}</b>. Much cleaner than <b>{played}</b>.",
        "It was <b>{best}</b>. Next time, find it on the first try."
      ]
    }
  };


  /* ───── Positional & Strategic Motif Lines (Doubled Pawns, Doubled Rooks, Bishop Pair, Open File, Passed Pawn, 7th Rank) ───── */
  const DOUBLE_PAWN_LINES = {
    self: {
      paper: [
        (m, x) => `Capturing with <b>${m.san}</b> doubles your pawns on the <b>${x.motifFile}-file</b> — usually weaker long-term, so make sure the open line is worth it!`,
        (m, x) => `Note the doubled pawns on the <b>${x.motifFile}-file</b> after <b>${m.san}</b>. Trade carefully so endgames don't turn clunky.`
      ],
      shrimp: [
        (m, x) => `Mrow! <b>${m.san}</b> stacked two pawns on the <b>${x.motifFile}-file</b> like clumsy cats in a shoebox!`,
        (m, x) => `Doubled pawns on the <b>${x.motifFile}-file</b>! Cute pile, slightly hard to defend!`
      ],
      levy: [
        (m, x) => `<b>${m.san}</b> gives you doubled pawns on the <b>${x.motifFile}-file</b>! Better hope that open file compensates!`,
        (m, x) => `Doubled pawns on the <b>${x.motifFile}-file</b> — structure slightly ruined, attack better be spicy!`
      ],
      maggy: [
        (m, x) => `<b>${m.san}</b> compromises your structure with doubled pawns on the <b>${x.motifFile}-file</b>.`,
        (m, x) => `Doubled pawns on the <b>${x.motifFile}-file</b>. Long-term endgame weakness if you don't create activity.`
      ]
    },
    enemy: {
      paper: [
        (m, x) => `Nice structural hit! <b>${m.san}</b> damages their pawn structure with doubled pawns on the <b>${x.motifFile}-file</b>.`,
        (m, x) => `<b>${m.san}</b> hands them awkward doubled pawns on the <b>${x.motifFile}-file</b> — great long-term target!`
      ],
      shrimp: [
        (m, x) => `Heehee! <b>${m.san}</b> tangled their pawns on the <b>${x.motifFile}-file</b>! Purr-fect sabotage!`,
        (m, x) => `Claw swipe! Doubled pawns for them on the <b>${x.motifFile}-file</b>!`
      ],
      levy: [
        (m, x) => `Look at that pawn structure damage! <b>${m.san}</b> ruins their <b>${x.motifFile}-file</b> pawns!`,
        (m, x) => `Textbook! <b>${m.san}</b> saddles them with ugly doubled pawns on the <b>${x.motifFile}-file</b>!`
      ],
      maggy: [
        (m, x) => `Clean. <b>${m.san}</b> ruins their structure on the <b>${x.motifFile}-file</b>. Easy endgame target.`,
        (m, x) => `Doubled pawns on the <b>${x.motifFile}-file</b>. I'd torture them for 60 moves from here.`
      ]
    }
  };

  const DOUBLE_ROOK_LINES = {
    paper: [
      (m, x) => `<b>${m.san}</b> doubles the rooks on the <b>${x.motifFile}-file</b> — heavy artillery locked and loaded!`,
      (m) => `Classic battery! <b>${m.san}</b> connects and doubles your rooks for serious pressure.`
    ],
    shrimp: [
      (m, x) => `CHOO-CHOO! Two rooks stacked on the <b>${x.motifFile}-file</b> after <b>${m.san}</b>!`,
      (m) => `Big tower energy! Doubled rooks ready to knock everything off the table!`
    ],
    levy: [
      (m, x) => `HEAVY ARTILLERY!! <b>${m.san}</b> doubles the rooks on the <b>${x.motifFile}-file</b>!`,
      (m) => `OH YEAH — DOUBLED ROOKS! That's serious Grandmaster pressure right there!`
    ],
    maggy: [
      (m, x) => `<b>${m.san}</b> doubles rooks on the <b>${x.motifFile}-file</b>. Textbook domination.`,
      (m) => `Clean battery. The rook lift looks effortless.`
    ]
  };

  const BISHOP_PAIR_LINES = {
    paper: [
      (m) => `<b>${m.san}</b> secures the <b>Bishop Pair</b>! Two long-range snipers dominate open positions.`,
      (m) => `Bishop Pair unlocked after <b>${m.san}</b> — try opening the position so both diagonals shine.`
    ],
    shrimp: [
      (m) => `BOTH laser bishops still standing after <b>${m.san}</b>! Double pew-pew!`,
      (m) => `Bishop Pair acquired! Your opponent only has one diagonal kitty left!`
    ],
    levy: [
      (m) => `<b>${m.san}</b> locks in the <b>BISHOP PAIR</b>! Open the board and watch those snipers eat!`,
      (m) => `Textbook advantage — you kept the Bishop Pair and they didn't!`
    ],
    maggy: [
      (m) => `<b>${m.san}</b> wins the Bishop Pair. I love squeezing endgames with this advantage.`,
      (m) => `The Bishop Pair is yours. Play patiently and open both flanks.`
    ]
  };

  const OPEN_FILE_LINES = {
    paper: [
      (m, x) => `<b>${m.san}</b> puts a rook on the completely open <b>${x.motifFile}-file</b> — rooks belong on open files!`,
      (m, x) => `Great positional move: claiming the open <b>${x.motifFile}-file</b> with <b>${m.san}</b>.`
    ],
    shrimp: [
      (m, x) => `Clear runway on the <b>${x.motifFile}-file</b>! Zoomies incoming after <b>${m.san}</b>!`,
      (m, x) => `Rooks love empty hallways — nice claim on the <b>${x.motifFile}-file</b>!`
    ],
    levy: [
      (m, x) => `Look at that rook sliding right onto the open <b>${x.motifFile}-file</b>! Textbook!`,
      (m, x) => `<b>${m.san}</b> owns the <b>${x.motifFile}-file</b>! Next stop: the 7th rank!`
    ],
    maggy: [
      (m, x) => `<b>${m.san}</b> claims the open <b>${x.motifFile}-file</b>. Simple, principled chess.`,
      (m, x) => `Strong file control on the <b>${x.motifFile}-file</b>.`
    ]
  };

  const PASSED_PAWN_LINES = {
    paper: [
      (m) => `<b>${m.san}</b> creates or pushes a <b>passed pawn</b>! Passed pawns must be pushed!`,
      (m) => `Huge endgame asset — zero enemy pawns can stop your passed pawn after <b>${m.san}</b>.`
    ],
    shrimp: [
      (m) => `RUN LITTLE PAWN, RUN!! Passed pawn loose after <b>${m.san}</b>!`,
      (m) => `No enemy paws left in front! <b>${m.san}</b> is marching for a crown!`
    ],
    levy: [
      (m) => `PASSED PAWN!! <b>${m.san}</b> creates a monster that has to be babysat!`,
      (m) => `A runner!! That passed pawn after <b>${m.san}</b> is pure endgame gold!`
    ],
    maggy: [
      (m) => `<b>${m.san}</b> creates a dangerous passed pawn. The rest is technique.`,
      (m) => `Passed pawns are criminals — they must be kept under lock and key.`
    ]
  };

  const SEVENTH_RANK_LINES = {
    paper: [
      (m) => `<b>${m.san}</b> invades the <b>7th rank</b>! Cutting off the king and eating pawns left and right.`,
      (m) => `Rook on the 7th! <b>${m.san}</b> paralyzes the opponent's back rank and targets base pawns.`
    ],
    shrimp: [
      (m) => `OINK OINK! Pig on the 7th rank after <b>${m.san}</b> — time to eat all their pawns!`,
      (m) => `Rook sneaked into their kitchen on the 7th rank! Chomp chomp!`
    ],
    levy: [
      (m) => `ROOK ON THE 7TH!! <b>${m.san}</b> is gobbling up everything in sight!`,
      (m) => `ABSOLUTE PIG ON THE 7TH! That rook after <b>${m.san}</b> is a menace!`
    ],
    maggy: [
      (m) => `<b>${m.san}</b> infiltrates the 7th rank. Usually worth a pawn — or the game.`,
      (m) => `Classic rook invasion on the 7th. Very uncomfortable to defend.`
    ]
  };


  /* ───── Post-Game Pop-Up Modal Coach Reactions ───── */
  const POST_GAME_LINES = {
    paper: {
      win: [
        "Clean win! Let's check the Game Review and see if any of those tactics were actually Brilliant (!!).",
        "GG! You cooked them — now hit Game Review for the receipts (still $0.00).",
        "Huge W! Drop a Shareable Card in the group chat before they claim lag."
      ],
      lose: [
        "Rough one — happens to everyone. Hit Game Review and let's turn those blunders into Blunder Shield wins!",
        "Pain. Still cheaper than paying $6.92/mo to find out where it went wrong.",
        "Tough loss! Review the turning point and run the rematch right back."
      ],
      draw: [
        "Dead even — respectable fight! Both sides split the board 50/50.",
        "Draw! Run the rematch and settle who actually owns the whole board."
      ],
      stalemate: [
        "No way… a STALEMATE?! Please tell me you didn't have five queens on the board 😭",
        "Tragic stalemate! Always leave the enemy king one legal square — or checkmate them!"
      ],
      timeout: [
        "Flagged! Clock management is a real piece on the board too — run a faster rematch!",
        "Out of time! Either you flagged them like a demon or got lost in calculation."
      ],
      resign: [
        "Early resignation! Always check if there's one sneaky stalemate trap left before clicking resign.",
        "GG — next game we fight till mate!"
      ]
    },
    shrimp: {
      win: [
        "PURRRR!! Victory zoomies! You knocked their king straight off the table!",
        "MEOW YES! Extra salmon treats earned — now sniff the Game Review!"
      ],
      lose: [
        "Tiny sad meow… we hiss at the blunders in Game Review and come back with sharper claws!",
        "Okay who let the dog play that endgame?! Rematch right now!"
      ],
      draw: [
        "Half the cardboard box is yours, half is theirs. Acceptable nap truce.",
        "Stare-down draw! Two fluffy cats blinking at each other."
      ],
      stalemate: [
        "HISS!! You really stalemated instead of biting the king?! Go sit in the timeout box!",
        "NOOO! Shrimp dropped the mouse! That stalemate hurt my whiskers!"
      ],
      timeout: [
        "TICK-TOCK MEOW! Someone ran out of zoomies before the finish line!",
        "Clock went bonk! Faster paws next match!"
      ],
      resign: [
        "White flag raised! Nap time now, revenge rematch later!",
        "Smart retreat… live to scratch another day!"
      ]
    },
    levy: {
      win: [
        "BOOM!! THAT'S how you farm Elo! Hit Game Review and count those Brilliants!!",
        "W in the chat!! Go frame that checkmate before it cools down!"
      ],
      lose: [
        "OH NO, MY ELO!! Don't tilt — hit Game Review right now and see what happened!",
        "Criminal loss. Deep breath, review the blunder, smash Rematch!"
      ],
      draw: [
        "Half a point, half a board! Honestly super entertaining game!",
        "Draw! That's just a mandatory best-of-three now!"
      ],
      stalemate: [
        "BRO… DID THAT JUST END IN STALEMATE?! YOU HAD HALF THE BOARD!! MY VOICE IS GONE!!",
        "STALEMATE?! Throw the laptop in the river, delete the app, see you tomorrow!!"
      ],
      timeout: [
        "FLAGGED!! Dirty flagger or time-trouble addict — either way, CLOCK WINS!",
        "Oh no, the clock! Move faster next game or play 10+0!"
      ],
      resign: [
        "Respectable resign — or did you just leave mate in 3 hanging on the board?! Check Review!",
        "Tossed the towel! Let's check if there was a miracle tactic!"
      ]
    },
    maggy: {
      win: [
        "Good win. Clean enough — let's check Game Review to make sure it wasn't lucky.",
        "Simple. You converted the advantage and didn't blunder. Respect."
      ],
      lose: [
        "Sloppy. You gave away too much for free. Review it and fix it immediately.",
        "Not your best day. Shake it off and play the rematch with focus."
      ],
      draw: [
        "Fair draw. Neither side blinked — split board.",
        "Solid half point. In a rematch, I'd press the endgame harder."
      ],
      stalemate: [
        "Stalemate. Honestly impressive to throw away a won game like that.",
        "Never stalemate a winning position. Check every reply twice."
      ],
      timeout: [
        "Flagged. Strong players manage both the board and the clock.",
        "Time ran out. Play faster or pick a longer time control."
      ],
      resign: [
        "Sensible resignation. Save energy for the next game.",
        "Fine — let's review what actually went wrong."
      ]
    }
  };


  /* ───── Special Gambits & Iconic Mates Coach Reactions ───── */
  const SPECIAL_MOTIF_LINES = {
    fools_mate: {
      paper:  ["That's the Fool's Mate. The fastest checkmate in chess!"],
      shrimp: ["HISS! Fool's Mate in 2 moves?! Even Shrimp takes at least 3!"],
      levy:   ["THAT'S THE FOOL'S MATE!! Literally the fastest checkmate in history!"],
      maggy:  ["Fool's Mate. Two moves. I have no words."]
    },
    fools_mate_win: {
      paper:  ["You just hit the Fool's Mate — the fastest checkmate in chess!"],
      shrimp: ["MEOW-BOOM! Fool's Mate in 2 moves! Fastest zoomies ever!"],
      levy:   ["NO WAY YOU ACTUALLY LANDED THE FOOL'S MATE!! Frame that game immediately!"],
      maggy:  ["Fool's Mate. Fastest win possible. Not sure how they allowed that."]
    },
    scholars_mate: {
      paper:  ["Scholar's Mate! Always guard f7!"],
      shrimp: ["Mrow! Scholar's Mate! Bonked right on f7!"],
      levy:   ["SCHOLAR'S MATE?! Qxf7# in the big 2026!!"],
      maggy:  ["Scholar's Mate. Never ignore f7 — basic chess hygiene."]
    },
    scholars_mate_win: {
      paper:  ["Nice! They walked straight into the Scholar's Mate — clean Qxf7#!"],
      shrimp: ["POUNCE!! Scholar's Mate! You bonked their king right on f7!"],
      levy:   ["BOOM! Scholar's Mate in 4 moves — thank them for ignoring f7!!"],
      maggy:  ["Scholar's Mate. Effective when your opponent forgets f7 exists."]
    },
    wayward_queen: {
      paper:  ["Woah. Is that the Wayward Queen? Spicy!"],
      shrimp: ["Zoomies! Early queen sortie! Go poke it with a knight!"],
      levy:   ["OH! The Wayward Queen Attack! Spicy — punish it with Nc6 and Nf6!"],
      maggy:  ["Wayward Queen. Cute against beginners, dubious if you develop cleanly."]
    },
    bongcloud: {
      paper:  ["THE BONGCLOUD?! Peak Magnus & Hikaru energy right there!"],
      shrimp: ["King went for a little walkies on move 2! Meow-respect!"],
      levy:   ["OH MY GOD — THE BONGCLOUD!! Pure 3500 Elo disrespect!!"],
      maggy:  ["Ah, the Bongcloud. A personal favourite against Hikaru."]
    },
    alien_gambit: {
      paper:  ["THE ALIEN GAMBIT! Brilliant coz I said so! 👽"],
      shrimp: ["UFO spotted over f7! Purr-fect cosmic chaos!"],
      levy:   ["IT'S THE ALIEN GAMBIT!! Nxf7!! Pure outer-space lunacy!!"],
      maggy:  ["The Alien Gambit. Objectively wild, practically terrifying in blitz."]
    },
    stafford_gambit: {
      paper:  ["Stafford Gambit alert! Watch out for Bg5?? traps!"],
      shrimp: ["Goblin trap armed! Stafford Gambit time!"],
      levy:   ["OH NO MY PAWN — IT'S THE STAFFORD GAMBIT!!"],
      maggy:  ["Stafford Gambit. Don't get greedy and it's easily refuted."]
    },
    englund_gambit: {
      paper:  ["Englund Gambit! Watch out for ...Qe7 and ...Qb4+!"],
      shrimp: ["Spicy 1…e5 vs 1.d4! Cardboard trap armed!"],
      levy:   ["THE ENGLUND GAMBIT! Pure blitz disrespect against 1. d4!"],
      maggy:  ["Englund Gambit. Questionable, yet people still blunder Qb4+."]
    },
    paper_gambit: {
      paper:  ["THE PAPER GAMBIT!! Don't take the pawn — Nf3! If greedy, d4!"],
      shrimp: ["CAW! Paper Gambit! Ignore the bait and bonk the centre!"],
      levy:   ["WAIT A SECOND — 1. f4 e5 2. Nf3! That's the signature PAPER GAMBIT!"],
      maggy:  ["The Paper Gambit. Unorthodox, I'll give you that."]
    },
    smothered_mate: {
      paper:  ["SMOTHERED MATE! You got completely boxed in by your own pieces!"],
      shrimp: ["Mrow! Smothered by your own cuddle pile — rough way to go!"],
      levy:   ["OH NO! You got SMOTHERED MATED!! That's ending up on YouTube!"],
      maggy:  ["Smothered mate. Embarrassing to be trapped by your own army."]
    },
    smothered_mate_win: {
      paper:  ["SMOTHERED MATE!! Boxed them in with their own pieces — masterpiece!"],
      shrimp: ["PURRRR!! Smothered Mate! Knight jumped right over the whole cuddle pile!"],
      levy:   ["BOOM! SMOTHERED MATE!! THAT'S GOING ON YOUTUBE RIGHT NOW!!"],
      maggy:  ["A smothered mate. Always a joy to deliver."]
    },
    backrank_mate: {
      paper:  ["BACK-RANK MATE! Always push a pawn for luft next time!"],
      shrimp: ["Trapped behind your own cardboard wall! Back-rank meow-mate!"],
      levy:   ["BACK-RANK CHECKMATE!! Make a window for your king!!"],
      maggy:  ["Back-rank mate. Textbook punishment for neglecting king safety."]
    },
    backrank_mate_win: {
      paper:  ["BACK-RANK MATE! Clean punish — they forgot to make luft!"],
      shrimp: ["Bonk! Caught them behind their own cardboard wall! Purr-fect!"],
      levy:   ["BOOM! BACK-RANK CHECKMATE!! No luft, no mercy!!"],
      maggy:  ["Clean back-rank mate. Always punish lazy pawn structures."]
    }
  };


  /* ───── Season 5.1: "Okay" Badge Lines + 8 New Board-Awareness Motif Banks (+160 Lines!) ───── */
  COACHES.paper.lines.okay = [
    (m, x) => `Completely fine move — <b>${m.san}</b> sits neatly between Good and Inaccuracy (${x.ev}).`,
    (m, x) => `Not quite the sharpest punch, but <b>${m.san}</b> keeps things steady on ${x.sq}.`,
    (m, x) => `Very playable! <b>${m.bestMoveSan}</b> had a tiny edge, yet no real harm done.`,
    (m, x) => `Fair enough move in the ${x.phase}. Solid, slightly cautious (${x.ev}).`,
    (m, x) => `Shrug-approved! You stayed well inside the playable lane with <b>${m.san}</b>.`,
    (m, x) => `Okay move on ${x.sq} — slips just ${x.lossPawns} pawns, totally recoverable.`,
    (m, x) => `Nothing dramatic, nothing broken. <b>${m.san}</b> keeps the game rolling!`,
    (m, x) => `Respectably safe — maybe look closer at <b>${m.bestMoveSan}</b> next time.`
  ];
  COACHES.shrimp.lines.okay = [
    (m, x) => `Meh-okay paw tap on ${x.sq}! Didn't knock the mug off the desk!`,
    (m, x) => `Mild purr for <b>${m.san}</b> — not gourmet salmon, still solid kibble.`,
    (m, x) => `Slightly sleepy ${x.piece} move, zero tuna lost though (${x.ev}).`,
    (m, x) => `Shrimp gives that one single ear twitch. Totally playable!`,
    (m, x) => `Safe loaf on ${x.sq}. <b>${m.bestMoveSan}</b> had extra zoomies, though!`,
    (m, x) => `Pretty chill! Only ${x.lossPawns} crumbs off the counter.`,
    (m, x) => `Could be spicier, still passes the whisker vibe check!`,
    (m, x) => `Okay, hooman! Not claw-sharpening brilliant, not cucumber-scary either.`
  ];
  COACHES.levy.lines.okay = [
    (m, x) => `<b>${m.san}</b> is like room-temperature toast — totally fine, nobody's cheering (${x.ev}).`,
    (m, x) => `Okay! A bit passive compared to <b>${m.bestMoveSan}</b>, still playable!`,
    (m, x) => `Not an inaccuracy, not amazing — classic practical ${x.phase} move.`,
    (m, x) => `You gave back ${x.lossPawns} pawns of initiative, nothing catastrophic.`,
    (m, x) => `My thumbnail won't feature <b>${m.san}</b>, and that's completely fine!`,
    (m, x) => `Could've hit harder on ${x.sq}, yet you kept the position intact.`,
    (m, x) => `Fine, fine, <b>${m.san}</b> works! Just don't fall asleep next move.`,
    (m, x) => `Strictly "okay" — even GMs play these when the clock ticks down.`
  ];
  COACHES.maggy.lines.okay = [
    (m, x) => `<b>${m.san}</b> is playable, though a touch passive (${x.ev}).`,
    (m, x) => `Modest dip of ${x.lossPawns}. <b>${m.bestMoveSan}</b> kept stronger pressure.`,
    (m, x) => `Adequate. I'd ask slightly harder questions in the ${x.phase}.`,
    (m, x) => `Harmless enough on ${x.sq}, just don't make a habit of drifting.`,
    (m, x) => `Fine pragmatically — keeps control without burning energy.`,
    (m, x) => `Workmanlike ${x.piece} move. Still plenty of game left.`,
    (m, x) => `A hair soft, yet objectively safe (${x.ev}).`,
    (m, x) => `Acceptable. Tighter precision on ${x.sq} gets you from okay to crushing.`
  ];

  const PIN_LINES = {
    paper: [
      (m, x) => `Nice pin! <b>${m.san}</b> freezes their ${x.pinInfo?.victim || "piece"} against the ${x.pinInfo?.behind || "king"}!`,
      (m, x) => `Classic alignment on ${x.sq} — that ${x.pinInfo?.victim || "piece"} isn't moving anywhere!`,
      (m, x) => `Textbook pin! Pile up more pressure on the pinned ${x.pinInfo?.victim || "piece"}!`,
      (m, x) => `Sneaky line-up via <b>${m.san}</b> — total tactical glue (${x.ev}).`
    ],
    shrimp: [
      (m, x) => `Caught 'em in a laser pointer!! Their ${x.pinInfo?.victim || "piece"} is frozen to the ${x.pinInfo?.behind || "king"}!`,
      (m, x) => `Paw locked on ${x.sq}! That ${x.pinInfo?.victim || "piece"} can't wiggle an inch!`,
      (m, x) => `Meow! Pinned flat like a rug — now pounce on it!`,
      (m, x) => `Sticky pin! <b>${m.san}</b> glued their pieces together!`
    ],
    levy: [
      (m, x) => `OH YES, THE PIN!! Their ${x.pinInfo?.victim || "piece"} is absolutely paralysed against the ${x.pinInfo?.behind || "king"}!!`,
      (m, x) => `PP on the PP — put pressure on the pinned ${x.pinInfo?.victim || "piece"}!`,
      (m, x) => `Love <b>${m.san}</b>! Instant tactical headache down the line!`,
      (m, x) => `Now they're stuck defending a statue on ${x.sq}!`
    ],
    maggy: [
      (m, x) => `Clean pin. Freezing the ${x.pinInfo?.victim || "piece"} against the ${x.pinInfo?.behind || "king"} creates lasting discomfort.`,
      (m, x) => `Good geometry with <b>${m.san}</b>. Let the tension do the work.`,
      (m, x) => `Uncomfortable pin — pile up slowly and don't rush the capture.`,
      (m, x) => `Classic positional bind via ${x.sq}.`
    ]
  };

  const CHECK_LINES = {
    paper: [
      (m, x) => `Sharp check on ${x.sq}! Forces the enemy king to answer right away (${x.ev}).`,
      (m, x) => `Check! <b>${m.san}</b> keeps the initiative firmly on your side.`,
      (m, x) => `Tempo-winning check — always nice when it actually improves your position!`,
      (m, x) => `Makes their king uncomfortable without losing your grip (${x.ev}).`
    ],
    shrimp: [
      (m, x) => `Boop the king!! <b>${m.san}</b> keeps 'em running around the board!`,
      (m, x) => `Hiss! Check on ${x.sq}! No cozy naps for their king!`,
      (m, x) => `Little surprise paw-slap with check! (${x.ev})`,
      (m, x) => `Keep chasing that crown around with <b>${m.san}</b>!`
    ],
    levy: [
      (m, x) => `Check! Remember, not every check is good — but <b>${m.san}</b> actually cooks!`,
      (m, x) => `Always check the forcing moves! Nice check on ${x.sq} (${x.ev}).`,
      (m, x) => `Making their king sweat! Keep the tempo rolling!`,
      (m, x) => `Boom, check! Now follow it up with the knockout!`
    ],
    maggy: [
      (m, x) => `Accurate check on ${x.sq}. Keeps the initiative cleanly.`,
      (m, x) => `Forcing and purposeful — <b>${m.san}</b> nudges the king off balance.`,
      (m, x) => `Useful check, denying them time to consolidate.`,
      (m, x) => `Practical tempo gain (${x.ev}).`
    ]
  };

  const PROMO_LINES = {
    paper: [
      (m, x) => `Promotion!! From humble pawn to brand-new ${x.promoName || "queen"} on ${x.sq}!`,
      (m, x) => `All that endgame grinding paid off — <b>${m.san}</b> crowns a ${x.promoName || "queen"}!`,
      (m, x) => `Touchdown on the back rank! Hello, ${x.promoName || "queen"}!`,
      (m, x) => `That passed pawn just achieved its final form (${x.ev})!`
    ],
    shrimp: [
      (m, x) => `THE LITTLE KITTEN GREW INTO A LION!! ${x.promoName?.toUpperCase() || "QUEEN"} TIME!!`,
      (m, x) => `Ding ding! Level-up evolved on ${x.sq} with <b>${m.san}</b>!`,
      (m, x) => `Tiny pawn strutted all the way across the rug for a crown!`,
      (m, x) => `BIG ${x.promoName?.toUpperCase() || "QUEEN"} ON ${x.sq}! Treats for everyone!`
    ],
    levy: [
      (m, x) => `PROMOTION!! Give that pawn a raise — fresh ${x.promoName || "queen"} on ${x.sq}!!`,
      (m, x) => `From zero to hero! <b>${m.san}</b> slams down the new ${x.promoName || "queen"}!`,
      (m, x) => `That pawn walked through the valley of the shadow and came back a ${x.promoName || "queen"}!`,
      (m, x) => `Game-changing promotion! Wrap it up cleanly!`
    ],
    maggy: [
      (m, x) => `Clinical conversion — promoting to a ${x.promoName || "queen"} on ${x.sq}.`,
      (m, x) => `Textbook endgame result. Finish smoothly from here.`,
      (m, x) => `Well earned promotion with <b>${m.san}</b>.`,
      (m, x) => `The passed pawn decides the game, as expected (${x.ev}).`
    ]
  };

  const CASTLE_SAFETY_LINES = {
    paper: [
      (m, x) => `${x.isCastleQ ? "Queenside" : "Kingside"} castling! King tucked away and rook activated — textbook!`,
      (m, x) => `Smart safety check: <b>${m.san}</b> gets your king out of the central crossfire.`,
      (m, x) => `Castle early, castle often! Clean ${x.isCastleQ ? "O-O-O" : "O-O"}!`,
      (m, x) => `Rooks nearly connected and king sheltered — great fundamentals (${x.ev}).`
    ],
    shrimp: [
      (m, x) => `King crawled right into the warm cardboard box! Cozy <b>${m.san}</b>!`,
      (m, x) => `Safe & snug behind the pawn blanket — smart meow!`,
      (m, x) => `${x.isCastleQ ? "Big long castle jump!" : "Quick cozy castle tuck!"} Rook joins the party!`,
      (m, x) => `Zero drafts on that king now. Purr-fect safety!`
    ],
    levy: [
      (m, x) => `Always castle! <b>${m.san}</b> gets your king out of the blender and connects the rooks!`,
      (m, x) => `${x.isCastleQ ? "Opposite/queenside castling?! Somebody wants fireworks!" : "Classic kingside shelter — mature chess!"}`,
      (m, x) => `Thank you for NOT leaving your king stranded on e1/e8!`,
      (m, x) => `Textbook opening habit with <b>${m.san}</b> (${x.ev}).`
    ],
    maggy: [
      (m, x) => `Sound castling. King safety comes before clever tricks.`,
      (m, x) => `Practical ${x.isCastleQ ? "queenside" : "kingside"} castling — harmonising the rooks.`,
      (m, x) => `Healthy structure with <b>${m.san}</b>. Ready for the middlegame.`,
      (m, x) => `No need to be heroic with an uncastled king. Good move.`
    ]
  };

  const TRADE_LINES = {
    ahead: {
      paper: [
        (m, x) => `Smart simplification! Trading down while ahead (${x.ev}) cuts their counterplay cleanly.`,
        (m, x) => `Up material? Swap pieces! <b>${m.san}</b> brings the winning endgame closer.`,
        (m, x) => `Textbook conversion — fewer pieces on the board means fewer tricks for them!`,
        (m, x) => `Clean trade on ${x.sq} keeping your advantage rock-solid.`
      ],
      shrimp: [
        (m, x) => `Chomp! Fewer enemy toys left to trip over while we're winning!`,
        (m, x) => `Trading down like a smooth senior cat — easy nap ahead (${x.ev}).`,
        (m, x) => `Sweeping pieces off the table while ahead! Smart paws!`,
        (m, x) => `One less piece biting back after <b>${m.san}</b>!`
      ],
      levy: [
        (m, x) => `WHEN YOU'RE UP MATERIAL, TRADE!! Textbook simplification on ${x.sq}!`,
        (m, x) => `Zero counterplay allowed — clean exchange with <b>${m.san}</b>!`,
        (m, x) => `That's how you convert a win without throwing it in time trouble!`,
        (m, x) => `Shrink the board, cash the cheque (${x.ev})!`
      ],
      maggy: [
        (m, x) => `Pragmatic trade. Simplifying when ahead removes unnecessary risk.`,
        (m, x) => `Good technique on ${x.sq} — edging toward a clean endgame.`,
        (m, x) => `Reduces their dynamic chances nicely.`,
        (m, x) => `Sensible conversion move (${x.ev}).`
      ]
    },
    behind: {
      paper: [
        (m, x) => `Careful trading down while behind — fewer pieces makes saving the game harder!`,
        (m, x) => `When down material, try keeping tension on the board instead of swapping.`,
        (m, x) => `That trade simplifies toward their better endgame — look for active play!`,
        (m, x) => `Keep pieces alive when chasing! Swaps usually help the side ahead.`
      ],
      shrimp: [
        (m, x) => `Careful! Trading toys while behind gives them an easier nap!`,
        (m, x) => `Wait — keep the chaos alive when down material!`,
        (m, x) => `Less clutter helps the big cat winning on points (${x.ev}).`,
        (m, x) => `Don't help them clean up the board too fast!`
      ],
      levy: [
        (m, x) => `Rule of thumb: down material? Keep pieces on the board!`,
        (m, x) => `Simplifying into a worse endgame makes their job SO easy!`,
        (m, x) => `Don't gift them a free trade on ${x.sq} — create problems instead!`,
        (m, x) => `You want complications here, not a tidy swap!`
      ],
      maggy: [
        (m, x) => `Be cautious simplifying when worse — you're removing your own counterplay.`,
        (m, x) => `Trading generally favours the side with the edge.`,
        (m, x) => `Keep tension alive rather than easing their conversion.`,
        (m, x) => `Too accommodating on ${x.sq} given the evaluation (${x.ev}).`
      ]
    }
  };

  const OUTPOST_LINES = {
    paper: [
      (m, x) => `What a knight outpost on ${x.sq}! No enemy pawns can kick it away!`,
      (m, x) => `Gorgeous central perch — that knight radiates power across the whole board!`,
      (m, x) => `Textbook knight placement with <b>${m.san}</b>! Pure positional joy.`,
      (m, x) => `Planted like a skyscraper on ${x.sq} (${x.ev})!`
    ],
    shrimp: [
      (m, x) => `Horsey claimed the top shelf on ${x.sq}! Untouchable perch!`,
      (m, x) => `Cozy fortress square for the knight — no enemy paws can shoo it off!`,
      (m, x) => `Big jump, permanent rent-free stay on ${x.sq}!`,
      (m, x) => `That knight owns the whole living room after <b>${m.san}</b>!`
    ],
    levy: [
      (m, x) => `MONSTER KNIGHT OUTPOST ON ${x.sq}!! Frame that square and hang it in the Louvre!`,
      (m, x) => `Living rent-free in their camp! Zero pawns can kick <b>${m.san}</b>!`,
      (m, x) => `That knight is worth a rook right now — gorgeous positional chess!`,
      (m, x) => `Text-book octopus knight on ${x.sq}!`
    ],
    maggy: [
      (m, x) => `Ideal knight outpost on ${x.sq}. Permanent positional advantage.`,
      (m, x) => `Well-anchored horse — hard for them to ever challenge cleanly.`,
      (m, x) => `Strong positional sense finding ${x.sq}.`,
      (m, x) => `A classic dream square for a knight (${x.ev}).`
    ]
  };

  const BATTERY_LINES = {
    paper: [
      (m, x) => `Battery locked and loaded! <b>${m.san}</b> lines up double firepower down the ${x.batteryType || "line"}!`,
      (m, x) => `Love that coordination — stacked pieces on the ${x.batteryType || "line"} spell danger!`,
      (m, x) => `Piece teamwork at its finest! Keep building pressure through ${x.sq}.`,
      (m, x) => `Now that's a serious battery aimed straight at their camp!`
    ],
    shrimp: [
      (m, x) => `Double-stacked laser beam down the ${x.batteryType || "line"}! PEW PEW!`,
      (m, x) => `Two big cats crouched in a row behind ${x.sq}!`,
      (m, x) => `Teamwork makes the king-hunt work! Stacked & ready!`,
      (m, x) => `Ooh scary battery line-up after <b>${m.san}</b>!`
    ],
    levy: [
      (m, x) => `THE BATTERY!! Double firepower pointing straight through ${x.sq}!!`,
      (m, x) => `Look at that coordination down the ${x.batteryType || "line"} — textbook attacking chess!`,
      (m, x) => `Queen + helper lined up like a sniper rifle!`,
      (m, x) => `Danger! Danger! High voltage battery with <b>${m.san}</b>!`
    ],
    maggy: [
      (m, x) => `Harmonious battery along the ${x.batteryType || "line"}. Nice build-up.`,
      (m, x) => `Effective piece coordination via ${x.sq}.`,
      (m, x) => `Quietly piling up pressure — very sensible attacking play.`,
      (m, x) => `Strong alignment keeping them tied down.`
    ]
  };

  const EXPOSED_KING_LINES = {
    paper: [
      (m, x) => `Heads up! Pushing that pawn opens drafts around your own king — watch the diagonals!`,
      (m, x) => `Careful weakening the pawn shield in front of your castled king with <b>${m.san}</b>.`,
      (m, x) => `Slightly airy king shelter now — make sure they can't swing pieces toward your king!`,
      (m, x) => `Bold pawn push on ${x.sq}, just keep an eye on king safety!`
    ],
    shrimp: [
      (m, x) => `Brrr! You just opened a window right next to your king's bed!`,
      (m, x) => `Careful poking holes in your own cardboard shield with <b>${m.san}</b>!`,
      (m, x) => `King's blanket just got thinner — watch out for sneaky checks!`,
      (m, x) => `Bold paw-push, tiny draft on the royal whiskers!`
    ],
    levy: [
      (m, x) => `Whoa, don't push the pawns in front of your castled king unless you MEAN it!`,
      (m, x) => `Opening the king like a tin of sardines with <b>${m.san}</b>! Stay alert!`,
      (m, x) => `Every pawn move near your king leaves a permanent weakness — check their counterplay!`,
      (m, x) => `A bit spicy on the king shield (${x.ev}) — watch those light/dark squares!`
    ],
    maggy: [
      (m, x) => `Slightly loosens your king shelter. Verify they lack immediate tactical targets.`,
      (m, x) => `Permanent pawn commitment near the king — play precisely from here.`,
      (m, x) => `Be mindful of the new holes around your king after <b>${m.san}</b>.`,
      (m, x) => `A touch weakening defensively (${x.ev}).`
    ]
  };

  /* ───── Season 6 (v6.0.0): Major-Piece (Q/R Only!), King Activity & Pawn Structure Banks (English-Only) ───── */
  const MAJOR_SKEWER_LINES = {
    paper: [
      (m, x) => `Brutal ${x.majorSkewer?.attacker || "major"} skewer! Move the ${x.majorSkewer?.front || "king"} and the ${x.majorSkewer?.behind || "piece"} behind it falls!`,
      (m, x) => `X-ray precision on ${x.sq}! Classic ${x.majorSkewer?.attacker || "major"} skewer lining up the ${x.majorSkewer?.front || "king"} and ${x.majorSkewer?.behind || "piece"}!`,
      (m, x) => `Right through the front door — ${m.san} skewers their ${x.majorSkewer?.front || "king"} straight into the ${x.majorSkewer?.behind || "piece"}!`,
      (m, x) => `Big-gun skewer with the ${x.majorSkewer?.attacker || "major"}! Nowhere for both pieces to hide (${x.ev}).`
    ],
    shrimp: [
      (m, x) => `SHISH KEBAB!! Your ${x.majorSkewer?.attacker || "major"} skewered their ${x.majorSkewer?.front || "king"} and ${x.majorSkewer?.behind || "piece"} on one stick!`,
      (m, x) => `Step aside, big boss — Shrimp's grabbing that tasty ${x.majorSkewer?.behind || "piece"} right behind you!`,
      (m, x) => `Pounce on ${x.sq}! Two treats lined up for one ${x.majorSkewer?.attacker || "major"} swipe!`,
      (m, x) => `Laser eyes straight through the ${x.majorSkewer?.front || "king"}! Meow!`
    ],
    levy: [
      (m, x) => `OH! THE ${String(x.majorSkewer?.attacker || "MAJOR").toUpperCase()} SKEWER!! Move the ${x.majorSkewer?.front || "king"}, lose the ${x.majorSkewer?.behind || "piece"}!!`,
      (m, x) => `Heavy artillery firing straight down the line with <b>${m.san}</b>! Pure kebab chess!`,
      (m, x) => `Reverse pin, maximum pain — that ${x.majorSkewer?.attacker || "major"} on ${x.sq} is DISGUSTING!`,
      (m, x) => `Look at the X-ray! Their ${x.majorSkewer?.front || "king"} just threw the ${x.majorSkewer?.behind || "piece"} under the bus!`
    ],
    maggy: [
      (m, x) => `Clean ${x.majorSkewer?.attacker || "major"} skewer. The ${x.majorSkewer?.behind || "piece"} behind the ${x.majorSkewer?.front || "king"} is simply lost.`,
      (m, x) => `Textbook alignment on ${x.sq}. Heavy pieces love open lines.`,
      (m, x) => `Unpleasant skewer with <b>${m.san}</b> — easy material harvest (${x.ev}).`,
      (m, x) => `Clinical X-ray geometry.`
    ]
  };

  const MAJOR_PIN_LINES = {
    paper: [
      (m, x) => `Heavy-piece pin! Your ${x.majorPin?.attacker || "major"} freezes their ${x.majorPin?.victim || "piece"} against the ${x.majorPin?.behind || "king"}!`,
      (m, x) => `No minor pieces needed — ${m.san} drops a rock-solid ${x.majorPin?.attacker || "major"} pin on ${x.sq}!`,
      (m, x) => `That ${x.majorPin?.victim || "piece"} is chained straight to the ${x.majorPin?.behind || "king"} by your ${x.majorPin?.attacker || "major"}!`,
      (m, x) => `Text-book major-piece bind! Keep piling pressure on the pinned ${x.majorPin?.victim || "piece"} (${x.ev}).`
    ],
    shrimp: [
      (m, x) => `Big ${x.majorPin?.attacker || "major"} sat RIGHT on the line — their ${x.majorPin?.victim || "piece"} is glued to the ${x.majorPin?.behind || "king"}!`,
      (m, x) => `No wriggling free from a ${x.majorPin?.attacker || "major"} paw-pin on ${x.sq}!`,
      (m, x) => `Hiss! That ${x.majorPin?.victim || "piece"} can't move a single whisker without exposing the ${x.majorPin?.behind || "king"}!`,
      (m, x) => `Heavyweight cardboard-box trap via <b>${m.san}</b>!`
    ],
    levy: [
      (m, x) => `MAJOR-PIECE PIN!! Your ${x.majorPin?.attacker || "major"} just turned their ${x.majorPin?.victim || "piece"} into concrete!`,
      (m, x) => `Forget bishops — Queen and Rook pins hit like freight trains! Love <b>${m.san}</b>!`,
      (m, x) => `Pinned directly to the ${x.majorPin?.behind || "king"}! Now add one more attacker!`,
      (m, x) => `Their ${x.majorPin?.victim || "piece"} is staring helplessly at ${x.sq} (${x.ev})!`
    ],
    maggy: [
      (m, x) => `Strong ${x.majorPin?.attacker || "major"} pin. The ${x.majorPin?.victim || "piece"} is completely paralysed.`,
      (m, x) => `Crisp heavy-piece alignment on ${x.sq} — let the pressure speak.`,
      (m, x) => `Absolute headache for them defending along that line.`,
      (m, x) => `Clean bind with <b>${m.san}</b>.`
    ]
  };

  const MAJOR_KING_BLOCK_LINES = {
    block: {
      paper: [
        (m, x) => `Emergency interposition! Your ${x.blockPiece || "major"} steps right into the firing line on ${x.sq}!`,
        (m, x) => `Solid defensive block with <b>${m.san}</b> — shuts down the check immediately.`,
        (m, x) => `Bodyguard duty! The ${x.blockPiece || "major"} absorbs the check and keeps the king safe.`,
        (m, x) => `Calm block on ${x.sq} — now check if you can hit back (${x.ev})!`
      ],
      shrimp: [
        (m, x) => `Get down, Mr. President!! Your ${x.blockPiece || "major"} jumped right in front of the check!`,
        (m, x) => `Fluffy shield wall activated on ${x.sq} with <b>${m.san}</b>!`,
        (m, x) => `Big ${x.blockPiece || "major"} said "not today, hooman!" and blocked the lane!`,
        (m, x) => `Safe block! Royal whiskers still intact!`
      ],
      levy: [
        (m, x) => `BLOCK!! The ${x.blockPiece || "major"} slams the door shut on ${x.sq}!`,
        (m, x) => `Sometimes you just gotta step in front of the bus — clean block with <b>${m.san}</b>!`,
        (m, x) => `Check neutralised! Just double-check that ${x.blockPiece || "major"} isn't pinned!`,
        (m, x) => `Crisis averted with the ${x.blockPiece || "major"} interposition (${x.ev})!`
      ],
      maggy: [
        (m, x) => `Pragmatic interposition with the ${x.blockPiece || "major"} on ${x.sq}.`,
        (m, x) => `Quietly neutralises the check without disrupting coordination.`,
        (m, x) => `Practical block — stabilises the king position.`,
        (m, x) => `Composed defensive resource with <b>${m.san}</b>.`
      ]
    },
    shelter: {
      paper: [
        (m, x) => `Smart king sidestep! Tucks snugly behind the pawn shelter on ${x.sq}.`,
        (m, x) => `Out of check and straight into cover — nice survival move with <b>${m.san}</b>!`,
        (m, x) => `Right into the bunker on ${x.sq}! Good defensive instinct.`,
        (m, x) => `Slips away from the check into the safest corner available (${x.ev}).`
      ],
      shrimp: [
        (m, x) => `Scuttled right back under the warm pawn blanket on ${x.sq}!`,
        (m, x) => `Safe royal loaf! Zero drafts after <b>${m.san}</b>!`,
        (m, x) => `Quick paw-hop out of check into the cozy corner!`,
        (m, x) => `Hidden cat mode activated on ${x.sq}!`
      ],
      levy: [
        (m, x) => `Tuck the king, stop the checks! Nice defensive step to ${x.sq}!`,
        (m, x) => `Out of the danger zone with <b>${m.san}</b> — shelter secured!`,
        (m, x) => `Smart dodge! Let the pawns soak up the rain.`,
        (m, x) => `Clean survival step to ${x.sq} (${x.ev}).`
      ],
      maggy: [
        (m, x) => `Sensible step into pawn cover on ${x.sq}.`,
        (m, x) => `Eliminates further checks cleanly.`,
        (m, x) => `Practical king shelter — keeps the position calm.`,
        (m, x) => `Safe regrouping with <b>${m.san}</b>.`
      ]
    }
  };

  const MAJOR_DISCOVERED_LINES = {
    paper: [
      (m, x) => `Discovered ${x.majorDisc?.isCheck ? "CHECK" : "ATTACK"}! Moving <b>${m.san}</b> unleashes the ${x.majorDisc?.attacker || "major"} straight onto their ${x.majorDisc?.target || "piece"}!`,
      (m, x) => `Peak peekaboo tactics! Step aside and BOOM — hidden ${x.majorDisc?.attacker || "major"} line unlocked!`,
      (m, x) => `Even ${m.piece === "K" || x.majorDisc?.blocker === "king" ? "a king step" : "that blocker"} fires a cannon behind it! What a discovered shot!`,
      (m, x) => `Uncovered pure heavy-piece thunder down the ${x.majorDisc?.line || "line"} (${x.ev})!`
    ],
    shrimp: [
      (m, x) => `SURPRISE!! Moved the curtain and a giant ${x.majorDisc?.attacker || "major"} jumped right out at their ${x.majorDisc?.target || "piece"}!`,
      (m, x) => `PEEKABOO ${x.majorDisc?.isCheck ? "CHECK" : "POUNCE"}!! Didn't even see that ${x.majorDisc?.attacker || "major"} hiding behind <b>${m.san}</b>!`,
      (m, x) => `Double-trouble ambush! Shrimp loves sneaky discovered shots!`,
      (m, x) => `WHOOSH! Uncorked the ${x.majorDisc?.attacker || "major"} laser straight onto their ${x.majorDisc?.target || "piece"}!`
    ],
    levy: [
      (m, x) => `DISCOVERED ${x.majorDisc?.isCheck ? "CHECK!!" : "ATTACK!!"} Moving <b>${m.san}</b> just revealed a MONSTER ${x.majorDisc?.attacker || "major"} on their ${x.majorDisc?.target || "piece"}!!`,
      (m, x) => `Call an ambulance — that hidden ${x.majorDisc?.attacker || "major"} line is BRUTAL!`,
      (m, x) => `Pull the pin, unleash the ${x.majorDisc?.attacker || "major"}! Absolute chaos (${x.ev})!`,
      (m, x) => `Nobody ever sees the discovered ${x.majorDisc?.attacker || "major"} coming — gorgeous!`
    ],
    maggy: [
      (m, x) => `Sharp discovered ${x.majorDisc?.isCheck ? "check" : "attack"}. Uncovering the ${x.majorDisc?.attacker || "major"} hits their ${x.majorDisc?.target || "piece"} cleanly.`,
      (m, x) => `Nice tactical reveal via <b>${m.san}</b>.`,
      (m, x) => `Textbook line-clearance unlocking the heavy piece behind.`,
      (m, x) => `Dangerous discovered threat (${x.ev}).`
    ]
  };

  const KING_WALK_LINES = {
    endgame: {
      paper: [
        (m, x) => `Active endgame king! <b>${m.san}</b> marches straight into the centre like a real fighter!`,
        (m, x) => `In the endgame, your king becomes a monster attacking piece — love ${x.sq}!`,
        (m, x) => `Centralising the king on ${x.sq}! Textbook endgame energy (${x.ev}).`,
        (m, x) => `Off the back rank and into the action! Go get those enemy pawns!`
      ],
      shrimp: [
        (m, x) => `Big boss cat strolling right into the centre of the living room with <b>${m.san}</b>!`,
        (m, x) => `Endgame king zoomies! Nobody scares the crown anymore!`,
        (m, x) => `Royal paws marching onto ${x.sq} to gobble pawns!`,
        (m, x) => `King left the box and became the alpha hunter (${x.ev})!`
      ],
      levy: [
        (m, x) => `ACTIVATE THE KING!! In the endgame, the king is worth 4 points — march to ${x.sq}!`,
        (m, x) => `Textbook endgame hustle with <b>${m.san}</b>! Go eat some pawns!`,
        (m, x) => `That's a Grandmaster king walk right there (${x.ev})!`,
        (m, x) => `Don't let the king sleep in the corner — centralise and conquer!`
      ],
      maggy: [
        (m, x) => `Active king play. Centralising toward ${x.sq} is fundamental endgame technique.`,
        (m, x) => `Good king march with <b>${m.san}</b> — controlling key central squares.`,
        (m, x) => `Exactly how the endgame should be handled.`,
        (m, x) => `Strong king activity (${x.ev}).`
      ]
    },
    reckless: {
      paper: [
        (m, x) => `Wait a second — Bongcloud energy?! Walking your king out in the ${x.phase} is wildly bold!`,
        (m, x) => `Bold <b>${m.san}</b>! Your king just forfeited castling to go sightseeing on ${x.sq}.`,
        (m, x) => `Brave (or slightly unhinged) early king walk — watch out for fast attacks!`,
        (m, x) => `Who needs a pawn shield when you have pure vibes on ${x.sq}?`
      ],
      shrimp: [
        (m, x) => `MEOW?! Why is the king wandering outside in the middle of a storm?!`,
        (m, x) => `Certified Bongcloud zoomies! <b>${m.san}</b> gave me tiny fur chills!`,
        (m, x) => `King stepped off the porch with zero umbrella on ${x.sq}!`,
        (m, x) => `Chaotic king energy! Hope your whiskers are fast!`
      ],
      levy: [
        (m, x) => `STOP EVERYTHING — BONGCLOUD ALERT!! <b>${m.san}</b> in the ${x.phase}?!`,
        (m, x) => `Please tell me that was a mouse-slip and not a voluntary king stroll to ${x.sq}!`,
        (m, x) => `Maximum disrespect, minimum king safety! Classic meme chess!`,
        (m, x) => `Your king just walked into the mosh pit with zero backup!`
      ],
      maggy: [
        (m, x) => `Eccentric king walk in the ${x.phase}. Certainly brave.`,
        (m, x) => `Loses castling rights for... adventure on ${x.sq}.`,
        (m, x) => `Only plays well if you're filming a stream.`,
        (m, x) => `Questionable king placement, though undeniably memorable.`
      ]
    }
  };

  const PAWN_KICK_LINES = {
    paper: [
      (m, x) => `Classic pawn kick! <b>${m.san}</b> bullies their ${x.pawnKick || "piece"} right off its comfy square!`,
      (m, x) => `Tempo push! Sending a humble pawn to chase down their ${x.pawnKick || "piece"}!`,
      (m, x) => `Gaining space AND forcing their ${x.pawnKick || "piece"} to retreat — lovely move!`,
      (m, x) => `Scram! ${m.san} kicks the ${x.pawnKick || "piece"} with maximum efficiency (${x.ev}).`
    ],
    shrimp: [
      (m, x) => `Little kitten pawn hissed at a giant ${x.pawnKick || "piece"} and sent it running!`,
      (m, x) => `Shoo! Go find another square, ${x.pawnKick || "piece"}! <b>${m.san}</b> owns ${x.sq}!`,
      (m, x) => `Boop with tempo! Tiny pawn boss move!`,
      (m, x) => `Get off the couch, ${x.pawnKick || "piece"} — pawn coming through!`
    ],
    levy: [
      (m, x) => `KICK THE ${String(x.pawnKick || "PIECE").toUpperCase()}!! Free tempo AND space with <b>${m.san}</b>!`,
      (m, x) => `A pawn attacks a ${x.pawnKick || "piece"} — the oldest bargain in chess!`,
      (m, x) => `Get outta here! <b>${m.san}</b> shoves their ${x.pawnKick || "piece"} back home!`,
      (m, x) => `Tempo, space, disrespect — textbook pawn kick (${x.ev})!`
    ],
    maggy: [
      (m, x) => `Efficient pawn kick gaining space against the ${x.pawnKick || "piece"}.`,
      (m, x) => `Forces their ${x.pawnKick || "piece"} to lose a tempo.`,
      (m, x) => `Clean spatial gain with <b>${m.san}</b>.`,
      (m, x) => `Healthy initiative grab on ${x.sq}.`
    ]
  };

  const CASTLE_SPLIT_LINES = {
    kingside: {
      paper: [
        (m, x) => `Clean kingside castling (O-O)! King sheltered, rook woken up — textbook!`,
        (m, x) => `Classic short castle! Tucking away early keeps your position calm and safe.`,
        (m, x) => `O-O done right — now your rook can join the central fight!`,
        (m, x) => `Solid kingside fortress built in one move (${x.ev}).`
      ],
      shrimp: [
        (m, x) => `Quick short castle tuck! King's curled up safely on the kingside!`,
        (m, x) => `Cozy O-O behind the three-pawn blanket — purr-fect!`,
        (m, x) => `Boom, little hop right into the warm box! Rook wakes up too!`,
        (m, x) => `Safe & speedy kingside nap achieved!`
      ],
      levy: [
        (m, x) => `Classic O-O! King out of the centre, rook ready to rumble!`,
        (m, x) => `Short castle, long lifespan! Thank you for castling kingside!`,
        (m, x) => `Mature chess right there — safe king before starting fireworks!`,
        (m, x) => `Textbook O-O! Now connect those rooks!`
      ],
      maggy: [
        (m, x) => `Sound kingside castling. Sensible priority on king safety.`,
        (m, x) => `O-O keeps things tidy and activates the rook.`,
        (m, x) => `Reliable development finishing touch.`,
        (m, x) => `Good structure and shelter (${x.ev}).`
      ]
    },
    queenside: {
      paper: [
        (m, x) => `Queenside castling (O-O-O)! Rook lands straight on the central d-file — spicy!`,
        (m, x) => `Bold long castle! Sets up massive attacking energy down the centre!`,
        (m, x) => `O-O-O activates the rook with a vengeance — watch both flanks!`,
        (m, x) => `Dramatic queenside castling! Race for the initiative is officially ON (${x.ev}).`
      ],
      shrimp: [
        (m, x) => `BIIIIG long castle jump (O-O-O)! Rook slid straight into the middle!`,
        (m, x) => `Spicy queenside hop! Somebody's ready for pawn-storm chaos!`,
        (m, x) => `King slid way across the rug with <b>O-O-O</b>! Zoomies!`,
        (m, x) => `Double-action castle! Watch out for diagonal laser beams!`
      ],
      levy: [
        (m, x) => `QUEENSIDE CASTLING!! O-O-O means we are NOT here for a quiet draw!`,
        (m, x) => `Rook straight onto the d-file! That's fighting chess right there!`,
        (m, x) => `Long castle energy! Keep an eye on the c-file and a-pawn!`,
        (m, x) => `O-O-O?! Buckle up, pawn storms incoming (${x.ev})!`
      ],
      maggy: [
        (m, x) => `Ambitious queenside castling. Brings the rook actively to the d-file.`,
        (m, x) => `O-O-O sharpens the position nicely — play dynamically.`,
        (m, x) => `Good central pressure from the castled rook.`,
        (m, x) => `Just stay alert to queenside tactics after the long castle.`
      ]
    }
  };

  const PAWN_STRUCTURE_LINES = {
    chain: {
      paper: [
        (m, x) => `Gorgeous pawn chain! Three+ pawns linked diagonally locking down space!`,
        (m, x) => `Solid diagonal wall with <b>${m.san}</b> — remember, protect the base of the chain!`,
        (m, x) => `Textbook pawn chain! Every pawn guards the next like clockwork.`,
        (m, x) => `Strong structural backbone across ${x.sq} (${x.ev}).`
      ],
      shrimp: [
        (m, x) => `Tiny pawns holding paws in a diagonal ladder! So sturdy!`,
        (m, x) => `Staircase fortress built with <b>${m.san}</b> — hard to climb!`,
        (m, x) => `Three-in-a-row pawn squad linked up! Guard the bottom one!`,
        (m, x) => `Purr-fect diagonal wall protecting the whole yard!`
      ],
      levy: [
        (m, x) => `LOOK AT THAT PAWN CHAIN!! Diagonal concrete wall through ${x.sq}!`,
        (m, x) => `Philidor would shed a tear at <b>${m.san}</b>! Just defend the base!`,
        (m, x) => `Each pawn guarding its buddy — gorgeous positional structure!`,
        (m, x) => `Huge space advantage built into one clean chain (${x.ev})!`
      ],
      maggy: [
        (m, x) => `Harmonious pawn chain. Gives clear plans and lasting space.`,
        (m, x) => `Well-linked pawns via <b>${m.san}</b> — mind the base.`,
        (m, x) => `Sound structure clamping down on their mobility.`,
        (m, x) => `Solid strategic foundation (${x.ev}).`
      ]
    },
    isolated: {
      paper: [
        (m, x) => `Heads up — <b>${m.san}</b> creates an isolated pawn on ${x.sq} (no pawn buddies on nearby files).`,
        (m, x) => `Lone-wolf pawn on ${x.sq}! Gives active piece play, just needs piece protection.`,
        (m, x) => `Isolated pawn structure! Great for attacking middlegames, trickier in endgames.`,
        (m, x) => `No neighbouring pawns left for ${x.sq} — keep it defended or push it forward!`
      ],
      shrimp: [
        (m, x) => `Aww, lonely little pawn island on ${x.sq}! No neighbour cats beside it!`,
        (m, x) => `Solo pawn out on ${x.sq} — make sure bigger pieces guard it!`,
        (m, x) => `Isolated paw-print! Strong in a scrap, delicate if the game slows down.`,
        (m, x) => `Watch that solo pawn on ${x.sq} so it doesn't get nibbled!`
      ],
      levy: [
        (m, x) => `Isolated pawn alert on ${x.sq}! Double-edged sword — attack before the endgame!`,
        (m, x) => `No pawn friends on the adjacent files for <b>${m.san}</b>! Use the open files instead!`,
        (m, x) => `Classic IQP vibes on ${x.sq} — dynamic now, target later!`,
        (m, x) => `Lone soldier on ${x.sq}! Don't let them blockade it for free!`
      ],
      maggy: [
        (m, x) => `Creates an isolated pawn on ${x.sq}. Compensate with active piece play.`,
        (m, x) => `A permanent structural commitment — dynamic now, weaker in the endgame.`,
        (m, x) => `Keep the pieces active to offset the isolated pawn.`,
        (m, x) => `Slightly exposed target on ${x.sq} (${x.ev}).`
      ]
    },
    doubled: {
      paper: [
        (m, x) => `Doubled pawns stacked on the ${x.motifFile}-file! Extra central control, slightly stiff mobility.`,
        (m, x) => `Twin pawns piled on the ${x.motifFile}-file after <b>${m.san}</b> — use the new open file wisely!`,
        (m, x) => `Stacked pawns! Not always bad if they guard key squares or open a rook file.`,
        (m, x) => `Double-decker pawns on the ${x.motifFile}-file (${x.ev}) — keep an eye on the endgame.`
      ],
      shrimp: [
        (m, x) => `Pawn totem pole on the ${x.motifFile}-file! One perched right on top of the other!`,
        (m, x) => `Double-stacked kibble on the ${x.motifFile}-file with <b>${m.san}</b>!`,
        (m, x) => `Two pawns sharing one lane — cute, just a tiny bit clumsy!`,
        (m, x) => `Traffic jam on the ${x.motifFile}-file! Check that open neighbour file!`
      ],
      levy: [
        (m, x) => `Doubled pawns on the ${x.motifFile}-file! Great if you got an open file, awkward otherwise!`,
        (m, x) => `Stacked 'em like pancakes on the ${x.motifFile}-file with <b>${m.san}</b>!`,
        (m, x) => `Don't panic over doubled pawns — control the centre and swing the rooks!`,
        (m, x) => `Classic trade-off structure on the ${x.motifFile}-file (${x.ev}).`
      ],
      maggy: [
        (m, x) => `Doubled pawns on the ${x.motifFile}-file. Mixed blessing depending on piece activity.`,
        (m, x) => `Static weakness, yet often compensated by open files and central grip.`,
        (m, x) => `Structure tightened slightly on the ${x.motifFile}-file.`,
        (m, x) => `Balanced evaluation of the doubled structure (${x.ev}).`
      ]
    }
  };

  window.PaperChessLines = {
    COACHES,
    SAC_MATE_LINES,
    SAC_PIECE_LINES,
    FORK_BLUNDER_LINES,
    HANG_BLUNDER_LINES,
    FORK_WIN_LINES,
    EP_LINES,
    MATE_BLUNDER_LINES,
    MATE_WIN_LINES,
    DRAW_BLUNDER_LINES,
    GREAT_THREAT_LINES,
    EXTRA_BOT_QUOTES,
    VS_COACH_LINES,
    MISTAKE_LINES,
    DOUBLE_PAWN_LINES,
    DOUBLE_ROOK_LINES,
    BISHOP_PAIR_LINES,
    OPEN_FILE_LINES,
    PASSED_PAWN_LINES,
    SEVENTH_RANK_LINES,
    POST_GAME_LINES,
    SPECIAL_MOTIF_LINES,
    PIN_LINES,
    CHECK_LINES,
    PROMO_LINES,
    CASTLE_SAFETY_LINES,
    TRADE_LINES,
    OUTPOST_LINES,
    BATTERY_LINES,
    EXPOSED_KING_LINES,
    MAJOR_SKEWER_LINES,
    MAJOR_PIN_LINES,
    MAJOR_KING_BLOCK_LINES,
    MAJOR_DISCOVERED_LINES,
    KING_WALK_LINES,
    PAWN_KICK_LINES,
    CASTLE_SPLIT_LINES,
    PAWN_STRUCTURE_LINES,
    COACH_QUOTES
  };
})();
