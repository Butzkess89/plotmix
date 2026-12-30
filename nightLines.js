// The Night Shift's jokes (owner decision 2026-12-30). You are the night clerk; the TV ate the tapes;
// Management leaves notes. Short enough to fit on the screen. No real people or companies.
export const RESULT_LINES = {
  timesUp: [["TOO SLOW.", "The customer left. They took a pen."], ["STORE'S EMPTY.", "They rented a board game instead."], ["TIME'S UP.", "The bell rang. You looked at it."]],
  outOfPoints: [
    ["YOU'RE FIRED.", "Your pay is $0. Please return the vest."],
    ["YOU'RE FIRED.", "Technically you owe us a pencil."],
    ["YOU'RE FIRED.", "Leave the keys. And the snacks."],
    ["YOU'RE FIRED.", "It isn't personal. It's mostly math."],
    ["YOU'RE FIRED.", "We're keeping your name tag. It's wrong anyway."],
  ],
  burnedOut: [["SAVED. BARELY.", "You worked this one for free."], ["YOU GOT THEM BACK.", "Your wallet did not make it."]],
  perfect1: [["FIRST TRY?", "I barely tasted them."], ["SHOW-OFF.", "I hadn't even started chewing."], ["WHO TRAINED YOU?", "It wasn't us."], ["FINE. YOU'RE GOOD.", "Don't tell Management I said that."], ["THAT WAS LUNCH.", "First guess. No hints. No manners."], ["ARE YOU A CUSTOMER?", "Nobody who works here knows movies."]],
  perfect2: [["TWO TRIES.", "The first one was a warm-up. Sure."], ["NOT BAD.", "I've seen worse. I've seen everything."], ["CLEAN HANDS.", "No hints. I checked the cameras."]],
  perfectFew: [["YOU GOT THERE.", "No hints. Just stubbornness."], ["PERSISTENT.", "Like a stain."], ["NO PHONE CALLS?", "The customers were lonely."]],
  perfectSlow: [["FINALLY.", "I was starting to digest."], ["THAT TOOK A WHILE.", "But you never asked for help. Weird."], ["STUBBORN.", "We have a form for that."]],
  hint1: [["ONE LITTLE HINT.", "I saw. I see everything. I'm a TV."], ["SMALL ASSIST.", "Coming out of your pay, champ."], ["CLOSE ENOUGH.", "One hint. We'll call it training."]],
  hint2: [["TWO HINTS.", "At this point the box did the work."], ["TEAM EFFORT.", "You, the phone, and a lot of hope."], ["ASSISTED.", "The customer nearly told you the title."]],
  hint3: [["YOU ASKED EVERYONE.", "The computer. The phone. The box."], ["ALL THE HINTS.", "I'd have just read you the label."], ["WELL. THEY'RE OUT.", "Everyone in town helped."]],
  failClean: [["DELICIOUS.", "The customers will be told nothing."], ["GONE.", "Put an empty box back. Act natural."], ["BOTH EATEN.", "We'll say it was the heat."]],
  failHint1: [["EVEN WITH A HINT.", "They were good movies, too."], ["SO CLOSE.", "No, not really."]],
  failHints: [["ALL THAT HELP.", "And I still got dinner."], ["NOTHING WORKED.", "Blame the last clerk. We always do."]],
  partial: [["HALF A RESCUE.", "One customer will be happy."], ["ONE EACH.", "You keep one. I keep one."]],
  skipped: [["LOST & FOUND.", "It's under a glove and a birthday cake."], ["LOST & FOUND.", "Nobody has ever come back for anything."], ["LOST & FOUND.", "A wise person knows when to hide the evidence."], ["LOST & FOUND.", "More for me."]],
};

// Management's performance review, by how much of the shelf was saved.
export function shiftReview(ratio, { fired, perfect } = {}) {
  if (perfect) return { code: "A+", label: "Suspicious", quote: "Nobody is this good. We are watching you. We are always watching you." };
  if (fired) return { code: "F", label: "Fired", quote: "You were employee of the minute. It was a different minute." };
  if (ratio >= 1) return { code: "A", label: "Full shelf", quote: "Every tape accounted for. Please do not ask for a raise." };
  if (ratio >= 0.7) return { code: "B", label: "Pretty good", quote: "Customers only mildly upset. A store record." };
  if (ratio >= 0.4) return { code: "C", label: "Present", quote: "You were here. We can confirm that much." };
  if (ratio > 0) return { code: "D", label: "Rough night", quote: "The TV speaks highly of you. That is the problem." };
  return { code: "E", label: "Empty shelf", quote: "It appears you fed it. There was a note." };
}
export const MORNING_LINES = { perfect: ["GOOD MORNING.", "I set my own clock. For you."], fired: ["YOU'RE FIRED.", "See you tomorrow."], good: ["GOOD MORNING.", "You lasted the whole night."], daily: ["DROP BOX IS EMPTY.", "Come back tomorrow."], empty: ["GOOD MORNING.", "I'm so full."], rush: ["RUSH IS OVER.", "They left a mess."] };
