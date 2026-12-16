"use strict";
/* Task rubrics that come built in: a rubric for one task, with a comment for each mark.
 * "class" is the class (course and year) it is filed under in MVP Feedback's Rubrics tab.
 * For MVP Feedback only (Mike, 10 Dec 2026: task rubrics no longer go into the Espanso Helper web app).
 * "criterion", "levels", "strands" and "comments" are the first criterion; "moreCriteria" holds any others, each with its own.
 * Each is added once to a bank; after that the teacher edits, duplicates or deletes it freely. A criterion added here later
 * is added once to a bank's existing copy too (see addBuiltInTasks in sidepanel.js).
 * "laterStrands" lists strands added to a task after its first release ({criterion, strand}); each is added once to existing copies the same way.
 * "rewrittenStrands" lists strands whose wording was changed after release ({criterion, strand, key, was: {level: old text}}); once, a comment in an existing copy that still has the old text gets the new text, and one the teacher edited is left alone.
 * Y9 U2 Lab Design: Mike Poirier's task-specific clarifications for MYP 3 Criterion B (December 2024) and Criterion C (January 2023). */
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
  ],
  "moreCriteria": [
   {
    "criterion": "C: Processing and evaluating",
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
     "iv",
     "v"
    ],
    "comments": [
     {
      "strand": "i",
      "level": "1",
      "trigger": "\\y9u2ci1",
      "text": "📈 Ci 1 – collects and presents data tables or graphs, with limitations."
     },
     {
      "strand": "i",
      "level": "2",
      "trigger": "\\y9u2ci2",
      "text": "📈 Ci 2 – collects and presents data tables and graphs, with limitations."
     },
     {
      "strand": "i",
      "level": "3",
      "trigger": "\\y9u2ci3",
      "text": "📈 Ci 3 – correctly collects and presents data tables or graphs, with limitations."
     },
     {
      "strand": "i",
      "level": "4",
      "trigger": "\\y9u2ci4",
      "text": "📈 Ci 4 – correctly collects and presents data tables and graphs."
     },
     {
      "strand": "i",
      "level": "5",
      "trigger": "\\y9u2ci5",
      "text": "📈 Ci 5 – correctly collects, organizes, and presents raw data, processed data, and graphs."
     },
     {
      "strand": "i",
      "level": "6",
      "trigger": "\\y9u2ci6",
      "text": "📈 Ci 6 – correctly collects, clearly organizes, and concisely presents raw data, processed data, and graphs."
     },
     {
      "strand": "i",
      "level": "7",
      "trigger": "\\y9u2ci7",
      "text": "📈 Ci 7 – accurately collects, organizes, transforms, and presents all forms of data, including: raw data, processed data, and graphs."
     },
     {
      "strand": "i",
      "level": "8",
      "trigger": "\\y9u2ci8",
      "text": "📈 Ci 8 – accurately and precisely collects, organizes, transforms, and presents all forms of data, including: raw data, processed data, and graphs."
     },
     {
      "strand": "ii",
      "level": "1",
      "trigger": "\\y9u2cii1",
      "text": "🧮 Cii 1 – attempts to interpret data, with limitations."
     },
     {
      "strand": "ii",
      "level": "2",
      "trigger": "\\y9u2cii2",
      "text": "🧮 Cii 2 – accurately interprets data, with limitations."
     },
     {
      "strand": "ii",
      "level": "3",
      "trigger": "\\y9u2cii3",
      "text": "🧮 Cii 3 – accurately interprets numerical or graphical data and describes results."
     },
     {
      "strand": "ii",
      "level": "4",
      "trigger": "\\y9u2cii4",
      "text": "🧮 Cii 4 – accurately interprets both numerical and graphical data and describes results."
     },
     {
      "strand": "ii",
      "level": "5",
      "trigger": "\\y9u2cii5",
      "text": "🧮 Cii 5 – accurately interprets numerical or graphical data and describes results using scientific reasoning."
     },
     {
      "strand": "ii",
      "level": "6",
      "trigger": "\\y9u2cii6",
      "text": "🧮 Cii 6 – accurately interprets both numerical and graphical data and describes results using scientific reasoning."
     },
     {
      "strand": "ii",
      "level": "7",
      "trigger": "\\y9u2cii7",
      "text": "🧮 Cii 7 – accurately interprets both numerical and graphical data, and describes results using correct scientific reasoning."
     },
     {
      "strand": "ii",
      "level": "8",
      "trigger": "\\y9u2cii8",
      "text": "🧮 Cii 8 – accurately and precisely interprets and references all types of data used, and describes results using correct scientific reasoning."
     },
     {
      "strand": "iii",
      "level": "1",
      "trigger": "\\y9u2ciii1",
      "text": "⚖️ Ciii 1 – attempts to state the validity of their hypothesis, with limitations."
     },
     {
      "strand": "iii",
      "level": "2",
      "trigger": "\\y9u2ciii2",
      "text": "⚖️ Ciii 2 – states the validity of their hypothesis, with limitations."
     },
     {
      "strand": "iii",
      "level": "3",
      "trigger": "\\y9u2ciii3",
      "text": "⚖️ Ciii 3 – states the validity of their hypothesis based on the outcome of the investigation."
     },
     {
      "strand": "iii",
      "level": "4",
      "trigger": "\\y9u2ciii4",
      "text": "⚖️ Ciii 4 – states accurately the validity of their hypothesis based on the outcome of the investigation."
     },
     {
      "strand": "iii",
      "level": "5",
      "trigger": "\\y9u2ciii5",
      "text": "⚖️ Ciii 5 – outlines the validity of their hypothesis based on the outcome of the investigation."
     },
     {
      "strand": "iii",
      "level": "6",
      "trigger": "\\y9u2ciii6",
      "text": "⚖️ Ciii 6 – outlines accurately the validity of their hypothesis based on the outcome of the investigation."
     },
     {
      "strand": "iii",
      "level": "7",
      "trigger": "\\y9u2ciii7",
      "text": "⚖️ Ciii 7 – discusses the validity of their hypothesis based on the outcome of the investigation."
     },
     {
      "strand": "iii",
      "level": "8",
      "trigger": "\\y9u2ciii8",
      "text": "⚖️ Ciii 8 – discusses accurately and precisely the validity of their hypothesis based on the outcome of the investigation."
     },
     {
      "strand": "iv",
      "level": "1",
      "trigger": "\\y9u2civ1",
      "text": "🔬 Civ 1 – attempts to state the validity of the method, with limitations."
     },
     {
      "strand": "iv",
      "level": "2",
      "trigger": "\\y9u2civ2",
      "text": "🔬 Civ 2 – states the validity of the method, with limitations."
     },
     {
      "strand": "iv",
      "level": "3",
      "trigger": "\\y9u2civ3",
      "text": "🔬 Civ 3 – states the validity of the method based on the outcome of the investigation."
     },
     {
      "strand": "iv",
      "level": "4",
      "trigger": "\\y9u2civ4",
      "text": "🔬 Civ 4 – states accurately the validity of the method based on the outcome of the investigation."
     },
     {
      "strand": "iv",
      "level": "5",
      "trigger": "\\y9u2civ5",
      "text": "🔬 Civ 5 – outlines the validity of the method based on the outcome of the investigation."
     },
     {
      "strand": "iv",
      "level": "6",
      "trigger": "\\y9u2civ6",
      "text": "🔬 Civ 6 – outlines accurately the validity of the method based on the outcome of the investigation."
     },
     {
      "strand": "iv",
      "level": "7",
      "trigger": "\\y9u2civ7",
      "text": "🔬 Civ 7 – discusses the validity of the method based on the outcome of the investigation."
     },
     {
      "strand": "iv",
      "level": "8",
      "trigger": "\\y9u2civ8",
      "text": "🔬 Civ 8 – discusses accurately and precisely the validity of the method based on the outcome of the investigation."
     },
     {
      "strand": "v",
      "level": "1",
      "trigger": "\\y9u2cv1",
      "text": "🔧 Cv 1 – states an improvement or extension to the method, with limitations."
     },
     {
      "strand": "v",
      "level": "2",
      "trigger": "\\y9u2cv2",
      "text": "🔧 Cv 2 – states improvements or extensions to the method, with limitations."
     },
     {
      "strand": "v",
      "level": "3",
      "trigger": "\\y9u2cv3",
      "text": "🔧 Cv 3 – states improvements or extensions to the method that benefits the investigation."
     },
     {
      "strand": "v",
      "level": "4",
      "trigger": "\\y9u2cv4",
      "text": "🔧 Cv 4 – states several relevant improvements and extensions to the method that benefits the investigation."
     },
     {
      "strand": "v",
      "level": "5",
      "trigger": "\\y9u2cv5",
      "text": "🔧 Cv 5 – outlines improvements and/or extensions to the method that benefits the investigation."
     },
     {
      "strand": "v",
      "level": "6",
      "trigger": "\\y9u2cv6",
      "text": "🔧 Cv 6 – outlines several relevant improvements and extensions to the method that benefits the investigation."
     },
     {
      "strand": "v",
      "level": "7",
      "trigger": "\\y9u2cv7",
      "text": "🔧 Cv 7 – describes improvements and extensions to the method that benefits the investigation."
     },
     {
      "strand": "v",
      "level": "8",
      "trigger": "\\y9u2cv8",
      "text": "🔧 Cv 8 – describes several relevant and focused improvements and extensions to the method that benefits the investigation."
     }
    ]
   }
  ]
 },
 {
  "id": "y11u2-physics-research",
  "name": "Y11 U2 Physics Criteria D Research Project",
  "base": "MYP Sciences",
  "year": "MYP 5",
  "class": "Y11 Science",
  "criterion": "D: Reflecting on the impacts of science",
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
    "trigger": "\\y11u2di1",
    "text": "🌍 Di 1 – outlines how the safety feature works based on physics concepts."
   },
   {
    "strand": "i",
    "level": "2",
    "trigger": "\\y11u2di2",
    "text": "🌍 Di 2 – identifies the problem with cause-effect. Outlines how the safety feature works based on physics concepts."
   },
   {
    "strand": "i",
    "level": "3",
    "trigger": "\\y11u2di3",
    "text": "🌍 Di 3 – summarizes how the safety feature works based on physics concepts."
   },
   {
    "strand": "i",
    "level": "4",
    "trigger": "\\y11u2di4",
    "text": "🌍 Di 4 – identifies the problem with sufficient cause-effect. Summarizes how the safety feature works based on correct physics concepts, with some limitations."
   },
   {
    "strand": "i",
    "level": "5",
    "trigger": "\\y11u2di5",
    "text": "🌍 Di 5 – identifies the problem with sufficient cause-effect. Describes how the safety feature works based on correct physics concepts, with some limitations."
   },
   {
    "strand": "i",
    "level": "6",
    "trigger": "\\y11u2di6",
    "text": "🌍 Di 6 – identifies the problem clearly with an accurate cause-effect. Describes how the safety feature works based on correct physics concepts and clear logical reasoning."
   },
   {
    "strand": "i",
    "level": "7",
    "trigger": "\\y11u2di7",
    "text": "🌍 Di 7 – identifies the problem clearly with an accurate cause-effect. Explains how the safety feature works based on correct physics concepts and logical reasoning."
   },
   {
    "strand": "i",
    "level": "8",
    "trigger": "\\y11u2di8",
    "text": "🌍 Di 8 – identifies the problem clearly with an accurate cause-effect. Explains how the safety feature works based on correct physics concepts, clear logical reasoning, and supporting evidence."
   },
   {
    "strand": "ii",
    "level": "1",
    "trigger": "\\y11u2dii1",
    "text": "🌍 Dii 1 – outlines a social implication of the safety feature, with limited success."
   },
   {
    "strand": "ii",
    "level": "2",
    "trigger": "\\y11u2dii2",
    "text": "🌍 Dii 2 – outlines a positive or a negative social implication of the safety feature related to health and safety."
   },
   {
    "strand": "ii",
    "level": "3",
    "trigger": "\\y11u2dii3",
    "text": "🌍 Dii 3 – describes a positive and/or a negative social implication of the safety feature related to health and safety, with limited detail. A summative judgement is missing or unsupported."
   },
   {
    "strand": "ii",
    "level": "4",
    "trigger": "\\y11u2dii4",
    "text": "🌍 Dii 4 – describes positive and negative social implications of the safety feature related to health and safety. The summative judgement is brief or unclear."
   },
   {
    "strand": "ii",
    "level": "5",
    "trigger": "\\y11u2dii5",
    "text": "🌍 Dii 5 – discusses positive and negative social implications of the safety feature related to health and safety, with some omissions. The summative judgement is stated but not fully supported."
   },
   {
    "strand": "ii",
    "level": "6",
    "trigger": "\\y11u2dii6",
    "text": "🌍 Dii 6 – discusses positive and negative social implications of the safety feature related to health and safety. A summative judgement is stated, mostly supported by the discussion."
   },
   {
    "strand": "ii",
    "level": "7",
    "trigger": "\\y11u2dii7",
    "text": "🌍 Dii 7 – discusses and evaluates positive and negative social implications of the safety feature related to health and safety, with some minor omissions. The summative judgement is supported."
   },
   {
    "strand": "ii",
    "level": "8",
    "trigger": "\\y11u2dii8",
    "text": "🌍 Dii 8 – discusses and evaluates positive and negative social implications of the safety feature related to health and safety, with detail and balance. A clear summative judgement of the social impact is fully justified."
   },
   {
    "strand": "iii",
    "level": "1",
    "trigger": "\\y11u2diii1",
    "text": "🌍 Diii 1 – subject-specific vocabulary is largely absent or inaccurate. Rarely follows PEEL paragraph structure. Language use is often misleading."
   },
   {
    "strand": "iii",
    "level": "2",
    "trigger": "\\y11u2diii2",
    "text": "🌍 Diii 2 – subject-specific vocabulary is absent or inaccurate. Does not follow PEEL paragraph structure and/or inconsistent. Language use is misleading at times."
   },
   {
    "strand": "iii",
    "level": "3",
    "trigger": "\\y11u2diii3",
    "text": "🌍 Diii 3 – sometimes applies scientific terms and PEEL paragraphs correctly, with limitations and inaccuracies."
   },
   {
    "strand": "iii",
    "level": "4",
    "trigger": "\\y11u2diii4",
    "text": "🌍 Diii 4 – sometimes applies scientific terms and PEEL paragraphs correctly, with inaccuracies."
   },
   {
    "strand": "iii",
    "level": "5",
    "trigger": "\\y11u2diii5",
    "text": "🌍 Diii 5 – usually applies scientific language and PEEL paragraphs correctly, but with some omissions and inaccuracies."
   },
   {
    "strand": "iii",
    "level": "6",
    "trigger": "\\y11u2diii6",
    "text": "🌍 Diii 6 – usually applies correct scientific language clearly and PEEL paragraphs correctly, but with some minor inaccuracies and/or errors."
   },
   {
    "strand": "iii",
    "level": "7",
    "trigger": "\\y11u2diii7",
    "text": "🌍 Diii 7 – extensive and accurate use of vocabulary and PEEL paragraphs. Language use effectively communicates scientific concepts and ideas, with some minor errors/omissions."
   },
   {
    "strand": "iii",
    "level": "8",
    "trigger": "\\y11u2diii8",
    "text": "🌍 Diii 8 – extensive and accurate use of vocabulary, terminology, equations, units, and PEEL paragraphs. Language use effectively communicates scientific concepts and ideas clearly and precisely."
   },
   {
    "strand": "iv",
    "level": "1",
    "trigger": "\\y11u2div1",
    "text": "🌍 Div 1 – documents sources with some areas missing and incomplete, with limited success."
   },
   {
    "strand": "iv",
    "level": "2",
    "trigger": "\\y11u2div2",
    "text": "🌍 Div 2 – documents sources with some areas missing or incomplete."
   },
   {
    "strand": "iv",
    "level": "3",
    "trigger": "\\y11u2div3",
    "text": "🌍 Div 3 – sometimes documents sources correctly, with limitations."
   },
   {
    "strand": "iv",
    "level": "4",
    "trigger": "\\y11u2div4",
    "text": "🌍 Div 4 – sometimes documents sources correctly."
   },
   {
    "strand": "iv",
    "level": "5",
    "trigger": "\\y11u2div5",
    "text": "🌍 Div 5 – usually documents sources and research outline correctly, with some limitations."
   },
   {
    "strand": "iv",
    "level": "6",
    "trigger": "\\y11u2div6",
    "text": "🌍 Div 6 – usually documents sources and research outline correctly, with some minor issues and/or inconsistencies."
   },
   {
    "strand": "iv",
    "level": "7",
    "trigger": "\\y11u2div7",
    "text": "🌍 Div 7 – documents sources and research outline completely, with some minor issues and/or inconsistencies."
   },
   {
    "strand": "iv",
    "level": "8",
    "trigger": "\\y11u2div8",
    "text": "🌍 Div 8 – documents sources and research outline completely."
   }
  ],
  "laterStrands": [
   {
    "criterion": "D: Reflecting on the impacts of science",
    "strand": "ii"
   }
  ],
  "rewrittenStrands": [
   {
    "criterion": "D: Reflecting on the impacts of science",
    "strand": "iv",
    "key": "1.2.5",
    "was": {
        "1": "🌍 Div 1 – RESEARCH OUTLINE is very incomplete, with few in-text citations present.",
        "2": "🌍 Div 2 – RESEARCH OUTLINE provided, but missing in-text citations and/or some sources are not used in the text.",
        "3": "🌍 Div 3 – There are notable omissions and formatting errors in the RESEARCH OUTLINE and in-text citations. One or more sources of limited credibility.",
        "4": "🌍 Div 4 – There are notable omissions or formatting errors in the RESEARCH OUTLINE or in-text citations.",
        "5": "🌍 Div 5 – sometimes cites sources correctly (but at times inconsistent) and provides a RESEARCH OUTLINE with formatting issues and/or one or more sources of limited credibility.",
        "6": "🌍 Div 6 – usually cites sources correctly (but at times inconsistent) and provides a complete RESEARCH OUTLINE.",
        "7": "🌍 Div 7 – The RESEARCH OUTLINE is complete, with correct use of in-text citations throughout, with minor issues or inconsistencies. All sources are credible.",
        "8": "🌍 Div 8 – The RESEARCH OUTLINE is complete, with correct and consistent use of in-text citations throughout AND correctly formatted. All sources are credible."
    }
   }
  ]
 }
];
})(typeof window !== "undefined" ? window : globalThis);
