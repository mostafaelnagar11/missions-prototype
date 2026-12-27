/* Where each control leads, and only where Figma draws it.
   [component or "@" for a line of text, text it holds, screen, only the first one?]
   Four names stand for a page in the state it was left in: brief, check, queue, and close for the page under a panel. */
const pilotTabs = [
  ["Tab", "Needs you", "queue"], ["Tab", "Runs", "4.11"], ["Tab", "Results", "5.1"], ["Button", "Go-live check", "check"],
];

const LINKS = {
  "1.1": [["Template card", "Turn trials into paid", "1.2"]],
  "1.2": [["@", "Send a prompt to a developer", "1.3"], ["@", "Preview what it would write", "2.1"], ["Icon/close", "", "close"]],
  "1.3": [["Button", "Cancel", "close"], ["Button", "Send to Arjun", "close"], ["Icon/close", "", "close"]],
  "brief": [
    ["Plan row", "Test Amara", "2.5"], ["Button", "Start a pilot", "3.1"], ["Button", "Go live now", "3.6"],
    ["Button", "Save and close", "1.1"], ["@", "Add real people", "2.1"],
  ],
  "2.5": [["Button", "Close", "close"], ["Icon/close", "", "close"]],
  "2.6": [["@", "Send a prompt to a developer", "1.3"]],
  "3.1": [["Dropzone", "", "3.2"], ["Button", "Cancel", "close"], ["Icon/close", "", "close"]],
  "3.2": [["Button", "Start pilot with 40 people", "4.1"], ["@", "Replace", "3.1"], ["Button", "Cancel", "close"], ["Icon/close", "", "close"]],
  "3.3": [["Button", "Back to the Mission", "queue"], ["@", "See the pilot’s runs", "4.11"]],
  "3.4": [["Button", "Go live on Monday", "4.16"], ["Button", "Go live now", "4.16"], ["Button", "Back to the Mission", "queue"], ["@", "See the pilot’s runs", "4.11"]],
  "3.5": [["Button", "Keep piloting", "queue"], ["Button", "Back to the Mission", "queue"], ["@", "See the pilot’s runs", "4.11"]],
  "3.6": [["Button", "Go live now", "4.16"], ["Button", "Start a pilot first", "3.1"], ["Button", "Back to the brief", "brief"], ["@", "See the previews", "brief"]],
  "4.1": pilotTabs,
  "4.2": [...pilotTabs, ["Button", "Approve and send 12", "4.3"]],
  "queue": pilotTabs,
  "4.9": [...pilotTabs, ["Button", "See all runs", "4.11"]],
  "4.10": [["Tab", "Results", "5.2"], ["Button", "Raise to 12,000 and resume", "4.16"]],
  "4.11": [...pilotTabs, ["Run row", "Maya Chen", "4.12"]],
  "4.13": [["@", "Open the Mission", "4.14"], ["Button", "Open all 5", "4.14"], ["@", "Review", "4.15", "first"]],
  "4.14": [["Queue item", "Maya Chen", "4.15"]],
  "4.15": [["@", "Needs you", "4.14"], ["Icon/chevron-left", "", "4.14"]],
  "4.16": [["Tab", "Results", "5.2"]],
  "5.1": [...pilotTabs, ["Button", "See the runs", "4.11"]],
  "5.2": [["Button", "Edit the brief", "brief"], ["Tab", "Needs you", "4.16"]],
  "5.3a": [["Tab", "Needs you", "4.16"]], "5.3b": [["Tab", "Needs you", "4.16"]], "5.3c": [["Tab", "Needs you", "4.16"]],
};

/* Breadcrumbs on every page */
const CRUMBS = { "Missions": "1.1", "Turn trials into paid": "queue" };

/* The dashed arrows in Figma: only time passes */
const LATER = {
  "4.1": ["first messages ready", "4.2"], "4.2": ["day 3", "4.3"],
  "5.1": ["two weeks later", "5.2"], "5.2": ["Jan 8, the next read", "5.3a"],
};

/* The note Dana writes on each page */
const NOTES = {
  brief: "Shorter. One idea per email, and sign off with my name.",
  queue: "Shorter. Leave out the offer of a summary.",
};
