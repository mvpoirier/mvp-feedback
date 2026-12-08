"use strict";
/* Task rubrics that come built in: a rubric for one task, with a comment for each mark.
 * "class" is the class (course and year) it is filed under in MVP Feedback's Rubrics tab.
 * Used by MVP Feedback and the Espanso Helper web app (github.com/mvpoirier/espanso-helper, which has its own copy; keep the two the same). Each is added once to a bank; after that the teacher edits,
 * duplicates or deletes it freely.
 * Y9 U2 Lab Design: Mike Poirier's task-specific clarifications for MYP 3 Criterion B (December 2024). */
(function(root){
  root.TASK_RUBRICS = [
 {
  "id": "y9u2-lab-design",
  "name": "Y9 U2 Lab Design",
  "base": "MYP Sciences",
  "year": "MYP 3",
  "class": "Y9 Science",
  "criterion": "B: Inquiring and designing",
  "levels": [
   "1",
   "2",
   "3",
   "4",
   "5",
   "6",
   "7",
   "8"
  ],
  "strands": [
   "i",
   "ii",
   "iii",
   "iv"
  ],
  "comments": [
   {
    "strand": "i",
    "level": "1",
    "trigger": "\\y9u2bi1",
    "text": "🔍 Bi 1 – states the experiment or the RQ, with limited success."
   },
   {
    "strand": "i",
    "level": "2",
    "trigger": "\\y9u2bi2",
    "text": "🔍 Bi 2 – states both the experiment and RQ, with limited success."
   },
   {
    "strand": "i",
    "level": "3",
    "trigger": "\\y9u2bi3",
    "text": "🔍 Bi 3 – states the experiment and is able to provide two of either the IV DV CV for the investigation."
   },
   {
    "strand": "i",
    "level": "4",
    "trigger": "\\y9u2bi4",
    "text": "🔍 Bi 4 – states the experiment and is able to provide all three of IV, DV, and CV for the investigation."
   },
   {
    "strand": "i",
    "level": "5",
    "trigger": "\\y9u2bi5",
    "text": "🔍 Bi 5 – shows some understanding of the experiment and reference to scientific information, with connection to chosen IV. Research question is outlined with an IV, DV, and CV."
   },
   {
    "strand": "i",
    "level": "6",
    "trigger": "\\y9u2bi6",
    "text": "🔍 Bi 6 – shows some understanding of the experiment and reference to relevant scientific information, with connection to chosen IV. Research question is outlined with an IV, DV, and relevant CV."
   },
   {
    "strand": "i",
    "level": "7",
    "trigger": "\\y9u2bi7",
    "text": "🔍 Bi 7 – clear understanding of the experiment and reference to relevant scientific information, with connection to IV. Research question is described with clear IV, DV, and an important CV."
   },
   {
    "strand": "i",
    "level": "8",
    "trigger": "\\y9u2bi8",
    "text": "🔍 Bi 8 – clear understanding of the experiment and reference to relevant and correct scientific information supported with evidence, with clear connection to IV. Research question is fully described with clear and precise descriptions of IV, DV, and an important CV."
   },
   {
    "strand": "ii",
    "level": "1",
    "trigger": "\\y9u2bii1",
    "text": "💡 Bii 1 – states a testable hypothesis, with no scientific reasoning and/or incomplete."
   },
   {
    "strand": "ii",
    "level": "2",
    "trigger": "\\y9u2bii2",
    "text": "💡 Bii 2 – states a testable hypothesis, with limited scientific reasoning."
   },
   {
    "strand": "ii",
    "level": "3",
    "trigger": "\\y9u2bii3",
    "text": "💡 Bii 3 – outlines a testable hypothesis with some scientific reasoning (research not required)."
   },
   {
    "strand": "ii",
    "level": "4",
    "trigger": "\\y9u2bii4",
    "text": "💡 Bii 4 – outlines a testable hypothesis with scientific reasoning (research not required), and indicates the effect the IV has on the DV."
   },
   {
    "strand": "ii",
    "level": "5",
    "trigger": "\\y9u2bii5",
    "text": "💡 Bii 5 – outlines and explains a testable hypothesis with scientific reasoning (research not required), and indicates the effect the IV has on the DV."
   },
   {
    "strand": "ii",
    "level": "6",
    "trigger": "\\y9u2bii6",
    "text": "💡 Bii 6 – outlines and explains a testable hypothesis with scientific reasoning (research not required), and indicates clearly and precisely the effect the IV has on the DV."
   },
   {
    "strand": "ii",
    "level": "7",
    "trigger": "\\y9u2bii7",
    "text": "💡 Bii 7 – outlines and explains a testable hypothesis with correct scientific reasoning (research not required), and indicates the effect the IV has on the DV."
   },
   {
    "strand": "ii",
    "level": "8",
    "trigger": "\\y9u2bii8",
    "text": "💡 Bii 8 – outlines and explains a testable hypothesis with correct scientific reasoning (research not required), and indicates clearly and precisely the effect the IV has on the DV."
   },
   {
    "strand": "iii",
    "level": "1",
    "trigger": "\\y9u2biii1",
    "text": "📊 Biii 1 – states an IV, DV, and some CVs, with limitations."
   },
   {
    "strand": "iii",
    "level": "2",
    "trigger": "\\y9u2biii2",
    "text": "📊 Biii 2 – states relevant IV, DV, and some CVs, and lists equipment."
   },
   {
    "strand": "iii",
    "level": "3",
    "trigger": "\\y9u2biii3",
    "text": "📊 Biii 3 – outlines how to change the IV with a range and/or how to measure DV with trials, provides some equipment, a list of CVs and states what they are."
   },
   {
    "strand": "iii",
    "level": "4",
    "trigger": "\\y9u2biii4",
    "text": "📊 Biii 4 – outlines how to change the IV with a range and/or how to measure DV with trials, provides equipment and units, a list of 4+ relevant CVs and states how to monitor them, with limitations."
   },
   {
    "strand": "iii",
    "level": "5",
    "trigger": "\\y9u2biii5",
    "text": "📊 Biii 5 – outlines how to change IV 5 times with an appropriate range, how to measure DV with 3-5 trials, provides relevant equipment and units, a list of 4+ unique and relevant CVs and states how to monitor them, with minor limitations."
   },
   {
    "strand": "iii",
    "level": "6",
    "trigger": "\\y9u2biii6",
    "text": "📊 Biii 6 – outlines clearly and precisely how to change IV 5 times with an appropriate range, how to measure DV with 3-5 trials, provides relevant equipment and units, a list of 4+ unique and relevant CVs and states how to monitor them."
   },
   {
    "strand": "iii",
    "level": "7",
    "trigger": "\\y9u2biii7",
    "text": "📊 Biii 7 – describes how to change IV 5 times with an appropriate range, how to measure DV with 3-5 trials, provides relevant equipment and units, a list of 4+ unique and relevant CVs and outlines how to monitor them."
   },
   {
    "strand": "iii",
    "level": "8",
    "trigger": "\\y9u2biii8",
    "text": "📊 Biii 8 – describes clearly and precisely how to change IV 5 times with an appropriate range, how to measure DV with 3-5 trials, provides relevant equipment and units, a list of 4+ unique and relevant CVs and outlines how to monitor them."
   },
   {
    "strand": "iv",
    "level": "1",
    "trigger": "\\y9u2biv1",
    "text": "📝 Biv 1 – designs an incomplete method that includes: IV, DV."
   },
   {
    "strand": "iv",
    "level": "2",
    "trigger": "\\y9u2biv2",
    "text": "📝 Biv 2 – designs an incomplete method that includes: IV, DV, numbered steps."
   },
   {
    "strand": "iv",
    "level": "3",
    "trigger": "\\y9u2biv3",
    "text": "📝 Biv 3 – designs a method that includes most of: IV, DV, numbered steps, and some safety issues, with limitations."
   },
   {
    "strand": "iv",
    "level": "4",
    "trigger": "\\y9u2biv4",
    "text": "📝 Biv 4 – designs a method that includes most of: how to change IV, measure the DV, numbered steps, and most safety issues, with some limitations."
   },
   {
    "strand": "iv",
    "level": "5",
    "trigger": "\\y9u2biv5",
    "text": "📝 Biv 5 – designs a complete method that includes: how to change IV, measure the DV, numbered steps, and most safety issues, with some limitations."
   },
   {
    "strand": "iv",
    "level": "6",
    "trigger": "\\y9u2biv6",
    "text": "📝 Biv 6 – designs a complete method that includes: how to change IV range, measure DV trials, maintain CVs, numbered steps, and most safety issues."
   },
   {
    "strand": "iv",
    "level": "7",
    "trigger": "\\y9u2biv7",
    "text": "📝 Biv 7 – designs a complete method that includes: how to change IV range, measure DV trials, maintain CVs, clearly numbered and logical steps, and most safety issues."
   },
   {
    "strand": "iv",
    "level": "8",
    "trigger": "\\y9u2biv8",
    "text": "📝 Biv 8 – designs a complete and precise method that includes: how to change IV range, measure DV trials, maintain CVs, clearly numbered and logical steps, and all safety issues."
   }
  ]
 }
];
})(typeof window !== "undefined" ? window : globalThis);
