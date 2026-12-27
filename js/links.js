/* Where each control leads. [component or "@" for a line of text, text it holds, screen, only the first one?] */
const pilotTabs = needsYou => [
  ["Tab", "Needs you", needsYou], ["Tab", "Runs", "4.11"], ["Tab", "Results", "5.1"], ["Tab", "Brief", "2.4"],
  ["Button", "Go-live check", "3.3"],
];
const liveTabs = [["Tab", "Needs you", "4.16"], ["Tab", "Results", "5.2"], ["Tab", "Brief", "2.4"]];
const brief = [
  ["Plan row", "Test", "2.5"], ["Brief row", "Goal", "2.6"], ["Brief row", "Who", "2.6"],
  ["Brief row", "What it may do", "2.6"], ["Brief row", "Set for you", "2.6"], ["Brief row", "Ask me first", "2.2"],
  ["Button", "Save and close", "1.1"],
];
const launch = [["Button", "Start a pilot", "3.1"], ["Button", "Go live now", "3.6"]];
const queue = [["Queue item", "5 check-ins", "4.5"], ["Queue item", "Jonas Weber", "4.7"]];

const LINKS = {
  "1.1": [["Template card", "Turn trials into paid", "1.2"]],
  "1.2": [["@", "Send a prompt to a developer", "1.3"], ["@", "Preview what it would write", "2.1"], ["Icon/close", "", "1.1"]],
  "1.3": [["Button", "Cancel", "1.2"], ["Button", "Send to Arjun", "1.2"], ["Icon/close", "", "1.2"]],
  "2.1": brief,
  "2.2": [...brief, ["Button", "Confirm", "2.3"]],
  "2.3": [...brief, ...launch],
  "2.4": [...brief, ...launch, ["@", "Undo", "2.3"], ["@", "Remove", "2.3"]],
  "2.5": [["Button", "Close", "back:2.4"], ["Icon/close", "", "back:2.4"]],
  "2.6": [["Button", "Done", "back:2.4"], ["@", "Send a prompt to a developer", "1.3"]],
  "2.7": [...brief, ["@", "Add real people", "2.1"]],
  "3.1": [["Dropzone", "", "3.2"], ["Button", "Cancel", "2.4"], ["Icon/close", "", "2.4"]],
  "3.2": [["Button", "Start pilot with 40 people", "4.1"], ["@", "Replace", "3.1"], ["Button", "Cancel", "2.4"], ["Icon/close", "", "2.4"]],
  "3.3": [["Button", "Raise to 10,000 credits", "3.4"], ["Button", "Back to the Mission", "4.3"], ["@", "See the pilot’s runs", "4.11"]],
  "3.4": [["Button", "Go live on Monday", "4.16"], ["Button", "Go live now", "4.16"], ["Button", "Back to the Mission", "4.3"], ["@", "See the pilot’s runs", "4.11"]],
  "3.5": [["Button", "Keep piloting", "4.3"], ["Button", "Back to the Mission", "4.3"], ["@", "See the pilot’s runs", "4.11"]],
  "3.6": [["Button", "Go live now", "4.16"], ["Button", "Start a pilot first", "3.1"], ["Button", "Back to the brief", "2.4"], ["@", "See the previews", "2.4"]],
  "4.1": pilotTabs("4.1"),
  "4.2": [...pilotTabs("4.2"), ["Button", "Approve and send 12", "4.3"]],
  "4.3": [...pilotTabs("4.3"), ...queue, ["Button", "Approve and send", "4.4"], ["Button", "Open run", "4.12"]],
  "4.4": [...pilotTabs("4.4"), ["Button", "Approve and send", "4.8"], ["@", "See it in her run", "4.12"]],
  "4.5": [...pilotTabs("4.5"), ["Queue item", "Maya Chen", "4.3"], ["Queue item", "Jonas Weber", "4.7"], ["Button", "Approve and send 5", "4.9"]],
  "4.6": [...pilotTabs("4.6"), ...queue, ["Button", "Approve and send", "4.4"], ["Button", "Open run", "4.12"]],
  "4.7": [...pilotTabs("4.7"), ["Queue item", "Maya Chen", "4.3"], ["Queue item", "5 check-ins", "4.5"], ["Button", "Send answer", "4.9"], ["Button", "Later", "4.3"]],
  "4.8": [...pilotTabs("4.8"), ["Button", "Send in the app", "4.9"]],
  "4.9": [...pilotTabs("4.9"), ["Button", "See all runs", "4.11"]],
  "4.10": [...liveTabs.slice(1), ["Button", "Raise to 12,000 and resume", "4.16"]],
  "4.11": [...pilotTabs("4.3"), ["Run row", "Maya Chen", "4.12"]],
  "4.12": [["Button", "Approve and send", "4.4"]],
  "4.13": [["@", "Open the Mission", "4.14"], ["Button", "Open all 5", "4.14"], ["@", "Review", "4.15", "first"]],
  "4.14": [["Queue item", "Maya Chen", "4.15"]],
  "4.15": [["@", "Needs you", "4.14"], ["Icon/chevron-left", "", "4.14"], ["Button", "Approve and send", "4.14"], ["Button", "Don’t send", "4.14"]],
  "4.16": liveTabs,
  "5.1": [...pilotTabs("4.9"), ["Button", "See the runs", "4.11"]],
  "5.2": [...liveTabs, ["Button", "Edit the brief", "2.4"], ["Button", "Add to the brief", "2.4"], ["Badge", "Promising, not proven yet", "5.3"]],
  "5.3": [["Button", "See the runs", "4.11"], ["Button", "Edit the brief", "2.4"], ["Button", "See what to change", "5.2"]],
};

/* Breadcrumbs on every screen */
const CRUMBS = { "Missions": "1.1", "Turn trials into paid": "4.3" };

/* A note typed to the agent: what Dana writes, and the screen that answers it */
const NOTES = {
  "2.3": ["Shorter. One idea per email, and sign off with my name.", "2.4"],
  "4.3": ["Shorter. Leave out the offer of a summary.", "4.6"],
};

/* Steps where only time passes */
const LATER = {
  "3.3": ["both settled", "3.4"], "4.1": ["first messages ready", "4.2"], "4.2": ["day 3", "4.3"],
  "4.9": ["next morning", "4.13"], "5.1": ["two weeks later", "5.2"],
};
