import { TUTORIAL_TOWER_MESSAGES } from "./tutorialTower";

export const TUTORIAL_MESSAGES = {
  "tutorial.common.tasks": "Tasks",
  "tutorial.common.complete": "{completed} / {total} complete",
  "tutorial.common.enterAssignment": "Open work order",
  "tutorial.common.dismiss": "Dismiss field guidance",
  "tutorial.common.restart": "Restart field guidance",
  "tutorial.common.stepProgress": "Step {current} of {total}",
  "tutorial.common.lessonComplete": "Field drill complete",
  "tutorial.common.watchNow": "Watch now",
  "tutorial.common.doNow": "Do this now",
  "tutorial.common.expandTasks": "Expand tutorial tasks",
  "tutorial.common.collapseTasks": "Collapse tutorial tasks",
  "tutorial.common.skipLesson": "Skip field drill",
  "tutorial.common.skipGuide": "Skip guide",
  "tutorial.common.missionTasks": "Work order",
  "tutorial.common.currentAction": "Current action",
  "tutorial.common.fieldObjective": "Field objective",
  "tutorial.common.openStageControls": "Open stage controls",
  "tutorial.kettleblack.completion.title": "Ready for the road",
  "tutorial.kettleblack.completion.explanation":
    "The tower and its upgrade travel with the Castellum from here on.",
  "tutorial.kettleblack.completion.instruction":
    "Cover the town’s approach with your remaining Matter.",
  "tutorial.kettleblack.label": "Kettle Bend field notes",
  "tutorial.kettleblack.story.kicker": "County Water Board · Permanent fittings",
  "tutorial.kettleblack.story.title": "Fit a tower for the road",
  "tutorial.kettleblack.story.paragraph.0":
    "There are two kinds of wall at Kettle Bend. The town owns one. We take the other with us. Blue rooms belong to the Castellum, including every room you add between towns.",
  "tutorial.kettleblack.story.paragraph.1":
    "A tower on a blue wall keeps its upgrades for the next job. A tower on a town wall comes down when you leave, and you recover part of its Matter.",
  "tutorial.kettleblack.mission.title": "Equip the Castellum",
  "tutorial.kettleblack.mission.summary":
    "Mount and upgrade a tower in a blue room, then cover the long approach at Kettle Bend.",
  "tutorial.kettleblack.task.routeFeed": "Mount a tower in a blue room.",
  "tutorial.kettleblack.task.conditionBed": "Upgrade that tower.",
  "tutorial.kettleblack.task.holdReturn": "Hold the first wave at Kettle Bend.",
  "tutorial.kettleblack.step.openPipeBoard.title": "Find the blue rooms",
  "tutorial.kettleblack.step.openPipeBoard.explanation":
    "The Lower Inner Bay and the Core travel with the Castellum. Each new room gives you more places to mount permanent defenses.",
  "tutorial.kettleblack.step.openPipeBoard.instruction":
    "Follow the route to the Core and choose a tower.",
  "tutorial.kettleblack.step.openPipeBoard.result": "The plan shows both town and traveling rooms.",
  "tutorial.kettleblack.step.routeFeed.title": "Choose a permanent mount",
  "tutorial.kettleblack.step.routeFeed.explanation":
    "The mounting surface decides who keeps the tower. Aiming across a town wall from a blue room is fine.",
  "tutorial.kettleblack.step.routeFeed.instruction":
    "Choose a green mount in the Lower Inner Bay, the Core or a room you added.",
  "tutorial.kettleblack.step.routeFeed.result": "The tower travels with the Castellum.",
  "tutorial.kettleblack.step.installCoil.title": "Fit an upgrade",
  "tutorial.kettleblack.step.installCoil.explanation":
    "Upgrades stay on this tower from town to town. Check its blue route squares before spending Matter.",
  "tutorial.kettleblack.step.installCoil.instruction":
    "Choose one available upgrade in the tower inspector.",
  "tutorial.kettleblack.step.installCoil.result": "The upgrade is fitted.",
  "tutorial.kettleblack.step.startAssault.title": "Open the intake at Kettle Bend",
  "tutorial.kettleblack.step.startAssault.explanation":
    "Town towers get the early shots. The Castellum’s towers catch what slips through.",
  "tutorial.kettleblack.step.startAssault.instruction":
    "Start the assault when both ends of the route are covered.",
  "tutorial.kettleblack.step.startAssault.result": "The first wave enters Kettle Bend.",
  "tutorial.kettleblack.reason.feed": "Mount a tower in a blue room on the Castellum.",
  "tutorial.kettleblack.reason.coil": "Upgrade a tower on the Castellum.",
  ...TUTORIAL_TOWER_MESSAGES,
} as const;
