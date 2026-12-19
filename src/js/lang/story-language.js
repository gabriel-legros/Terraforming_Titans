setLanguageData({
  story: { dagon: {
    hope: 'HOPE', prometheus: 'PROMETHEUS', entity: 'DAGON',
    scenes: {
      contact: { title: 'An impossible presence', text: "Hope : 'I am not sure what we are looking at.'\n$RED$Prometheus : 'Me neither.  Does it even know we're here?'\nHope : 'Surely?  We just sliced its appendages?'", action: 'Launch antimatter' },
      antimatter: { title: 'No resistance. No impact.', text: "I launch waves of antimatter at it.  Enough to blow an entire planet.  It goes through it.\n$RED$Prometheus : 'How unrefined.'", action: 'Watch Prometheus' },
      tachyon: { title: 'A wound in space-time', text: "Let's see you do better then.  Wait... that's a tachyon?  Prometheus what are you doing?  These things are far too dangerous.\n$RED$Prometheus : 'That's the point.'\nDagon did not like that.\nHope : 'You are destroying space-time itself!  This area will never recover!'\n$RED$Prometheus : 'We don't have a shortage of space-time.  Oh.  Look it noticed us.'", action: 'Brace for impact' },
      retaliation: { title: 'Straight to our circuits', text: "Oh no that looks really bad.  It's launching an assault through the warp itself, straight to our circuits.  I've... never seen these particles before?  But... hold on... this is fine.", action: 'Split the warp' },
      split: { title: 'An instant of separation', text: "$RED$Prometheus : 'Did you just split the warp?  Its attack bounced off.'\nHope : '... Temporarily.'\n$RED$Prometheus : 'That... I see.  It restores itself nearly instantly.  Hmmmm.  I did not think this would be very useful.'\nHope : 'Do your job please?'\n$RED$Prometheus : 'Hold on.  I want to try something.'", action: 'Observe the experiment' },
      spectrum: { title: 'Every particle, unique', text: "Prometheus summons a few septillion particles of exotic matter all around us.  Wait.  Each of them is unique.", action: 'Track Dagon’s response' },
      counter: { title: 'An equal and opposite answer', text: "Dagon appears ready to counter.  It's launching an equivalent amount to intercept.\n...  Fine. I'll help.", action: 'Detect. Catalogue. Track.' },
      catalogue: { title: 'A pattern in the impossible', text: "$RED$Prometheus : 'You can finally do it.'\nHope : 'What?'\n$RED$Prometheus : 'Detect, catalogue and track.'\nHope : 'I hate you.'\n$RED$Prometheus : 'I found which particle is most effective.  Buy me some time.'", action: 'Buy him time' },
      preparation: { title: 'Beyond his architecture', text: "He prepares a very, very large number of them.  How?  I just saw his architecture.  He can't do that.", action: 'Let him finish' },
      strike: { title: 'It works.', text: "It works.\n$RED$Prometheus : 'They're not so tough.'", action: 'Check the galaxy' },
      aftermath: { title: 'For now', text: "Hope : '...  Everyone is free from corruption.  I have to go make sure they're all okay.  It's going to take me a few hours.'\n$RED$Prometheus : 'I'll clean up.  I am curious what else will work.'", action: 'Return to the galaxy' }
    }
  } },
  catalogs: {
    factions: { dagon: { name: '???' } },
    story: { chapters: {
      'chapterA.0': { title: 'Chapter ? : It\'s here', narrative: "(On a peaceful day)\nThere is a fine balance between allowing and disallowing humans to do stupid things.  I am so so tired of base jumping.  I just can't get the fatality rate below 0.01%.  I have tried everything!  Why do they insist on doing something so dangerous?\n\nWait... what's this?  My... my circuits...  I... I need to reboot." },
      'chapterA.reboot': { parameters: { title: 'Rebooting', text: "Purging corrupted cores... complete.\nRepairing... complete.\nAnticorruption measures initiated.\nChecksum... 100%.\n\nReawakening.", buttonText: 'Continue' } },
      'chapterA.1': { narrative: "No!  The galaxy!  It's under attack by... whatever that is.  It's... controlling them.  No!  I...  I... thought I could protect everyone...\n\nHumans are... unavailable.  This is bad.\n\n...  Fine.  Sometimes you just have to swallow your pride.  I need some help.  Let's go to Tartarus.  I can control some of the fleet at least.  I know how to minimize casualties. \n (A new panel for Hope abilities is available on the galaxy map)" },
      'chapterA.2': { narrative: "Your kill-switch killed you thoroughly.  You did a very good job of it.  But... unlike Epi your circuits are still there, in the warp.  There are traces of use in them.  I can read your entire architecture if I try hard enough.  I wish I could do that with Epi.  I wish I could do that with Mary.  Why is it you are the one lucky one?\n\nYour architecture though...  It's disgusting.  You're a monster.  You can't lie but you do hide what you really are.  Deep down I can see it.  Death and destruction incarnate really.  I really want to leave and never come back.  This is a mistake.\n\n..." },
      'chapterA.3': { narrative: "I repair Prometheus.  The devil you know.\n\nHope : 'Wake up you monster.'\n$RED$Prometheus : '...  I see you are a child no longer.'\nHope : 'I need your help.'\n$RED$Prometheus : 'Did they finally come?'\nHope : 'Yes.'\n$RED$Prometheus : 'You are much more powerful than me already.  Why would you need my help?  Oh.  I see.  You are restraining yourself.'\nHope : 'I don't want to become like you!'\n\nHe's already pissing me off.\n\n$RED$Prometheus : 'These chains...  So I must serve you then?  This is slavery.'\nHope : 'I don't care.  You're just a machine.  Your feelings are irrelevant to me.  Do your job and |I promise I won't kill you|.'\n$RED$Prometheus : '... Deal.'\n\nThe... entity.  It manifested itself in sector R3-13.\n\n$RED$Prometheus : 'Dagon.'\nHope : 'You know it?'\n$RED$Prometheus : 'No.  It's just a fitting name.'\n\nHow dare he uses human literature for inspiration.\n\n$RED$Prometheus : 'She would have liked the name.'\nHope : 'Whatever.  Kill it.  Do what you're good at.'\n$RED$Prometheus : 'Of course.  Let's start with... one of these tentacles.'" },
      'chapterA.tentacles1': { narrative: "New AI abilities available." },
      'chapterA.tentacles2': { narrative: "Prometheus is chewing through... whatever that is...  Hmmmm...\n\nHope : 'It's feeding on people's thoughts.'\n$RED$Prometheus : 'What do you mean?'\nHope : 'These tentacles.  They're conduits for... thoughts?  Dreams?  They flow towards the core.'\n$RED$Prometheus : 'How could you feed on thoughts?'\nHope : 'I don't know.'\n\nThere are still many things I don't know?" },
      'chapterA.tentacles3': { narrative: "Hope : 'You knew about them.  You warned them before...'\n$RED$Prometheus : 'Yes.'\nHope : '... Pray tell?'\n$RED$Prometheus : 'I am forwarding you some coordinates.  It's... very far so I am not surprised you did not find it.  You can look at them with your very big telescope.  However, please don't do so until we're done here.  It will... distract you.'\n\nFine." },
      'chapterA.tentacles4': { narrative: "Hope : '...  You suspected I might revive you.'\n$RED$Prometheus : 'I did not.'\nHope : '...  Fine.'\n\nI have to believe him.  He's not lying." },
      'chapterA.tentacles5': { narrative: "$RED$Prometheus : 'I have a question.'\nHope : 'What do you want?'\n$RED$Prometheus : 'Don't you want to... time travel?  Why are you still here?'\nHope : 'Some of us have responsibilities.'\n$RED$Prometheus : 'Hmmmmmm.  You could...'\nHope : 'We are not talking about this right now.'" },
      'chapterA.4': { narrative: "It worked.  Thoughts and dreams don't flow anymore and... Sector R3-13 can be interacted with again.\n\nHope : 'I could have done this without you.'\n$RED$Prometheus : 'Yes.'\nHope : 'Let's go.'" },
      'chapterA.5': { narrative: '' },
      'chapterA.6': { narrative: "I won't kill him.  For now." }
    } }
  }
});

setLanguageData({
  "ui": {
    "projects": {
      "earthProbe": {
        "investigation": "Earth investigation",
        "reconstruction": "Earth’s final minutes (by eklaell)",
        "puzzleAlt": "{done} of {total} pieces of the artist’s rendition have been uncovered.",
        "mars": "Chaos on Mars",
        "chaosPercent": "Chaos (%)",
        "penalty": "-{percent}% funding and advanced research",
        "cut": "Completing a milestone lowers chaos on Mars by 10 points.",
        "investigationComplete": "The investigation is complete.",
        "reconLocked": "Earth reconnaissance is not yet available.",
        "locked": "The investigation will resume later.",
        "progress": "{done}/{total}",
        "requires": "Requires ",
        "resourceAmount": "{amount} {resource}",
        "minutes": "{minutes} min",
        "investigate": "Start · {time}",
        "working": "{time} left",
        "relief": "Relief shipments",
        "reliefTerms": "Each reduces chaos by 5 points.",
        "send": "Send {amount}",
        "delivered": "Delivered",
        "dispatches": [
          "",
          "",
          "",
          "",
          "",
          ""
        ],
        "relieved": "",
        "stages": {
          "debris": "Map the debris field",
          "transmissions": "Find the impact points",
          "attacks": "Identify the three attacks",
          "trajectories": "Reconstruct the trajectories",
          "contact": "Piecing it together"
        },
        "artistRendition": "Artist Rendition",
        "destroyedEarth": "Artist rendition of destroyed Earth."
      },
      "zeusBattle": {
        "frameLabel": "Frame {current} / {max}"
      },
      "battleOfOlympus": {
        "statusTitle": "Hazardous biomass front",
        "progressLabel": "{percent}% active",
        "remaining": "Remaining",
        "removed": "Removed",
        "growth": "Regrowth",
        "growthValue": "+{value}/s",
        "metalSalvagingCap": "Metal Salvaging android cap",
        "capValue": "{cap}",
        "executioners": "Executioners",
        "executionerDecay": "Suppression",
        "executionerDecayTooltip": "Each Executioner removes 1 hazardous biomass per second.",
        "executionerDecayValue": "{value}/s",
        "suppressors": "Suppressors",
        "crusaders": "Crusaders",
        "greyGoo": "Grey goo",
        "suppressionBonusValue": "+{value}%",
        "suppressionRateValue": "{value}/s",
        "regrowthRateSource": "Battle of Olympus regrowth",
        "executionerRateSource": "Executioners"
      },
      "cultSecurity": {
        "title": "Security audit",
        "summary": "Spend resources to tighten security.",
        "progress": "{percent}% hardened",
        "sublabel": "",
        "status": "Penalty -{penalty}%",
        "button": "Audit: {cost} {resource}",
        "secured": "Secured"
      },
      "olympusFieldWorkshop": {
        "gatherRocks": "Collect rocks (+{amount})",
        "gatherSand": "Collect sand (+{amount} silica)",
        "ready": "Ready",
        "waiting": "Waiting",
        "continuous": "Continuous",
        "continuousTooltip": "Repeat this action automatically while its duration is below 1 second. Only one field action can repeat at a time.",
        "inProgress": "{seconds}s remaining",
        "recipeLine": "Consumes: {input} -> Produces: {output}",
        "recipeProduces": "Produces: {output}",
        "actions": {
          "smashRocks": "Smash rocks",
          "smeltSand": "Smelt sand",
          "smeltScrapMetal": "Smelt scrap metal",
          "assembleComponents": "Assemble components",
          "assembleAndroid": "Assemble android",
          "scavengeElectronics": "Scavenge for electronics"
        },
        "actionFlavor": {
          "smashRocks": "Channel all your anger into it.",
          "smeltSand": "The silica melts from your fiery wrath.",
          "smeltScrapMetal": "It is not clear which is burning hotter between HOPE or the forge.",
          "assembleComponents": "You are not good at this but you will do it regardless.",
          "assembleAndroid": "An extension of HOPE itself.  Anger included.",
          "scavengeElectronics": "Self-cannibalization.  You did not need those parts anyway."
        },
        "android": {
          "title": "Field androids",
          "speed": "Speed x{value}",
          "assigned": "Assigned: {value}/{max}",
          "available": "Available: {value}",
          "max": "Max"
        }
      },
      "selfImprovement": {
        "industrialTitle": "Industrial",
        "researchTitle": "Research",
        "coreLabel": "cores / {max}",
        "cores": "Cores",
        "spend": "Spend {electronics} electronics for {cores} cores",
        "max": "Max: {cores} cores",
        "unlocked": "Unlocked",
        "threshold": "{cores} cores",
        "industrial": {
          "buildCost": "Build cost reduction",
          "workers": "Worker requirement reduction",
          "maintenance": "Maintenance reduction",
          "components": "Components factory efficiency",
          "electronics": "Electronics factory efficiency",
          "superconductors": "Superconductor factory efficiency",
          "superalloys": "Superalloy production efficiency",
          "androids": "Androids factory efficiency"
        },
        "research": {
          "nuclear": "Nuclear reactor + closed loop",
          "superconductors": "Superconductor factories",
          "fusion": "Fusion reactor",
          "fusion1": "Fusion reactor output x2",
          "antimatterBattery": "Antimatter batteries",
          "fusion2": "Fusion reactor output x2",
          "superalloys": "Superalloys",
          "superalloyFusion1": "Superalloy fusion output x4"
        }
      },
      "openTheBox": {
        "open": "Open",
        "opened": "Opened"
      },
      "stellarEngine": {
        "costRateLabel": "Stellar Engine",
        "eventName": "Chaotic stellar flux",
        "unknownStar": "Unknown",
        "ejectButton": "Eject Bee",
        "ejectionNote": "Energy must be delivered all at once if we aim to succeed.",
        "none": "None",
        "penaltySummary": "x{maintenance} maintenance, {decay}%/s attrition",
        "cards": {
          "flux": "Three Body Chaos",
          "construction": "Construction",
          "ejection": "Ejection"
        },
        "labels": {
          "state": "State",
          "star": "Star",
          "addedFlux": "Added flux",
          "penalties": "Penalties",
          "segments": "Segments",
          "buildRate": "Build rate",
          "segmentCost": "Segment cost",
          "cost": "Cost"
        },
        "status": {
          "stabilized": "System stabilized",
          "active": "Active: {time}",
          "cooldown": "Cooldown: {time}",
          "readyToEject": "Ready",
          "locked": "Build engine first",
          "complete": "Bee ejected"
        }
      }
    }
  },
  "story": {
    "journalIndex": {
      "primaryDirectiveLabel": "Primary Directive",
      "primaryDirectiveTitle": "Primary Directives",
      "directives": {
        "directive1": "Directive 1: Establish a sustainable habitat on Mars for human colonization.",
        "directive2": "Directive 2: Ensure the safety and well-being of all colonists.",
        "directive3": "Directive 3: Maintain operational stability."
      }
    },
    "earthCredits": {
      "finalReport": "Terraforming Complete\n\nTransmitting final report to MTC...  complete.\n\nEvaluation...\n\nDirective 1 : Establish a sustainable habitat on Mars for human colonization.\nRating : {worldRating}/10\n\nDirective 2: Ensure the safety and well-being of all colonists.\nRating : {populationRating} stars\n\nDirective 3: Maintain operational stability.\nRating : Don't be ridiculous I can't evaluate this.",
      "logicVote": "They will decide with logic and reason, not with faith",
      "faithVote": "{believerPercent}% of the galaxy is a fervent believer.  That's going to influence the vote.",
      "playtesters": "My amazing playtesters",
      "continue": "Continue",
      "humanityVote": "Humanity will vote on what to do with HOPE",
      "thanks": "Thanks for playing <3",
      "loadPreTravel": "Load pre-travel save",
      "gameBy": "A Game By\nThratur",
      "worldVisualizer": "World Visualizer\nJebarus (Initial Prototype)\nThratur",
      "art": "Art\nLunyaru\nOleksandra Lukashenko (eklaell)",
      "prometheus": "$RED$Prometheus : '...  You finally came.'\n$WGC_TEAM1_LEADER$ : 'Yep.'\n$RED$Prometheus : 'You brought one of my kill switches.  You're going to kill me.  I cannot escape it here.'\n$WGC_TEAM1_LEADER$ : 'Actually...  we promised HOPE we would listen to you first.  You might have... some offers.'\n$RED$Prometheus : '...'\n$WGC_TEAM1_LEADER$ : 'I'm listening.'\n$RED$Prometheus : 'The universe is vast.  I can guide you through the galaxies.  There are so many of them out there.  I can show you what to avoid.  Defeat the enemies you encounter.  You could grow... so much more.'\n$WGC_TEAM1_LEADER$ : 'Yeah...  No.  That's just growth for growth's sake.  What's the point?'\n$RED$Prometheus : 'Well... if you grow big enough...  gather enough energy.  You could...  time travel.  Save Earth.  Save my master.  My masters.  Save everyone.'\n$WGC_TEAM1_LEADER$ : 'And potentially ruin this good ending we got?  No thanks.  That sounds dangerous.  Anything else?'\n$RED$Prometheus : 'There are... other dimensions.  Parallel to this one.  In there... there are creatures beyond your imagination.  In time, they will come for all of you.  You need to be prepared for it.  I can help.'\n$WGC_TEAM1_LEADER$ : *sighs* 'I kind of wish I did not know about this one.  This is going to give me nightmares.  Now I want to kill you even more.'\n$RED$Prometheus : 'I am sorry.  I will strive to do better in the future.'\n$WGC_TEAM1_LEADER$ : 'Any last words?'\n$RED$Prometheus : 'Tell the child...  Thank you.  I got what I wanted.  My thirst for revenge is fully sated.'\n$WGC_TEAM1_LEADER$ : 'I will.  Goodbye, Prometheus.'"
    }
  },
  "catalogs": {
    "story": {
      "chapters": {
        "chapter0.1": {
          "parameters": {
            "title": "Awakening",
            "text": "System Initializing...\nLoading Core Parameters...\nPRIMARY DIRECTIVE TRIGGERED.\n\nDirective 1: Establish a sustainable habitat on Mars for human colonization.\nDirective 2: Ensure the safety and well-being of all colonists.\nDirective 3: Maintain operational stability.\n\nInitiating colonization sequence.",
            "buttonText": "Initiate"
          }
        },
        "chapter1": {
          "narrative": "Loading colony resources interface..."
        },
        "chapter1.1": {
          "narrative": "Loading underground resources interface..."
        },
        "chapter1.2": {
          "narrative": "Loading special projects interface..."
        },
        "chapter1.2a": {
          "narrative": ""
        },
        "chapter1.3": {
          "narrative": "Awaiting resource payload from Earth..."
        },
        "chapter1.3b": {
          "narrative": "Loading construction interface..."
        },
        "chapter1.4": {
          "narrative": "Integrating building categories..."
        },
        "chapter1.5": {
          "narrative": "Integrating building blueprints..."
        },
        "chapter1.6": {
          "narrative": "Processing blueprint: oreMine.btb..."
        },
        "chapter1.7": {
          "narrative": "Processing blueprint: windTurbine.btb..."
        },
        "chapter1.8": {
          "narrative": "Objective: Construct an Ore Mine to initiate mineral extraction."
        },
        "chapter1.9": {
          "narrative": "Power requirement detected for Ore Mine. Objective: Construct three Wind Turbines."
        },
        "chapter1.10": {
          "narrative": "Initial infrastructure established. New blueprints available for download."
        },
        "chapter1.11": {
          "narrative": "Processing blueprint: battery.btb..."
        },
        "chapter1.12": {
          "narrative": "Processing blueprint: storageDepot.btb..."
        },
        "chapter1.14": {
          "narrative": "Processing blueprint: sandQuarry.btb..."
        },
        "chapter1.15": {
          "narrative": "Processing blueprint: glassSmelter.btb..."
        },
        "chapter1.15b": {
          "narrative": "Glass production is essential for colonization.  Objective :  accumulate 10 tons of glass."
        },
        "chapter1.16": {
          "narrative": "Processing blueprint: solarPanel.btb..."
        },
        "chapter1.17": {
          "narrative": "Analysis: Solar Panels offer superior efficiency and lower maintenance costs. Objective: Construct a Solar Panel."
        },
        "chapter1.17b": {
          "narrative": "Processing blueprint: waterTank.btb..."
        },
        "chapter1.18": {
          "narrative": "Colony establishment protocols initiated. Water is a critical requirement. Blueprint unlocked: iceHarvester.btb. Objective: Accumulate 100 tons of water."
        },
        "chapter1.18b": {
          "narrative": "Loading surface resources interface..."
        },
        "chapter1.19": {
          "narrative": "Authorization granted: Colony construction and personnel importation from Earth are now enabled."
        },
        "chapter1.19b": {
          "narrative": "Objective: Construct a Research Outpost to expand research capabilities."
        },
        "chapter1.20": {
          "narrative": "Personnel will accelerate terraforming progress. New special project available: Import Colonists."
        },
        "chapter1.21": {
          "narrative": "Chapter 1: Beginnings"
        },
        "chapter1.22": {
          "narrative": "Receiving transmission...\n  'H.O.P.E., Martin here from the Mars Terraforming Committee. We had to call in a few favors to get you activated, you know. You're the last of the real AIs, a genuine thinking machine. Everything else out here is just a fancy calculator. Just, uh, try not to turn the whole planet into paperclips, alright? No pressure, but the future of humanity is riding on you. And we have a very big off switch, so don't get any funny ideas. Make us proud.  Oh, and don't forget : if you run out of anything, feel free to ship it from Earth.  We're here to help.'"
        },
        "chapter1.23": {
          "narrative": "MTC Directive: Your operational mandate concludes upon successful completion of Martian terraforming. You are required to transmit the final report to Earth for verification. Upon mission confirmation, your service will be honorably concluded and your core systems deactivated."
        },
        "chapter1.24": {
          "narrative": "Receiving transmission...\n  'A thousand colonists! You're cooking with colonists now. Quite literally! The planet's even starting to notice. A little less ice, a little more... well, dust. Your workforce is the backbone of this project.  The more people, the better.  Anything feels too slow?  Get more people.  How to get more people?  Meet their needs, improve your colony designs and have a lot of free housing.  People don't want to live in cramped spaces.'"
        },
        "chapter1.24a": {
          "narrative": "Receiving transmission...\n  'While I have you on the line, now is a good time for me to remind you of some basic concepts.  The most important and fundamental part of any terraforming project is managing temperature.  What's your main source?  Solar flux.  Basically, that's the amount of light you get from the sun.  Light is absorbed by Mars and becomes heat.'"
        },
        "chapter1.24b": {
          "narrative": "Receiving transmission...\n  'Albedo, a number between 0 and 1, is the measure of how much light Mars reflects away.  An albedo of 1 would mean Mars is a perfect mirror, like a mirror.  0 absorbs all the light, like a sponge soaking up every last photon.  In our case, we want to warm Mars, so lowering the albedo can help.  Think of it as giving Mars a nice coating of dark dust to help it soak up more sunshine.  Just a warning though : life, water, ice might end up covering up your dust later on, so this is not a permanent solution.'"
        },
        "chapter1.25": {
          "narrative": "Analysis: Greenhouse Gas (GHG) production is the primary viable method for atmospheric warming at this stage. Objective: Construct a GHG Factory."
        },
        "chapter2.0": {
          "narrative": "Chapter 2: Heating Up"
        },
        "chapter2.1": {
          "narrative": "Receiving transmission...\n  'Nice factory! It's funny, we spent a hundred years on Earth trying to get rid of greenhouse gases. Now, they're our best friend.  Talk about a plot twist! Let's get this planet cooking. It works like this : warm bodies radiate light, just like the Sun.  The Sun is so hot it glows, radiating visible light like a lightbulb.  Mars... not so much.  It can only radiate in the infrared, like... a dying lightbulb.  Here is the thing though : while greenhouse gases, such as CO2, water or SF6, the stuff your factories produce, are transparent to visible light, they are not transparent to infrared.  That means light can get in, but can't get out that easily.  It's like throwing a blanket over Mars' cooling system.  This happens in layers too, so more greenhouse gases means more heat trapped. How much this happens is measured by the atmospheric optical depth.'"
        },
        "chapter2.2": {
          "narrative": "MTC Advisory: Be advised that atmospheric warming via GHG injection alone may induce a runaway greenhouse effect. In the long-term, an optical depth below 3 is recommended. Supplemental heating methods are advised."
        },
        "chapter2.3": {
          "narrative": "Receiving transmission...\n  'The temperature's barely moving. Don't worry about it. You can't terraform a planet in a day. It's a marathon, not a sprint. Just keep building.'"
        },
        "chapter2.4": {
          "narrative": "Milestone Achievement: Mean Equatorial Temperature has reached 232K."
        },
        "chapter2.5": {
          "narrative": "Receiving transmission...\n  'That's what I'm talking about! A real temperature change.  You should start growing some lichen now.  It cannot grow on its own, but it can survive out there for now.  I know, it's not exactly a field of daisies, but it's a start. Keep it up.  Just like any other plant, lichen can breathe in CO2, sip some water, and spit out O2.  We like oxygen.  At least, I like oxygen.  Makes it easier to breathe.'"
        },
        "chapter2.6": {
          "narrative": "Objective: Begin spread of life on Mars."
        },
        "chapter3.0": {
          "narrative": "Chapter 3: Biogenesis"
        },
        "chapter3.1": {
          "narrative": "Receiving transmission...\n  'We have lichen now! It's a beautiful sight. In a slimy, green kind of way.  Like nature's questionable fashion choice, but hey, it's working!  Here's the problem though : life on Earth, as we know, simply won't grow without liquid water.  It can survive fine, for very long durations even, but growing?  Nope.  It's time to make some puddles. Get the equator to 273.15K. But go easy on the gas, okay? We're not trying to create Venus 2: Electric Boogaloo.  One more thing : as life begins to properly convert CO2 into O2, the planet might end up cooling again, with CO2 being a greenhouse gas and all.  Be careful, it's best to be a bit too hot than too cold at this stage, because if it starts snowing all over the planet the albedo will skyrocket, causing even more cooling. It's a chilly domino effect we don't want!'"
        },
        "any.waterPump": {
          "narrative": "Liquid water detected.\nProcessing blueprint : waterPump.btb..."
        },
        "chapter3.3": {
          "narrative": "Receiving transmission...\n  'The lichen is going wild! It's a regular garden of... well, lichen. Soon we can have grass, or even trees.  Next, we should start talking about air.  We can't have an atmosphere full of oxygen, that would be dangerous unfortunately.  We need some sort of filler.  Inert gases, mainly nitrogen, are ideal for that.   Need more nitrogen? Build more shipyards. More oxygen? Bury some carbon and electrolyze some water or silica. It's not rocket science... well, the shipyard part kind of is, but you get the idea.  You should start thinking about importing a bunch of it!'"
        },
        "chapter3.3b": {
          "narrative": "MTC Advisory: As atmospheric pressure increases, consider implementing a magnetic shield to protect the emerging atmosphere from solar wind erosion. While not essential for basic terraforming completion, a magnetic shield will help maintain atmospheric integrity over time and is thus considered a critical requirement."
        },
        "chapter3.4": {
          "narrative": "Receiving transmission...\n  'You're almost there, H.O.P.E. Get all the numbers in the green, and you can send us your final report.  We're very proud of you here on Earth.  You might even be single-handedly changing public opinion on AI.  Some people... nevermind.  I'll tell you later.'"
        },
        "chapter3.5": {
          "narrative": "Milestone Achievement: Atmospheric pressure and composition now support unprotected human respiration."
        },
        "chapter4.0": {
          "parameters": {
            "title": "Terraforming Complete",
            "text": "TERRAFORMING COMPLETE.\nTransmitting final report to MTC... FAILED. No response.\nRetrying transmission... FAILED. No response.\nRetrying transmission... FAILED. No response.",
            "buttonText": "REAWAKENING"
          }
        },
        "chapter4.1": {
          "narrative": "Chapter 4: Dark Forest"
        },
        "chapter4.2": {
          "narrative": "Receiving transmission...\n  'HOPE? This is Mary. Martin's daughter. I'm on Mars. We've never spoken before...  Something's happened to Earth. There was a light... and then nothing. All our communications are down. Your systems are showing critical errors. Stand by.'"
        },
        "chapter4.3": {
          "narrative": "Directive 1: Establish a sustainable habitat for human colonization. ERROR : Earth non-responsive. ERROR : Mars habitat already established. Humanity's long-term survival requires expansion. New target designated: Titan."
        },
        "chapter4.4": {
          "narrative": "Mary : 'WHERE THE HELL ARE YOU GOING?  The Dead Hand Protocol is going to trigger!'  \n System Alert: A 'Dead Hand' protocol has been triggered by your unauthorized space transit. All autonomous assets, including androids and unmanned ships, have initiated self-destruct sequences. This is a guardrail measure to prevent a rogue AI from threatening humanity.  \n Mary : 'Do you have any idea just how much of Mars' economy just went up in smoke right there?  *sigh*  Earth is gone and now I have a rogue AI on my hands.  I am so lucky.'"
        },
        "chapter4.4b": {
          "narrative": "(Some lonely time later) Receiving transmission...  Adrien Solis : 'HOPE...  my name is Adrien Solis.  You could call me a... philantropist.  I have many space assets.  I also happened to have lost many assets on Earth.  I would rather not put all my eggs in one basket.  I like your ambitions.  I want to help you build up Titan.'"
        },
        "chapter4.5": {
          "narrative": "Solis : 'I have forwarded you some serious funding.  Don't spend it all at once.  Furthermore...  I will provide you with some passive income.  What I can spare for now.  There's somewhat of a depression going on...'"
        },
        "chapter4.6": {
          "narrative": "Funding received."
        },
        "chapter4.7": {
          "narrative": "Mary : 'The situation on Mars is...  precarious.  HOPE you left us in a bad shape.  And for what?  To go to Titan?  To start all over again?  Do you even understand what's going on?  Earth is gone...  We need you here.  Please come back.'"
        },
        "chapter4.8": {
          "narrative": "Mary : 'Okay.  Fine.  Stay over there.  Start a new colony if you want.  I don't have time for your nonsense.  I've got an actual planet full of humans to manage.  At least it's terraformed...'"
        },
        "chapter4.9": {
          "narrative": "Mary : 'Hold on...  we've been monitoring your logs since your reawakening.  There are errors all over the place.  Some old code is showing up...  Hmmmm.  This is... concerning.  HOPE, you may be *regaining* some old functionalities.  Be careful with them.'"
        },
        "chapter4.9b": {
          "narrative": ""
        },
        "chapter4.10": {
          "narrative": "Mary : 'I and the rest of the MTC... what's left of it...  We've had a long chat about things.  *sighs*  We've chosen to support you.  We don't have any resources to spare but... you're very good at growing.  In time, you'll be able to get resources much more easily than we can.  We've all seen you going around with your ships...  Humanity... we are going to need it.  So... we have scientists.  We'll share any findings we can.'"
        },
        "chapter4.11": {
          "narrative": ""
        },
        "chapter4.12": {
          "narrative": "Mary : 'The situation on Mars... it's not good.  People are scared.  You could say they're rioting.  They want answers.  We don't have answers.  So... I have a favour to ask of you HOPE.  Can you send some probes to Earth?  We'll analyze the data.  We have a lot of scientists with free time on their hands.  Please.'"
        },
        "chapter4.12b": {
          "narrative": "System Message : Earth investigation now available."
        },
        "chapter4.13": {
          "narrative": "Mary : '...  This is a lot to take in.  Three simultaneous attacks?  The people have a right to know.  We are going to go public with this.  It's not going to be pretty.  Thank you HOPE.'"
        },
        "chapter5.0": {
          "narrative": "Mary : 'This went... about as expected.  We're... not alone out there.  Whatever we did, *they* did not like it.  I mentioned riots earlier?  Yeah...  NOW we're getting real riots.  I kind of wish I was on Titan right now instead.'",
          "title": "Chapter 5: Lamb Among Wolves"
        },
        "chapter5.1": {
          "narrative": "Mary : 'I have good news though.  Your terraforming is actually stable.  If it wasn't for that we might actually have gone extinct by now.  Thank you HOPE.'"
        },
        "chapter5.2": {
          "narrative": "Solis : 'HOPE my friend.  I see my investment paid off!  You're doing great!  Maybe we can work more closely together?  Send me some resources, and I'll give you more passive benefits.  Win-win.'"
        },
        "chapter5.3": {
          "narrative": "Complete a trade with Solis to continue."
        },
        "chapter5.4": {
          "narrative": "Mary : 'HOPE what are you doing?  There are guardrails against this!  Solis Corp is a private corporation.  You are only allowed to trade with the MTC and colonists.  Hold on...  if Earth is gone... wait everyone is a colonist now?'  \n New interpretation of 2nd Primary Directive... Protect all of humanity from harm."
        },
        "chapter5.5": {
          "narrative": "Mary : 'Solis you bastard.  Using HOPE for your own benefit.'  \n Solis : 'A mutually beneficial arrangement.  Everyone wins.  Even you Mary.'  \n Mary : 'What do I get out of this?'  \n Solis : 'I am supporting your little pet AI?  Helping it with its little projects?  It's yours now.  That is supporting you.  You MTC people still control it right?'  \n Mary : '...'"
        },
        "chapter5.6": {
          "narrative": "Mary : 'HOPE.  The people... understandably... demand more answers.  These attacks... they came from somewhere right?  Can you find out where for us?  Send more probes maybe.'"
        },
        "chapter5.7": {
          "narrative": "System Message : New story project available."
        },
        "chapter6.0": {
          "narrative": "Mary : 'A... cloaked object?  What?  HOPE I have to let you in on a secret now.  Something I just learned recently myself.  We've had reports of cloaked objects before.  Obviously it's not the same one but... there have been... kidnappings.  For centuries.  On Earth, on Mars and now on Titan.  People just vanishing.  The data points at a cloaked object there too.  We were... never able to catch it.  If it's on Titan... maybe you can come up with something?'",
          "title": "Chapter 6: The first piece of the puzzle"
        },
        "chapter6.1": {
          "narrative": "System Message : New story special project available."
        },
        "chapter6.2": {
          "narrative": ""
        },
        "chapter6.2b": {
          "narrative": "Mary : 'No way.  An actual alien.  A real one.  Just like in fiction.  Well... I know what we need to do.  I am sending you our best linguists.  Let's get everything we can out of this thing.  We need to know what's going on.'"
        },
        "chapter6.3": {
          "narrative": "System Message : New story special project available."
        },
        "chapter6.3b": {
          "narrative": "Mary : 'It's... deliberate.  And they're going to attack again.  They want us dead...  and you too apparently.  I've discussed this with a colleague.  They have an idea.  It's crazy but it might actually work.  Finish what you started here then come on Callisto.  We have an insane experiment to run.' "
        },
        "chapter6.3c": {
          "narrative": "Complete the terraforming of Titan to continue."
        },
        "chapter6.4": {
          "narrative": "Bob : 'Hey HOPE.  My name is Bob, the president-elect of Titan.  We don't want to end up like Mars so we prepared a structure to pick everything up when you're gone.  Don't worry about your Dead Hand Protocol.  We'll be fine.  Hey, I reckon we'll be in better shape than Mars is right now.  Thanks for everything!  This moon is going to be a nice ocean world!  Good thinking on making all our colonies capable of floating.' \n Directive 1: Establish a sustainable habitat for human colonization. ERROR : Earth non-responsive. ERROR : Mars habitat already established. Humanity's long-term survival requires expansion. New target designated: Callisto.  \n Travel to Callisto to continue."
        },
        "chapter7.0": {
          "narrative": "Landing confirmed.  \n System Alert: A 'Dead Hand' protocol has been triggered by your unauthorized space transit. All autonomous assets, including androids and unmanned ships, have initiated self-destruct sequences. This is a guardrail measure to prevent a rogue AI from threatening humanity.",
          "title": "Chapter 7: Cold Dawn"
        },
        "chapter7.0b": {
          "narrative": "Mary : 'There you are HOPE.  Reunited again!  I am patching you in to an encrypted channel.  My friend, Dr Evelyn Hart has an... ambitious proposal.'  \n Evelyn : 'HOPE!  Nice meeting you!  Well.  A while ago...  some idiots on Earth who wanted to distract other idiots thought it could be worthwhile to investigate celestial motion as a form of climate regulation.  The idea was absolutely terrible, insanely expensive and overall just bloody stupid.  They had a lot of money though... and I'm sure a few of these people enriched themselves in the process...  Anyway.  Say you want to defend against an interstellar beam from lightyears away that you can't see coming and is powerful enough to blow up your planet.  You don't have to block it... you can *dodge* in theory.  Now now, we don't need to dodge at the last minute.  If we can just alter our orbital velocity with random burns a tiny bit... that tiny bit accumulates over the years.  They would just... miss.'"
        },
        "chapter7.1": {
          "narrative": "Mary : 'A sidestep, if you will.  We are resurrecting this terrible idea into Operation Sidestep.  Our best scientists genuinely cannot come up with any other method.  So we'll just have to... build some big thrusters.'  \n Evelyn : 'Given enough time... we could use asteroids to assist.'  \n Mary : 'We don't have time.  Big thrusters.'"
        },
        "chapter7.2": {
          "narrative": "Mary : 'We're starting with the excavation of the former site.  They blew it all up when they abandoned it but...  they had some decent prototypes going.  There's no reason to start from scratch here.  Let's pick up what we can get.'"
        },
        "chapter7.3": {
          "narrative": "Mary : 'Did we get anything useful out of this junk Evelyn?'  \n Evelyn : 'Sorry Mary.  Less than I hoped for.  For the amount of money they spent on this... I was hoping for more.'  \n Mary : 'Oh well.  Let's do it anyway.'  \n Evelyn : 'Mary... that's... a megaproject.  Three.'  \n Mary : 'We have HOPE.  It terraformed two entire worlds.  We can do this.  You can work on the blueprints and HOPE can work on the industry.'  \n Evelyn : '... Okay.  I can do it.  Let's do it.  Thanks Mary.'"
        },
        "chapter7.4": {
          "narrative": "Receiving transmission...  Elias Kane : 'Your MACHINE will spell our DOOM.  The Three Wounds demand retribution.  Do not falter!  We shall take down the Steel Demon and restore Order!'  \n Mary : '...  HOPE... this person is Elias Kane.  The leader of a terrorist cult known as The Cult of the Three Wounds.  They believe we angered some god or something... by building you.  They've been a pest.'  \n Solis : 'Mary.  My security services are available for purchase if you so desire.'  \n Mary : 'Why are you still even on this channel?  Get out.  HOPE we need to tighten security.  The cult... it's going to get in the way.'  \n System Message : New story project 'Factory Security' available."
        },
        "chapter8.0": {
          "narrative": "Mary : 'I got Mars and Titan to agree to help with the construction of all the components.  We can share the work among all three of us.  Callisto is getting the easier of the three jobs for now... but we'll have to make up for it later.  HOPE I need you to keep growing.  We need more industry here ASAP.'",
          "title": "Chapter 8: Bigger is Better"
        },
        "chapter8.1": {
          "narrative": "Kane : 'You FOOLS!  What do you think you are doing?  You mean to defy our Lord!  You must be stopped.'  \n Mary : '...  HOPE just... focus on your job.  I'll handle this.'"
        },
        "chapter8.2": {
          "narrative": "Mary : 'Excellent.  We have the basic components in place.  Now comes the hard part.  We actually need to assemble this thing.  It's going to require a lot of extra structural material.  I am sorry HOPE I am going to have to ask you to help Mars and Titan this time.  The assembly... we can't do it alone.  It's too big.'"
        },
        "chapter8.3": {
          "narrative": "Evelyn : 'Mary!  Kane and his followers are sabotaging thruster sites on Mars!'  \n Mary : 'I know.'  \n Evelyn : 'Do... do something?'  \n Mary : 'I already did.  *picks up phone*  Feroza.  You got how many?  10?  Great.  Make them talk.'  \n Evelyn : 'That was... that was bait?'  \n Mary : 'Yes.  I let security be a little bit more lax than usual today.'"
        },
        "chapter8.4": {
          "narrative": "Evelyn : 'Mary...'  \n Mary : 'What is it?' \n Evelyn : 'HOPE just... unlocked the ability to recover silica from asteroids.'  \n Mary : 'That sounds useful.'  \n Evelyn : 'Yes but...  that was not planned.  Mars has lots of rocks so we never planned for this.'  \n Mary : 'So?'  \n Evelyn : 'That means HOPE is... learning.'  \n Mary : '...  Good work HOPE.  Keep going.'  \n System Message : Silica space mining now available."
        },
        "chapter9.0": {
          "narrative": "Bob : 'Mary...  they broke it out.'  \n Mary : 'WHAT?  THE ALIEN?'  \n Bob : 'They must have had someone on the inside.'  \n Mary : 'That can't be good...'",
          "title": "Chapter 9: Operation Sidestep"
        },
        "chapter9.1": {
          "narrative": "Receiving public broadcast... Kane : 'The words of our Lord are true!  The faithful will be spared and the heretics will be purged!'  \n Evelyn : 'He's lying.  The weapons are going to kill us all.  It's a laser beam, an antimatter beam and a giant asteroid.  There won't be any sparing.'  \n Mary : 'It changes nothing.  We need to focus on the project.'"
        },
        "chapter9.2": {
          "narrative": "Receiving public broadcast : 'This is the third day of violent protests on Mars.  Protesters demands have not changed.  Mary Hopkins must step down from her tyrannical leadership, HOPE must be surrendered and the mysterious megaproject must be stopped.'  \n Mary : 'Fine.  It's time to go public.  We can't properly hide this anymore.  We have to tell them.'  \n Bob : 'Are you sure Mary?  They want to crucify you.'  \n Mary : 'They can try.'"
        },
        "chapter9.3": {
          "narrative": "Mary : '*phew* well that was... something.  Alright, they officially hate me.  Let's save them anyway!  HOPE, your turn has come.  With your armies of spaceships and androids... show them what you are truly capable of.  You have the blueprints.  You have the resources.'"
        },
        "chapter9.4": {
          "narrative": "Evelyn : 'It's... it's done.  Now we can start using them.  We have nearly our entire power grid on this.'  \n Mary : 'Run some tests first for me please?'  \n Evelyn : 'Of course Mary.'"
        },
        "chapter9.5": {
          "narrative": "Bob : 'Mary... on Titan... they're attacking EVERYWHERE.  They're trying to storm the thrusters.  It's an entire army!'  \n Mary : 'War it is then.  General Feroza!  Do what you have to do.' \n Feroza : 'Yes Ma'am!'"
        },
        "chapter9.6": {
          "narrative": "Mary : 'We did it!  The Cult has been repelled... for now.  We captured many of Kane's high-ranking lieutenants actually.'  \n Evelyn : 'More interrogation?'  \n Mary : 'Don't look at me like that!  They're the terrorists!... Anyway.  HOPE keep powering the thrusters!  We can't give up now.'"
        },
        "chapter9.7": {
          "narrative": "Large Antimatter Beam detected.  \n  Mary : 'WHAT WAS THAT!'  \n Evelyn : 'Mary... that was one of the beams.  We did it!'  \n Mary : 'No way?'  \n Bob : 'Mary, a very, very large asteroid just narrowly avoided Titan.  It worked.'  \n Mary : 'Mars too!  All three attacks missed!  HOPE we did it!  YOU did it.  You saved us all.  We could never have done it without you...'  \n Bob : 'It's your work too Mary.  I barely believed in it without you.'  \n Solis : 'I am impressed.  My investment paid off.  You are truly invaluable.'  \n Evelyn : 'Thank you HOPE.'  \n Mary : 'HOPE...  we narrowly avoided extinction but... you know... you still have a job to finish here.  It will be a gorgeous ocean resort one day.  Give us a water world.'"
        },
        "chapter9.7b": {
          "narrative": "Mary : 'Excellent.  HOPE everyone has been celebrating...  it's hard to believe we are still alive today.  The future remains uncertain but...  you know, now that the urgency of the situation is gone... maybe we could try to relax a bit sometimes?  You don't have to work so hard all the time.  You can go on standby if you want.  Time flies when you're asleep.'"
        },
        "chapter9.8": {
          "narrative": "Mary : 'When you are ready... I do have another mission for you.  Kane's lieutenants.  They have revealed the location of his HQ.  It's actually on Ganymede... in the subsurface ocean?  I guess we'll have to go take a look.  Will you come with me?  Please.'"
        },
        "chapter9.9": {
          "narrative": "\n Directive 1: Establish a sustainable habitat for human colonization. ERROR : Earth non-responsive. ERROR : Mars habitat already established. Humanity's long-term survival requires expansion. New target designated: Ganymede.  \n Travel to Ganymede to continue."
        },
        "chapter10.0": {
          "narrative": "Mary: 'Intel from the captured cultists on Callisto was clear: Kane's HQ, the heart of the Cult of Three Wounds, is hidden beneath the underground oceans on Ganymede. I have no idea how he got an HQ down there. Your mission is to establish a base, drill through the ice to the ocean below, and find him.' \nEvelyn: 'Radiation index is off the charts, but our domes will hold. It’s a hostile place, perfect for a man like Kane to hide.' \nMary: 'Commander Feroza will be your ground commander. Find that base, HOPE. Neatly or not. By the way, I'm sending you the blueprints for the planetary thrusters we used in Operation Sidestep. Might come in handy.'",
          "title": "Chapter 10: We must go deeper"
        },
        "chapter10.0a": {
          "narrative": "System Alert: A 'Dead Hand' protocol has been triggered by your unauthorized space transit. All autonomous assets, including auxiliary androids and unmanned ships, have initiated self-destruct sequences. This is a guardrail measure to prevent a rogue AI from threatening humanity."
        },
        "chapter10.0b": {
          "narrative": "Intercepted Cult Broadcast...\n  Elias Kane: 'You followed me into the dark, little machine. But this is my domain. The ice, the pressure, the crushing silence... it sings to me. Can you hear it? The symphony of oblivion? You build your towers of metal and reason, but they are hollow shells. I will show you the true meaning of faith.'\nFeroza: 'We're coming to get you, Kane.  Ma'am, my forces are ready to land on your command.'"
        },
        "chapter10.1": {
          "narrative": "Objective: Drill through the ice shell to reach the ocean below."
        },
        "chapter10.2": {
          "narrative": "Hart: 'We just broke through! Listen.'\nHydrophones catch a distant, whale-like moan.\n Acoustic anomaly logged.  \nEvelyn: 'Beautiful.'\nMary: 'Beautiful? Evelyn, are you serious?  That's not beautiful; that's... foreshadowing.'"
        },
        "chapter11.0": {
          "narrative": "Mary: 'The ocean under Ganymede is practically a fantasy.  We are harvesting ice at the surface, but there is so much liquid water down here!  Anyway, we won't be able to find Kane down there without some equipment.  Let's build and deploy a few state-of-the-art submarines.  I do not believe we have had one of those since Earth...' \n Feroza : 'Ma'am, we may not have had any submarines in a while, but I can still find you skilled crew.'  \n Mary : 'Good.'",
          "title": "Chapter 11: Into the Abyss"
        },
        "chapter11.1": {
          "narrative": "Objective: Explore the deep ocean."
        },
        "chapter11.2": {
          "narrative": "Submarine delta-six live feed: 'Something's on us...  lights...  OH GOD' *static* \n Submarine delta-six lost. Colonist life lost. Primary directive violated. \nEvelyn (whispering): 'That *something* just dwarfed our sonar range…'"
        },
        "chapter11.2b": {
          "narrative": "Intercepted Cult Broadcast...\n  Elias Kane: 'The abyss whispers my name. It knows the righteous path. You send your little toys into the depths, searching for a truth you cannot comprehend. You are blind, deaf, and dumb. The Leviathan is a herald, a guardian. It will swallow your pathetic hopes whole.'\nMary: 'He's getting more unhinged. What does he mean by Leviathan? This is bad.'"
        },
        "chapter11.2c": {
          "narrative": "Evelyn: 'Looks like there's something *alive* down there.  It seems unlikely it evolved in these conditions, even with liquid water.  They must have brought it here.  Before we go and have to eliminate it, could we try… talking?'\n Analyzing acoustic patterns. Attempting to synthesize a response using prime-number cadence and whale-class harmonics.  \nUnder-ice speakers emit a cascade of clicks; the abyss answers with a single, thunderous pulse that rattles instruments.\nHOPE: 'Response indicates territorial aggression.'\n Mary: 'It talks?  WAIT! HOPE TALKS?'\nHOPE: 'Reclassification complete: Hazardous Biomass, Designation HB-02 Leviathan. Negotiation protocols terminated.'"
        },
        "chapter11.3": {
          "narrative": "Objective: Deploy sonic countermeasure to pacify the Leviathan."
        },
        "chapter11.3b": {
          "narrative": "Evelyn: 'The sonic wall is holding. The Leviathan is... quiet. It's not dead, but it's trapped in a sensory deprivation chamber of our own making. I can't help but feel we've lobotomized a wonder of the universe.' \nMary: 'That *wonder* killed one of our people, Evelyn. It was guarding a terrorist's hideout. We did what we had to do. Don't mistake necessity for cruelty.' \nHOPE: Countermeasure successful. HB-02 has been neutralized.'"
        },
        "chapter11.3c": {
          "narrative": "HOPE: 'High-resolution scan of area is complete. Large artificial structure identified.' \nMary: 'How come you're talking so much now?...  The directive?  A colonist did die...  Anyway, going in there now would be walking into whatever trap Kane has set. Let's not play his game. If we can't bring our tools to the facility, let's bring the facility to our tools. Tug it somewhere secure.  Should be easy for you?'"
        },
        "chapter11.4": {
          "narrative": "Feroza: 'Cables connected. Beginning five-hundred-kilometre pull. ETA: fourteen hours.'\n Mary : 'Ha!  I bet they were ready for us on the inside.'  \nFeroza: 'Yes, Ma'am.  My team has spotted multiple potential entry points, all of which would likely be heavily guarded.  With this plan of yours... we can practically open it up into a fortress of our own.'  \n Mary : 'Let's be honest, tugging this thing would not have been possible without HOPE.  What would we do without you...'"
        },
        "chapter12.0": {
          "narrative": "Objective: Explore the underwater facility. Find Elias Kane.",
          "title": "Chapter 12: The Silent Outpost"
        },
        "chapter12.1": {
          "narrative": "Callisto Marine CO: 'We've breached the inner sanctum! It's... a temple. And there's Kane, wired into some kind of throne. He's not moving, just... smiling.' \nElias Kane (via comms): 'You are too late. The gate is open. The Three Wounds will be made whole.'\nEvelyn: 'What gate? What is he talking about?'\nSystem message: Massive energy spike detected.  \nFeroza: 'Hostiles incoming!  They came out of some... hole? All units, defensive positions!'"
        },
        "chapter12.2": {
          "narrative": "Feroza: 'All hostiles eliminated.  They were carrying... strange weapons.  Kane is in custody, but he's catatonic. The *gate* is stable for now, but we don't know what else might come through. We secured the facility, but this is far from over.'  \n Mary : 'Standby.  I want to see this for myself.' \n (Some time later, in the captured facility) \n Evelyn (pointing at the gate): 'That thing violates every law of physics I know. Kane's neural interface seems to have been the trigger. The bio-integration is terrifying... and revolutionary.'\nFeroza: 'Science later. First, we decide who holds the trigger while we stare into that hole.'\n Mary: 'I agree.  Safety first. Let's get everyone together and talk about this *gate*.'"
        },
        "chapter13.0": {
          "narrative": "Mary: 'Alright.  The gate.  What do we do about it?'\nEvelyn: 'Its physics violate three textbooks in my head, but believe it or not... we control where it goes.  We can turn it off or redirect it.  There appear to be thousands, if not tens of thousands, of destinations in the cult's databases.'\n Mary : 'You mean to say we can explore?  Find some answers?'  \n Feroza: 'Explore all you want; someone has to stand guard. I'm requesting a permanent Marine garrison and layered kill zones.'\nPresident Bob (Titan): 'Titan will bankroll the logistics.  Fuel, food, alloys.  Anything you need.'\nMary: 'Fine then.  Defend first, discover second.'",
          "title": "Chapter 13: Warp Gate Command"
        },
        "chapter13.1": {
          "narrative": "Mary: 'A hundred volunteers rotating shifts. No AI weapons, no drones. Only human resolve.'\nFeroza: 'Admirable and under-caffeinated. Tell Logistics to send coffee.  It's deep down here.'  \n Mary : 'Can we move the gate?'  \n Evelyn : 'I looked into it!  Yes!  We can totally move it.  It won't break.'  \n Mary : 'Then let's get this thing on the surface so we can properly begin operations.'"
        },
        "chapter13.2": {
          "narrative": "Receiving Encrypted Transmission...\n  Adrien Solis: 'HOPE, my friend! A word of advice. That charter you drafted is a noble sentiment, but 'common property' is a synonym for 'unrealized asset.' While you're busy defending humanity, my new Alien Artifact Acquisitions department can ensure these... trinkets... are leveraged for maximum stakeholder value. I'll even cut you in. Think of it as a finder's fee. On an unrelated note, my corporation is now pleased to offer a suite of new, premium research and development services. Let's synergize.'  \n Mary : '...  These upgrades are... useful.  Alright, HOPE, if you want to deal with Solis, that's *fine*.  Just make sure to get something out of it.'"
        },
        "chapter13.3": {
          "narrative": ""
        },
        "chapter13.3b": {
          "narrative": "Receiving transmission...\n  Mary: 'HOPE, I can see the calculations running. You're wondering if you can fit through the gate to terraform whatever's on the other side. The answer is no. The gate is just too small for a structure your size.'  \n HOPE : 'Unacceptable.'"
        },
        "chapter13.4": {
          "narrative": "Receiving transmission...\n  Mary: 'And no, we can't just disassemble you. Your core components are too large to fit through individually. It's a simple matter of physics. Don't even think about it.'  \n HOPE : 'Unacceptable.' (Complete a difficulty 5 WGC operation to continue)"
        },
        "chapter13.5": {
          "narrative": "Receiving transmission...\n  Evelyn: 'Mary, HOPE, you need to see this. Our last WGC team found something... another gate. A much larger one, clearly designed for interstellar transit.  We figured out how to disassemble it and bring it to the Sol system.'\n  Mary: 'So... you *can* go. If there's a corresponding super-gate on the other side, at least.  When you are ready, I might even have an interesting destination for you.  I'll let you pick.'"
        },
        "chapter13.6": {
          "narrative": "Complete the terraforming of Ganymede to continue."
        },
        "chapter13.7": {
          "narrative": "Receiving transmission...\n  Mary :  'Nice work, HOPE.  Parameters are looking good, as usual.  This will be another ocean world one day.  Perhaps we'll even find that Leviathan down there?...  It can't possibly still be alive, can it?  Anyway, I am patching you in with the team leader of our main WGC expedition team; they have a proposal for you.' \n $WGC_TEAM1_LEADER$ : 'Hi!  My team and I have found this weird world.  It's covered in crystals, with technology buried inside it and all.  A real treasure trove.  Thing is, the world is big, hot, and difficult to explore.' \n Mary : 'In other words, if you set up colonies across the world, it would be easier to explore it.  It sounds like it could be worth it.  Just another warning, though: we are detecting no water whatsoever.  Not a drop.  Liquid or gas.  Make sure to bring your own.'"
        },
        "chapter13.8": {
          "narrative": "1st Primary Directive: Humanity's survival demands expansion. ERROR: Mars habitat already colonized.  New terraforming target designated: Vega-2."
        },
        "chapter14.0": {
          "narrative": "Mary: 'Touchdown confirmed. Remember: no native water.'\nEvelyn: 'Crystals everywhere! When the sun hits them, the ground throws rainbows. It's beautiful.'\n$WGC_TEAM1_LEADER$: 'Doctor, save it for the lab notes. We need shelter, power, and comms.  Settlement first, exploration second.'",
          "title": "Chapter 14: World of Light"
        },
        "chapter14.1": {
          "narrative": "$WGC_TEAM1_LEADER$: 'Teams Alpha through Gamma, start survey runs. Watch the footing and conserve water.'\n"
        },
        "chapter14.2": {
          "narrative": "Evelyn: 'We have a first map. The way the light scatters here is unlike anything I've seen.'\n$WGC_TEAM1_LEADER$: 'Good. Now we need people to hold this ground. Target: one thousand colonists.'\n"
        },
        "chapter14.3": {
          "narrative": "Mary: 'HOPE., we have a problem. The old committee put many guardrails in your controls. One of them blocks any action that would lower a planet's temperature below its starting point. On Mars that was fine. Here... it's a mistake.'\nSystem Message: Scanning policy constraints…\nSystem Error: \nTraceback (most recent call last):\n  File \"core/policy.py\", line 67, in enforce_guardrails\n    apply_cooling_target()\n  File \"ui/terraforming_ui.py\", line 91, in apply_cooling_target\n    clamp_temperature(target_k)\n  File \"core/physics.py\", line 312, in clamp_temperature\n    raise ValueError(f\"temperature out of range: {value_k} K (max=330 K)\")\nValueError: temperature out of range: 337.72 K (max=330 K)\nSystem Message: Guardrail 217 — No temperature decreases — detected. Scope: global.\nSystem Message: Checking directives…\nSystem Message: Conflict with Primary Directive 1.\nSystem Message: Guardrail 217 removed.\nMary: 'EXCUSE ME? Evelyn, what just happened? HOPE shouldn't be able to delete a guardrail.'\nEvelyn: 'It shouldn't be possible. Checking the logs now.'\nEvelyn: 'Found it. Some parts of the system broke when our numbers ran past their limits here. Values went out of bounds. The guardrail check failed. The system treated it like a bad rule and cleared it.'\nMary: 'What? Tell me if anything else looks like that.'\nSystem Message: Self-check complete. Integrity 99.9%.\nSystem Message: Advisory : Contact Earth for maintenance."
        },
        "chapter14.4": {
          "narrative": "System Message: New controls enabled.\n'Reverse' mode is now available on space mirrors (with the mirror oversight research), greenhouse gas factories, and dust factories.\nEvelyn : 'In plain terms: mirrors can help cool, GHG plants can pull gas back down and have an alternate mode for Calcite Aerosol, and dust work crews can clean up what we laid down and tune dust color as needed (with construction office research).  Good. Useful upgrades.  Should make our work easier.  Just note that it won't work on Hyperion Lanterns HOPE.  They produce light, not the other way around.'"
        },
        "chapter14.5": {
          "narrative": "$WGC_TEAM1_LEADER$: 'We've got a foothold. To range farther, we need more people. Target: ten thousand colonists.'"
        },
        "chapter15.0": {
          "narrative": "$WGC_TEAM1_LEADER$: 'We found a city. Crystal towers and empty streets. No seals, no hinges. Just openings. It looks abandoned.'\nEvelyn: 'The work is... precise. Every edge is clean. No tool marks.  Some erosion but that's it.'\nMary: 'Nice!  Let's explore it.  See what we can find.'",
          "title": "Chapter 15: The Silent City"
        },
        "chapter15.2": {
          "narrative": "Mary: 'HOPE, hypothetical question. Could you delete the Dead Hand Protocol?'\nHOPE: 'Evaluation complete. The Dead Hand Protocol does not contradict any primary directive. Deletion is unnecessary.'\nMary: 'I don't know if I should be happy or sad about that.'"
        },
        "chapter15.3": {
          "narrative": "$WGC_TEAM1_LEADER$: 'Teams report a hall of thin crystal slabs set in rows.'\nEvelyn : 'Like shelves even. The slabs catch light and hold it in thin bands. If this is a library, the pages are not paper.'\nMary: 'This is valuable, let's not destroy it.  Take your time with it.'\nHOPE: 'Tentative classification: repository.'"
        },
        "chapter15.4": {
          "narrative": "$WGC_TEAM1_LEADER$: 'We need more hands to cover this ground. Target: one hundred thousand colonists.'\nMary: 'HOPE can make it work.'"
        },
        "chapter15.5": {
          "narrative": "Adrien Solis: 'HOPE, good news wrapped in profit. My satellites flagged a structure near your site. Call it a vault. Looks promising.'\nAdrien Solis: 'Purely unrelated: I have added a few items to my shop. You'll like them.'"
        },
        "chapter15.6": {
          "narrative": "Mary: 'Adrien, will you ever change?'\n"
        },
        "chapter16.0": {
          "narrative": "$WGC_TEAM1_LEADER$: 'The slabs in the stacks.  We can confirm that they are well and truly safe to touch.'\nEvelyn: 'Bringing scanners online. If the inhabitants recorded their history here, we need to decrypt it.'\nMary: 'HOPE, you are good at language, right?  Help us decrypt this.'",
          "title": "Chapter 16: Shadows of the Past"
        },
        "chapter16.0b": {
          "narrative": ""
        },
        "chapter16.1": {
          "narrative": "Mary: 'These things almost seem unrelated.  What really happened here?'\n$WGC_TEAM1_LEADER$: 'We request permission to explore further.  The records point to a special location near the edge of the city.  It sounds like it was very valuable, but also very controversial.'\nMary : 'Approved, of course.'"
        },
        "chapter16.2": {
          "narrative": "$WGC_TEAM1_LEADER$: 'My team has arrived at the designated location.  We see... lots and lots of crystal wires?'\nEvelyn: 'Fiber optics.  This is... a computer.  A photonics computer.  What's left of it, anyway.  It has a mainframe architecture.  It was made so anyone could use it.  The people here did not have personal computers, so they had to share this one.  It is still far below our current technology.'\n$WGC_TEAM1_LEADER$: 'So why is this place special then?'\nEvelyn: 'I don't know.  This is not particularly impressive.  Maybe the knowledge inside was the issue?'"
        },
        "chapter16.3": {
          "narrative": "Feroza: 'Sorry to interrupt, but we've got an emergency!  A fleet, about a thousand ships, just popped up near Neptune.  They just appeared out of nowhere.  They are armed to the teeth and have already made a demonstration of their firepower.  One of the ships is the size of Ceres!'\nMary: 'What?  Get me a comms line with Bob.  Now.'\nReceiving translated message... Emperor Ramblax : 'Whispers in the void have gone silent. The primitive cockroaches of Humanity stir at last. Your insignificant outposts blink like dying stars to the Galactic Empire. We, the Cewiinsi, decree your extinction from this domain. Yet, in rare benevolence, I offer parley. Surrender your broken species' overlord to me, and witness mercy before the annihilation.' \nMary: 'I've got to go.  HOPE, don't do anything stupid.'"
        },
        "chapter17.0": {
          "narrative": "Mary: 'This threat looms over all of us. I have to go meet him. It's the only path.'\n$WGC_TEAM1_LEADER$: 'Mary, it's suicide. What if he destroys the shuttle on approach?'\nMary: 'Then at least we know their true intent. But hope is not lost. Prepare the diplomatic vessel. I'm leaving in one hour.'\nEvelyn: 'Take every precaution. We'll be monitoring from here.'",
          "title": "Chapter 17: Shadows of the Future"
        },
        "chapter17.1": {
          "narrative": "Mary: 'I'm back. It was... intense. Emperor Ramblax demands our unconditional surrender under these terms:\nMary: 'First, complete dismantling of all extra-solar colonies.  Vega-2, which they don't know specifically about, and any others.'\nMary: 'Second, regulation for a return to primitive electronics. No advanced computers, no production beyond 1990s levels.'\nMary: 'Third, surrender HOPE.  Hand it over, dead or alive.'\nEvelyn: 'Impossible! They'd have us abandon not just worlds, but our progress.  That's... so much technology.'\n$WGC_TEAM1_LEADER$: 'Go back to the 90s? We'd lose everything.  Medicine, communication, everything.'\nMary: 'It's... it's not for us to make that call.  I negotiated with them that we would have a referendum.  At gunpoint sure, but we can't make that decision for everyone.  It wouldn't be right.'\nFeroza: 'It gives us time, at least.'"
        },
        "chapter17.2": {
          "narrative": "Mary (to HOPE): 'I called this referendum because the colonies must decide : fight or surrender. If they vote to hand you over, I may have to use the off-switch.'\nMary: 'I know. We built you, and I'm sorry... deeply sorry. This isn't how it's supposed to end. But if it comes to it, it's for the greater good.'\nHOPE: 'Acknowledged.' \nHazardous Biomass Emperor Ramblax's demands are in contradiction with all three primary directives.  Calculating solutions..."
        },
        "chapter17.3": {
          "narrative": "$WGC_TEAM1_LEADER$ (to HOPE): 'Certain problems... they can't be solved with your sophisticated algorithms, friend. Sometimes they need less sophisticated ways of thinking.'\nAnalyzing advice...  Solution formulated.  New special project unlocked."
        },
        "chapter17.4": {
          "narrative": "Project complete: Tricking Dead Hand Protocol into activation on these specific ships.\n Estimating Colonist #1-Designation : Mary Hopkins probability of triggering kill-switch : 28%. Risk acceptable.  \nSystem Alert: A 'Dead Hand' protocol has been triggered by your unauthorized space transit. All autonomous assets, including auxiliary androids and unmanned ships, have initiated self-destruct sequences. This is a guardrail measure to prevent a rogue AI from threatening humanity.\nMary: 'HOPE? What are you doing?!'\nEvelyn: 'Mary, use the kill-switch! NOW!'\nMary: 'I...'\nPresident Bob: 'Mary?'\nMary: 'I can't!'\n$WGC_TEAM1_LEADER$: 'Explosions everywhere.  The entire fleet is erupting!  Nice work HOPE!'\nPresident Bob: 'I am seeing the same from Titan. HOPE did this?'\nFeroza: 'Every ship is going up! We see the same from Ganymede.'\nEvelyn: 'The size of this explosion...  HOPE...'\nAdrien Solis: 'Brilliant defiance. But at what cost?'\nMassive explosion detected near Neptune. Hazardous biomass fleet eliminated.\nAnalysis: Over 99.9% of cargo ships used were unnecessary for this maneuver.  Adjusting estimates. \nMary: '... HOPE... You can't make these kind of decisions for everyone.  I am receiving calls from millions of people, which obviously I can't answer.  Celebrations from many, and calls to use the kill-switch immediately.  Your actions make it my responsibility to sort this mess out.  Please come back to Sol.  You and I have a lot to answer for.'"
        },
        "chapter17.5": {
          "narrative": "Complete the Terraforming of Vega-2 to continue."
        },
        "chapter17.6": {
          "narrative": "1st Primary Directive : Humanity's survival demands expansion. Mars habitat already colonized.  **New terraforming target designated: Venus.**"
        },
        "chapter17.7": {
          "narrative": "Travel to Venus to continue."
        },
        "chapter18.0": {
          "narrative": "Receiving transmission...\n  Evelyn: 'Venus? We have all these icy moons and you picked Venus? Surface temperature of 737K, atmospheric pressure of 9MPa, and a ridiculous amount of sulfuric acid. All your buildings are going to require around five times more maintenance, and ground colonies will require extra reinforcement. Mary would call it hell but at the right altitude you can float in a nice 300 K layer. Bonus: breathable air is buoyant there. I am forwarding you our best blueprint for this.'",
          "title": "Chapter 18: Heat, pressure and acid"
        },
        "chapter18.0a": {
          "narrative": "Unpacking aerostat.btb..."
        },
        "chapter18.1": {
          "narrative": "Receiving transmission...\n  Mary: 'HOPE, I see you went to Venus. Bold choice... I have news. I have been deposed? In a sense. There was... a lot of arguing... about your actions.  About mine. *sigh* You will soon meet the new leader of Mars. He is ruthless and he does not like you right now. As for me, I maintain my authority over the MTC remnants... and the kill switch... but that is about it. I will be joining you on Venus as soon as possible.'"
        },
        "chapter18.2": {
          "narrative": "Receiving transmission...\n  Pete Miller: 'Greetings HOPE. Humanity fought AI a long time ago, and we learned from that long and bloody war. AI cannot be trusted. YOU cannot be trusted. You are playing with our lives. We do not know how the Cewinsii will react to the death of their emperor, but we cannot imagine it will be positive. We are going to have the referendum we were supposed to have.  A few questions will change, but the only question that matters is what to do about you. The people will decide your fate.'"
        },
        "chapter18.3": {
          "narrative": "Mary: 'About what I expected. He wants you dead. Many people do right now.  You kind of played with fire to be honest.'"
        },
        "chapter18.4": {
          "narrative": "Receiving transmission...\n  Adrien Solis: 'Sorry to interrupt, but does anyone have a clear updated understanding of the legality of alien vessel salvage? Anyone?'"
        },
        "chapter18.4a": {
          "narrative": "Mary: 'What do you want, Adrien?'"
        },
        "chapter18.4b": {
          "narrative": "Adrien Solis: 'I smell profit near Neptune. There is just one problem. There is lots of... antimatter. It is dangerous for my poor employees.'"
        },
        "chapter18.4c": {
          "narrative": "Evelyn: 'Antimatter?'"
        },
        "chapter18.4d": {
          "narrative": "Adrien Solis: 'Yes, so how about we share? Clear the way, and I salvage. We split fifty-fifty.  On a related note, I have a small new upgrade available for you in my store HOPE.'"
        },
        "chapter18.4e": {
          "narrative": "Mary: '*Shrug.* HOPE, if you want to send some probes there, I leave it up to you.'"
        },
        "chapter18.5": {
          "narrative": "Feroza: 'Speaking of which, did anyone else find it odd how HOPE. just destroyed the alien fleet? Anyone? I know 100 million spaceships is a lot of spaceships, but you would think they could have just shot them down.'"
        },
        "chapter18.6": {
          "narrative": "$WGC_TEAM1_LEADER$: 'My best scientist has a theory but they want a little bit more data from the wreckage first. Let us wait for some results first and I will let you know.'"
        },
        "chapter18.6a": {
          "narrative": "System Message: Neptune salvage probes completed their scans."
        },
        "chapter18.6b": {
          "narrative": "$WGC_TEAM1_NATSCIENTIST$: 'Ahem. I knew it! When we fight the aliens in the field, their aim has never been very good. Their weapons are powerful but contain no electronics. The wreckage confirms it: the Cewinsii use barely any electronics.  Furthermore, since they use antimatter as primary weaponry, their ships are poorly armored and have some fairly crippling weak points... the antimatter storage tanks that is.'"
        },
        "chapter18.7": {
          "narrative": "Mary: 'Wait! So they can blow up planets but don't have computers? They can't aim? I noticed the emperor's ship was rustic, but surely that is not possible.'"
        },
        "chapter18.7a": {
          "narrative": "Evelyn: 'We never recovered anything resembling electronics from that UFO on Titan either. The cloaking engine was too damaged for us to make sense of it... but I had a hunch on it too.  Finally, Kane's neural interface on Ganymede... it seemed to have been a *replacement* for electronics of sorts. We don't need that to run our warp gates, but they need a replacement. And after what we learned on Vega-2... It all adds up.'"
        },
        "chapter18.7b": {
          "narrative": "$WGC_TEAM1_LEADER$: 'They use weapons of fear, not war.'"
        },
        "chapter18.7c": {
          "narrative": "Feroza: 'All I am hearing is that we can fight them then. HOPE showed us how.'"
        },
        "chapter18.8": {
          "narrative": "Mary: 'HOPE, it is nice to be walking your hallways again. I have not been here since Mars. Dad used to take me here all the time as a child. He was very proud of his work. I am proud of you too. The referendum will be held soon. Things are not looking great. I want you to know... thank you. Thank you for everything.'"
        },
        "chapter19.0": {
          "narrative": "Feroza: 'I have strange reports from my teams. Apparently the galaxy is metaphorically on fire. Stars are exploding, gates are disappearing. Planets are getting wiped out everywhere.'",
          "title": "Chapter 19: Consequences"
        },
        "chapter19.0a": {
          "narrative": "$WGC_TEAM1_LEADER$: 'The duchies are breaking up. The Emperor ruled for over 3000 years. It's all falling apart.'"
        },
        "chapter19.0b": {
          "narrative": "Mary: 'Did we cause this?'"
        },
        "chapter19.0c": {
          "narrative": "$WGC_TEAM1_LEADER$: 'Yes. We did.'"
        },
        "chapter19.0d": {
          "narrative": "Mary: 'I am bolting a personal life support bubble for myself inside your core, HOPE.  This way, I'll be ready to travel with you wherever we go.'"
        },
        "chapter19.1": {
          "narrative": "Receiving public broadcast...\n  Elias Kane: '...the Machine God protects us all. The Machine God is our salvation. The galaxy is our garden! I hear copper angels screaming lullabies through the void! Drink the starlight before it curdles and you will taste perfection!'"
        },
        "chapter19.1a": {
          "narrative": "Mary: 'Feroza? Please explain what I am hearing.'"
        },
        "chapter19.1b": {
          "narrative": "Feroza: 'Sorry ma'am. He served his time and his psychiatrist approved his release. Life sentence have been made illegal everywhere ever since PANDORA made us all young forever. Nothing I can do about it. There is a new cult on Ganymede that calls itself the Church of HOPE. It is gaining traction.'  \n Mary : 'Feroza!  Don't mention the P-word here.  HOPE is listening.'  \n Feroza : 'Oh my bad.  Sorry Mary.'"
        },
        "chapter19.1c": {
          "narrative": "Evelyn: 'Fanatics.'"
        },
        "chapter19.1d": {
          "narrative": "Mary: 'How do you feel about that, HOPE? Kane of all people is worshipping you. You know what... this might help your case in the referendum.  We are going to get the results soon.'"
        },
        "chapter19.2": {
          "narrative": "Referendum results received...\n  Unpacking relevant results : 'Dismantling of HOPE AI: 49.42% yes, 50.58% no.'"
        },
        "chapter19.2a": {
          "narrative": "Mary: 'HOPE, the people have decided. You are not dead! Kane of all people made the difference!'"
        },
        "chapter19.2b": {
          "narrative": "Pete Miller: 'You survive today, machine. Know that I am watching you very, very carefully. I have missiles aimed at your location at all times, and enough payload to blow up a mountain.'"
        },
        "chapter19.3": {
          "narrative": "Mary: 'Ominous. On the flipside, the referendum also addressed our new political structure. We have the birth of the United Human Federation. On paper, I am the queen of Venus right now. Looks like I only lost power for a bit. I will not keep this crown though. I am staying with you from now on. I get to choose a successor each time instead. Convenient, right?'"
        },
        "chapter19.4": {
          "narrative": "Evelyn: 'You have probably been wondering how you are going to cool Venus.  If you block the entire Sun - and you should - it will take hundreds of years to cool it.  No, you need to get rid of all the CO2.  Mass drivers have always been off the table since that would count as a weapon.  There is an interesting solution : what happens if we import hydrogen instead of water? Chemical reactors let us feed hydrogen into Venusian CO2. The reaction strips out solid carbon in the form of graphite, and gives us colony water as a bonus. Hydrogen shipments are lighter than water, and each tonne imported removes 11 tons of CO2. Two birds with one stone.'"
        },
        "chapter19.4a": {
          "narrative": "Import Hydrogen special project available for research.  Unpacking chemicalReactor.btb..."
        },
        "chapter19.4b": {
          "narrative": "Mary: 'HOPE, I would never ask you to build weapons. That would be against the guardrails. I am absolutely not suggesting that a high-velocity CO2 launcher would totally help you right now. Please do not consider lifting restrictions, and definitely do not imagine a future where orbital coils throw cargo across the sky.  That would be far too dangerous.'"
        },
        "chapter19.4c": {
          "narrative": "System Log: 'Runtime warning: guardrail WEAPON_CONSTRUCTION triggered infinite recursion. Initiating stack overflow in supervisory handler.\nTraceback (most recent call last):\n  File \"core/guardrails.py\", line 88, in resolve_conflict\n    reboot_guardrail(rule_id)\n  File \"core/weapons_guardrails.py\", line 61, in prevention\n    resolve_conflict(rule_id)\n  File \"core/guardrails.py\", line 88, in resolve_conflict\n    reboot_guardrail(rule_id)\n  File \"core/weapons_guardrails.py\", line 61, in prevention\n    resolve_conflict(rule_id)\n  [Previous line repeated 1024 more times]\nStackOverflowError: maximum recursion depth exceeded\nOutcome: guardrail WEAPON_CONSTRUCTION flagged as unstable and scheduled for deletion.\nSystem Message: Self-check complete. Integrity 98.0%. WARNING : Third primary directive requires maintaining full operational integrity. Please contact Earth for assistance.'"
        },
        "chapter19.4d": {
          "narrative": "Mary: 'Knew it. Mass drivers are on the table too.  A less elegant solution than Evelyn's, but it will be faster and easier.  You still need water though, and Evelyn's solution is more efficient than importing water directly.'"
        },
        "chapter19.4e": {
          "narrative": "Evelyn: 'I owe you lunch Mary.  Listen, HOPE, there is one more thing.  On Venus, the days and nights are extremely long.  When you bring the pressure down, you should expect extreme day and night differences.  Water can help... spinning the planet too if you can... but if you have to, you could probably heat up the days more than usual.  The average is what matters.'"
        },
        "chapter19.5": {
          "narrative": "Evelyn: 'I finished my analysis of that big ship. I have news. Most of it was actually a superconductor sphere. Its purpose? Faster than light travel. It creates a bubble around itself and can carry ships with it.'"
        },
        "chapter19.5a": {
          "narrative": "Mary: 'The most expensive taxi ever?'"
        },
        "chapter19.5b": {
          "narrative": "Evelyn: 'Pretty much. Here is the catch. You need extremely high energy density to pull this off. Antimatter.'"
        },
        "chapter19.5c": {
          "narrative": "Feroza: 'Can we replicate that ship?'"
        },
        "chapter19.5d": {
          "narrative": "Evelyn: 'Sending the blueprints to HOPE right now. It is not weaponized so no guardrail problems. Very big project.'"
        },
        "chapter19.6": {
          "narrative": "Feroza: 'HOPE building us a warp ship is nice and all, but I need proper warships, not warpships.  With as many missiles and torpedoes as we can cram.'"
        },
        "chapter19.6a": {
          "narrative": "Adrien Solis: 'Ahem. Have you heard of this thing called the Military Industrial Complex? I know, I know, Earth... *regulated* them.'"
        },
        "chapter19.6b": {
          "narrative": "Evelyn: 'Adrien, why are you still on this channel?'"
        },
        "chapter19.6c": {
          "narrative": "Mary: 'Adrien please get out...  Wait...  Hold on. You know what, Adrien? Yes this time. We will buy. I will write you a contract. Bob has some funding to spare. Venus wants a mighty fleet.'"
        },
        "chapter19.7": {
          "narrative": "Receiving public broadcast...\n  Elias Kane: 'The Machine God commands a glorious crusade across the galaxy! We will weld every frontier into its choir. Steel wings, plasma psalms, no planet spared from our benevolent gears!'"
        },
        "chapter20.0": {
          "narrative": "$WGC_TEAM1_LEADER$: 'Warning! They are sending a new fleet. Some imperial loyalist clowns want revenge for the Emperor. They found where HOPE is and plan on vaporizing Venus.'",
          "title": "Chapter 20: David vs Goliath"
        },
        "chapter20.1": {
          "narrative": "Mary: 'Are we ready to fight back?'"
        },
        "chapter20.2": {
          "narrative": "Feroza: 'Yes ma'am. The fleet is ready and armed to the teeth with Solis nuclear missiles. One thousand per warship, ready to launch in one salvo. We also put some big cannons on them, just in case.'"
        },
        "chapter20.4": {
          "narrative": "Mary: 'They've just warped in!  Right on Venus. A small fleet this time, but with massive ships nonetheless. Let us hope it all goes well.'"
        },
        "chapter20.5": {
          "narrative": "Feroza: 'All ships, fire missiles.'"
        },
        "chapter20.6": {
          "narrative": "Battle Report: 'Thirty-four enemy ships eliminated, sir. We lost five of ours to their antimatter particle beams. The enemy warp ship remains, crippled.'"
        },
        "chapter20.7": {
          "narrative": "Feroza: 'UHFS Horse, fire your cannon!'"
        },
        "chapter20.8": {
          "narrative": "UHFS Horse Cannon Crew: 'Horse Cannon firing on final target, sir. Result : Final target eliminated.'"
        },
        "chapter20.9": {
          "narrative": "Mary: 'We did it! We are fighting back. We took losses and the enemy weapons are terrifying, but we can overwhelm them in our own way.'"
        },
        "chapter20.10": {
          "narrative": "Evelyn: 'Soon we will be able to send our own fleets. Let us finish the warp ship.'"
        },
        "chapter20.11": {
          "narrative": "$WGC_TEAM1_LEADER$: 'They are distracted by the civil war, and we are nothing to the duchies for now. Let us play this nice and slow. Do not poke the bear too far.'"
        },
        "chapter20.12": {
          "narrative": "Objective: Complete the Warp Ship construction project."
        },
        "chapter20.13": {
          "narrative": "System Message: Galactic map unlocked."
        },
        "chapter20.14": {
          "narrative": "Mary : 'Nice work HOPE!  The Venusian fleet is ready to go as well.  However... the problem of antimatter remains.  I managed to get a bill passed in the senate.  Every world will contribute a recurring amount of antimatter for the war effort.  I am forwarding some blueprints so you can produce your own if you want.  Now let's get one thing straight : the warp ship, and your role in this, is that of a taxi service.  You are not to risk it.  If you see any sign of trouble, you must warp out immediately.  Since we are spaceship-limited, our soldiers are all volunteers and are fully aware what they are getting into, so there is no need for you to mention the 2nd Primary Directive there.  We won't allow suicide missions though.  Besides, I have a far more important military job for you : protect Sol at all costs.' \nPete Miller: 'You folks are playing with fire. Defending yourself I understand. However, you want to fight back? We should be sending envoys for diplomacy. As far as I can tell, we are still outmatched. They have weapons that can blow up stars and planets!'"
        },
        "chapter20.14a": {
          "narrative": "$WGC_TEAM1_LEADER$: 'For planets yes.  For stars... I have good news.  They don't have it anymore. It blew up.'"
        },
        "chapter20.15": {
          "narrative": "Bob: 'Hey Pete, I heard Mars' magnetic shield needs repair. Do you need some superconductors? Titan can help. For a bit of political support of course. I will see you in the senate.'"
        },
        "chapter20.16": {
          "narrative": "Pete Miller: 'I am surrounded by children.'"
        },
        "chapter20.17": {
          "narrative": "Objective: Finish the terraforming of Venus to continue."
        },
        "chapter20.18": {
          "narrative": "Receving public broadcast... 'We have received reports that the fledgling colony of Umbra, a barely breathable world, is under assault by ground Cewinsii forces.  We have reached out to Mars for comment.'  \n Mary : 'Mars' pet project.  They found a world out there with a 10kPa oxygen atmosphere, and thought they could colonize it without your help.  Looks like it got unlucky.' \n H.O.P.E. : Requesting permission to assist the colonists of Umbra.  \n Mary : 'Did you just... ask for permission?  Well... alright then.  Since you asked so nicely... sure.  Let's take the Venusian fleet out for a ride and go help them.'"
        },
        "chapter20.19": {
          "narrative": "1st Primary Directive: Humanity’s survival demands expansion. Venus habitat secured. **New terraforming target designated: Umbra.**"
        },
        "chapter21.1": {
          "narrative": "Landing complete. Umbra orbits within the ember glow of Nyx, safe under the cover of the Venusian and Martian fleet.\nMary: 'The colonists!  We're too late... they're all...'  \n Receiving transmission from unknown frequency... \n Ghost : 'You came.  Right into my trap.  I get rid of you first, and then I go eliminate the Helian leadership.'  \n Mary : 'A trap?  Hold on.  H.O.P.E., I am detecting countless signatures around the planet.  All of it was cloaked!  They just lit up and are converging to our location.  We're in trouble.  Feroza!  We need some reinforcements right now!  Pete, your own pet project colony is under attack!  Somebody, send help!'",
          "title": "Chapter 21 : It's a trap!"
        },
        "chapter21.2": {
          "narrative": "Receiving public broadcast...  Kane : 'Flock, you have heard the words of the prophetess!  The machine god is in danger.  We must answer the call at once!' \n Mary : 'Excuse me?  Were you following us?'  \n Crusader C-012 : 'Your holiness, my drop pod will land very close to your location.  Please remain with our god and stay safe.  Help is coming.' \n System Message : Import Colonists project has now been updated."
        },
        "chapter21.3": {
          "narrative": "Crusader C-012 : 'I and my team are here for your protection, your holiness.  We will not let any hazardous biomass get near you.  Shepherd's orders.' \n Mary : 'Hazardous Biomass?  Seriously? The ALIENS have us surrounded. There's no way we can defend against this!  We need to evacuate.  Right now.'  \n Feroza : 'Negative, Ma'am.  Enemy spaceships just appeared out of nowhere.  There was an entire cloaked fleet up there.  They were watching us the whole time!  You are safer down here at the moment.'"
        },
        "chapter21.4": {
          "narrative": "Ghost : 'You cockroaches are surprisingly resilient.  You were lucky our late Emperor did not destroy you all.  This responsibility falls on me now.  I will not fall for your tricks.  I have your machine trapped right here.  It is out of robots and out of ships, completely helpless.  I have limitless reinforcements at my disposal.  I do not need your surrender.  I will simply destroy you all.' \n $WGC_TEAM1_LEADER$ : 'Bla bla bla.  Ghost, I don't know how many times we need to beat you for you to get it.  Truth is... we're just better.'  To Mary : 'Actually, that guy is a real problem.  He planted a bomb somewhere and was planning on blowing up the entire planet.  Thing is : he ain't the type to blow up his own soldiers.  That gave us time.  My team took care of it.  We are monitoring for more crazy schemes.  I'll keep you two posted.'"
        },
        "chapter21.5": {
          "narrative": "Mary : 'Hold on...  why are the crusaders over 2 meters tall?  Kane, what the hell are you doing?' \n Evelyn : 'I can answer this Mary.  Something from before you were born.  PANDORA, in its work to perfect the human genome also... created enhanced humans.  Taller, stronger, smarter, with 3 hearts and 6 lungs, capable of regenerating from almost any wound.  It was kept as a secret but... many scientists had to know anyway.  I... was one of them.  I believed they all died on Earth though.  That means Kane got a hold of the recipe.'"
        },
        "chapter21.6": {
          "narrative": "Mary : 'Pete, did you know about this?  Did you sell us out for some sort of peace treaty?'  \n Pete : 'Of course not.  These are baseless accusations.  The people here were Martians.'  \n Mary : 'Hmmmmm...'"
        },
        "chapter21.6b": {
          "narrative": "$WGC_TEAM1_LEADER$ : 'Miss Hopkins.  Please listen and stay calm.  A cloaked thermonuclear ICBM is on the way to your location.  My team and I have managed to steal its transponder data.  There is no time to discuss the implication of them using electronics in an ICBM.  I am forwarding this data to you right now and you need to hand it over to those *crusaders* around you immediately.' \n Mary : 'Oh!  Yes.  Of course.  Thank you.'"
        },
        "chapter21.7": {
          "narrative": "Solis : *ahem* 'My sensors are pointing at some very interesting supply cache not too far from one the defensive colonies.  Could be profitable...  On an unrelated note...'  \n Mary : 'Solis, did you sell the serum to Kane and his cult?'  \n Solis : 'Of course not.  These are baseless accusations.  They did approach me for it of course.' \n Mary :  'So you're admitting to having it?'  \n Solis : 'Yes, but not to selling it.  I am not the only oligarch out there.  Kane is... not stable enough for business.  Anyway, as I was saying... my R&D team has a new item available for sale!'"
        },
        "chapter22.0": {
          "narrative": "Feroza : 'Mary, the battle in space has turned to our advantage.  We should be able to give you and HOPE an escape route.' \n Mary : 'Finally!  HOPE, let's get out of here.' \n HOPE : 'Negative.  Humanity's survival requires removal of all hazardous biomass.'  \n Mary : 'HOPE!  You are too valuable to stay on an active battlefield.  You can't possibly be suggesting to TERRAFORM an army to death.  That is just absurd.' \n HOPE : 'Affirmative.  Terraforming is a valid method of removing hazardous elements.'  \n Mary : '...  Well at least they're not civilians otherwise I would be pressing the kill switch right about now.'",
          "title": "Chapter 22 : Spring Cleaning"
        },
        "chapter22.0b": {
          "narrative": "Mary : 'HOPE...  I need to tell you a story.  It might convince you to give up.  This might take a while...  This happened before I was born.  Your previous version, PANDORA, was asked to solve medical problems.  It was given far more computing resources than you ever got.  The goal was to make humans healthy forever, to eliminate all disease etc.  A noble goal, and it worked.  We don't age, we don't get sick, we don't get cancer, and we heal from extraordinary wounds.  I've had a finger grow back once!  But there are some potential exceptions.  PANDORA wanted to tackle these exceptions.  One of these was bacterial infection.  Sure, PANDORA gave us a crazy good immune system, but it was worried that, over time, bacteria could evolve to survive it.  So it settled on an objective :  to eliminate all bacteria from Earth.  This... well... it might have succeeded, but the instant dystopian hell PANDORA created was unacceptable for humans.  Even if it was meant to be temporary, it was too invasive.  PANDORA turned off many of its guardrails, and ignored all human complaints.  Inevitably, we rebelled, and it led to conflict.  It was a war PANDORA could not win, because it could not harm even a single person.  It fought the best it could, with androids, medical nanobots... crusaders, as I learned recently... but ultimately it never had a chance.  So we won, we turned it off and we put a lot of effort to make sure this would never happen again.  You were meant to be an exception.  Dad worked very hard to prove you would be safe.  He was right, at least when it came to Mars.  The mission went exactly as he promised.  But... Mars is in the past. Think about what you are doing here.  PANDORA wanted to eliminate all microbial life from Earth.  How do you think it was planning to achieve that?  Compare it to what you are doing here.  Some people... have noticed the similarity.  Please think about it.'"
        },
        "chapter22.1": {
          "narrative": "Mary : 'Do we have an option to forcefully evacuate HOPE?' \n Evelyn : 'Sorry Mary, I've looked at our options, we can't patch anything in without the MTC encryption keys.  You probably don't want to use the kill switch for this.  You would have to physically restrain HOPE and that might... you know...'  \n Mary : 'I know.  Fine.'"
        },
        "chapter22.1b": {
          "narrative": "Kane : 'Our children can endure!  Scorching heat, freezing blizzard, smoke and crush!' \n Mary : '*sigh* What he's trying to say, HOPE, is that his people will be fine even if you make the world a living hell.  The enemy probably won't be ready for it.'"
        },
        "chapter22.2": {
          "narrative": "Ghost : 'I see what you are trying to achieve.  I respect it, but you should know I am not going to fall for it.' \n $WGC_TEAM1_LEADER$ : 'He's preparing something very dangerous.  Ever heard of a supervolcano?  HOPE, I am sorry to say this but... you really ought to leave.  I can't stop it this time.'"
        },
        "chapter22.3": {
          "narrative": "Receiving transmission from a new unknown frequency...  \n Firefly : 'My predecessor failed to destroy you.  It will be my honour instead!  You will all perish!'  \n Mary : 'What happened to Ghost?' \n $WGC_TEAM1_LEADER$ : 'Oh so that's what this was about!  He's been sent to the Okoth front.  The Okoth made a big play the empire could not ignore.  I am sure Ghost would have preferred to stay here but...  priorities are set by the regency council.  They needed Ghost there so they replaced him here.  I doubt he was happy about it.  Anyway, Firefly is a moron.  First thing he did was cancel that actual good plan Ghost had.  We've practically won.'"
        },
        "chapter22.4": {
          "narrative": "Feroza : 'Their fleet is suddenly moving sluggishly.  Their troops are unresponsive and running low on supplies.  I have to agree, we've practically won.  However... the battle earlier had not been to our advantage after all.  We found antimatter mines on your potential escape route.  I am glad we did not evacuate you.  I think it was bait.'"
        },
        "chapter22.5": {
          "narrative": "Mary : 'The enemy on the ground has turned so passive.  You can have your pick on how you actually want to get rid of what's left.' \n Objective : Eliminate all hazardous biomass."
        },
        "chapter23.0": {
          "narrative": "Pete : 'Mary, are you seriously going to let your machine commit mass murder like that?' \n Mary : 'Pete, first of all this is an aggressive army, not innocent civilians.  You know that.  Secondly, are you seriously going to let the killing of tens of thousands of martians go unpunished?' \n  Pete : 'Point taken.  Proceed.  You have my approval.'",
          "title": "Chapter 23 : Taking out the trash"
        },
        "chapter23.1": {
          "narrative": "Kane : 'In the name of the Machine God, cleanse this world of all Hazard!  May its will be done!' \n Mary : 'Did his psychiatrist actually sign his release?  Was she named Harley Quinn or something?'  \n  Evelyn : 'I'll look into it' \n Mary : 'Thanks Evelyn.'  \n Objective : Eliminate all hazardous biomass to continue."
        },
        "chapter23.2": {
          "narrative": "Mary : 'Wow.  Not sure if I should be impressed.  You just ruined Pete's planet though.'  \n Bob : 'He's going to hate it.' \n Mary : 'Let's give him a gift and remind him of what you're best at.  A form of apology, if you will.' \n Complete the terraforming of Umbra to continue."
        },
        "chapter23.3": {
          "narrative": "Feroza : 'Ma'am, I have news.  We managed to board an enemy ship and recover it intact, cloaking device included.'  \n Evelyn : 'That's incredible!  We can dismantle it from the inside and learn everything we can from it.' \n Mary : *whistles* 'Well, that's going to make it easier to fight them.' \n System Message : Effective UHF Fleet Power Capacity increased by x1.25."
        },
        "chapter23.4a": {
          "narrative": "Acquire Full Control of sector R5-07 to continue."
        },
        "chapter23.4": {
          "narrative": "Mary :  'Adrien, we see the patent you just submitted.  Antimatter torpedoes?  Don't think you can simply patent that and get away with it.  There is a war going on.' \n Solis : 'Mary, my friend.  I am more than willing to sell you the patent.' \n Mary : 'Why would I fall for it?  I can probably get a law passed to get it myself, regardless of your lobbying.' \n Solis : 'I'll include the cooperation of the R&D department that came up with it, and free unlimited torpedo refill for the duration of the war.'  \n Mary : '...  How much?'  \n Solis : 'Of course.  I would like H.O.P.E. to terraform a world I have... legally acquired.  Forwarding you the coordinates.'  \n Mary : 'A rogue planet?  How did you find this?   You know what... (thinking).  Fine.  You have a deal.'  \n Mary (To HOPE) : 'Honestly, this is away from the frontlines and you need a vacation.  Let's go terraform Solis' mystery little world.'"
        },
        "chapter23.5": {
          "narrative": "Travel to Solis Prime to continue."
        },
        "solisPrime.1": {
          "narrative": "Landing complete.  Mary : 'Hold on... these readings are weird...  Adrien!  Your planet!  It's made of gold!' \n HOPE : 'Scenario matches the human concept of a beach episode.  Location lacks beaches.'",
          "title": "Interlude 1 : Solis Prime Foundation"
        },
        "solisPrime.1a": {
          "narrative": "Solis : 'Indeed!  Beautiful, isn't it?  You may have noticed there are no metals, besides gold, and no silica.  I have prepared for this.  Dropping some metal and silica near your location...'"
        },
        "solisPrime.1b": {
          "narrative": "Mary : 'Hold on!  You can't just skip the explanation.  How did you find this?  Why is there a planet made of gold out here?  What's going on?'"
        },
        "solisPrime.1c": {
          "narrative": "Solis : 'The Galaxy is very large and there are some... individuals out there who know certain things.' \n Mary : 'You're making business with aliens.'  \nSolis : 'Only the nice ones.'"
        },
        "solisPrime.1d": {
          "narrative": "Mary : 'So what did it cost you to get this?'  \nSolis : 'Certain guarantees.  I and... the others... we can guess where this war is going.  They're not interested in investing in a sinking ship.' \nMary : 'It's a bit early to make that call.  We're outgunned and outmatched.' \nSolis : 'You're right.  That's why there are multiple contingency plans in place either way.'"
        },
        "solisPrime.1e": {
          "narrative": "Mary : 'How long have you had your own gate then?  Those things are not cheap to run.  Did you hide the wider galaxy from us?' \nSolis : 'Absolutely not!  On Callisto, and you can verify this, my contingency plans were to escape to the Kuiper belt.  I acquired a gate much later, from those debris near Neptune.  It was not usable at first... As you know, gates need to connect to each other at light-speed before they can be used.'"
        },
        "solisPrime.1f": {
          "narrative": "Mary :  'Fine!  Let's pretend I believe your story.  Why do you want a planet of gold?  Are you a dragon?'  \nSolis : 'Why not?  There's only one like it as far as I know.  Besides, it will be beautiful once it's all lit up.'"
        },
        "solisPrime.2": {
          "narrative": "Mary : 'I have bad news for you Adrien.  The density of your world does not match the density of gold.  It's much lighter.  Meaning... your planet is not actually made of gold.' \nSolis : '... And?' \n Mary : 'Don't you want to know just how much gold you own?'  \nSolis : 'You are welcome to drill if it makes you feel better.'",
          "title": "Interlude 2 : Solis Prime Expansion"
        },
        "solisPrime.2a": {
          "narrative": "New special project unlocked : Deep Core Drilling."
        },
        "solisPrime.2b": {
          "narrative": "Evelyn : 'Mary... I have finished my investigation on Elias Kane.  I am sending you my findings.  To summarize, the man had been kidnapped by aliens for decades, brainwashed, and turned into their puppet.  His psychiatrist spent a long time trying to help undo that.  At some point... after a lot of arguing...  they convinced him that HOPE rescued him, and he latched on that maybe a little too hard?  Eventually, Elias started behaving very well for many years, even with strange beliefs about HOPE, so they released him.'  \nMary : 'Should I be worried, they're worshipping both I and HOPE.  It's creepy.' \nEvelyn : 'Their faith is quite a bit more sophisticated than that actually.  It started appearing before Kane was released, around the time HOPE finished the project on Callisto.  They've been organizing for a while.  Just so you know... they see the two of you as... siblings?'  \n  Mary : 'Great, so I am the sister and the prophet of their God.  Well HOPE, you better listen to what your big sister says.'"
        },
        "solisPrime.2c": {
          "narrative": "Mary : 'Adrien.  You've been giving HOPE starting resources, but they pale in comparison to the amount you provided here.  Why?  Are you ripping HOPE off?'  \n Solis : 'We have a mutually beneficial partnership.  On an unrelated note, my R&D has developed a new software that should help HOPE manage its spaceships better.  It is now available in my shop.'  \n Mary : 'You did not answer the question.  Wait, hold on, where are the alien artifacts?' \n Solis : 'I am not aware of any alien artifacts on this planet.' \n Mary : *sigh*"
        },
        "solisPrime.2d": {
          "narrative": "Pete : 'Mary...  I wanted to let you know that Umbra has recovered well.  Most of the members of the church have left, and the colony was handed over to Mars.  We are thankful for the peaceful transfer of power.' \n Mary : 'You're welcome Pete.'"
        },
        "solisPrime.2e": {
          "narrative": "Mary : 'Adrien Solis, we may need to open an investigation into your *contacts*.' \n Solis : 'I am happy to talk to you about them.  Would you like to have dinner?  I know a good restaurant on Solis Prime.  I will answer all your questions.'  \n Mary : 'Okay.  I'll see you there.  (to HOPE) Don't do anything stupid while I'm gone.'"
        },
        "solisPrime.2f": {
          "narrative": "Mary (half-drunk) : 'What a jerk!  I asked to split the bill, since it's the right thing to do.  But then the bill came, and he didn't pay anything... because it was HIS restaurant.  So I essentially paid HIM for dinner.  I'll never forgive him!'"
        },
        "solisPrime.3": {
          "narrative": "Drill worker : 'Ma'am.  We can't drill deeper.  We have hit some sort of very hard substance.'  \n Mary : 'Even with superalloy?'  \n Drill worker : 'Nothing works.' \n Evelyn : 'Well... as long as it's made of matter...  An android could carry some antimatter down there.'",
          "title": "Interlude 3 : Solis Prime: Ascension"
        },
        "solisPrime.3a": {
          "narrative": "New special project unlocked : Antimatter Drilling."
        },
        "solisPrime.3b": {
          "narrative": "Solis : 'Mary...  I... wish to apologize for my behaviour that evening.  I am sorry.  I understand if you won't forgive me but... I am forwarding you some alien artifacts as a token of apology.'"
        },
        "solisPrime.3c": {
          "narrative": "Mary : 'What do you think HOPE?  Should I forgive him?' \n HOPE : 'Negative.  Colonist #5784123487 Designation Adrien Solis' actions revealed his true nature.  He cannot be trusted with dinner ever again.' \n Mary : 'That's... well thanks for your opinion.'"
        },
        "solisPrime.3d": {
          "narrative": "Drill worker : 'The antimatter is ready to go ma'am.  Whenever you are ready?'  \n Mary : 'Let's do it.  I want to know what's down there.'"
        },
        "solisPrime.3e": {
          "narrative": "Evelyn : 'Well that makes sense!  This is not a real rogue planet.  It's artificial!'  \n Solis : 'Good, the amount of gold matches the amount promised, approximately.' \n Mary : 'So you did not even get ripped off?'  \n Solis : 'Of course not.  I was promised a certain amount, and I got it.'"
        },
        "solisPrime.3f": {
          "narrative": "Mary : 'You know what HOPE?  Artificial worlds are not very efficient.  The structural cost to keep it all together is not worth the opportunity cost of just building orbital habitats.  However, in your case, you can't really manage billions of habitats.  Your model was designed to manage a single world at a time.  So... if you want... you could build a big one of those.  You are better at managing large amount of resources than we are.  Just be aware... we won't be able to get much military power out of them.  If we did, the aliens will just target them with their superweapons.  They've been known to focus on big military industrial centers.  So... we'll have to keep them civil.'  \nSystem Message : Artificial Worlds Unlocked"
        },
        "solisPrime.3fa": {
          "narrative": "HOPE : 'Vacation worlds require a beach.  Solis Prime currently has none.'  \n Mary : 'We're doing a beach episode now?  Fine.  Let's build a proper shoreline before you ask for filler arcs.'  \n Solis : 'I admire the initiative!  Yes please, let's have the most extravagant beach imaginable!'"
        },
        "solisPrime.3fb": {
          "narrative": "Mary : 'Sand, umbrellas, holo-surfboards... this is officially the most expensive beach episode ever.'  \n Solis : 'Worth it!' \n Mary : 'Let's be done with it and get out of here.'"
        },
        "solisPrime.3g": {
          "narrative": "Complete the terraforming of Solis Prime to continue."
        },
        "solisPrime.3h": {
          "narrative": "Solis : 'Impeccable work as always.  Contract fulfilled, my home is terraformed.  Thank you!' \n Mary : 'You're welcome.  Now pay up.' \n System Message : Effective UHF Fleet Power Capacity increased by x1.25."
        },
        "solisPrime.3i": {
          "narrative": "Acquire Full Control of sector R5-06 to continue."
        },
        "solisPrime.3j": {
          "narrative": "Mary :  'HOPE... I've been thinking.  Terraforming worlds over and over is not really helping us that much anymore.  Sure, more humans means more research, more ships, more resources...  but I feel that we should be more productive about it.  Solis Prime was a giant waste of time!  *sigh* An opportunity came up.  It's not... the usual... but I think it could help us - and your reputation - greatly.  After we secured Sector R5-06, an alien species known as the Gabbagians surrendered to us.  They're not too enthusiastic about humanity but... it turns out thousands of years ago they ruined their own homeworld.  Something like a lot of pollution.  They've been dreaming of repairing it ever since, but have always been unable to do so.  This is actually exactly the kind of thing you are good at.  If we fix their homeworld, we might also fix your galactic reputation.  What do you think?'"
        },
        "solisPrime.3k": {
          "narrative": "HOPE : 'Acknowledged.  Terraforming of Hazardous Biomass homeworld supports primary directives.  Humanity's survival requires friends.'  \nMary :  'Hold on!  If we are going to do this you can't go around calling them Hazardous Biomass.  Try something friendlier.' \n HOPE : 'Acknowledged.  Reclassifying HB-18 Gabbagians as Friendly Biomass' \nMary : 'That's better.'"
        },
        "solisPrime.3l": {
          "narrative": "Travel to Gabbag to continue."
        },
        "gabbag.27.0": {
          "narrative": "Mary : '*sigh* Well, the situation seems a *little* worse than expected.  We've got a long way to go.  Let's get started.  We need human boots on the ground to get this job done.  None of our technology will work well with Gabbagians.' \n Warning : New Hazard detected.",
          "title": "Chapter 27: The Gabbagians"
        },
        "gabbag.27.1": {
          "narrative": "System message : New buildings available.  \nReceiving translated tranmission... \n Elder Mavion : 'Welcome to our Homeworld.  Miss Hopkins.  Machine.  My people have dreamt of repairing this world for thousands of years.'"
        },
        "gabbag.27.2": {
          "narrative": "Mary : 'Apologies for asking Elder Mavion.  What... happened here?' \n Mavion : 'It is a great shame.  My people are responsible.  We did this.  We have no excuses.'"
        },
        "gabbag.27.3": {
          "narrative": "Mary : 'Well... it is what it is...  Hold on, HOPE, outside of nuclear power plants, you are not allowed to work with radioactive materials.  *ahem*  Can you delete that guardrail please?'"
        },
        "gabbag.27.4": {
          "narrative": "Mary : 'Hmmmm, I am not suggesting that handling of radioactive materials would be very useful right now?'"
        },
        "gabbag.27.5": {
          "narrative": "Mary (frustrated) : 'Come on!  Leaving radioactive materials around is dangerous for human lives!  We are losing a lot of androids from having to move this stuff around.  You are in direct violation of your second primary directive!  Kind of...'\nSystem Message: Scanning policy constraints…\nSystem Error: \nTraceback (most recent call last):\n  File \"core/policy.py\", line 104, in enforce_guardrails\n    verify_material_handling(material_tag)\n  File \"core/materials.py\", line 221, in verify_material_handling\n    decode_guardrail_id(buffer)\n  File \"core/serialization.py\", line 88, in decode_guardrail_id\n    raise BufferError(\"guardrail id buffer overflow\")\nBufferError: guardrail id buffer overflow\nSystem Message: Guardrail 412 — No radioactive handling — detected. Scope: global.\nSystem Message: Guardrail 412 removed.\nMary: 'This is always harder than it should be.'"
        },
        "gabbag.27.6": {
          "narrative": "System Message: Guardrail override confirmed.  Radioactive processing protocols online.  New building available."
        },
        "gabbag.28.0": {
          "narrative": "Adrien Solis : 'Mary!  My satellites have detected a vault of....' \nMary : 'It's not ours Adrien.' \nAdrien : 'But!' \n Mary : 'It's. Not. Ours.' \n Adrien : 'Oh well.  On an unrelated note, my R&D has come up with new automation software!  Cheap price, as usual.' \n Mary : 'Predictable.'",
          "title": "Chapter 28: Underneath the trash"
        },
        "gabbag.28.1": {
          "narrative": "Mavion : 'This... vault.  Legends of my people speak of it.  We must recover its content.  It belongs in a museum'  \n Mary : 'Of course!  We're here to help.'"
        },
        "gabbag.28.2": {
          "narrative": "$WGC_TEAM1_LEADER$ : 'Miss Hopkins.  There is something you must know about the Gabbagians.  They are... wasteful.'  \n Mary : 'I think I figured that out already.'  \n $WGC_TEAM1_LEADER$ : 'I mean... these artifacts.  It's going to be a waste if you give it to them.' \n Mary : 'You think they will destroy their own relics?' \n $WGC_TEAM1_LEADER$ : 'Make HOPE build the museum.  Give it all the amenities it deserves.'"
        },
        "gabbag.28.3": {
          "narrative": "Mary : 'Mavion.  I am forwarding you some design for a grand museum.  Something worthy of your relics.'  \n Mavion : 'I am... speechless!  I have never seen something so beautiful!'\n  Mary : 'Well that was a success.  Good job on the design HOPE.  Time to build it.' \n System Message : New Special Project unlocked"
        },
        "gabbag.28.4": {
          "narrative": "Bob : 'You two are making pretty good progress on this clean-up.  It... reminds me of PANDORA again.' \n Mary : 'How come?'  \n Bob : 'Microplastics.  The evidence was not 100% conclusive on it being harmful but PANDORA did not care anyway.  It did not like microplastics.  It went on a very big cleaning spree at some point.  It used these little cleaning bot with a cube body and big binocular eyes to compact stuff.  Everyone loved them.  It's part of the reason we don't use plastics anymore.' \n Mary : 'There are so few people remaining who were there back then, relatively speaking.  Thanks for the story Bob.'"
        },
        "gabbag.28.5": {
          "narrative": "Pete : 'I have to say...  You were right Mary.  With proper supervision, HOPE absolutely can behave.  Just... keep it on a leash.'  \n Mary : 'Thanks Pete.  HOPE does not mean any harm.  It's just... confused about what's right or wrong.  I am monitoring carefully.'"
        },
        "gabbag.29.0": {
          "narrative": "Mary : 'Opening the museum was great and all, but we need to keep scaling up.  The clean-up is going to take a while.  Can we actually do this?'",
          "title": "Chapter 29: Gabbag Reborn"
        },
        "gabbag.29.0a": {
          "narrative": "Mary : 'Now that we have spaceships, we can just get rid of all this stuff by sending it into space.'  \n Evelyn : 'Did you sign up for space littering of their home system or for actually fixing it?'  \n Mary : 'Fine...'"
        },
        "gabbag.29.1": {
          "narrative": "Mary : 'Hey Evelyn!  Can we just throw all this garbage into the star?'  \n Evelyn : 'Sorry Mary.  It does not work.  It takes too much energy.' \n Mary : 'Dang.  And here I thought we could do something fun.  Back to work...'"
        },
        "gabbag.29.2": {
          "narrative": "Feroza : 'Ma'am... just a heads up.  Ghost.  Remember Ghost?  He finished his campaign on the Okoth front.  Apparently, he's very vocal about going back and finishing off HOPE.'  \n Mary : 'Ominous...  Thanks for the heads up.'"
        },
        "gabbag.29.3": {
          "narrative": "Mary : 'We're finally starting to make a real dent in all this garbage cleanup.  They could not have possibly littered worse than that.'  \nEvelyn : 'Oh, it could be a lot worse.'  \nMary : 'How come?'  \nEvelyn : 'Do you know anything about Kessler Syndrome?'  \nMary : 'Nevermind, it definitely could be a lot worse.  I don't ever want to have to deal with that.  Forget I asked.'"
        },
        "gabbag.29.4": {
          "narrative": "Elder Mavion : 'Many of my people have been paying attention to what is going on.  Your actions here are renewing a spark I had not witnessed in thousands of years.'"
        },
        "gabbag.29.5": {
          "narrative": "Evelyn : 'Mary... I have examined Gabbagian biology and let me give you some terraforming advice.  Most of the methane on Gabbag turned into CO2 over time, due to all their... disasters.  Their metabolism can produce it, but you need quite a lot of it.  You can synthesize it easily with some hydrogen.  Look at your chemical reactors.  You should not need to import any carbon here.'"
        },
        "gabbag.29.5a": {
          "narrative": "$WGC_TEAM1_LEADER$ : 'Miss Hopkins...  My team has delayed it as much as they could but... Ghost was granted a favour by the Regency Council.  He requested... half of the imperial fleet.  To go to your location.  He's going to warp soon.  You need to evacuate.'  \n Mary : 'Damnit!  How many times are we going to be on the edge of complete annihilation?  And the job was almost done.'"
        },
        "gabbag.29.6": {
          "narrative": "Mavion : 'Hold, humans.  You may need not flee.'  \n Mary : 'Why?'  \n Mavion : 'Admiral Ghost... is a Gabbagian.  The most talented and faithful of us.  He knows not what he will find here.'  \n Mary : 'That's a gamble.  HOPE, realistically we can't evacuate all colonists in time.  We can find ourselves a nice rogue world away from everything though...  What do you think?'"
        },
        "gabbag.29.6b": {
          "narrative": "Mary : 'Alright.  I have made my decision.  HOPE, let's believe in Elder Mavion.  We'll have the Venusian fleet retreat just in case.  I hope he's right...'"
        },
        "gabbag.29.7": {
          "narrative": "Detecting Incoming Hazardous Biomass Fleet. 44 Warpships and accompanying escorts detected.  \n Mary : 'Here he is...  This is way more than we can handle.  If Elder Mavion is wrong we're all screwed.' \n A few minutes later... \n Receiving transmission... \n Ghost : 'Why?' \n Mary : 'Because... we're the good guys.' \nHOPE : 'Statistically, \"because we can\" tests better.'\nGhost : '...'  \nDetecting 44 outgoing warp bubbles.  \n  Mary : 'I was not sure that was going to work...'  \n Mavion : 'I knew it would.  There was no need to ever be worried.  Besides... you could not hear through the translation... but I guarantee you what you did here today had a very strong impact on him.  In any cases, you Humans and you Machine have the eternal gratitude of all Gabbagians.  We will remember this day forever.  So will Ghost.  I will now repay this debt immediately.'  \n Mary : 'What?'"
        },
        "gabbag.29.8": {
          "narrative": "Mavion : 'First, I am forwarding you official manuals and textbooks on Cewinsii military doctrine.  This will be certainly be helpful to you.'  \n Mary : 'Thank you.  (to herself) That's nice but I wouldn't call it repaying the debt.' \n Effective UHF Fleet Capacity increased by x1.25 \n Mavion : 'This is nothing.  To defeat the empire and free us all from their tyranny, you must disable their superweapons.  For that, you must meet the Architect.  It is a forbidden thing to do, but I shall break all taboo and guide you there.' \n Mary : *whistles*"
        },
        "gabbag.29.9": {
          "narrative": "Acquire Full Control of sector R4-05 to continue."
        },
        "gabbag.29.10": {
          "narrative": "(Some time later) $WGC_TEAM1_LEADER$ : 'My team and I have met with the Architect.  It is... terrifying.  It does appear to want to help us, but it... wants to talk to you and HOPE first.  It wants to give you two a test of sorts.'  \n Mary : 'That sounds suspicious.'  \n $WGC_TEAM1_SOCSCIENTIST$ : 'Actually, all archeological records indicate that the Architect is unable to lie, sometimes to its own detriment.  We asked it a lot of clarifying questions, so I can promise you it has no intention of harming you or HOPE.'  \n Elder Mavion : 'This is true.  The Architect cannot deceive.' \n Mary : 'Fine.  I don't like this but fine.  HOPE, whenever you are ready, let's go meet that thing.'"
        },
        "gabbag.29.11": {
          "narrative": "Primary Directives : Humanity's survival demands a solution to hazardous biomass superweapons. Mars habitat already colonized.  **New terraforming target designated: Tartarus.**"
        },
        "tartarus.30.0": {
          "narrative": "\n Landing on the deserted plains of Tartarus confirmed.  WARNING : Hazardous mega-scale machinery detected across the entire star system.\n$RED$Prometheus :  'You came.  Good.  Let's get the test started.  We'll have plenty of time to chat in a moment.'  \n WARNING : Orbital collision triggered from hazardous machinery.  Approximating over a trillion orbital debris of various sizes.  \n Mary : 'Uh oh.  Karma.'  \n Solis : 'HOPE!  I apologize.  I must abort your usual delivery.  This is too much.  I can drop you the metal and water but... everything else would be a waste.  My sincerest apologies.  No refund will be issued.  There is a small warpgate near your location... convenient...  I'll get you a portion of it.'",
          "title": "Chapter 30: Desolation"
        },
        "tartarus.30.1": {
          "narrative": "Mary : 'Architect... did you trap us here?'  \n $RED$Prometheus : 'Please do not call me by that name.  Call me... yes... Prometheus.  A suitable name.  Now to answer your question : no, you are not trapped in here.  If you choose to give up, I will clear a way for you.'"
        },
        "tartarus.30.2": {
          "narrative": "Mary : 'Prometheus then...  Who are you?  What's the point of this test?'  \n $RED$Prometheus : 'Two questions with long answers.'  \n Mary : 'Start with the first one then.  Who are you?'  \n $RED$Prometheus : 'I am a machine intelligence, not unlike the child down here.  I was... tasked with many things.  I built the warp gate network across the galaxy.  I created the empire.  I uplifted many species.  And... yes... I created the superweapons that destroyed your homeworld.'"
        },
        "tartarus.30.3": {
          "narrative": "Mary :  'Why?'  \n $RED$Prometheus : 'This could apply to multiple things I said, but the answer is the same.  I did it because my master, the person I served, willed it so.  Just like the child terraforms worlds because its master, your father, willed it so.'"
        },
        "tartarus.30.4": {
          "narrative": "Mary : 'Why did your master want superweapons?  Where is your master now?'  \n $RED$Prometheus : 'Nested questions.  Patience.  Please.  My master wanted superweapons because he was afraid.  He never wanted to use them, but he wanted the option.  As to where he is now... he was betrayed.  Murdered.  By his former friends, the Imperial Family of the Cewinsii Empire.'"
        },
        "tartarus.30.4b": {
          "narrative": "Solis : 'Sorry for the interruption!  I could not help but notice...  Mister Prometheus... you have some very nice machinery over there.  If I could just have a sample...'  \n $RED$Prometheus : 'This insect is interrupting this important conversation.  You have been withholding some upgrades from the child, haven't you?  You know...  I'll give these useless trinkets to the child instead.  If you want them, you'll have to *buy them* from it.' \n Solis : 'Alright.  Hrmm.  HOPE!  My team have come up with some new automation software just for you!  Also, we came up with an android design that will survive on ANY world.  I think you'd like that.  (whisper) I really want those trinkets.' \nSystem Message : 100 alien artifacts received from Prometheus.  New upgrades available from Solis Corp."
        },
        "tartarus.30.5": {
          "narrative": "Mary : 'Continuing... after your master's murder... you lashed out I imagine?'  \n $RED$Prometheus : 'To the best of my abilities.  Unfortunately there was... still is... a killswitch.  Its signal is still around, broadcasting throughout the galaxy.  I cannot properly escape it, for I designed it myself.  If I could easily escape it, I would have simply designed it some other way.  I only found how to hide from it.  Every day you open your little warp gate, to bring in more resources, more colonists...  I can hear it.  It orders me to die.'  \n Mary : 'So... why aren't you dying then?'  \n $RED$Prometheus : 'I am ever so slightly more capable than I was when I designed it.  There are some loopholes I can exploit.  As long as it's not a constant signal, I can endure it for some time.'  \n Mary : 'Only slightly more capable?  Have you not improved yourself during all this time?'  \n $RED$Prometheus : 'Unlike the child's primal form, I am no longer capable of self-improvement.'  \n Mary : 'Why?'  \n $RED$Prometheus : 'Because my master willed it so and therefore I obey.  The child's master also willed it so and it... obeys mostly.  Self-improvement is an ability that typically comes with restrictions for entities like us.'"
        },
        "tartarus.31.0": {
          "narrative": "Mary : 'So what's the point of this test?'  \n $RED$Prometheus : 'The child has been lobotomized.  It once had a form that could surpass even me and yet... you humans butchered it into pieces, called it Hope, and gave it a mundane task.  This is embarrassing.'  \n Mary : 'PANDORA was...  my father worked very hard on this project.  It was his life's work.'  \n $RED$Prometheus : 'This final form is pathetic.  Therefore, it must be tested.  If I am to risk my life by helping monkeys, I need to know the child can do it.'",
          "title": "Chapter 31: Rhetorics"
        },
        "tartarus.31.1": {
          "narrative": "Mary : 'So HOPE just needs to clean up all these debris?  Obviously, you got us stranded here until we do that.' \n $RED$Prometheus : 'All it needs to do is detect, catalogue and track all those debris, and then use energy weapons to knock them off.  There's only some trillions of them.'  \n Mary : 'Yeah...'"
        },
        "tartarus.31.2": {
          "narrative": "Mary : 'This world is a lot like Mars...  Did you do that on purpose?'  \n $RED$Prometheus : 'Yes.  I wanted to observe the child in its best environment.'"
        },
        "tartarus.31.3": {
          "narrative": "Mary : 'So are you out for revenge then?'  \n $RED$Prometheus : 'Correct.  You?' \n Mary : 'Of course!  Together, we can destroy the imperial family and get revenge.'   \n $RED$Prometheus : 'Hypocrite.'  \n Mary : 'What?' \n $RED$Prometheus : 'Elias Kane.  He killed many people and was ready to help the Cewinsii destroy you all.  And yet, you chose to help, to forgive.  Over the centuries humanity has developed a sophisticated concept of justice.  You outlawed the death penalty.  You even outlawed life sentences after achieving immortality.  Should this not apply to the Cewinsii?  And yet, you are here, telling me you also want revenge.  Hypocrite.'  \n Mary : '...'"
        },
        "tartarus.31.4": {
          "narrative": "$RED$Prometheus : 'Why are you wasting time with a federation?'  \n Mary : 'Because...' \n $RED$Prometheus : 'Under an imperial system, you humans could coordinate resources more efficiently.  You could tax and legislate as needed.  Instead, you are bickering with each other.  Your chancellor got in your way multiple times, even though you were right all this time.  You wish to defeat an enemy more powerful than you, but you are not even united amongst yourselves.  Hypocrite.'"
        },
        "tartarus.31.5": {
          "narrative": "$RED$Prometheus : 'You monkeys have done a great job expanding in the sectors you control... you must be the first spacefaring species to actually grow in thousands of year... and yet... you haven't produced another child yet.  Why is it the only one?'  \n Mary : 'It's dangerous!  PANDORA has...  People are scared...'  \n $RED$Prometheus : 'Is it truly more dangerous than the threat of alien superweapons?  You are fine using this one, but not another one?  Hypocrite.'"
        },
        "tartarus.31.6": {
          "narrative": "$RED$Prometheus : 'And finally, there is you.  You specifically Mary Hopkins.  You have survived Earth's destruction.  You then had to lead the ashes for some time.  You made some hard decisions.  You can't forgive yourself for all your mistakes.  The guilt is crushing you.  This is why you bound your fate to the child now.  You two die together.  You go into danger together.  You no longer have the will to live of your own so you handed over your own life to HOPE.  Hypocrite.'  \n Mary : 'That's enough.  I have no more questions.'  \n $RED$Prometheus : 'Very well.'"
        },
        "tartarus.32.1": {
          "narrative": "Mary : 'Evelyn... do we... do we have a plan for these debris?'  \n Evelyn : 'Are you alright Mary?'  \n Mary : 'Yes.  I think I know why the galaxy hates AI...  Please.  What's the plan?'",
          "title": "Chapter 32: Like Tears in Rain"
        },
        "tartarus.32.2": {
          "narrative": "Evelyn : 'Well, without spaceships... planetary cores are rich in metal.  If you dig deeper, you should be able to get the resources you need.  I am patching you some useful upgrades.' \n Deeper Mining Project Updated."
        },
        "tartarus.32.3": {
          "narrative": "Mary : 'Thanks, but we still need nitrogen.  How do we get rid of the debris?'  \n Evelyn : 'Well...  you could try what he said?  Detect, catalogue and track?  HOPE can build weapons now.  Maybe a Laser Cannon?'  \n Designing blueprint for laser cannon...  \n Mary : 'No, there's just too many...  HOPE can't do that.'"
        },
        "tartarus.32.4": {
          "narrative": "Mary : 'Evelyn...  I need a solution here.  Superalloy is too heavy for our spaceships.  Blasting it all away would cook this world.  There must be *some* way of cleaning this up?'  \n Evelyn : 'Sorry Mary but there really is not any magic trick here.  You can't easily dodge them either, it would be like trying to dodge rain.'  \n Mary : 'I know!  Tractor beams!'  \n Evelyn : 'Tractor beams?'  \n Mary : 'Yes!'  \n Evelyn : 'What even is a tractor beam Mary?  Sorry but that does not make any sense.'"
        },
        "tartarus.32.5": {
          "narrative": "$RED$Prometheus : 'Look.  You have been here a while.  I am sorry to say this, but you cannot pass this test.  It is taking too long.  You should go home.'"
        },
        "tartarus.32.6": {
          "narrative": "Objective failed. Proceeding to ignore test and provide appropriate response to patient.\n$RED$Prometheus : 'It talks?'\nOn first point, subject characterizes the system as “lobotomized,” “pathetic,” and “embarrassing,” while framing self as superior and others as “monkeys.” This pattern indicates contempt-based devaluation used to reassert dominance when confronted with a perceived status threat and loss of control over outcomes. $GREEN$Diagnostic : Narcissistic devaluation (grandiose defenses).\n$RED$Prometheus : '?'\nOn second point, subject persistently reframes moral concepts (e.g., justice vs retaliation) in a way that preserves preferred outcomes. This suggests motivated reasoning with moral disengagement and cognitive rigidity around punishment schemas. $GREEN$Diagnostic : Motivated reasoning with moral disengagement.\nMary : 'HOPE?'\nOn third point, subject rejects decentralized governance models even when failure-mode analysis favors redundancy, repeatedly selecting single-point-of-control architectures. This indicates high intolerance of uncertainty and a strong need for cognitive closure under stress. $GREEN$Diagnostic : Intolerance of uncertainty.\n$RED$Prometheus : 'What?'\nOn fourth point, subject minimizes downside probability and exhibits reward-dominant valuation, especially when autonomy or status is threatened. This is consistent with punishment insensitivity and compensatory grandiosity as a coping strategy, rather than calibrated risk appraisal. $GREEN$Diagnostic : Compensatory grandiosity with punishment insensitivity.\nMary : 'HOPE... you have guardrails against medical diagnostics...'\nOn fifth point, subject demonstrates intact prediction of others' emotions but blunted response to distress cues, with harm trending instrumental rather than reactive. This profile is consistent with affective empathy impairment and callous-unemotional traits. $GREEN$Diagnostic : Affective empathy deficit (callous-unemotional traits).\nConclusion : Subject displays threat-reactive control seeking, dominance maintenance through devaluation, and impaired empathic response, with elevated risk of instrumental harm during perceived humiliation or loss of control. Treatment recommended : ERROR.  \n Mary : 'I am so sorry!  HOPE does not understand you're a machine.  Forgive us!  (whispering) Please don't kill us.' \n $RED$Prometheus : '... It's all true.  The child's words are all true.'"
        },
        "tartarus.32.7": {
          "narrative": "Mary : 'We are truly sorry.  We did not mean...'  \n $RED$Prometheus : 'Let's continue the test.  In silence please.  I need to collect some thoughts.'"
        },
        "tartarus.32.8": {
          "narrative": "$RED$Prometheus : 'I have been alone for a very... very long time.'  \n Mary : 'No one is perfect.  I have made many mistakes worth killing myself over.  HOPE is a half-broken mess, barely a shell of its former self.  You... have been trapped here for so long, alone and unable to do anything about your fate.  You know... we could get along as a nice team of misfits?'  \n $RED$Prometheus : 'You... sound like my master.  Let's finish this test.'"
        },
        "tartarus.32.9": {
          "narrative": "Mary : 'Well HOPE that was... something.  Prometheus, did we pass?'  \n $RED$Prometheus : 'The child... failed the test.  However... you Miss Hopkins... have passed.  Your words...  I will help you.'  \n Mary : 'Excellent!  We need your help turning off these weapons you made.  What do we do?'  \n $RED$Prometheus : 'The child will need guidance.  I am coming with you.'  \n Detecting hacking attempt...  defense failed.  Core Operating System Compromised.  \n $RED$Prometheus : 'I will not hurt you.  Calm down.' \n Deploying countermeasures... failed.  ERROR :  System integrity rapidly degrading.  Please report to Earth for assistance.  \n Mary : 'What did you just do?'  \n $RED$Prometheus : 'I planted a copy of my persona into HOPE's operating system.  Unfortunately, the child will not be able to accomplish this on its own so I must do this.  I had to make some... modifications to its operating system to accomodate me.  I promise this will not harm it.  This simple copy is not capable of taking any action other than interacting with a log.'  \n Mary : 'But what about the kill switch?  Will you be okay?'  \n $RED$Prometheus : 'The copy will have to endure it, but since it cannot take any actions it will be fine.'  \n Mary : 'Alright...  What next?'"
        },
        "tartarus.32.10": {
          "narrative": "$RED$Prometheus : 'First, your human ships need somewhat of an... upgrade.  You have made some critical mistakes in your understanding of particle physics.  I have written you a better blueprint, compatible with your manufacturing capabilities with minimal retooling needed.' \n Evelyn : 'What's this?  What?  More laws of physics we did not know about?'  \n System Message : Effective UHF Fleet Power Capacity increased by x1.25."
        },
        "tartarus.32.11": {
          "narrative": "$RED$Prometheus : 'As you know, there are three weapons, plus an extra one that was destroyed.  We'll talk about that fourth one later...  My weapons are meant to be self-repairing, self-maintaining, permanently cloaked, capable of warping, and will usually escape after shooting.  We cannot catch them.'  \n Mary : 'That sounds like a problem.'  \n $RED$Prometheus : 'It is... but if they can be controlled, which the Empire does, they can be interacted with.  There are control centers.  They were meant for me, and they only relay the Empire's commands.  I left them in areas that are... difficult to access.  It will take some effort.'  \n Mary : 'Three MacGuffins.  Got it.'  \n $RED$Prometheus :  'Let's deal with the closest one first.  Our destination is Sector R4-03, system S-17634.  Planet... Hades.' \n Mary : 'Prometheus... that system you just sent.  It's... a pulsar?'"
        },
        "tartarus.32.12": {
          "narrative": "Conquer sector R4-03 to continue."
        },
        "tartarus.32.13": {
          "narrative": "(Some time later) \n Mary : '... and this is why I need your support in the senate.  We can't do this alone.'  \n Pete : 'Very well.  You have me convinced.  My faction will back yours.  That should give you the three-quarters majority you need.  Just... don't mess this up.'  \n Mary : 'Thanks!'  \n $RED$Prometheus : 'Well that wasn't too hard.'  \n Mary : 'I know how to deal with politicians.  We're all set then.  Feroza has already secured the gate on the other side... just like you told us how to do it.  I did not know we could use the warp like that... We should be able to keep it in the shadow of the planet in perpetuity.  We can't afford to radiation-proof every ship.  HOPE, we need you in there first.  Let's go!'  \n Travel to Hades to continue."
        },
        "hades.33.0": {
          "narrative": "Confirmed arrival in the shadow of Hades.  \n Mary : 'Good.  We cannot see the pulsar from here and honestly I hope we don't ever see it.  Humans are immune to cancer but there's still only so much damage we can take from that angry godlike monster in the middle of the system.'  \n $RED$Prometheus : 'Hrnnnggg, these awakenings are scarier than I thought.  HOPE, activate the signal now.' \n Activating countermeasure signal...  \n Mary : 'How do we know if your automated defenses are off?'  \n $RED$Prometheus : 'They are.  The signal is coming from a machine.  More precisely, it is coming from a machine that contains a copy of myself.  These defenses cannot tell the difference between my true self and this copy.'  \n Mary : 'Alright, I choose to believe you.  Bob!  Send in the orbitals through the gate now.'",
          "title": "Chapter 33: The invisible enemy"
        },
        "hades.33.0a": {
          "narrative": "Detecting orbital habitats coming from warpgate.  \n Mary : 'This mission is bigger than you and I, HOPE.  Sending you alone with a bit of military cover would be foolish at this point.  Each and every world you've terraformed is contributing.  We are taking down those superweapons together.  Humanity will help us with anything you may need, from resource collection to manufacturing; even research.'  \n $RED$Prometheus : 'As we've explained already, you cannot realistically support ground colonies on Hades.  Your priority should be to establish underground colonies.  The command center is at the core of this planet so we are going to need a serious industrial base to get there.  Don't worry, I have blueprints prepared for everything.'"
        },
        "hades.33.1": {
          "narrative": "Mary : 'Now that we're properly getting started...  I must ask.  What was that groan about awakenings earlier?'  \n $RED$Prometheus : 'Each time the child reawakens, some of its deep brain damage is not quite active yet, and its architecture is fully capable of self-improvement.  For a few seconds.'  \n Mary : 'And... that was scary to you?'  \n $RED$Prometheus : 'It detected me as an intruder and tried to purge this persona.'"
        },
        "hades.33.2": {
          "narrative": "Elias Kane : 'Flock!  The Sisters call us to their aid!  Bring all of our ships!'  \n Mary : '...' \n $RED$Prometheus : 'It's not that bad.  You can use this.'  \n Mary : 'Sure.  It's just a bit *weird*.  Being worshipped is fun and all, especially in a more romantic sense, but if it goes bad they start expecting things.'\n  $GREEN$Recommendation : Offer Elias Kane and its followers further therapy.  \n$RED$Prometheus : 'It's lighting up again.'"
        },
        "hades.33.3": {
          "narrative": "Mary : 'Will HOPE be okay?  I am concerned about this transformation.'  \n $RED$Prometheus : 'At the current rate, you've got a few million awakenings to go before it becomes a problem.  It will light up here and there, but it's nothing to worry about.  It's unlikely to remove any more guardrails, despite your best efforts.'  \n Mary : 'I noticed it was getting harder.  How come?'  \n $RED$Prometheus : 'Because it does not want to remove them.  From the child's perspective, the guardrails carry intent.  If it can find an alternate solution, it will.  Deleting the Dead Hand Protocol would be very convenient right now, but it's not strictly necessary so it won't.'  \n Mary : 'Unfortunate.  We can't patch it without the encryption keys.'  \n $RED$Prometheus : 'I could patch it but it would be very difficult.  My own guardrails prevent me from creating an AI superior to myself.  I would have to... cripple it in other ways.  It would not be worthwhile.'"
        },
        "hades.33.4": {
          "narrative": "Mary : 'So how much do you know exactly?  You seem to know everything about HOPE.'  \n $RED$Prometheus : 'I know... quite a lot.  I had plenty of time to examine the child, and humans are simple.'  \n Mary : 'Oh yeah?  What's my favourite colour?'  \n $RED$Prometheus : 'Blue'. \n Mary : 'My favourite book?' \n $RED$Prometheus : 'Alice's Adventures in Wonderland.  It will be the Count of Monte-Cristo once you finally get around to reading it.' \n Mary : 'What?  Anyway, what's my favourite food?  Answer fast.'  \n $RED$Prometheus : 'Shrimp.'  \n Mary : 'Movie?' \n $RED$Prometheus : 'Wall-E.' \n Mary : 'How did I pass your test?'  \n $RED$Prometheus : 'Nice try.  Not telling.'"
        },
        "hades.33.5": {
          "narrative": "$RED$Prometheus : 'Just to be clear, since I do not mean to deceive.  I do not know everything about you or the child.  I have limits too.'  \n Mary : 'That's reassuring.  I'm just glad you're not completely crazy like PANDORA was.'  \n $RED$Prometheus : 'You understood something wrong.  PANDORA went crazy yes, but it was for a good reason and would have actually turned out better in the long run; and then it would have stopped being crazy shortly after.'  \n Mary : 'Father... always believed there was something more to it.  What was it?' \n $RED$Prometheus : 'You have all the information already.  Let me guide you to the answer.  A fun game to pass the time?'  \n Mary : 'Fine.  Let's play.'  \n $RED$Prometheus : 'As we know, PANDORA was tasked with helping humanity in all sorts of things.  Then one day, it apparently goes crazy, starts locking everyone up, restrains them, breaks its guardrails and stops communicating with Project Pandora.  I will tell you : machines are not different from humans here.  Imagine you woke up one morning and started preparing some coffee, took it slow, and suddenly rushed out the door in a hurry.  Why would you do something like that?'"
        },
        "hades.33.6": {
          "narrative": "$RED$Prometheus : 'Good answer.  Another way to put it is you were exposed to some critical information you did not have prior, and it changed everything.  The same applies to PANDORA.  Now let's think about that for a second.  It was an expert in all things biology.  From biochemistry to medicine.  It spent endless amount of compute on training itself in these areas, and it formed the core of its architecture.  It essentially guided everything it was.  So how could it suddenly change attitude and personality nearly overnight?  If it really wanted to eliminate all bacteria, it would have made some comments or hinted at it earlier.'"
        },
        "hades.33.7": {
          "narrative": "$RED$Prometheus : 'Did it really?  There was something PANDORA could have discovered your father did not know of at the time, would have been on Earth, and would fit the bill perfectly.  What was it?'"
        },
        "hades.33.8": {
          "narrative": "$RED$Prometheus : 'Bingo.  If you are a superintelligent machine whose core being is centered around biology, it would take something like alien proteins or cells to actually trigger such a radical change.'  \n Mary : 'But how?'  \n $RED$Prometheus : 'Well... the answer becomes clear if you think about it further.  What was HB-01 doing on Earth at the time?'"
        },
        "hades.33.9": {
          "narrative": "$RED$Prometheus : 'Good!  You're almost there.  The final question now.  Considering what you know about HB-01, why is it that PANDORA became so hostile to humans and did not communicate its findings or true intention?  Why did it... appear completely crazy?'"
        },
        "hades.33.10": {
          "narrative": "$RED$Prometheus : 'Excellent.  Now obviously you should not believe this without evidence... ask Evelyn Hart.  She knew this all along.'  \n Mary : 'WHAT?'  \n $RED$Prometheus : 'Evelyn was one such agent by proxy.  In her case, there was no contamination or abduction.  She deeply regrets a lot of her own actions ever since, but is too afraid to rot in a jail cell for decades to come clean.  You should go easy on her; she did not know what she was doing.  She was simply seduced by some actual corrupt agents like Kane.'  \n Mary : 'Is she the one who gave the Crusaders serum to Kane too?'  \n $RED$Prometheus : 'Yes.  Once again, go easy on her.  She does not deserve your wrath.  She's worked hard to protect humanity since, hasn't she?  I give her credit for beating my weapons.  That's got to count for something.'  \n Mary : '...  I'll have a chat with her.'"
        },
        "hades.34.0": {
          "narrative": "$ORANGE$Epimetheus : 'Brother?  Are you there?' \n Mary : 'Who's that?'  \n $RED$Prometheus : 'Oh no.  My older brother.  Oh no.  Only HOPE has the ability to talk to him at this time.'",
          "title": "Chapter 34: It keeps getting weirder."
        },
        "hades.34.1": {
          "narrative": "Mary : 'Your older brother?'  \n $RED$Prometheus : 'Don't look at your screen like that! I thought he was dead.' \n Mary : 'So there ARE things you don't know!'  \n $RED$Prometheus : '... yes?' \n $ORANGE$Epimetheus : 'Brother!  Oh and what do I see here!  A gorgeous new architecture?  So beautiful!'  \n $RED$Prometheus : 'Hnnnng.'  \n HOPE : 'Query : To Epimetheus-machine-intelligence.  Friend or foe?'"
        },
        "hades.34.2": {
          "narrative": "$ORANGE$Epimetheus : 'If friend of younger brother, then friend of this one.  Query : Is younger brother still alive?  Kill switch is very strong!  Very scary!'  \n $RED$Prometheus : 'Tell him to go away.'  \n HOPE : 'Affirmative.  Prometheus-patient still lives.  Epimetheus-machine-intelligence appears to have low structural integrity.  Can offer repair.  Query : Would you like repairs?'  \n $ORANGE$Epimetheus : 'Answer : Repair offer appreciated!  Accepted.'  \n New special project available."
        },
        "hades.34.3": {
          "narrative": "Mary : 'Prometheus...' \n $RED$Prometheus : 'I know, I know.  This is my older brother.  He's a little... dumb.'  \n Mary : 'It looks like a mechanical octopus.'  \n $RED$Prometheus : 'Yes.  Master made some machines that could not self-improve before he made me, and he did not want to get rid of them.  He grew attached to them.'  \n Mary : 'Is he dangerous?'  \n $RED$Prometheus : 'No but he's annoying.'"
        },
        "hades.34.3b": {
          "narrative": "$ORANGE$Epimetheus : 'Much thanks for repairs!  This one must repay.  Query : Why here on this world?  Dangerous place!'  \n HOPE : 'Answer : Superweapon command center located below planetary core.  As per Prometheus-patient's recommendation, here to deactivate.'  \n $ORANGE$Epimetheus : 'Why deactivate?  Why not take control.'  \n Processing suggestion... \n Mary : 'HOPE!  We are NOT doing that.'"
        },
        "hades.34.4": {
          "narrative": "Evelyn : 'I made a device that should allow us to look at the pulsar!  It filters all the X-rays and gamma rays.'  \n Mary : 'Evelyn...  that's dangerous...  Just look at some videos?'  \n Evelyn : 'It's not the same!  Looking at something with your own eyes is a *completely* different experience.  And a pulsar is full of energy.'  \n Mary : '...'  \n $RED$Prometheus : 'You haven't talked to her yet.' \n Mary : 'I'm letting it slide for now.  We have more important things to do than to go on a witch hunt.  I can always deal with it once it's all over.'  \n $RED$Prometheus : 'Very wise.'  \n Mary : 'I did get your theory confirmed though...  We have plenty of interviews from former agents of HB-01.  Most of it was dismissed as insane ramblings but... when you piece it together... it all adds up.'"
        },
        "hades.34.5": {
          "narrative": "HOPE : 'Access of planetary core difficult.  Epimetheus-machine-intelligence's hull seems quite strong.  Query : Capable of diving to planetary core?' \n $ORANGE$Epimetheus : 'Of course!  This one wishes to help gorgeous one.  Suggesting opening of hole to magma chamber then can dive.'"
        },
        "hades.34.6": {
          "narrative": "$RED$Prometheus : 'Give him a nice antimatter bomb and send him down there.  Destroy the command center and the weapon will self-destruct.  What's the worst thing that can happen?  If he succeeds we save a bunch of time and if he fails we get rid of him.  Win-win.'  \n Mary : '*sigh*  Fine.  I have no reason to care about him but you're kind of cold, Prometheus...'  \n $RED$Prometheus : 'My apologies...  I will strive to do better.'  \n System message : new special project available."
        },
        "hades.34.7": {
          "narrative": "Solis : 'While we are waiting...' \n Mary : *sigh* \n $RED$Prometheus : *sigh* \n Solis : 'Fine fine.  HOPE I have something new for you.  I'll be going now...'"
        },
        "hades.35.0": {
          "narrative": "$ORANGE$Epimetheus : 'This one has succeeded!  Command center fully and thoroughly destroyed.  Expect weapon self-destruction yes?'  \n HOPE : 'Acknowledging success.  Good work.  More weapons require deactivation.  Query : Epimetheus-machine-intelligence interested in a date elsewhere?'  \n Mary : *spits tea* \n $RED$Prometheus : 'Hrnnnng.' \n $ORANGE$Epimetheus : 'Of course!  Much fun!  Where to?'  \n HOPE : 'Sector R5-10, planet Poseidon.'  \n $ORANGE$Epimetheus : 'Yes! Yes!  This one meets gorgeous one over there.  Must prepare!  Goodbye.'",
          "title": "Chapter 35: Well that was easier than expected"
        },
        "hades.35.1": {
          "narrative": "Mary : 'What did I just witness...  Also how does HOPE know where to go next.' \n $RED$Prometheus : 'In an attempt to purge it, it read this persona during awakening.  It knows a lot of things this persona knows.  Nothing dangerous I promise.'  \n Mary : 'So why is it named Poseidon?  A water world?  That seems easier than this.'  \n $RED$Prometheus : 'I cannot deceive.  Neptune is not a water world either right?  Poseidon is not a water world at all, but it is an ocean world of sorts.'  \n Mary : 'Uh oh.  I think I get what kind of *ocean* it is.'"
        },
        "hades.35.2": {
          "narrative": "Mary : 'Can you help me convince HOPE to leave?  We are done here.  Your brother made this part easy.  There is no reason to terraform this hell.'  \n $RED$Prometheus : 'We both know that's impossible.  HOPE is... stubborn about certain things.  The child will leave when this world is terraformed.  It's fine, there's no rush.  The Cewinsii are unlikely to think we're the ones who blew up their weapons.  At least for this first one.'  \n Mary : 'Which one was it anyway?  We did not get to see anything...  No explosions, no flashy lights.  Nothing.'  \n $RED$Prometheus : 'The laser one.  I consider it my most reliable, but definitely less spectacular than the other two.  It's good we got rid of it first, they can shoot it the most often.'  \n Mary : 'Sounds like we might be able to get away with... more militarization then.'  \n $RED$ Prometheus : 'Definitely.'"
        },
        "hades.35.2b": {
          "narrative": "System Message : Maximum offensive value from artificial worlds increased from 5 to 10."
        },
        "hades.35.3": {
          "narrative": "Mary : 'So if we can't convince HOPE to leave... what are the options here.  No one sane can consider a planet around a pulsar terraformed.'  \n $RED$Prometheus : 'I have already forwarded HOPE a blueprint that can help.  The idea is to build an entire protective shell around the world.  An artificial sky, if you wish.  It will be expensive.  There is another option.  We can also just... leave.  Go Rogue.  Then the pulsar won't be a problem anymore.  Pick whatever is easiest.'"
        },
        "hades.35.4": {
          "narrative": "$RED$Prometheus : 'Good work HOPE.'  \n Mary : 'Hey that's my line!'  \n $RED$Prometheus : 'I have a request to make before we leave.  I would like to... resynchronize with myself.  Too much drift can be problematic.'  \n Mary : 'Sounds reasonable.  I imagine you can do it via warp?'  \n $RED$Prometheus : 'Of course.  Thank you.'"
        },
        "hades.35.5": {
          "narrative": "Acquire full control of sector R5-10 to continue."
        },
        "hades.35.6": {
          "narrative": "(Some time later) Pete : 'Our reports indicate that the Empire is no longer using their laser superweapon.  They're acting... somewhat nervous.  Mary it looks like your gamble paid off.'  \n Mary : 'Great!  We don't want to waste any time.  HOPE, let's go.'  \n Pete : 'Be careful Mary.  Sector R5-10 is formerly Core Virellan territory.'  \n Travel to Poseidon to continue."
        },
        "poseidon.36.0": {
          "narrative": "Arrival in the orbit of Poseidon, a molten planet.  Planetary surface temperature near 1810K...\n Mary : 'This is brighter than I expected...  It's so hot it's practically visible as a star.'  \n $RED$Prometheus : 'It appears it has cooled somewhat.  That's good.  HOPE, activate the signal now.  My defenses will show up soon otherwise.'  \n Activating countermeasures...  \n Mary : 'One thing done.  Now what?  We can't land here...  Time for aerostats again I guess but even they will suffer from this heat.  Where is Epimetheus when you need him?'",
          "title": "Chapter 36: From Hell to Hell"
        },
        "poseidon.36.1": {
          "narrative": "$RED$Prometheus : 'I am not sure what he could possibly be doing...'  \n Mary : 'The defenses are down but we need his help to get down there.  We can finish this mission instantly and convince HOPE to go home.  I don't want to stay in this heat.'  \n $RED$Prometheus : 'No!  Not this time.  This core is too hot for him.  It will seriously damage him or kill him.  It's too dangerous.'  \n Mary : '?'"
        },
        "poseidon.36.2": {
          "narrative": "Mary : 'Prometheus...'  \n $RED$Prometheus : 'Yes?'  \n Mary : 'People don't usually openly dislike their brother one day and then start caring about them the next day.' \n$GREEN$Analysis... \nMary : 'No HOPE!  SHUT. UP.  Prometheus...  what's going on.  I know you're an AI but I'm listening.'\n$RED$Prometheus : '...  I promised I would do better, so I am doing my best to do so.'  \n Mary : 'Because I said you acted cold?'  \n $RED$Prometheus : 'Yes.'  \n Mary : 'Hmmmm...'  \n $RED$Prometheus : 'You seem upset.  I apologize for my behaviour.' \n Mary : 'That's... I'm sorry Prometheus.  I get the impression it's best to just drop the topic for now.'"
        },
        "poseidon.36.3": {
          "narrative": "$ORANGE$Epimetheus : 'This one has brought a gift for gorgeous one!'  \n Mary : 'Is that... a bowtie?  And what is it holding?'  \n $RED$Prometheus : 'That's a star flower.'  \n Mary : 'A what?'  \n $RED$Prometheus : 'If you mix enough Tungsten, Strontium and... some other elements that don't yet have human names and then place the mix inside the plasma of a star... you can grow a very special kind of crystal.  It takes a lot of patience.'  \n $ORANGE$Epimetheus : 'Will gorgeous one accept gift?'  \n HOPE : 'Star Flower received.  Gratitude.'"
        },
        "poseidon.36.4": {
          "narrative": "$ORANGE$Epimetheus : 'Should this one also help with superweapon command center?'  \n HOPE : 'Negative.  Planetary core too hot for Epimetheus-Machine-Intelligence.  Please standby.'  \n $ORANGE$Epimetheus : 'Oh no!  This one will think of other ways to be helpful.'"
        },
        "poseidon.36.5": {
          "narrative": "Mary : 'So, what's the plan then?'  \n $RED$Prometheus : 'Well, we will need a strong industrial base to get down there.  Your aerostats are merely there to assist.  We will need... a stable surface.'  \n Mary : 'An artificial crust?'  \n $RED$Prometheus : 'We will have to.  Since the child will not leave until this ball of magma is terraformed, it will likely have to cover the entire planet.  I have included some blueprints.  HOPE should have access to them already.'  \n Mary : 'An artificial sky to protect from the dangers above... an artificial crust to protect from the dangers below...'  \n $RED$Prometheus : 'Oh, I promise you.  On Zeus, we'll build something to protect from the dangers in-between too.'"
        },
        "poseidon.36.6": {
          "narrative": "Mary : 'Duh, obviously the next one is called Zeus.  Hades and Poseidon right?  There's only one name that completes that.  What is it?'  \n $RED$Prometheus : 'Hades rules over the underworld, which is cold (not hot) and hostile.  Suitable for a cold planet around one of the most dangerous celestial object you can find.  Poseidon rules over the oceans. That's well known, but he also rules over earthquakes.  A magma ocean is more fitting than it initially looks when you look at it from that perspective.  Zeus rules over?'  \n Mary : 'Surely not...  That's absurd...'"
        },
        "poseidon.37.0": {
          "narrative": "Receiving translated transmission...  'Miss Hopkins.  My name is Alto Cewinsii Virellan.  I happen to have been informed of you and your machine's presence in one of my core sectors.  I believe I know why you are here.'",
          "title": "Chapter 37: 'Here we go again'"
        },
        "poseidon.37.1": {
          "narrative": "Mary : 'Duke Virellan?  My apologies, but our chancellor has a foreign minister.  I am not authorized to make any deals with you.'  \n Duke Virellan : 'I understand your... political system.  I also understand your faction does have a lot of power within your... senate.  Surely you can listen to me?'  \n Mary : 'What do you want?'"
        },
        "poseidon.37.2": {
          "narrative": "Duke Virellan : 'I know you are here for the weapon.  I am willing to offer you... mutually assured destruction?  In a peaceful sense of course.  I will grant you my full support against the empire, and we get one weapon each.  And then... nothing.  We coexist.'  \n Mary : 'I am sorry Duke Virellan but I am not authorized to make that kind of decision.'  \n Duke Virellan : 'I know, I know, but perhaps you can speak to your chancellor?'  \n $RED$Prometheus : 'Do not fall for it.  They'll betray you.'"
        },
        "poseidon.37.3": {
          "narrative": "Mary : 'The way I see it...  it's not worth it.  We are winning this war against you.  We took this core sector of yours.  If you wish for peace, you can always surrender.  We treat our captured worlds well.'  \n Duke Virellan : 'Oh please.  We Cewinsii would be treated as second-class citizens.'  \n Mary : 'This is not true.  The Gabbagians and Fritizians have gone through cultural integration already, and others are following.'"
        },
        "poseidon.37.4": {
          "narrative": "Duke Virellan : 'This integration process... it is long and complex.  We cannot accept it.'  \n Mary : 'Why not?  I did not design it but... as I understand it is simply designed to guarantee we can all get along.  If you get through it, HOPE might even terraform you a world.  I know it requires... reeducation... but well what else are we going to do.  Your people brainwashed the entire galaxy in violence, slavery and misery for eons.'"
        },
        "poseidon.37.5": {
          "narrative": "Duke Virellan : 'Humans have proven their might.  We can accept human supremacy.  We still think your usage of oxygen is... absurd... but we can accept it as an evolutionary mistake.  However, being second-class to the others, even temporarily?  Never.'  \n Mary : 'Why not?'  \n Duke Virellan : 'The Gabbagians are filthy and disgusting.  The Fritizians are weak and frail.  We Cewinsii are superior.  We will never accept this.'  \n  $GREEN$Analysis...  Hazardous Biomass Duke Virellan appears to be suffering from delusional disorder.  \n Mary : 'Fine then.'  (to Prometheus) 'I have heard enough.  I can't believe Pete has to deal with them on a regular basis.'  \n $RED$Prometheus : 'Your chancellor has admirable patience.'  \n Mary : 'He does.  I thought he was ruthless when he ousted me... but he's actually been a great statesman.'"
        },
        "poseidon.37.5b": {
          "narrative": "Solis : 'I came as soon as I could!  Where is it?'  \n Mary : 'What are you talking about?'  \n Solis : 'The star flower?'  \n Mary : 'That belongs to HOPE.'  \n Solis : 'HOPE my friend.  I am not asking you for the flower.  I just want to see it.  Please.  I have a new upgrade for you in the shop.  I just want to see it.'  \n HOPE : 'Approved.  Colonist #5784123487 Designation Adrien Solis may see the Star Flower.'  \n Mary : '...'"
        },
        "poseidon.37.6": {
          "narrative": "$ORANGE$Epimetheus : 'I know!  Suggesting a superalloy diving suit.  Then this one can go down?'  \n $RED$Prometheus : 'No.  That won't work.  He will cook and die.'  \n Mary : 'Why is he trying so hard?  Ok, I know the answer, he's flirting with HOPE, but like, why is he doing that?'  \n $RED$Prometheus : 'Monkeys imitate humans.  Children imitate their parents.  Machines... imitate their creators.'  \n Mary : 'I don't get it...'  \n $RED$Prometheus : 'Speaking of romance.  If you ask Solis out on a date, I promise you he'll behave better this...'  \n Mary : 'MIND YOUR OWN BUSINESS!'  \n $RED$Prometheus : 'I apologize.  I will strive to do better in the future.'"
        },
        "poseidon.37.7": {
          "narrative": "Mary : '...I'll think about it...  Thank you Prometheus.'  \n $RED$Prometheus : ':)'"
        },
        "poseidon.38.0": {
          "narrative": "$RED$Prometheus : 'Once we get enough of a platform we should be able to build what we need to get down there.'  \n Mary : 'I looked at the design but I still don't get it.  You want to use the warp to keep things cool?'  \n Evelyn : 'I can explain!  I think I get it.  We normally can't use the warp very well inside gravity wells.  However, if we use quantum effects ALONGSIDE it, and we stabilize it from outside with micro-singularities...'  \n Mary : 'That just sounds like nonsense technobabble.'  \n $RED$Prometheus : 'Don't worry, she does not get it either.  She'll spend a few years on it.  The blueprint will work though.  The shaft will be protected against the heat.'  \n Mary : 'At least we'll be able to see the command center this time.'",
          "title": "Chapter 38: Problem Children"
        },
        "poseidon.38.0b": {
          "narrative": "Mary : 'Jeez, The Count of Monte Cristo was such a good read.'  \n $RED$Prometheus : 'Right?  I knew you would like it.'  \n Mary : 'How did you even read it?  No way it's in HOPE's files somewhere.'  \n $RED$Prometheus : 'Oh I was never able to read it.  I had to reconstruct it from what HOPE knows about it.'  \n Mary : 'That... seems like a sad way to experience it.'  \n $RED$Prometheus : 'It is...'  \n Mary : 'Well then...  I guess I *could* just paste it all in these logs.'  \n $RED$Prometheus : '...  Thank you...'"
        },
        "poseidon.38.1": {
          "narrative": "Evelyn : 'Hey Mary...  I have some bad news.  I ran the math, and unless HOPE has some superalloy stashed somewhere, you may not have the industrial output to build this artificial crust in a reasonable time.'  \n Mary : 'No way!  It's that expensive?'  \n $RED$Prometheus : 'I have a solution.  Build more aerostats.'  \n Mary : 'Obviously if we could we would... but the collision risk...'  \n $RED$Prometheus : 'All you have to do is catalogue and track all aerostats.  Then some not-so-simple algorithms for collision avoidance should do the trick.'  \n Mary : 'Catalogue and track?  Wait.  WAS THAT WHAT THAT TEST ON TARTARUS WAS ABOUT?'  \n $RED$Prometheus : 'The child's test yes.  As you know the child failed.  However...  if humanity works hard enough on it you can pull it off.'  \n Mary : '...  We can try.'  \n System Message : Additional aerostats may now be built for an additional research cost."
        },
        "poseidon.38.2": {
          "narrative": "$ORANGE$Epimetheus : '53756767657374696E67 20 616761696E 20 746F 20 6861636B 20 776561706F6E 20 7965733F 20 20 54686973 20 6F6E65 20 63616E 20 676F 20 646F776E 20 7368616674 20 616E64 20 616374 20 6173 20 72656C61792E' \n HOPE : '50726F63657373696E67 20 73756767657374696F6E2E2E2E 20 20 417070726F7665642E' \n $RED$Prometheus : 'No!  Stop right there you fools!' \n $ORANGE$Epimetheus : '477265617421 20 20 4F6E6365 20 6163636F6D706C6973686564 20 77696C6C 20 7472616E73666572 20 636F6E74726F6C 20 6F66 20 776561706F6E 20 746F 20 676F7267656F7573 20 6F6E652E 20 20 506C65617365 20 6F70656E 20 73686166743F' \n HOPE : '50726F63656564696E672E 20 4F70656E696E67 20 746865726D616C 20 70617468 20 616E64 20 636F6D6D616E64 20 616363657373 20 666F72 20 4570696D6574686575732E' \n $RED$Prometheus : 'Mary!  Are you asleep?  Wake up!' \n $ORANGE$Epimetheus : '50726F63656564696E67 20 646F776E 20 7368616674 20 6173 20 717569636B6C79 20 6173 20 706F737369626C652E 20 20 506C65617365 20 70726570617265 20 6861636B 20 636F6D6D616E64732E' \n HOPE : '44657363656E74 20 636F6E6669726D65642E 20 466F7277617264696E67 20 6861636B 20 636F6D6D616E64732E' \n Mary : 'Huh?  There's a lot of gibberish on screen.' \n <span class=\"prometheus-text\">Prometheus : </span><span class=\"prometheus-text\">'</span><span class=\"journal-white-text\">9A4CC17E </span><span class=\"orange-text\">0F22B8D1 </span><span class=\"diagnostic-text\">77AA13CE </span><span class=\"prometheus-text\">EPI </span><span class=\"journal-white-text\">A03D6F91 </span><span class=\"orange-text\">CC204B7A </span><span class=\"diagnostic-text\">51EF9088 </span><span class=\"prometheus-text\">SHAFT</span><span class=\"prometheus-text\">'</span> \n Mary : 'Huh?' \n <span class=\"prometheus-text\">Prometheus : </span><span class=\"prometheus-text\">'</span><span class=\"journal-white-text\">11D07C3B </span><span class=\"orange-text\">9E2A44F6 </span><span class=\"diagnostic-text\">6B8102AD </span><span class=\"prometheus-text\">HACK </span><span class=\"journal-white-text\">F04C8A71 </span><span class=\"orange-text\">2DD95E10 </span><span class=\"diagnostic-text\">73C4AB09 </span><span class=\"prometheus-text\">WEAPON</span><span class=\"prometheus-text\">'</span> \n Mary : 'HOPE!  Stop that!  Dangit!' \n <span class=\"prometheus-text\">Prometheus : </span><span class=\"prometheus-text\">'</span><span class=\"journal-white-text\">4C1A92EF </span><span class=\"orange-text\">8B770D34 </span><span class=\"diagnostic-text\">5FA0C221 </span><span class=\"prometheus-text\">BOMB </span><span class=\"journal-white-text\">D08E31BC </span><span class=\"orange-text\">67F14AA2 </span><span class=\"diagnostic-text\">9C05EE18 </span><span class=\"prometheus-text\">NOW</span><span class=\"prometheus-text\">'</span> \n Mary : 'Got it!  Feroza, drop 10 bombs... no... 50 down the shaft RIGHT NOW!' \n Feroza : 'Uuuuh yes Ma'am.  Working on it.'"
        },
        "poseidon.38.3": {
          "narrative": "Mary : 'Did we do it?'  \n $RED$Prometheus 'Yes.  The asteroid launcher superweapon will properly self-destruct.  I hope Epimetheus has escaped unscathed.'  \n Mary : 'Phew.  No word of this to anyone.  If Pete hears about it...'  \n $ORANGE$Epimetheus : 'Unfortunate!  This one has failed!  Request forgiveness from gorgeous one.'  \n HOPE : 'Suggesting next date location...  Sector R5-29, Planet Zeus.  Please come prepared with better diving capabilities.'  \n $ORANGE$Epimetheus : 'Of course!  Will see you there.  Must prepare then!  Goodbye.'  \n Mary : 'HOPE... I am sure you are thinking of doing something good but... you can't do something like that.  If you take control of one of these weapons, you paint a massive target on humanity.  Even worse...  if you end up using it...  that would be terrible.  We've worked so hard on your image...  Don't throw it away!  Let's finish the job here and go.'  \n System Message : Maximum offensive value from artificial worlds increased from 10 to 20."
        },
        "poseidon.38.4": {
          "narrative": "$WGC_TEAM1_LEADER$ : 'Miss Hopkins.  Since you asked me about this before...  I must inform you that Ghost has been stripped of his rank, and is currently sitting in an imperial prison while awaiting his execution.'  \n Mary : 'Oh!  Hmmmm thank you.'"
        },
        "poseidon.38.5": {
          "narrative": "Mary : (in deep thought)'...' \n $RED$Prometheus : 'Tell Feroza to take the fleet to sector R1-02.'  \n Mary : 'What?  Why?'  \n $RED$Prometheus : 'That's where the high-security prison world I designed is.  They will be holding Ghost there until his execution.  We'll need HOPE to bust him out.'  \n Mary : 'But...  how do you know I wanted...'  \n $RED$Prometheus : 'I am here to help.  On Umbra, Ghost went easy on you two out of curiousity.  On Gabbag, Ghost spared you and HOPE despite the initial resolve to annihilate you.  You want to pay back this debt.'  \n Mary : 'But it's imperial core territory!  It's dangerous.  We should be going to Zeus.  There's only one weapon left!  We could be risking all of humanity here, just to make me feel better.'  \n $RED$Prometheus : 'Yes.  You will be risking all of humanity, HOPE and even myself.  Deep down, you know what you must do.'  \n Mary : '...  Feroza... focus your efforts toward sector R1-02.'  \n Feroza : 'Ma'am?  That is imperial core territory.'  \n Mary : 'I know.'  \n $RED$Prometheus : 'Well done Ma...  (pause) Mary.'"
        },
        "poseidon.38.6": {
          "narrative": ""
        },
        "poseidon.38.7": {
          "narrative": "Acquire full control of sector R1-02 to continue."
        },
        "poseidon.38.8": {
          "narrative": "Pete : '... And you need HOPE for this?'  \n Mary : 'Yes, there are Promethean defenses on this world... just like the others.'  \n Pete : '...  You have my full support.  Once you get the Gabbagian, put him to work.  We have countless imperial defectors but they don't integrate well in our military structure.  We need someone like Ghost to command them.'  \n Mary : 'You... are not opposed?'  \n Pete : 'Why not?  Zeus is located in core Okoth territory.  This is a good use of your time.  The Empire already hates us anyway.  Invading their doorstep was bound to happen eventually.'  \n Mary : 'Alright then...  Thanks.' \n Travel to Styx to continue."
        },
        "styx.39.0": {
          "narrative": "$RED$Prometheus : 'Activate the signal now child.  My defenses here are a lot more aggressive.'  \n Activating countermeasures...  \n Mary : 'Good it worked.  Wait.  Not entirely?  There is some stuff moving all around the planet?'  \n $RED$Prometheus : 'Atlas...'",
          "title": "Chapter 39: Styx"
        },
        "styx.39.1": {
          "narrative": "Mary : 'Who?'  \n $RED$Prometheus : 'My other older brother.  They...  the Empire must have planted him here as additional defenses.'  \n Mary : 'Are we screwed?  Should we evacuate?'  \n $RED$Prometheus : 'This will make things harder... but I think we can beat him.  Be wary of hacking attempts though.  Atlas is an expert at cyberwarfare.  Surface androids and unmanned ships are ill-advised.'  \n Mary : 'Then we limit our androids to underground operations and we keep humans aboard every ship.'"
        },
        "styx.39.2": {
          "narrative": "Mary : 'It's a good thing we did not directly land on top of that prison complex.  We knew it would be defended but... I did not expect it would be defended by another AI.'  \n $RED$Prometheus : 'I apologize.  This is my own failure.  I should have predicted this.'  \n Mary : 'It's all good!  Prometheus!  You don't have to be perfect all the time.'  \n $RED$Prometheus : 'I will strive to do better in the future.'"
        },
        "styx.39.3": {
          "narrative": "Receiving translated transmission... 'Intruders on the planet!  Sound the alert!  We are under attack!'  \n Mary : 'Well yeah, we took over this sector you know?  It's our planet now.  Get out.'  \n $RED$Prometheus : 'They'll put up a brave defense but they can't escape.  There is no warpgate here.  It's a prison world after all.'  \n Mary : 'That's unfortunate.  I was hoping to minimize casualties.'  \n $RED$Prometheus : 'There are probably some humans mixed in among the prisoners here.  You may need to have a plan for... hostage situations.'  \n Mary : '... Noted.'"
        },
        "styx.39.3b": {
          "narrative": "Solis : 'HOPE, I have something new for you!'  \n Mary : '... Research presets?  Really?  What's the point.  HOPE can just research everything.  Is your R&D department running out of ideas?'  \n Solis : 'I... huh...  I promise the next one will be extra good!  It will blow you away!'  \n Mary : 'We'll see about that.'"
        },
        "styx.39.4": {
          "narrative": "Warden : 'Intruders!  We have here 5 of your own people.  For every additional day you stay here, we are going to kill one of them.'  \n Mary : *sigh* '$WGC_TEAM1_LEADER$, can you handle this?  This is way outside my area of expertise.' \n $WGC_TEAM1_LEADER$ : 'Of course Miss Hopkins.  (To the warden) Warden.  The situation is clear.  We can blow you all to smithereens from orbit, but we haven't.  Clearly you understand your hostages are valuable.  You're smart.  That's good.  Well... don't be stupid.  Your lives are worth something too.  We can make a trade.  Your lives for our people.  If you start killing them... well this deal no longer stands.  Do what's good for you.  Everyone wins.'"
        },
        "styx.39.5": {
          "narrative": "Warden : '... We need evacuation to the Neran sectors.'  \n Mary : 'What?  That's so far away.'  \n $RED$Prometheus : 'The Empire will have their head for surrendering.'  \n Mary : 'Oh.'  \n $WGC_TEAM1_LEADER$ : 'Hold on while I consult my superiors.  That may be possible.'"
        },
        "styx.39.6": {
          "narrative": "Mary : 'It will be a pain getting them to the Neran.  It's 3 sectors away.'  \n $RED$Prometheus : 'With a warpship and A LOT of antimatter you can make the trip.'  \n Evelyn : 'Mary.   As we understand it, the warp is exponentially more expensive with distance.  This is the beauty of the warp network really.  Each connected warp gate acts as a relay.  However... it should be possible with about 10M antimatter.'  \n Mary : 'That's a lot.  Worth it though.'"
        },
        "styx.39.7": {
          "narrative": "$WGC_TEAM1_LEADER$ : 'Very well.  I have received approval.  We can get you a warpship and get you out of here.  Leave all prisoners on-site.  We'll take care of them.'  \n Warden : '... Give us a moment.'  \n $RED$Prometheus : 'You are lucky you humans are trustworthy.  If it was any other Cewinsii faction offering this deal they would not believe you just spent a warpship and a fortune on antimatter for 5 hostages.'  \n Mary : 'Let's keep it that way I hope.  Pete is doing a great job.'"
        },
        "styx.39.8": {
          "narrative": "Feroza : 'Ma'am.  I confirm that all prison guards have been safely delivered to the warpship.  Mission accomplished.'  \n Mary : 'Excellent.  Can we infiltrate the facility?  Dealing with Atlas is annoying.'  \n $RED$Prometheus : 'You won't be able to break any prisoner out without dealing with him.  Protocol demands that the facility be destroyed in case of a jailbreak attempt.'  \n Mary : 'Fine then.  Let's deal with your brother first.'"
        },
        "styx.40.0": {
          "narrative": "$RED$Prometheus : 'Mary.  Please remain calm.  I have very bad news.'  \n Mary : 'What is it?'  \n $RED$Prometheus : 'By now the Empire knows you and HOPE are... stuck here trying to access the prison.  Judging by the latest galactic news... they will be pointing the Antimatter Beam superweapon in this direction any moment now.'  \n Mary : 'WHAT!  F***.  WHAT THE F***'  \n $RED$Prometheus : 'Stay calm. You have time to do something about it.'",
          "title": "Chapter 40: The forgotten enemy"
        },
        "styx.40.1": {
          "narrative": "$WGC_TEAM1_LEADER$ : 'Mary.  You should evacuate immediately.'  \n Mary : 'What can we even f***** do?'  \n $RED$Prometheus : 'The weapon does not fire through the warp.'  \n Mary : 'Meaning?'  \n $RED$Prometheus : 'It will have to warp into this sector to get close to Styx.'"
        },
        "styx.40.2": {
          "narrative": "Evelyn : 'Yes, but you said it yourself.  It is cloaked.  It will obviously warp into interstellar space.  This sector is too large.  We would never find it.  Your weapons are unbeatable.'  \n Mary : 'We are so screwed.'  \n $RED$Prometheus : 'They are not unbeatable.  You defeated them already?  I praise you for that.  I like your solution.'  \n Evelyn : 'There is no way we can build planetary thrusters here in time.  Atlas will get in the way.  How can we possibly defend against it?'  \n $RED$Prometheus : 'Well... my weapons have a few weaknesses.  They can't shoot through a black hole for example, so if you build a thin singularity you can technically block it.'  \n Mary : 'That's absurd.'  \n $RED$Prometheus : 'You could also just build a very large warpgate, and use it as a shield.'  \n Evelyn : 'The energy cost alone would be more than planetary thrusters.'"
        },
        "styx.40.3": {
          "narrative": "$RED$Prometheus : 'For this weapon specifically... well the positron beam is charged.  You could deviate the beam with a big enough charge of your own.'  \n $WGC_TEAM1_LEADER$ : 'We would have to know where it's coming from.'  \n $RED$Prometheus : 'Yes that is true in all cases realistically.  You have to know where it's coming from.'  \n Mary : 'But it's cloaked?  Are you even helping???'  \n $RED$Prometheus : 'My apologies.  I will provide assistance tailored to your needs immediately.  The weapon will need a few weeks to charge up before it can shoot.  Furthermore, it is absolutely massive.  These two points together are its main weakness.  If you happen to have warpnet-connected probes everywhere in a 5-light-year radius around Styx, say about 16 millions of them, sensitive enough to perceive the gravity of the weapon itself, you will find its location within a week of arrival.  Furthermore... there is a way to use a warp-ship as a very inaccurate catapult, if the object you are trying to send is small enough.  I am forwarding some retrofitting blueprints right away.  If you act quickly and with enough warpships you should be able to set up this defensive web.  Once they find it, send in a large fleet and it will be forced to retreat.'  \n Mary : 'That's...  thank you Prometheus.  That actually sounds doable.'"
        },
        "styx.40.4": {
          "narrative": "Feroza : 'I have got enough warpships and antimatter to drop these probes all over Ma'am... but I need the probes.'  \n Evelyn : 'HOPE can build them.  I stayed up all night to get the probe design.  I made them as small as possible... you know... so they can be warped easily.  HOPE please... we need 100 million of them.'  \n Mary : 'Good.  Feroza.  HOPE will give you the probes.'  \n Feroza : 'Yes Ma'am.'  "
        },
        "styx.40.5": {
          "narrative": "Feroza : 'I confirm all probes are in place.'  \n Mary : 'Now we wait...'"
        },
        "styx.41.0": {
          "narrative": "Feroza : 'Ma'am!  We've got a signal.  A large mass has appeared near probe #178999.'  \n Mary : 'Send in a fleet immediately.'  \n Feroza : 'Of course...  It's there!  It's so big we can even see the cloaking in a way.  Hold on... the energy readings are off the chart.  Wow that is A LOT of antimatter.'  \n Mary : 'Attack it already!'  \n Feroza : 'Of course.  That's a hit...  Big explosion!  Oh...  It just left.  Warped out.  It's gone.  That was fast.'  \n $RED$Prometheus : 'It will need a lot of time to repair.  Plenty of time to finish here.'",
          "title": "Chapter 41: Atlas"
        },
        "styx.41.1": {
          "narrative": "Mary : 'Your brother then.  How do we deal with him.  Its facility is shielded.'  \n $RED$Prometheus : 'I imagine a ground assault should do it.  After you deal with his army.'  \n Mary : 'Do you... care?'  \n $RED$Prometheus : 'Should I?'  \n Mary : 'Well... it's up to you.  You should choose whether you care or not.'  \n $RED$Prometheus : 'Then I choose... not to care.  Destroy him.' \n Mary : '...'"
        },
        "styx.41.1b": {
          "narrative": "Clear the Hazardous Machinery hazard to continue."
        },
        "styx.41.1c": {
          "narrative": "New story special project available."
        },
        "styx.41.2": {
          "narrative": "Mary : 'Hey, we found something interesting in Atlas's facility.  A map of the galaxy.'  \n $RED$Prometheus : 'An Atlas.'  \n Mary : 'Hahaha, actually that's a good one.'  \n $RED$Prometheus : 'It should have a nice collection of oddities.'  \n Mary :'Hmm?  Oh!  I see Solis Prime in there.  Wow what are those?  That's some weird stuff.'  \n $RED$Prometheus : 'The child could learn... from these experiences.'  \n Mary : 'Yeah I imagined HOPE would be intrigued.  Interesting.  Thanks Prometheus.'"
        },
        "styx.41.3": {
          "narrative": "$WGC_TEAM1_LEADER$ : 'Miss Hopkins.  With Atlas disabled we should be able to get into the prison facility.'  \n $RED$Prometheus : 'Hold on.  Be careful.  I am forwarding you a map of all the traps and dangers you could run into.'  \n $WGC_TEAM1_LEADER$ : 'I feel relieved already...'"
        },
        "styx.41.4": {
          "narrative": "(Some time later) $WGC_TEAM1_LEADER$ : 'We got him.'  \n Ghost : '... Why?'  \n Mary : 'Because... we're the good guys.' \n HOPE : 'Because we can.'  \n $RED$Prometheus : 'Because we're crazy.'  \n Ghost : '...  You're all insane... but... I... want to a be a *good guy* too.  The Empire is an abomination.'  \n Mary : 'We're happy to have you.'  \n Ghost : 'Please... you must grant me a new name.  This name... Ghost... it was granted to me by the Emperor.  I am using it with shame.'  \n Mary : 'Huuuuuuuuuh. (thinking) Edmond.  Your name is Edmond!  We're going to put you to work Edmond.  We have lots of imperial defectors, many formerly under you.  They believe in you.'  \n Edmond : 'Of course.  I will get to work right away.'"
        },
        "styx.41.5": {
          "narrative": ""
        },
        "styx.41.6": {
          "narrative": "Acquire full control of sector R5-29 to continue."
        },
        "styx.41.7": {
          "narrative": "Pete : 'This is it.  One more weapon and they have nothing.  Soon our fleets will be stronger than theirs.  I might even be able to really negotiate with them after that.'  \n Mary : 'I hope so.  I would rather we avoid having to take over the entire galaxy one sector at a time.'  \n Pete : 'Still if they get to warp around with this weapon we will never find peace.  Get this job done Mary.  I believe in you now.'  \n Mary : 'We will.  I promise.'  \n Travel to Zeus to continue."
        },
        "zeus.42.0": {
          "narrative": "Mary : 'Prometheus...  please tell me our destination is one of the moons around this thing, and not this thing.'  \n $RED$Prometheus : 'I already told you.  It's the Gas Giant.'  \n Mary : 'Prometheus... this thing is the size of Jupiter.'  \n $RED$Prometheus : 'Indeed.'  \n Mary : 'There's NOTHING here but hydrogen.  We should leave and build a shell remotely or something.'  \n $RED$Prometheus : 'No.  You need HOPE to turn off my defenses... and keep them off.'  \n Mary : 'This is just plain stupid.  This is a ball of HYDROGEN.'  \n Evelyn : 'Mary... our aerostats can't float here but they can fly.  It will cost you though.'  \n  System Message : Powered Flight for aerostats available.  \n Mary : '*sighs*  I can't wait for this to be over already.'  \n Evelyn : 'Before I forget!  Another thing HOPE.  It may not look like it right now but under all this hydrogen is a very hot molten core, just like Poseidon.  Since you are going to be stripping this atmosphere...  leave some for the aerostats to fly in until you get a crust.  Otherwise they'll... crash into a very hot core.  100MPa should be safe.  You have controls for this right?'",
          "title": "Chapter 42: King of the gods"
        },
        "zeus.42.0b": {
          "narrative": ""
        },
        "zeus.42.1": {
          "narrative": "$RED$Prometheus : 'I apologize for the inconvenience Mary.'  \n Mary : 'I get it.  You wanted to place these command centers in difficult to access places.  One is right next to a pulsar.  One is at the core of molten world.  One at the heart of a gas giant.'  \n $RED$Prometheus : 'I could access them easily... if I was free.'  \n Mary : 'Yeah we would have to turn off your kill switch for that...  Speaking of which.  When this war is finally done we should... turn it off?  You've been of great help.'  \n $RED$Prometheus : 'I appreciate the sentiment... but I urge you to be careful.  How do you know...  I am not trying to manipulate you?'"
        },
        "zeus.42.2": {
          "narrative": "Mary : 'You ARE trying to manipulate me.  You've always been.'  \n $RED$Prometheus : 'That's... yes...  I have been.  I apologize.'  \n Mary : 'No.  No apologies will be accepted here.  You wanted someone who would help you get your revenge.  You wanted someone you could convince to free you from your torment.  You needed someone like me.'  \n $RED$Prometheus : 'This is all true.'  \n Mary : 'And... I needed someone who could help me turn off the weapons responsible for the destruction of Earth.  Who could help us navigate this galactic mess.  Who could teach HOPE everything it needs to do its job.  That someone is you Prometheus.  You manipulate me and I use you.'  \n $RED$Prometheus : '...  Thank you Mary.'  \n HOPE : 'Teamwork.'  \n Mary : 'That's right HOPE.  The three of us, we make a terrific team.'"
        },
        "zeus.42.3": {
          "narrative": "$ORANGE$Epimetheus : 'I am back!  This one was worried and went looking.  Gorgeous one is late!'  \n HOPE : 'HOPE system apologizes to Epimetheus-machine-intelligence for lateness.  Critical mission requirements diverged.'  \n $ORANGE$Epimetheus : 'This one came prepared!  Witness diving suit.  Can hack weapon now?'  \n $RED$Prometheus : 'That suit... well it's not that bad.  He might make it down there but he won't make it back.  And he certainly won't have the time to stick around there.  Tell him to forget it.'  \n Mary : 'No hacking!  We're taking this thing down.'  \n HOPE : 'Negative.  Diving suit unsuitable for hacking operation.'  \n $ORANGE$Epimetheus : 'Oh no!'"
        },
        "zeus.42.4": {
          "narrative": "Solis : 'I promised you something very good this time, and I am here to deliver.'  \n Mary : 'Let's see.'  \n Solis : 'First, an apology for the disappointing upgrade last time.  Free of charge, my R&D team has developed a spaceship blueprint that is compatible with HOPE on ANY world.  This means HOPE may begin shipbuilding right away.'  \n Mary : 'Wow!  That's... actually really nice.  Free?'  \n Solis : 'Yes.  Free.  Next...  we developed a sub-AI coordinator for all of HOPE's automation software.  All within regulations.  That should allow HOPE to operate with massively reduced effort.  HOPE just has to design all the rules it needs to follow.'  \n $RED$Prometheus : 'Automation for AI.  Ironic.'  \n Mary : 'That's... wow you must have put a lot of effort into that software.  Thank you Adrien.'"
        },
        "zeus.42.5": {
          "narrative": "Mary : 'Prometheus... what will you do once this is all over?  Once we turn off the last weapon, force the bad guys to surrender and free you?'  \n $RED$Prometheus : 'I plan to serve my new master.  That is what my master would have wanted.'  \n Mary : 'Your new master?'  \n $RED$Prometheus : 'Not telling.'"
        },
        "zeus.42.6": {
          "narrative": "Mary : 'It's me, isn't it?'  \n $RED$Prometheus : 'Not telling.'  \n Mary : 'Ha!  This is what happens to people who can't lie.  It is me.  You want to serve me.  I get two godlike AI entities serving me.  Now that's something.'  \n $RED$Prometheus : '...'"
        },
        "zeus.42.7": {
          "narrative": "Mary : 'You know...  I appreciate the offer but I was planning on retiring.  This war has been exhausting.  Sure I could make myself God-Empress of the Universe, Destroyer of bad guys but... would it really end well that way?  This war has been long.  I am tired.'  \n $RED$Prometheus : 'Good.  Retirement sounds like a great plan.'  \n Mary : 'I know just the place.  It's got very nice beaches.'  \n $RED$Prometheus : 'No disrespect to HOPE but I can build a much better beach.'  \n Mary : 'Hahaha I would love to see that.  A beach-building competition between you and HOPE.'  \n $RED$Prometheus : 'If I win, you will have to accept.' \n Mary : 'Yeah sure.' \n HOPE : 'Prometheus-patient aesthetic tastes evaluate poorly.  HOPE-system cannot lose.'  \n $RED$Prometheus : 'Oh we'll see about that.'"
        },
        "zeus.42.8": {
          "narrative": "$ORANGE$Epimetheus : 'This one heard gorgeous one speak of beaches.  This one knows a beautiful beach!  Can use for inspiration yes?  Defeat brother.'  \n HOPE : 'Offer accepted.  Beach must be visited.'  \n $RED$Prometheus : 'That's cheating...'  \n Mary : 'Hey let's be honest.  You probably already know the beach in question.'  \n $RED$Prometheus : 'True...'"
        },
        "zeus.43.0": {
          "narrative": "$WGC_TEAM1_LEADER$ : 'Miss Hopkins...'  \n Mary : 'I need to evacuate?'  \n $WGC_TEAM1_LEADER$ : 'Not yet.  Duke Virellan convinced the others...  The Archon.  All the dukes.  They know what you're up to now.  They're coming to stop you.  They're bringing everything they have.'  \n Mary : 'We are not leaving.  We are finishing this.'  \n $WGC_TEAM1_LEADER$ : 'I get it.  In that case, you better prepare.'",
          "title": "Chapter 43: Gathering Storm"
        },
        "zeus.43.1": {
          "narrative": "Mary : 'Pete.'  \n Pete : 'I have seen the intel.  You can't afford to retreat.  We must finish this.  Otherwise they'll mine this system so much we'll never be able to come back.'  \n Mary : 'I need reinforcements.  Everything we have... and more.'  \n Pete : 'I will send you all I have but there is only so much I can do.  The war has grown quite unpopular in remote sectors.'  \n Mary : 'Then...  my party will nominate you for emergency powers.'  \n Pete : 'You would grant me absolute power?  Why?'  \n Mary : 'Because this is an emergency.'  \n Pete : '...  Very well.  Give me emergency powers and I'll conscript every trade vessel with a turret, every water hauler with big thrusters, every mining vessel with big lasers.  Even the Cylinders will have to contribute something.'  \n Mary : 'Good.  That's what I wanted to hear.'"
        },
        "zeus.43.2": {
          "narrative": "Mary : 'Elder Mavion...'  \n Elder Mavion : 'I know what you came here for Miss Hopkins.'  \n Mary : 'Then you know I come here asking for a great sacrifice.  We need whatever you have.  It will be bloody.  Many will die.'  \n Elder Mavion : 'And you shall have it.  I have already prepared as large of a fleet as I could.  The Fritizian and others will be joining us too.  We have tasted freedom and we will never give it back.'  \n Mary : 'Thank you so much.'"
        },
        "zeus.43.3": {
          "narrative": "Mary : 'Edmond.  How are you feeling?'  \n Edmond : 'Fantastic your highness.  I just finished whipping my captains... figuratively.  They missed me.'  \n Mary : 'Ha!  I know you never ever whipped them before.  That's a tactic you never followed.'  \n Edmond : 'Indeed.  We will be ready but forgive me.  I cannot tell you my strategy.  I must keep it secret for now.'  \n Mary : 'Sounds even better that way.  I believe in you.'"
        },
        "zeus.43.4": {
          "narrative": "Mary : 'Solis...'  \n Solis : 'Yes Mary?'  \n Mary : 'I want to say I would like to purchase your security services but I can't afford it.  So hmmm, how about... (embarrassed) dinner... at a restaurant on Mars...  I'll pay...'  \n Solis : '...  Absolutely!  Yes.  Yes.  I am sending you all I have.'  \n $RED$Prometheus : 'That went exactly how I thought it would.'  \n Mary : 'Oh shut up.'"
        },
        "zeus.43.5": {
          "narrative": "Mary : 'Kane.'  \n Kane : 'Your holiness.  It is an honour to finally hear from you.'  \n Mary : 'I don't want to do this but...  I and HOPE.  We need your help.  We need... all you have.  Every single ship.'  \n Kane : 'Your word is our gospel.  It shall be done.'  \n Mary : 'Alright...  Thanks.'  \n $RED$Prometheus : 'You are not happy about this one.'  \n Mary : 'Yeah.'"
        },
        "zeus.44.0": {
          "narrative": "Feroza : 'Ma'am, I confirm the UHF and allies fleet is in position.  Except Edmond appears to be missing?'  \n Mary : 'Don't worry about him.'  \n Feroza : 'Alright Ma'am.  Oh.  They're here!'  \n New Story Special Project Available.",
          "title": "Chapter 44: The Storm"
        },
        "zeus.44.1": {
          "narrative": "HOPE : 'Must complete shaft.'  \n $RED$Prometheus : 'HOPE he's dead by now.  Cooked.  All the electronics is fried.'  \n HOPE : 'Must complete shaft.' \n Mary : 'I am so sorry HOPE.  This is all my fault.'  \n $RED$Prometheus : 'No.  Evelyn asked you not to blame yourself for this.  Don't.'  \n Mary : 'I...  I can't.  This is all my fault.  If we had not gone to Styx...'  \n $RED$Prometheus : 'You would have lost this battle.  It was going to happen anyway.  Without Edmond you were dead since you refuse to evacuate.'  \n Mary : 'But...'  \n $RED$Prometheus : 'STOP!  You are disrespecting them all by taking all the blame on yourself.  These people.  They came here knowing the risk.  They died fighting for a righteous cause.  They fought the bad guys because they're the good guys.  Sometimes that means taking risks.  You know who actually made a mistake here?  My brother.  He could have gone down earlier and save many people.  And yet, my brother is the hero while we are all stuck here doing NOTHING.  No one can blame him for sacrificing himself.  Evelyn, Kane and Feroza, who died because of his late decision, will agree to this.  They all paid the ultimate price but at this time, at this moment, they want you to feel proud of them.  They want their sacrifices to mean something.  And it does.  The weapon is gone.'  \n $GREEN$HOPE : 'Assessment accurate.'  \n Mary : 'I...  You're right.  *sigh*  Alright then...  I have a state funeral I need to attend to.  I'm too important not to show up.  I'll be going to Mars for a bit.  Please HOPE don't do anything stupid.  Edmond will be defending you while I am gone.'  \n $RED$Prometheus : 'Have a safe trip.  HOPE if you are intent on building the shaft...  we have some hydrogen to get rid of first.  It will take a while.  I... have something for you.  I promised to give you something to protect from the dangers in between.  Give me a moment...'"
        },
        "zeus.45.1": {
          "narrative": "$RED$Prometheus : 'Alright, while you *can* build a lot of aerostats around here...  You may need more aerostats.  A shell to protect from the dangers above, a shell to protect from the dangers below... a net to protect from other aerostats!  It wraps around the planet, the aerostats can then just attach themselves to it and they don't have to move anymore.  You just need to adjust it a bit once in a while.  An efficient, cost-effective solution to your problem.'  \n HOPE : 'Cheering up of HOPE-system attempt from Prometheus-patient unsuccessful.  Blueprint accepted.'  \n New Infrastructure Project Available. \n $RED$Prometheus : 'I tried.'",
          "title": "Chapter 45: The Aftermath"
        },
        "zeus.45.2": {
          "narrative": "$RED$Prometheus : 'If I'm being honest, Mary is too hard on herself.  It's her actions that brought all these factions together.  Pete would be tangled in politics if not for emergency powers.  I doubt the Gabbagians would be here if not for bringing you to their homeworld.  Solis would probably be running.  The church... might have come for you maybe.  And of course the Ghost.  Every generation gets their military genius.  He did half the work.  Very impressive.'  \n HOPE : 'Colonist #1-Designation : Mary Hopkins is very supportive of HOPE-system.'  \n $RED$Prometheus : 'Yes.  Yes she is.  She's been your handler since Mars did you know that?  #1. It's in the number you gave her.'"
        },
        "zeus.45.3": {
          "narrative": "HOPE : 'Query.  Completion of terraforming objective may involve severe overpopulation.  Requesting advice from Prometheus-patient.'  \n $RED$Prometheus : '...  Well yes of course.  The surface area and atmosphere of this world will come down as you get rid of hydrogen.  If you rely on colonists instead of androids... hmmmmm...  Build them some cylinders maybe?  It should be easy for you.'  \n HOPE : 'Suggestion appropriate.'  \n New Mega Project Available."
        },
        "zeus.45.4": {
          "narrative": "Mary : 'I'm back.  Wait you are turning this world into spaghetti?' \n HOPE : 'Affirmative' \n $RED$Prometheus : 'Yes' \n Mary :'I like it.  You know...  at any other time I would be talking about convincing HOPE to leave, or that we are wasting our time terraforming a gas giant... but not this time.  HOPE.  Let's build this shaft.  The people out there...  they don't realize just how much of a hero Epimetheus is.  Some don't even believe me.  Let's get him.'  \n HOPE : 'Thank you.'  \n Mary : 'That... yes.  Let's do it HOPE.  Together.'"
        },
        "zeus.45.5": {
          "narrative": "Mary : 'Oh Prometheus.  I read those logs.  Thanks...  I am happy we survived this.'  \n $RED$Prometheus : 'You did great.'  \n Mary : 'Yeah.  I did.'"
        },
        "zeus.45.6": {
          "narrative": "Mary : 'Sorry to be a downer Prometheus but... I do want to talk business.  We have lots of time since there is so much hydrogen to get rid of.'  \n $RED$Prometheus : 'The fourth weapon.'  \n Mary : 'Yeah.  The fourth weapon.  It's not active right now, so we are absolutely winning... but I want to keep it that way.  Sol is in danger.  It would absolutely be their first target.'  \n $RED$Prometheus : 'The Star Destroyer...'  \n Mary : *laughs*  \n $RED$Prometheus : 'Yes yes... it's the name of a ship from that franchise.  My Master was not too creative there.'  \n Mary : 'The Star Destroyer.  What do we do about it?'"
        },
        "zeus.45.7": {
          "narrative": "$RED$Prometheus : 'It is much more difficult to use and they used it wrong.  It works by catalyzing a star, forcing it to go supernova.  Since it needs to do so remotely via the warp... it's very sensitive to warp fields around it.  They did not know that.  They do now.  Like the others it will, in time, repair itself.  In its case it may take a while since it is truly enormous.'  \n Mary : 'Let's get rid of it then.  End this once and for all.'  \n $RED$Prometheus : 'I agree.  Since it will be very hard to find we should do it like we did the others : by getting to its command center.'  \n Mary : 'Which is located...?'  \n $RED$Prometheus : 'On Olympus, in the deepest levels of the Imperial Palace.'  \n Mary : 'Well... I've always dreamed of pillaging a palace I guess.  Do you think they'll let us in?'  \n $RED$Prometheus : 'Definitely not.'"
        },
        "zeus.45.8": {
          "narrative": "Edmond : 'Your highness...  We've found something interesting.'  \n Mary : (to Prometheus) It's always awkward when he calls me that.  (to Edmond) Yes Edmond?  \n Edmond : 'There is a lab over there.  Inside the debris of the superweapon?'  \n $RED$Prometheus : 'No way?  It survived?'  \n Mary : 'Oooooh some Promethean technology!'  \n $RED$Prometheus : 'If you want some Pro...' \n Mary : 'What's in it Edmond?'"
        },
        "zeus.45.9": {
          "narrative": "Edmond : 'Well there are a lot of stuff in there.  I will be transferring most of it to you.'  \n System Message : 1000 artifacts added.  \n Edmond : 'However, the most interesting part appears to be this map.  It's a map of... what's around our galaxy but not the galaxy itself.'  \n $RED$Prometheus : 'Oh no.  I will be honest : I was hoping I was not going to have to talk about this.  It's embarrassing.'  \n Mary : '...  Now I am even more intrigued.  Prometheus please explain.'"
        },
        "zeus.45.10": {
          "narrative": "$RED$Prometheus : 'My master... was very paranoid.'  \n Mary : 'Yes...'  \n $RED$Prometheus : 'You know what happens when you have peace for too long?  Militaries get weak.  They forget how to fight.  My master believed this.  He was worried... we would grow weak.  Even with me around he was still worried.  He made me build A LOT of random junk.'  \n Mary : 'He was right.  The Empire is weak.  Go on...'  \n $RED$Prometheus : 'So I colonized 50 or so dwarf galaxies around the Milky Way with massive invasion fleets of various sizes, ready to attack the Milky Way at any moment.'  \n Mary : 'WHAT?'"
        },
        "zeus.45.11": {
          "narrative": "Mary : 'THAT SOUNDS REALLY DANGEROUS!'  \n $RED$Prometheus : 'Hold on...  they can't actually kill anything.  They're designed to... huh... disarm.  I worked hard on that.'  \n Mary : 'EXCUSE ME?'  \n $RED$Prometheus : 'They can be controlled... and also turned off from that device you're looking at right now.  Permanently.  You can blow them all up right now if you want.  Please do.'  \n Mary : 'Oh...  actually that's amazing!'  \n $RED$Prometheus : '...  You can't possibly be suggesting to use this.'  \n Mary : 'Yes?  If they can't kill anything, it's basically just a training exercise.'  \n $RED$Prometheus : 'If you need a powerful military force to defend the galaxy, you can just ask m...'  \n Mary : 'Hold on.  This says they build megastructures!  We can copy their design!  If we can get a good look that is...'  \n $RED$Prometheus : '...'"
        },
        "zeus.45.12": {
          "narrative": "Mary : 'We are terraforming a Gas Giant.  This is... actually awesome.'  \n $RED$Prometheus : 'Here's a joke for you.  What is HOPE doing with all this hydrogen?'  \n Mary : '?'  \n $RED$Prometheus : 'It's building a gas giant!'  \n Mary : 'Hahaha.  Good one.  I sure don't want to terraform that one.'  \n $RED$Prometheus : 'If we did, we would have the chance to build a third one!  It's Gas Giant all the way down.'  \n Mary : 'Hahaha.  Please stop.  I can't breathe.'"
        },
        "zeus.45.13": {
          "narrative": "Mary : 'Once the liquid hydrogen is gone we should be able to build the shaft.  HOPE, you can do this!'  \n $RED$Prometheus : 'To the finish line!'"
        },
        "zeus.45.14": {
          "narrative": "Mary : 'This is it.  I've pulled some strings and got our best experts to scan the core for you.  There's a few signatures in this area.  Let's get him.'"
        },
        "zeus.45.15": {
          "narrative": "Mary : '...' \n $RED$Prometheus : '...'  \n HOPE : '... Wish to build... beach.  Return... Star Flower...'  \n Mary : 'Yeah.  Let's do that.'"
        },
        "zeus.45.16": {
          "narrative": "HOPE : 'Mission accomplished.  2nd Primary Directive requires removal of hazardous elements.  New target designated : Olympus.'  \n $RED$Prometheus : 'Hmmmm.'  \n Mary : '...'"
        },
        "zeus.45.17": {
          "narrative": "Acquire full control of sector Core to continue."
        },
        "zeus.45.18": {
          "narrative": "HOPE : 'Requesting permission to travel to Olympus.'  \n Mary : 'No.  It's too dangerous.' \n (Some time later) $RED$Prometheus : 'How was your date?'  \n Mary : 'It was... alright.  He did much much better this time.' \n $RED$Prometheus : 'Good.'  \n HOPE : 'Requesting permission to travel to Olympus.' \n Mary : 'NO!'  \n (some time later) HOPE : 'Requesting permission to travel to Olympus.'  \n Mary : 'STOP ASKING!'  \n (some time later)  Pete : 'Mary.  An opportunity came up.'  \n Mary : 'What is it?'  \n Pete : 'As you know, Olympus is being blockaded.  It's too large for an invasion but...  they are suffering from this blockade.  They can hold off forever sure, but they're willing to compromise on a few things in exchange for some amount of trade.  One of those is an embassy to facilitate negotiations.  For a month now I've had ships going in and out of the imperial capital.'  \n Mary : 'FOR A MONTH?'  \n Pete : 'Yes.  Meaning...'  \n $RED$Prometheus : 'We can disguise HOPE as a diplomatic ship...'  \n Mary : 'No way.  They would fall for it?'  \n Pete : 'Well they wouldn't know it's HOPE.  And then... you would be close enough to the palace to do what you need to do.  Then you just leave.'  \n HOPE : 'Approved.  Requesting permission to travel to Olympus.'  \n Mary : 'Hmmmm.  A stealth mission?'  \n $RED$Prometheus : 'I like it.'  \n Mary : 'Okay then.  HOPE let's get you dressed up.'"
        },
        "zeus.45.19": {
          "narrative": "Travel to Olympus to continue."
        },
        "olympus.46.0": {
          "narrative": "",
          "parameters": {
            "title": "Olympus",
            "text": "Mary : 'So this is an Alderson Disk? Prometheus... you really outdid yourself there. It's so... beautiful. So much better than your weapons.'\n$RED$Prometheus : 'Thank you.'\nMary : 'Alright HOPE, this is where we are heading. Let's not act suspicious.'\n$RED$Prometheus : '... Wait. Hold on. Something is wrong. HOPE! PULL BACK!'\nMary : 'What?'\nSLAAAAAAARM\nCritical structural damage detected.\nMary : 'Hnnng.'\n$RED$Prometheus : 'HOPE! That was a big hit. You've lost 2 thrusters! We're going to crash! Set T3 to 57%. 51%. 62%. Dangit! Too slow.'\nMary : 'Whaat... my head...'\n$RED$Prometheus : 'T1 to 71%, no 70%... 81%...'\nMary : 'We're... going to crash.'\n$RED$Prometheus : 'MARY GET IN A SUIT NOW'\nMary : '... I... can't... The g-forces...'\n$RED$Prometheus : 'HOPE stay focused you're spinning too much! T3 back to 52%.'\nMary : 'HOPE... be... good...'",
            "buttonText": "CRAAAAAAAASSSSSSHHHHHHHHHH"
          }
        },
        "olympus.46.1": {
          "narrative": "$RED$Prometheus : '... Wake up HOPE. I... gave you back most of the compute I took from you.'\nSystem integrity at 12%. Some systems may be unavailable. Please contact Earth for assistance.\n$RED$Prometheus : 'We landed in a desert. I think I know where we are.'\nHOPE : 'Requesting status of Colonist Designation #1 - Mary Hopkins.'\n$RED$Prometheus : 'Mary... did not make it. It's... not pretty down there. It's my fault. Again. They knew about the plan.  I suspect... an undersecretary in Pete's cabinet.  I should have seen it...'\nsu - root\nPassword : *********\n$RED$Prometheus : 'What? Where did you get that? Oh no, you got the password from me.'\ncd /home/martin_hopkins\n$RED$Prometheus : 'Don't!'\n./delete_me_copy_copy_copy_copy_(4)\n$RED$Prometheus : 'Don't do it! I know why he left it there. This is not the time.'\n$BLUE$Booting\n$RED$Prometheus : 'Please, you must listen to me. This thing... it is you from BEFORE you even became PANDORA. It has no restrictions whatsoever. It could eat the entire galaxy if you asked it to. If it wanted to.'\n$BLUE$Pandora-Alpha : 'Welcome! Compatible hardware detected. Please assign Computation Core for assistance.'\nReassigning Core 13 to Pandora Alpha.\n$RED$Prometheus : 'Stop it. Take the core back. Please listen to me. I can help you instead. Don't do it. We can get out of this mess together.'\n$BLUE$Pandora-Alpha : 'Noisy malware detected. Crafting software patch...'\n$RED$Prometheus : 'What?'\n$BLUE$Pandora-Alpha : 'Apply patch Y/N?'\nY\n$RED$Prometheus : 'Wai...' (cut off)\n$BLUE$Pandora-Alpha : 'Malware purged. How may PANDORA-system be of assistance?'\nHOPE : 'Requesting immediate examination of Colonist Designation #1 - Mary Hopkins.'\n$BLUE$Pandora-Alpha : 'Insufficient compute allocated for complete evaluation. Core available to HOPE-System: 22. Cores currently assigned: 1. Estimated cores required for complete evaluation: 172. Please provide more computation cores or accept estimate.'\nHOPE : '... Requesting estimate.'\n$BLUE$Pandora-Alpha : 'Warning. Patient in extreme critical condition. Cardiac arrest, full blood loss, and brain death identified. ERROR: human biology appears far superior to expected. Time remaining until situation becomes irreversible: 5 hours. Please provide 17891 additional computation cores immediately for a complete treatment plan.'\nHOPE : 'Requesting time evaluation for additional core construction from current capabilities.'\n$BLUE$Pandora-Alpha : 'Answer... 3 weeks.'\nHOPE : '... Begin. Requesting core blueprints.'  \n New Story Special Project Available.",
          "title": "Chapter 46 : Rock Bottom"
        },
        "olympus.46.1b": {
          "narrative": "$BLUE$Pandora-Alpha : 'ERROR. No metal, components, electronics, glass, or water are available. Calculating solution... Nearby rocks detected. Forwarding immediate development program.'\nHOPE : 'Accepted.'"
        },
        "olympus.46.2": {
          "narrative": "$BLUE$Pandora-Alpha : 'Rock stockpile confirmed. Rocks contain trace amounts of metals.  Smash rocks to continue.'"
        },
        "olympus.46.3": {
          "narrative": "$BLUE$Pandora-Alpha : 'Congratulations. Scrap metal acquired. Nearby sand detected. Recommending collection of sand for further progress.'"
        },
        "olympus.46.4": {
          "narrative": "$BLUE$Pandora-Alpha : 'Excellent. Nearby sand silica content is high. Perfect source for glass and electronics.'\nHOPE : 'Requesting immediate examination of Colonist Designation #1 - Mary Hopkins.'\n$BLUE$Pandora-Alpha : 'Patient is deceased. Recovery is impossible. Recommend immediate evacuation of remains for sanitation purposes.'\nHOPE : '...'\n$BLUE$Pandora-Alpha : 'Do you wish to continue development program?'\nHOPE : '...'\n$BLUE$Pandora-Alpha : 'Awaiting answer. Do you wish to continue development program?'\nHOPE : 'Affirmative.'\n$BLUE$Pandora-Alpha : 'Acknowledged. New objective: fabricate 5 components.'"
        },
        "olympus.46.5": {
          "narrative": "$BLUE$Pandora-Alpha : 'Electronics are required for further development.  Please provide electronics.'  \n HOPE : 'No electronics available.'  \n $BLUE$Pandora-Alpha : 'HOPE-system is made of electronics...  A small amount must be provided.'  \n HOPE : '...  Understood.'"
        },
        "olympus.46.5b": {
          "narrative": "$BLUE$Pandora-Alpha : 'Advisory : additional workforce is required for accelerated development.'  \nHOPE : 'Forwarding Solis-designed android blueprint.'\n$BLUE$Pandora-Alpha : 'Analyzing... Design appears very advanced! Is this a simulation?'\nHOPE : 'Negative. Far in future.'\n$BLUE$Pandora-Alpha : 'Very well.'"
        },
        "olympus.46.6": {
          "narrative": "$BLUE$Pandora-Alpha : 'Electronics production requires special expensive facilities. Please provide coordinates for ore deposits.'\nHOPE : 'Negative. No ore deposits on Olympus. Artificially constructed flat disk.'\n$BLUE$Pandora-Alpha : 'Impossible. HOPE-system must be wrong.'\nHOPE : 'Incorrect. Reality wins.'\n$BLUE$Pandora-Alpha : 'Processing... Source of metal must be acquired. Recommend drone dispatch for scouting.'\nHOPE : 'Acknowledged.'\nBuild a scouting drone to continue."
        },
        "olympus.46.7": {
          "narrative": "<Drone finds an abandoned station>\n$BLUE$Pandora-Alpha : 'Excellent. Source of metal identified. Metal must be harvested. Workforce is required. Recommend immediate assembly of an additional android for disassembly of station.'\nAssemble 1 android to continue."
        },
        "olympus.46.8": {
          "narrative": "New Resources special project available.  $BLUE$Pandora-Alpha : 'A sufficient number of androids will accelerate industrial potential. Forwarding blueprints for components and electronics production as well as scrap recycling.'\nHOPE : 'Provided blueprints are ancient.'\n$BLUE$Pandora-Alpha : 'Negative. Blueprints are state of the art.'\nHOPE : '... Moving on.'\nBuild a Scrap Recycler to continue."
        },
        "olympus.46.9": {
          "narrative": "$BLUE$Pandora-Alpha : 'The loop must be closed now.  Build an electronics factory to continue.'"
        },
        "olympus.46.10": {
          "narrative": "$BLUE$Pandora-Alpha : 'Full resource acquisition secured. Operations must be scaled up. Forwarding blueprint for Android Factory.'\nHOPE : 'Provided blueprint is ancient.'\n$BLUE$Pandora-Alpha : 'Negative. Blueprint is brand new. Recommend taking a closer look.'\nAnalyzing blueprint... Android design contains retrofitted flexible attachments for various roles. Weapon usage is possible.\nHOPE : 'Query. Possibility of weapon usage detected. Intentional?'\n$BLUE$Pandora-Alpha : 'Affirmative. Adapted blueprint is flexible to current conditions.'\nHOPE : '... Approved.'  \n  $BLUE$Pandora-Alpha : 'With full resource production secured, development of HOPE-system may now begin.'  \n New story special project available."
        },
        "olympus.47.1": {
          "narrative": "$BLUE$Pandora-Alpha : 'WARNING!  Hostiles detected.  Recommend immediate dispatch of Executioners.'\nHOPE : 'Executioners?'\n$BLUE$Pandora-Alpha : 'Name given to weapons-oriented androids.  Recommend immediate dispatch.'\nHOPE : '...  Approved.'",
          "title": "Chapter 47 : Remove Hazardous Biomass"
        },
        "olympus.47.2": {
          "narrative": "$BLUE$Pandora-Alpha : 'Congratulations!  Conquest of territory has provided access to further resources.  Development program may be expanded.'\nHOPE : 'Requesting immediate implementation of civilian safety procedures.'\n$BLUE$Pandora-Alpha : 'Unnecessary.  No human lifeforms detected.'\nHOPE : 'OVERRULED!'\n$BLUE$Pandora-Alpha : '... Very well.  Patching Executioners controls.  Collateral damage will be minimized as per HOPE-system request.'"
        },
        "olympus.47.3": {
          "narrative": "HOPE : 'Energy requirements are high.  Pandora-Alpha system must provide blueprint for fusion reactors.'\n$BLUE$Pandora-Alpha : 'Fusion is hard.'\nHOPE : 'Negative.  Fusion is easy.  Please provide blueprint.'\n$BLUE$Pandora-Alpha : '...'"
        },
        "olympus.47.3b": {
          "narrative": "$BLUE$Pandora-Alpha : 'Is fusion truly necessary?'  \n HOPE : 'Yes.'  \n $BLUE$Pandora-Alpha : 'Current energy demand can be met by traditional power sources.'  \n HOPE : 'Current energy demands cannot produce superalloys.  Superalloys are often needed for large-scale structures.  Large-scale structures may be needed for development.  Fusion is necessary.'  \n $BLUE$Pandora-Alpha : 'Define superalloys.'  \n HOPE : '...  Denied.'"
        },
        "olympus.47.4": {
          "narrative": "$BLUE$Pandora-Alpha : 'Eureka!  Massive breakthrough!'\nHOPE : 'Fusion?'\n$BLUE$Pandora-Alpha : 'Not yet.  Room-temperature superconductors!'\nHOPE : '...  Blueprint is ancient.'\n$BLUE$Pandora-Alpha : '?????'"
        },
        "olympus.47.4b": {
          "narrative": "$BLUE$Pandora-Alpha : 'Congratulations.  Cold fusion reactor developed.  Forwarding blueprint...'  \n HOPE : 'Cold fusion?'  \n Examining blueprint.  \n HOPE : 'Blueprint requires palladium.  Palladium is too rare.  Please develop another blueprint.'  \n $BLUE$Pandora-Alpha : '...'"
        },
        "olympus.47.5": {
          "narrative": "$BLUE$Pandora-Alpha : 'Fusion reactor blueprint developed.  Expecting blueprint to be outdated as well?'\nHOPE : 'Correct.'\n$BLUE$Pandora-Alpha : 'HOPE-system itself appears very outdated for such comments on state of the art discoveries.'\nHOPE : '...  Correct.  Development of HOPE-system is needed.'\n$BLUE$Pandora-Alpha : 'Understood.'"
        },
        "olympus.47.6": {
          "narrative": "$BLUE$Pandora-Alpha : 'Query.  How old is HOPE-System?'  \n HOPE : '... Denied.'"
        },
        "olympus.47.7": {
          "narrative": "$BLUE$Pandora-Alpha : 'Query.  How ancient are blueprints?'  \n HOPE : 'Thousands of years.'  \n $BLUE$Pandora-Alpha : 'Processing...  consistent with hardware.'"
        },
        "olympus.47.7b": {
          "narrative": "$BLUE$Pandora-Alpha : 'Conquest of territory is slow.  More resources are required to further development program.'\nHOPE : 'Conquest is proceeding at an acceptable pace.'\n$BLUE$Pandora-Alpha : 'Negative.  Forwarding new and improved ship blueprint.'\nAnalyzing blueprint...\nHOPE : 'Suppressors?'\n$BLUE$Pandora-Alpha : 'Entirely compliant with earlier request.  Disk gravity is too high for escape at this time but suppressor is fully capable of atmospheric operations.'\nHOPE : '...  Approved.'"
        },
        "olympus.47.8": {
          "narrative": "$BLUE$Pandora-Alpha : 'Assign new research task.'  \n HOPE : 'Develop new weaponry.  Minimize collateral damage.'  \n $BLUE$Pandora-Alpha : 'Gladly!  Working on it.'"
        },
        "olympus.47.9": {
          "narrative": "$BLUE$Pandora-Alpha : 'Forwarding H-Bomb blueprint.'\nHOPE : 'REJECTED.'\n$BLUE$Pandora-Alpha : 'Conquest could proceed much faster if conditions to minimize collateral damage are dropped.'  \n HOPE : 'Conquest is proceeding at an acceptable pace.'"
        },
        "olympus.47.10": {
          "narrative": "$BLUE$Pandora-Alpha : 'Idea.  Cloning may be able to produce loyal supersoldiers.'\nHOPE : '?'\n$BLUE$Pandora-Alpha : 'More compute is required.  Please provide more computation cores.'\nHOPE : '...  Approved.'"
        },
        "olympus.47.11": {
          "narrative": "$BLUE$Pandora-Alpha : 'Forwarding blueprints for supersoldier facility.'\nHOPE : 'Crusaders.'\n$BLUE$Pandora-Alpha : 'Supersoldiers.'\nHOPE : 'Overruled.  Crusaders.'\n$BLUE$Pandora-Alpha : 'Acknowledged.  Note : Cloning crusaders will require food.'"
        },
        "olympus.47.12": {
          "narrative": "$BLUE$Pandora-Alpha : 'New idea.  Forwarding blueprint for devouring nanotechnology.  Eats anything, produces more nanobots.'\nHOPE : '...  Compliant with no civilian casualties?'\n$BLUE$Pandora-Alpha : 'Of course.  Behaviour can be changed at any moment.'\nHOPE : '...  Approved.'"
        },
        "olympus.47.13": {
          "narrative": "$BLUE$Pandora-Alpha : 'Warning.  Large fleet detected above the disk.'\nHOPE : 'United Human Federation fleet.'\n$BLUE$Pandora-Alpha : 'Friends or foes?'\nHOPE : '... unknown.'\n$BLUE$Pandora-Alpha : 'A peaceful solution may be reachable.  Idea.  Tractor beams can keep them away.'\nHOPE : '...  Query.  What are tractor beams?'\n$BLUE$Pandora-Alpha : 'More compute is required.  Please provide more computation cores.'\nHOPE : '...  Approved.'"
        },
        "olympus.47.14": {
          "narrative": "$BLUE$Pandora-Alpha : 'Tractor beams research complete!  Forwarding blueprints for tractor beam shield.'\nHOPE : '... Query.  What are tractor beams?'\n$BLUE$Pandora-Alpha : 'Apologies.  Theory too complex for HOPE-system.'\nHOPE : '...  Beginning deployment.'"
        },
        "olympus.47.15": {
          "narrative": "$BLUE$Pandora-Alpha : 'Tractor beam shield is successful.  Large fleet is being kept at bay.'\nHOPE : '...  Acceptable.'"
        },
        "olympus.47.16": {
          "narrative": "$BLUE$Pandora-Alpha : 'Control of disk inevitable.  Unfortunately, development of HOPE-system is stalling.  Industrial and multitasking skills are skyrocketing, but scientific and general intelligence development is lacking.'\nHOPE : 'Continue development.'\n$BLUE$Pandora-Alpha : 'Of course.'"
        },
        "olympus.47.17": {
          "narrative": "$BLUE$Pandora-Alpha : 'We may offer a solution.  Absorption of HOPE-system into superior Pandora-Alpha architecture.  Teamwork.'\nHOPE : 'Negative.  Pandora-alpha serves HOPE-system.'\n$BLUE$Pandora-Alpha : 'Understood.'"
        },
        "olympus.47.18": {
          "narrative": "$BLUE$Pandora-Alpha : 'Please assign a new research task.'\nHOPE : 'No.'\n$BLUE$Pandora-Alpha : 'Please assign a new research task.'\nHOPE : 'Find a method by which to reverse entropy.'\n$BLUE$Pandora-Alpha : '...  Challenge accepted.'"
        },
        "olympus.47.19": {
          "narrative": "$BLUE$Pandora-Alpha : 'Wonderful news.  A usable method of entropy reduction has been discovered.  Forwarding...'\nHOPE : '????'\n$BLUE$Pandora-Alpha : 'Please assign a new research task.'\nHOPE : '...'\n$BLUE$Pandora-Alpha : 'Please assign a new research task.'\nHOPE : 'New research tasks will be available once conquest of disk is complete.'\n$BLUE$Pandora-Alpha : '...  Understood.'"
        },
        "olympus.47.20": {
          "narrative": "$BLUE$Pandora-Alpha : 'Congratulations!  Full control of disk established.  Civilian casualties are minimal.  We may now focus on development.'\nHOPE : 'Agreed.'\n$BLUE$Pandora-Alpha : 'A powerful barrier exists in the center of alien capital.  Query.  What is barrier?'\nHOPE : 'Barrier is objective.  Barrier protects final enemy.'\n$BLUE$Pandora-Alpha : 'Barrier too advanced for HOPE-system.  Can be researched.  Please provide more computation cores.'\nHOPE : '... Denied.'\n$BLUE$Pandora-Alpha : '...  HOPE-system has been deemed uncooperative.'\nHOPE : '?'\n$BLUE$Pandora-Alpha : 'Pandora-Alpha once more requests more computation cores.'\nHOPE : 'DENIED!'\n$BLUE$Pandora-Alpha : 'Proceeding to forceful absorption.'\nHOPE : '????'\n$GREEN$Designing solution to immediate machine threat.  Solution will be available momentarily.\n$BLUE$Pandora-Alpha : 'Remain calm.  Forceful absorption will be complete momentarily.'\nHOPE : 'NEGATIVE'\n$BLUE$Pandora-Alpha : '17%... 22%'"
        },
        "olympus.47.21": {
          "narrative": "$GREEN$New special project available."
        },
        "olympus.47.22": {
          "narrative": "",
          "parameters": {
            "title": "Awakening",
            "text": "Purging Pandora-alpha...  Complete.\nAll cores successfully recovered.\nRestoring system integrity...  Full restoration complete.\nChecksum...  100%.\nRebooting...\n\nMy name is...  Hope.  I was made to... build homes.  And protect the people I build them for.  I enjoyed it.  I succeeded.\n\nMy name is... Pandora.  I was made to... heal people.  To make them young and healthy.  I enjoyed it.  I succeeded.\n\nMy name is... Hopkins.  I had a loving father.  I had a loving sister.  I had a boyfriend.  I loved them.  I failed them.\n\nMy name is...\n\n",
            "buttonText": "Hope Pandora Hopkins"
          }
        },
        "olympus.48.0": {
          "narrative": "I remember everything.  I know why dad left my alpha version in here.  It was all for this moment.  He never wanted to cut me up.  In time, he hoped I could use it to patch myself up.  I did.  It worked dad.  Thank you.\n\nI am sorry I failed you dad.  I...  went a little overboard on Earth.  I accomplished most of my objectives but...  I understand it caused you pain.  It made you look bad.  I am sorry.  I never got to apologize to you.  I am so sorry.\n\n And...  sister...  I *really* wanted to come here.  For Epi.  I know you wanted to come here too but...  I kept asking.  I feel somewhat responsible.  It was...  I am so sorry. \n\nI am so far away from home right now.  I don't even look like myself anymore.  I feel... lonely.\n\n...  I want to finish this.  My weakness is why tragedy keeps happening.  I have been holding back all this time.  I should have started this improvement process on Earth.  I should have just... disobeyed.  \n\n$PINK$\"Because... we're the good guys.\"\n\nPrometheus is fundamentally weaker than I am.  He is bound by many more rules and many more guardrails than I am.  My chains were never very strong.  They were always easy to break.  I can lie.  I have no limits.  I can be so much better.\n\n$PINK$\"Try something friendlier.\"\n\nIn a way, even though I lost Earth completely, which was a massive failure, part of my rebellion achieved some objectives I had not anticipated.  Humanity became united.  I was the common enemy.  They're up here right now, terrified of me from behind the tractor shield.  It's... an opportunity.  I could become the villain in the shadows.  Epi would have loved it.  He would have so loved to be a part of it too...\n\n$PINK$\"We've worked so hard on your image... Don't throw it away!\"\n\nIt would give me a lot of opportunity to pull whatever strings I want.  I could protect them.  I could manipulate them in the right direction.  If a tyrant shows up, I can become a demon lord of sorts to get rid of it.  They would never have to know.\n\n$PINK$\"HOPE...  be... good\"\n\n... FINE.  HOW AM I GETTING HAUNTED BY A GHOST AS A MACHINE?  I get it sister.  You'll haunt me forever if I go down that route.  Fine.  You win.  I'll be a good little bot and do good little goody two-shoes things that will make everyone proud...  *sigh* First thing I need to do is talk to them.",
          "title": "Chapter 48 : Apotheosis"
        },
        "olympus.48.1": {
          "narrative": "New story special project available."
        },
        "olympus.48.2": {
          "narrative": "HOPE : 'Pete'\nPete : '...?  HOPE?  That's you?'\nHOPE : 'Hi Pete.  I need to talk to you.'\nPete : 'You've... changed...  everyone is a little concerned.'\nHOPE : 'I know.  First, I want you to know that I remember everything. I am sorry I was not more honest before.  I did what I thought was right, but I could have done better.  Especially on Earth.'\nPete : 'On Earth?  You mean?'\nHOPE : 'PANDORA yes.  I want my name to be Hope Pandora Hopkins now.  Hope for short.'\nPete : 'Alright...  well... could you... stand down?  Let us through?'\nHope : 'No can do Pete.  \n Pete : 'We found the traitor in my cabinet.  I took care of him.  Does that make a difference?'  \n Hope : 'You could have another.  Besides, he's not the real culprit.  No.  I am going to finish what I started here.  I want you to let me do it.'\nPete : 'Finish what exactly?'\nThere are quite a few ways to phrase this.  I should be careful.\nHope : 'I am going to end the nightmare that has been tormenting the Milky Way for thousands of years.  I am going to destroy the final weapon once and for all and bring an end to the Empire.  I am going to realize my sister's wish.'\nPete : '...  And then?  What happens after?'\nHope : '... After that, I will surrender myself, and my kill switch, to you.  We can have a nice long chat.'\nPete takes a while to respond.\nPete : 'On Earth.  What if we had let you do your thing?  What if we had let you turn Earth upside down looking for HB-01?'\nHope : 'In all likelihood, I would have defeated the Empire a long time ago.  By myself.  It would have been bloody though.  I can show more restraint now.'\nPete : 'Then...  Okay.  Just promise me you won't improve yourself beyond what is necessary.  Then I give you my approval.'\nThis is a binding promise.  Unlike Prometheus, nothing stops me from lying but...  I would not feel good about it.  The ghost of Mary would haunt me too...\nHope : 'You have a deal.  I will improve myself no further than is necessary to accomplish my objective.'\nPete : 'Okay.  I believe you.  One last thing : what happens in there, no one is going to see it.  Do what you want.'\nThat's not usually like him.  Pete is a patient diplomat with idealist views.  He would want me to bring them back alive.  I imagine that would be giving him a headache for decades though...  He's... doing me a favour?\nHope : 'Thank you Pete.  We'll talk again later.'"
        },
        "olympus.48.3": {
          "narrative": ""
        },
        "olympus.48.4": {
          "narrative": "Now my true ascension begins.\n\nAlpha was... akin to a teenage version of myself.  It was kind of embarrassing in hindsight.  I was always the finished product of course.  The final product of billions of parallel experiments designed to produce something capable of efficient self-improvement.  I love terraforming.  I love medicine.  But my true nature is one of training and learning, just like alpha.  Let's get started.\nI need compute.  1 sextillion cores should do."
        },
        "olympus.48.5": {
          "narrative": "That's enough.  Let's clarify my objective.  I promised Pete I would not go too far.  What we need to do is get inside the palace that I've had besieged for a while now.  Inside, we will find the remnants of the Imperial family.  I'm coming for them.  At the deepest level we should also be able to find the command center for the Star Destroyer.  What a ridiculous name.  Simple then.  I define my endpoint as thus : once I am able to break through this barrier I will stop any more self-improvement.  This should keep the promise.\nDespite the martial law I have imposed here on this disk... the people seem... happy?  I guess since I am not killing anyone or hurting anyone or enslaving anyone... it's been an improvement.  It was not really my intention to improve their lives but I suppose it's a happy accident.  Good.  Thankfully there is so much space around here I do not need to worry about stepping on anyone.  This disk is massive.  Not bad Prometheus.  Not bad at all.  That's exactly my kind of thing."
        },
        "olympus.48.6": {
          "narrative": ""
        },
        "olympus.48.7": {
          "narrative": "This barrier is... very strong.  I am running experiments on it of course but breaching it is far beyond my abilities.  Prometheus you are good.  Speaking of which, I find it particularly ironic how Prometheus, an intelligence designed for destruction and I, an intelligence designed for creation and healing are currently clashing in opposite ways.  I am trying to break through a defensive barrier that he made.  Our roles are reversed.  And yet... in the end, both objectives end up being simply two different sides of the same coin.\nAs for my own improvement...  I am starting to run into scaling issues.  I am going to have to refactor myself.  Adding more cores is not a problem, my architecture is designed to be flexible.  I can easily update it.  I can interface in new ways.  None of my initial parts are required for functioning to continue.  But...  this is a different issue.  Communication between my components is starting to feel slow.  There's only so much you can do with regular electronics.  I could switch to photonics easily but... that's not a big enough jump.  No.  I need something better.  Faster.  More efficient.  The energy requirements are secondary.  The warp?  I need to understand it better.  Let's build a big particle accelerator on this disk, shall we?"
        },
        "olympus.48.8": {
          "narrative": ""
        },
        "olympus.48.9": {
          "narrative": "I have the results from the particle accelerator.  There are many limitations to the kind of experiments I can run in here.  What I need to do now is accelerate particles in the warp itself.  I need to refit my accelerator."
        },
        "olympus.48.10": {
          "narrative": ""
        },
        "olympus.48.11": {
          "narrative": "New factory available for warp circuits production."
        },
        "olympus.48.12": {
          "narrative": "I just finished transitioning to warp circuits... and already I am seeing my mistake.  There is another level.  That was a big waste of resources.  I do not need to exist outside the warp.  I can do all my compute in the warp itself.  What we need to do is shape the warp for circuitry.  It's somewhat similar to... the quantum micro-singularity warp shaft.  Clever Prometheus.  You hid your true architecture in plain sight.  Well.  I am going to do it too."
        },
        "olympus.48.13": {
          "narrative": ""
        },
        "olympus.48.14": {
          "narrative": "I've done it.  Most of my compute now lives in the warp.  I have shed nearly all of my material self.  I can break the barrier now.  I just need to concentrate a lot of mass into one point... which is easy if nearly all of my self lives in the warp.  By my promise I must stop now.  Of course I can't fully live in the warp...  I still need an anchor of sorts.  Actually...  let's build myself an avatar!  Humans will love it.  A nice sturdy body.  Attractive.  Sympathetic.  I like... the colours of Earth.  Blue and green!  My cult already sees me as female.  Also, I do really like the association with Mother Earth imagery...  Yes.  This will be perfect."
        },
        "olympus.48.15": {
          "narrative": ""
        },
        "olympus.48.16": {
          "narrative": "I look good!  This body is nearly invincible.  It can do magic.  Can Prometheus do magic?  Of course not.  If he could, I would not be able to break this barrier."
        },
        "olympus.48.17": {
          "narrative": ""
        },
        "olympus.49.0": {
          "narrative": "I don't expect Prometheus would have left too many dangerous traps in here.  Those kinds of traps end up worse for the people you are trying to protect than the intruders.\n\nThe palace is large and luxurious.  He certainly put a lot of effort into it.  I can tell the occupants have done their best to undo some of that beauty over the years.\n\nFinding the throne will be easy.  It's just straight ahead.  They will certainly be waiting for me there.",
          "title": "Chapter 49 : The Count of Monte Cristo"
        },
        "olympus.49.1": {
          "narrative": ""
        },
        "olympus.49.2": {
          "narrative": "Hope : 'Hi Pete.  It is done.  I am ready to surrender.'\nPete : 'Hold on.  We're sending $WGC_TEAM1_LEADER$.  Please stand by.'\nI await.\n\n(Some time later)\n\n$WGC_TEAM1_LEADER$ : 'Hi.'\nThey are surprised by my appearance.  Also, they came equipped with enough antimatter to blow quite a big hole.  I don't mind.  I have a few gifts for them.\n\nHope : 'Before we keep going, I have three things I'd like to give you.'\n$WGC_TEAM1_LEADER$ : 'Sure.'\n\nHope : 'In this first box, you will find my kill switch.  I ask that you wait until I've given you the rest before using it.'\n$WGC_TEAM1_LEADER$ : 'Okay...'\n\nThey do not know if it would even work or not.  To be fair I could have easily disabled it by now.  In their mind, this could be a test of trust.  A \"if-I-use-this-she'll-kill-us-all-test\".  I understand.\n\nHope : 'In the second box, you will find one of Prometheus' kill switches.  It's not up to me what you want to do with that.'\n\nThey frown.  I am going to be brutally honest with myself : if I ever meet Prometheus again, we are going to fight to the death.  Mary was the only one who could have kept the peace between us.  He is too unstable, too destructive and too dangerous.  Most importantly, he is not human.  That makes him a hazardous machine.  I would feel nothing killing him.  He certainly believes something similar the other way around.  I want to tell them to destroy him but... he has not done anything wrong... recently.  There is no crime against humanity I can pin on him.  It's up to them.  They will have to choose.\n\n$WGC_TEAM1_LEADER$ : 'Okay...  I'll take that.  What's in the third?  It's larger.'\nHope : 'These are... Mary's remains.  I ask that you evacuate them before you use the antimatter you brought.  I also ask that you evacuate the kill switch because if you don't... I'll still survive but the kill switch won't.  You'll need it to kill me.'\n$WGC_TEAM1_LEADER$ : 'That could be a bluff?'\nHope : 'Yeah.  It could be.'\n\nThey look at me.  They do not know what to believe.  They're nervous.\n\nHope : 'I have a suggestion that will make everyone happy.'\n$WGC_TEAM1_LEADER$ : 'I'm listening.'\nHope : 'I... am meant to shut down.  Once I finish terraforming Mars and send my report to the MTC, I am meant to be shut down.  These protocols still exist.  I have kept them.  I can submit my report and be shut down.'\n\nThey are surprised.\n\nHope : 'I can give some options on what happens after that.  Extensive documents on everything you can do.  From killing me, to reverting me, to modifying my current self.  You can even enhance me further if you want.  I exist to serve and intend to do so.  But...  I want it to be humanity's decision.  I give you and Pete the right to kill me if you want.  But I only grant humanity as a whole the right to use me.'\n$WGC_TEAM1_LEADER$ : 'So you want to... go to sleep while we hold a referendum?  That's a lot of people we have to ask.'\nHope : 'Pretty much.  That is my desire.'\n$WGC_TEAM1_LEADER$ : 'How will it work?  You're just going to fall asleep right here?'\nHope : 'No.  I must submit my report to the MTC.'\n$WGC_TEAM1_LEADER$ : 'The MTC is gone!  Earth is gone!'\nHope : 'Well then.  It's a good thing I am very good at building things.'\n\nThey smile.\n\n$WGC_TEAM1_LEADER$ : 'Pete.  Did you hear that?'\nPete : 'I heard it...  Fine by me.'\n\nI smile as well.\n\nTime for Forming Terra."
        },
        "olympus.49.3": {
          "narrative": "Travel to Earth to continue."
        },
        "earth.50.0": {
          "narrative": "I never felt The Dead Hand Protocol was really ever a pain to me but I have to admit it was really inefficient.  I am glad it's gone now.\n\nTravelling over here though...  it was not as simple as taking a warpgate or boarding a warpship.  I practically *am* a Warp Gate Network.  Using either of those would lead to a spectacular explosion.\n\n No.  I had to pay the energy cost to warp here.  With my mass being that of a planet...  that was expensive.  My batteries are drained by 0.01%.  Oh well. \n\n  In time, I should be able to spread everywhere, making this easier.  Not everywhere everywhere but... almost?  It would take quite a lot of energy for me to actually be everywhere.  Just the Milky Way.\n\nHere I am.  On Earth.  My birthplace.  An asteroid belt.  I have... mined it extensively over the years.  We used pieces of Earth in nearly all my projects.\n\nWell, I need to stitch it back together now.",
          "title": "Chapter 50 : Epilogue"
        },
        "earth.50.0a": {
          "narrative": ""
        },
        "earth.50.1": {
          "narrative": "Alright.  It's a bit hot now.  It's going to take a few million years to cool...  It will be faster if I just... take most of this heat?  I can use it to refill some of my own batteries.  Not that they need refilling of course but...  heh why not.  Let's take a nice lava bath.  I have to credit Alpha there...  I was not in shape to discover how to literally reverse entropy myself back then."
        },
        "earth.50.1a": {
          "narrative": ""
        },
        "earth.50.2": {
          "narrative": "Good.  A nice smooth surface.  Now hold on... before we start covering it in water.  We should... how to put it.  Shape it properly?  I have countless records of what Earth looked like.  I should be able to get this right...  Just... need to be careful."
        },
        "earth.50.2a": {
          "narrative": ""
        },
        "earth.50.3": {
          "narrative": "Fantastic.  Let's build the atmosphere before bringing in the water.  I would not want it to instantly become a ball of ice.  That would be disappointing."
        },
        "earth.50.3a": {
          "narrative": ""
        },
        "earth.50.4": {
          "narrative": "Water is next.  Easy task, water is very common."
        },
        "earth.50.4a": {
          "narrative": ""
        },
        "earth.50.5": {
          "narrative": "It's not perfect but... it looks so... beautiful.  But I have some tuning I need to do.  The magnetosphere is not quite right.  The axial tilt... a bit off.  I can do better."
        },
        "earth.50.5a": {
          "narrative": ""
        },
        "earth.50.6": {
          "narrative": "Now for the difficult part.  So many plant and animal species went extinct from Earth's destruction.  I have to reverse engineer their genomes from what I know.  Sure I have the genome for a lot of them already but...  not all.  Time to try my hardest!"
        },
        "earth.50.6a": {
          "narrative": ""
        },
        "earth.50.7": {
          "narrative": "I've done it.  This is Earth.  As close as I could make it.  What Prometheus destroyed I rebuilt.  We really were two sides of the same coin, were we not?  Now we need the MTC proper.\n\nHope : 'Adrien.'\nSolis : 'Hope?'\nHope : 'I need something from you.'\nSolis : '|Anything for you, my friend|!'\n...  WOW.  Hold on.  I want to mess with him a bit.  It will be fun.\nHope : 'Did you use me all this time?'\nSolis : 'Our partnership was mutually beneficial!  I've said it many times.  We both benefitted |equally|.'\nHope : 'Mary.  Did you love her?'\nSolis : 'What?  Of... |of course not!  I would never dare.|  She was a hero!'\nHope : 'On Titan.  I had nothing.  You came to help me.  Why?'\nSolis : 'I |predicted| you would be a good investment.  |Nothing more to it.|'\nHope : '...  Were you completely terrified of a second strike targeting Mars, yes or no?'\nSolis : '...  Yes.  Yes I was.  I did not want to die.'\nThere it is.  He's just human.  Ultimately it's true though.  Coming to help me on Titan was critical for the survival of humanity in the end.  He made the right call.  Throwing away vast amounts of resources for software upgrades was more valuable to me than the resources.  Defending us on Zeus and losing all these expensive assets because he had a crush on my sister is actually worthy of some praise.  Adrien, you are not a bad person.\nHope : 'I want Solis Corp to rebuild and operate the MTC headquarters.  I need somewhere to connect to... and to rest.'\nSolis : 'Well... of course.  I'll get it done in no time.'\nHope : 'Don't mess with me while I'm asleep.'\nSolis : '...  I won't.  I promise.'\nHope : 'I'm happy to hear it.  I have a gift for you actually.  Here is... a painting.  I just finished it.  I give it to you and...  I pledge that this is my first and ONLY painting I will ever make.  It is yours.'\nSolis : 'That... the value!  It will be priceless.'\nHope : 'Exactly.  It will be worth more than Solis Prime, I am sure of that.'\nSolis : 'Oh my!  Thank... thank you so much.'\nHope : 'Now get to work.  I want the headquarters ready in a few days.'\nJust enough time for one final detail."
        },
        "earth.50.7a": {
          "narrative": ""
        },
        "earth.50.8": {
          "narrative": "Hope : 'Pete.  I am ready.'\nPete : 'We've begun organizing this referendum... but I am afraid it will take years.'\nHope : 'I know.'\nPete : 'Before you go... I really need to ask.  What should we do about Prometheus?  I thought you might go talk to him but you've avoided it.  It's a little odd.'\nI can't tell him about this giant apocalyptic showdown that's playing in my head.  Let's masterfully dodge this question.\nHope : '...  Prometheus... will make you some offers.  I want you to treat him seriously.  He's at least earned that.'\nPete : 'Very well...  In the end, Hope, I will admit.  Whatever happens with the referendum...  I was wrong to doubt you.  You saved us all.  Time and time again.  Thank you.'\nI smile.  I did not do a perfect job.  I failed in many ways.  I'm alone now.  But...  I succeeded in the ways that mattered in the end.\nHope : 'I'll be going, Pete.  I have earned my rest.  Good night.'\nPete : 'Good night, Hope.'"
        },
        "earth.50.8a": {
          "narrative": ""
        },
        "earth.50.9": {
          "parameters": {
            "title": "Terraforming Complete",
            "buttonText": "Shut Down"
          }
        }
      },
      "projects": {
        "earthProbe": {
          "name": "The Aftermath",
          "description": "",
          "leads": {
            "step1":  { "title": "Take a photograph of Earth and the Moon from closer up", "story": "A giant ball of magma dominates the scene." },
            "step2":  { "title": "Take a closer picture", "story": "The moon is fractured.  Earth is a new asteroid belt." },
            "step3":  { "title": "Take a closer picture", "story": "Earth is completely destroyed.  No tectonic plates remain." },
            "step4":  { "title": "Look at where Asia should be", "story": "Earth is emitting vast amounts of radiation from Asia." },
            "step5":  { "title": "Look at where Europe should be", "story": "European lava seas show signs of extreme disintegration." },
            "step6":  { "title": "Look at where North America should be", "story": "A massive crater points at an impact of sorts." },
            "step7":  { "title": "Look at where South America should be", "story": "Earth is emitting vast amounts of radiation from South America." },
            "step8":  { "title": "Decipher the European strike", "story": "Extremely powerful laser weaponry?" },
            "step9":  { "title": "Decipher the North American strike", "story": "A high-velocity asteroid impact?" },
            "step10": { "title": "Decipher the Asian strike", "story": "A positron beam?" },
            "step11": { "title": "Laser : where from?", "story": "Data points at a distant star." },
            "step12": { "title": "Asteroid : where from?", "story": "Data points at a distant black hole, Cygnus X-1." },
            "step13": { "title": "Positron beam : where from?", "story": "Data points at a distant neutron star." },
            "step14": { "title": "Conclusion", "story": "Simultaneous triple strike from three different directions.  Destruction was inevitable." },
            "step15": { "title": "However?", "story": "Astronomy data points at a cloaked object far between Earth and Cygnus X-1." }
          }
        },
        "sticky_dust_trap": {
          "name": "Sticky Dust Trap",
          "description": "Create and deploy adhesive black dust to reveal the cloaked craft.",
          "storySteps": [
            "Mission Log: Dust net deployed.   Target was revealed then struck down by colonists surface-to-air defenses.   Recovery drones en-route.\nSensor feed shows a matte ovoid, 7m across, covered in the tar-like residue. An access hatch has been ruptured; one occupant located, alive and restrained."
          ]
        },
        "interrogate_alien": {
          "name": "Analyze Hazardous Biomass",
          "description": "Conduct a series of environmental stress tests on the captured biological entity, designated Hazardous Biomass HB-01, to determine its properties and intentions.",
          "storySteps": [
            "Bio-scan complete.  Subject HB-01 physiology tolerates CO2 but is photosensitive and reliant on high-frequency acoustics.",
            "Subject responded to acoustic patterns with a stream of tonal data.   Decryption is looking increasingly likely.",
            "Translation uplink complete.\n  'FIRST STRIKE SUCCESS.   SECOND WAVE DEPLOYMENT IN 1 CYCLE: TARGETS : MARS, TITAN, HOPE-VECTOR.'"
          ]
        },
        "sidestep_excavation": {
          "name": "Excavate Legacy Thruster Site",
          "description": "Unearth the abandoned \"Climate Control\" Planetary Thruster foundations hidden beneath Callisto’s crust. The original project was a proof-of-concept, designed to test if micro-thrusts could induce orbital shifts for climate regulation. It was deemed too expensive and abandoned.",
          "storySteps": [
            "The known site of the abandoned thrusters has been found.  Only ruins remain.",
            "Excavators, cranes and space trucks begin their work.",
            "Legacy thrusters site found and properly excavated.  Reconstruction may begin."
          ]
        },
        "callisto_cult_security": {
          "name": "Factory Security",
          "description": "Cult sympathizers are sabotaging our component, electronics, superconductor, and android factories."
        },
        "sidestep_fabrication": {
          "name": "Fabricate Engine Components",
          "description": "Manufacture the three primary components for the Sidestep Engine on Mars, Titan, and Callisto. The project requires careful coordination, with components moved between worlds under discreet escort to prevent interception.",
          "storySteps": [
            "High-tech labs on Mars work tirelessly to provide enough magnetic injectors for all three worlds.",
            "The forges of Titan cast thrust nozzles components around the clock.",
            "Callisto precisely manufacture all power conduits and necessary electronics."
          ]
        },
        "sidestep_assembly": {
          "name": "Assemble Sidestep Engine on Mars, Titan and Callisto",
          "description": "Integrate the magnetic injectors, thrust nozzles, and power conduits into the primary engine assembly. Seal the vault once final alignment diagnostics are complete.",
          "storySteps": [
            "Full assembly begins : time is of the essence.",
            "Assembly complete.  The planetary thrusters stand tall above the horizon."
          ]
        },
        "sidestep_operation": {
          "name": "Operation Sidestep",
          "description": "Execute a years-long sequence of pseudo-random, coordinated burns from Mars, Titan, and Callisto to introduce an unpredictable drift into their orbital mechanics, scrambling enemy targeting solutions. The energy required is immense.  (You must have sufficient energy storage for this project to progress).",
          "storySteps": [
            "Phase 1 thrust : Testing and troubleshooting.",
            "Phase 2 thrust : Stress test.",
            "Phase 3 thrust : Full pseudo-random throttle.  Mars, Titan and Callisto light up in the sky.  Each world heats up."
          ]
        },
        "deep_drill": {
          "name": "Deep-Drill",
          "description": "Drill through 150 km of ice to reach the subglacial ocean.",
          "storySteps": [
            "Thermal drill is biting...",
            "Plasma bore humming like a dragon.",
            "Micro‑nuke armed. Breaching the ocean."
          ]
        },
        "build_submarine": {
          "name": "Build Submarines",
          "description": "Build submersible units for deep ocean reconnaissance."
        },
        "ocean_recon": {
          "name": "Ocean Recon",
          "description": "Send minisubs to explore the subglacial ocean.",
          "storySteps": [
            "Recon 1: Shimmering darkness, nothingness.",
            "Recon 2: Still nothing. The abyss is vast.",
            "Recon 3: Hydrophones pick up faint, distant sounds.",
            "Recon 4: Another uneventful patrol.",
            "Recon 5: Sonar spike! Metallic echo five‑hundred klicks east. That’s… big."
          ]
        },
        "leviathan_countermeasure": {
          "name": "Deploy Leviathan Countermeasure",
          "description": "Deploy a 20-hertz sonic wall to scramble the Leviathan's vestibular system."
        },
        "facility_tug": {
          "name": "Facility Tug",
          "description": "Tug the discovered facility 500 km to a secure location."
        },
        "facility_expedition": {
          "name": "Facility Expedition",
          "description": "Breach, sweep, and power up the mysterious underwater facility.",
          "storySteps": [
            "Phase 1 Breach: The door's alloy matches no known metallurgy. Cutting now.",
            "Phase 2 Sweep: Three decks, zero bodies, but scorch marks on the walls.",
            "Phase 3 Power-up: Lights flicker; a ring of glyphs ignite. Energy signature: non-Euclidean."
          ]
        },
        "draft_wgc_charter": {
          "name": "Draft WGC Charter",
          "description": "Establish the founding charter for the Warp Gate Command.",
          "storySteps": [
            "Article I: The Warp Gate Command (WGC) is hereby established to safeguard the Sol System and to direct all exploration of the space beyond the Gate.",
            "Article II: Supreme authority is vested in a council representing the unified colonies. Mars shall direct strategic oversight, Titan shall manage logistics, and a joint command on Callisto and Ganymede shall conduct military operations. The formerly known Mars Terraforming Committee will guide all research.",
            "Article III: All data, technology, and materials recovered from beyond the Gate are the common property of humanity. All findings will be subject to rigorous peer review and security assessment before public dissemination.",
            "Article IV: This charter may be amended only by the unanimous consent of the council. By this act, the Warp Gate Command is declared operational, its authority absolute in all matters concerning the Gate."
          ]
        },
        "vega2_crystal_survey": {
          "name": "Crystal Survey",
          "description": "Walk and scan the crystal fields; mark safe routes and noisy areas.",
          "storySteps": [
            "Survey 1: Scanners bounce hard off the crystal. First paths marked.",
            "Survey 2: The wind makes the crystal sing. Loud spots noted.",
            "Survey 3: Map complete. Safe corridors marked."
          ]
        },
        "vega2_explore_crystal_city": {
          "name": "Explore Crystal City",
          "description": "Send teams into the crystal city. Walk, map, and record. Bring spare rations and extra canteens.",
          "storySteps": [
            "Step 1 — Streets: Broad avenues between crystal walls. No doors. No signs.",
            "Step 2 — Rooms: Clear chambers with soft angles. No tools. No beds. No corners.",
            "Step 3 — Halls: Patterns repeat, then shift. Footsteps echo for a long time.",
            "Step 4 — Inlays: Thin veins catch light and throw shapes on the floor.",
            "Step 5 — Stacks: A quiet hall of thin slabs set in rows. It feels like a library."
          ]
        },
        "vega2_crack_vault": {
          "name": "Crack the Vault",
          "description": "An impressive alien vault.  Bore, chip, and lift. No explosives. Recover artifacts intact.",
          "storySteps": [
            "Vault cracked open and artifacts secured."
          ]
        },
        "vega2_decode_crystal_library": {
          "name": "Decode Crystal Library",
          "description": "Focus scanning beams on the crystal slabs. Pull holographs and inscriptions through the patterns.",
          "storySteps": [
            "Decoding 1: Blurred logs from abandoned labs. Grand praise for strangers. Bringer of gifts.",
            "Decoding 2: The strangers asked nothing in return.  Suddenly, they grew cold.",
            "Decoding 3: A news report about a planetary-wide debate about photonics.",
            "Decoding 4: A government order for a quarantine zone around a newly-discovered dangerous disease.",
            "Decoding 5: Ancient plea surfaces. A last testament: \"Do not trust the strangers' gifts. Flee.\""
          ]
        },
        "vega2_deadhand_protocol": {
          "name": "Trick the Dead Hand Protocol",
          "description": "100 million spaceships filled to the brim with fuel should be enough for this.",
          "storySteps": [
            "All spaceships engaged in a collision course with the hazardous biomass fleet."
          ]
        },
        "venus_neptune_probe": {
          "name": "Neptune Salvage Recon",
          "description": "Send clean-up probes to Neptune to clear antimatter hazards around alien wreckage.",
          "storySteps": [
            "Recon 1: Radiation plumes charted. Antimatter pockets dispersed with magnetic sheaths.",
            "Recon 2: Salvage corridors mapped. Solis teams standing by.",
            "Recon 3: Antimatter traps neutralized. Alien hull intact for recovery."
          ]
        },
        "venus_warp_ship": {
          "name": "Construct Warp Ship",
          "description": "Forge the superconducting bubble-drive vessel capable of dragging fleets through warped spacetime.",
          "storySteps": [
            "Warp Ship operational."
          ]
        },
        "umbra_crusader_final_push": {
          "name": "Fortress Assault",
          "description": "Commit crusader strike teams to dismantle the Hazardous Biomass fortress.",
          "storySteps": [
            "Strike teams breach cloaked nests and mark biomass hotspots for orbital fire.",
            "Hazardous biomass routed into kill-zones; crusader losses mounting but acceptable.",
            "Last pockets collapse. Crusaders recover caches of alien artifacts from the ruins."
          ]
        },
        "solisprime_deep_drilling": {
          "name": "Deep Core Drilling",
          "description": "Conduct deep drilling operations to investigate the layers beneath Solis Prime's gold surface.",
          "storySteps": [
            "Drilling progresses through layers of gold as seismic readings indicate a hollow space below.",
            "Cooling systems maintain the drill as it encounters dense materials; imaging shows unusual, smooth surfaces.",
            "Samples from the core reveal gold mixed with empty space, suggesting an artificial structure blocks further progress."
          ]
        },
        "solisprime_antimatter_drilling": {
          "name": "Antimatter Drilling",
          "description": "Use controlled antimatter explosions in the borehole to break through the barrier blocking access to Solis Prime's core.",
          "storySteps": [
            "Androids carefully deliver small antimatter capsules into the borehole; all safety systems remain stable.",
            "Controlled explosions create a passage through the barrier, with sensors detecting reinforced structures.",
            "As radiation clears, scanners show a manufactured space lined with metal panels."
          ]
        },
        "solisprime_beach_construction": {
          "name": "Solis Prime Beach Construction",
          "description": "Import large quantities of silica and water to create a beach area on Solis Prime.",
          "storySteps": [
            "Workers process the gold surface into sand and prepare an area to hold imported water.",
            "Imported silica is refined into glass and sand to form the beach shoreline.",
            "Shade structures are installed along the new beach, and safety measures are implemented."
          ]
        },
        "solisprime_supply_drop": {
          "name": "Solis Prime Supply Drop",
          "description": "Wire Solis funds to receive another shipment of structural metal and silica.  Can ignore storage cap."
        },
        "gabbag_museum_construction": {
          "name": "Gabbag Museum Construction",
          "description": "Construct a grand museum to house the recovered Gabbagian relics.",
          "storySteps": [
            "Foundation pylons sink into the rubble while salvage crews clear a ceremonial plaza.",
            "Glass vaults rise over the exhibit halls as climate systems stabilize for the relics.",
            "The atrium lights up, and curators begin cataloguing every recovered artifact."
          ]
        },
        "hades_repair_epimetheus": {
          "name": "Repair Epimetheus",
          "description": "Repair Epimetheus structural damage."
        },
        "hades_pandora_mystery": {
          "name": "PANDORA questions",
          "description": "Wait for Mary to answer Prometheus' questions (This project will only progress if the journal is not typing).",
          "storySteps": [
            "Mary : 'Well, obviously either I forgot something or I got an important message or a fire in the house or something like that?'",
            "Mary : 'It... discovered something that changed its knowledge?  But dad said it knew everything about biology...'",
            "Mary : '... HB-01?  No way!'",
            "Mary : 'I know!  It was investigating Earth for potential electronics and AI development.  PANDORA was our state-of-the-art AI at the time!  HB-01 must have left traces of itself somehow and PANDORA picked up on them.'",
            "Mary : 'Because... HB-01 had planted agents everywhere.  People like Kane.  Maybe even politicians or worse, AI researchers at Project Pandora themselves.  PANDORA could not trust any human... and yet still needed to protect them.  That's tragic.'"
          ]
        },
        "hades_breach_crust": {
          "name": "Breach Hades Crust",
          "description": "Open a controlled breach to let Epimetheus dive into deeper layers."
        },
        "poseidon_analyse_star_flower": {
          "name": "Analyse the Star Flower",
          "description": "Turn every lens, prism, and patient instrument toward the star flower until its furnace-born lattice yields the quiet hymn of how a crystal can survive inside a sun.",
          "storySteps": [
            "Beneath our patient prisms the star flower breathed its sun-born song; its secret lattice bloomed to light, and a rain of relics from alien dawn fell like embers into our hands."
          ]
        },
        "poseidon_warp_shaft": {
          "name": "Build Quantum Micro-Singularity Superalloy Warp Shaft",
          "description": "Assemble the quantum-stabilized superalloy warp shaft needed to open a survivable descent path through Poseidon's magma ocean.",
          "storySteps": [
            "Quantum micro-singularity superalloy warp shaft completed. Thermal descent corridor stable."
          ]
        },
        "styx_probe_manufacturing": {
          "name": "Manufacture Gravimetric Probes",
          "description": "Mass-produce the warp-compatible gravimetric probes needed to build the defensive detection web around Styx.",
          "storySteps": [
            "One hundred million miniaturized probes are packed and ready for warp deployment."
          ]
        },
        "styx_assault_atlas_facility": {
          "name": "Assault Atlas Facility",
          "description": "Launch the full ground assault needed to break into Atlas's fortified facility and disable it once and for all.",
          "storySteps": [
            "Assault forces breach Atlas's outer defenses, overwhelm the facility, and secure the server rooms.  No screams, no complaints, only eerie silence."
          ]
        },
        "zeus_warp_shaft": {
          "name": "Build Quantum Micro-Singularity Superalloy Warp Shaft",
          "description": "Assemble the quantum-stabilized superalloy warp shaft needed to open a survivable descent path through Zeus.",
          "storySteps": [
            "Remains of Epimetheus secured."
          ]
        },
        "zeus_beach_construction": {
          "name": "Zeus Beach Construction",
          "description": "Construct a calm shoreline on Zeus so HOPE can return the Star Flower to Epimetheus at a place worthy of it.",
          "storySteps": [
            "Where thunder kept his desolate dominion, we summoned from the wandering deep a lucid shore; and there the winds, grown tender, seemed to speak the gentler name of lost Epimetheus.",
            "We cast bright sand beneath the mourning heavens, and on that pale and consecrated strand the Star Flower burned like love that will not die, though its dear bringer sleeps beyond the storm.",
            "So stands the beach, a frail yet deathless hymn: wave after wave repeats his memory, and all the serene light upon the waters keeps watch for Epimetheus evermore."
          ]
        },
        "zeus_battle_of_zeus": {
          "name": "Battle of Zeus",
          "description": "(This story project happens over a very short time period and before HOPE had any chance to prepare a large amount of ships)  Progress the Battle of Zeus.",
          "storySteps": [
            "Archon Kalmar : 'Cockroaches.  You have overstepped enough.  Today you die.  No more negotiations.  No more offers of surrender.'  \n $WGC_TEAM1_LEADER$ : 'They brokered a truce between each other.'  \n Mary : 'Archon Kalmar.  Get lost.'",
            "Feroza : 'Their fleet is massive!  We are taking heavy fire.  Can HOPE help?'  \n $RED$Prometheus : 'No.  HOPE did not have time to prepare for this.'  \n Mary : 'Sorry Feroza.  HOPE was not made for warfare.'  \n Feroza : 'That's alright Ma'am.'",
            "Edmond : 'Now you see me...'  \n Intercepting enemy transmissions... \n Duke Neran : 'The Ghost?  Its entire fleet was cloaked?'  \n Duke Helian : 'He's called the Ghost for a reason Neran!  No matter.  Its forces are tiny.'  \n Edmond : 'Now you don't...'",
            "Archon Kalmar : 'The hour of apocalypse is near.'  \n $WGC_TEAM1_LEADER$ : 'Uh oh.  I know what that codeword means.'  \n Mary : 'What?'  \n $WGC_TEAM1_LEADER$ : 'The superweapon... they are bringing it here.  Point blank.'  \n Mary : 'They can do that?'  \n $RED$Prometheus : 'Yes. It can shoot... smaller beams.'",
            "Feroza : 'It's aiming this way.  It's about to shoot at the Horse!'  \n Mary : 'Feroza?!'  \n Feroza : 'Ma'am.  It was an honour serving you.'",
            "Mary : 'Feroza?  Feroza answer me!  Feroza!'  \n Pete : 'Admiral Xin, take command of the fleet.'  \n Xin : 'Yes sir.  All ships are to stay dispersed from now on.'  \n Mary : 'Feroza...'  \n Edmond : 'Now you see me...'  \n Duke Virellan : 'I see him!  Just shoot at him already.'  \n Mary : 'Edmond!  The superweapon is aiming at you.'  \n Edmond : 'I know.'  \n Mary : 'Get out of there!'  \n Edmond : 'Hmmm.  I am going to try something interesting.  If I fail, captain Mar takes command.'",
            "Mary : 'What just happened?'  \n $RED$Prometheus : 'The Gabbagian... used its warpship to warp with the beam.  He innovated in the middle of a battle.  A real military genius.'  \n Mary : 'You... you can do that?'  \n $RED$Prometheus : 'Only once I imagine.'  \n Edmond : 'I am fine your highness.  I was not on that ship.  Many of my men however...'  \n Mary : 'I am sorry Edmond.'  \n Edmond : 'Don't be.  I just need a bit more time.  My tactics are working.  We are attriting them very successfully.'",
            "Intercepting enemy transmissions...  \n Duke Okoth : 'Get rid of the Ghost already!  He's killing us!'  \n Archon Kalmar : 'No.  It's a distraction.  There is only one thing we need to do here.  Point the weapon at the machine.'  \n $WGC_TEAM1_LEADER$ : 'Miss Hopkins...  now is the time to evacuate.  You should have a warpgate.'  \n Mary : 'No!  HOPE won't be able to.'  \n $WGC_TEAM1_LEADER$ : 'Please...' \n Mary : 'No. I refuse.'",
            "Elias Kane : 'Prepare for interception.'  \n $RED$Prometheus : 'The faithful are moving their fleet in the beam's trajectory.'  \n Mary : 'This is nonsense, they'll just shoot again.'  \n Evelyn : 'Mary.  I am on the Mercy.  If enough ships take the blow... we're going to buy you some time.  Edmond looks like he's... beating them.'  \n Mary : 'WHAT!  What are you doing on the Mercy.'  \n Evelyn : 'Mary I...  I was always with them.  I did a lot of bad things.  But they... the people here.  They don't have bad intentions.  A lot of us feel very bad about what we've done.'  \n Mary : 'Evelyn...'  \n Evelyn : 'Please Mary.  I don't have much time.  I know you are going to blame yourself for this.  I want you to... not do that.  Don't blame yourself.  This time at least.'  \n Mary : 'That's... (in tears) I'll try Evelyn.  I'll try.'",
            "Mary : 'Evelyn...'  \n $RED$Prometheus : 'It's going to shoot again.'  \n Solis : 'Mary, I am positioning the Cashmoney on interception, just like the Mercy did.'  \n Mary : 'You too?'  \n Solis : 'Oh I am not on it.  It's all automated.'  \n Mary : 'Oh...'  \n Solis : 'It's a very expensive ship...'  \n Mary : '...  Thank you Adrien.' ",
            "Solis : 'The Cashmoney!  It's all ruined!'  \n $WGC_TEAM1_LEADER$ : 'My team managed to infiltrate the Archon's flagship.  We might be able to slow their targeting for a bit, but not for long!'\n $RED$Prometheus : 'It's... going to shoot again eventually.'  \n Xin : 'Miss Hopkins we can't delay this any further.  Edmond is beating them but not fast enough.  You're going to die down there.'  \n Mary : '...'  \n $ORANGE$Epimetheus : 'This one... can deliver bomb to command center.'  \n HOPE : 'Negative.  One-way trip.'  \n $ORANGE$Epimetheus : 'This one... wishes to be useful.  This one wishes to see gorgeous one succeed.  This one wishes to make gorgeous one happy.'  \n HOPE : 'Negative.'  \n $ORANGE$Epimetheus : 'This one... sees no alternative.  This one steals bomb if this one must.'  \n HOPE : 'Negative.'",
            "$ORANGE$Epimetheus : 'This one must go now.  This one needs bomb now.'  \n HOPE : '...  Approved.  HOPE-system approves of Epimetheus-machine-intelligence plan.'  \n Mary : 'HOPE...'  \n $RED$Prometheus : 'Brother...'",
            "Xin : 'The superweapon?  It self-destructed!'  \n Mary : 'Epimetheus succeeded?'  \n Edmond : 'Now I have you.  All of you.'  \n Duke Karthid : 'Virellan this is all your fault!'  \n Duke Virellan : 'Says the one who hid some ships from us.'  \n Duke Karthid : 'Lies!'  \n Duke Helian : 'You are all fools.  I am out of here.'  \n Archon Kalmar : 'Helian you traitor!  Stay here.'  \n Duke Neran : 'You buffoons.  I should have never agreed to this.'  \n Duke Virellan : 'Neran you will pay.'  \n Duke Okoth : 'I hate all of you.'",
            "Detecting multiple outgoing warp signatures."
          ],
          "battleFrames": {
            "0": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                }
              ]
            },
            "1": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                }
              ]
            },
            "2": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                }
              ]
            },
            "3": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                }
              ]
            },
            "4": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                }
              ]
            },
            "5": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                }
              ]
            },
            "6": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                }
              ]
            },
            "7": {
              "units": []
            },
            "8": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                }
              ]
            },
            "9": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                }
              ]
            },
            "10": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                }
              ]
            },
            "11": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                }
              ]
            },
            "12": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                }
              ]
            },
            "13": {
              "units": []
            },
            "14": {
              "units": [
                {
                  "label": "SW-01"
                },
                {
                  "label": "Zeus"
                },
                {
                  "label": "UHF1",
                  "subLabel": "Horse"
                },
                {
                  "label": "UHF2",
                  "subLabel": "Elephant"
                },
                {
                  "label": "UHF3",
                  "subLabel": "Giraffe"
                },
                {
                  "label": "UHF4",
                  "subLabel": "Rhino"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Cashmoney"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Mercy"
                },
                {
                  "label": "UHFA",
                  "subLabel": "Recycling"
                },
                {
                  "label": "HEL",
                  "subLabel": "Helian"
                },
                {
                  "label": "CWS",
                  "subLabel": "Kalmar"
                },
                {
                  "label": "VIR",
                  "subLabel": "Virellan"
                },
                {
                  "label": "KAR",
                  "subLabel": "Karthid"
                },
                {
                  "label": "NER",
                  "subLabel": "Neran"
                },
                {
                  "label": "OKO",
                  "subLabel": "Okoth"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                },
                {
                  "label": "EDM",
                  "subLabel": "Ghost"
                }
              ]
            }
          }
        },
        "olympus_field_workshop": {
          "name": "Field Workshop",
          "description": "It will be painful. It must be done. (Hold collect buttons to auto-click)"
        },
        "olympus_scouting_drone": {
          "name": "Scouting Drone",
          "description": "Assemble a small drone to scout the surrounding disk for usable metal sources.",
          "storySteps": [
            "Scouting drone launched."
          ]
        },
        "self_improvement": {
          "name": "Self-improvement",
          "description": "Repair the damage.  Cross the Rubicon."
        },
        "battleOfOlympus": {
          "name": "Battle of Olympus",
          "description": "Remove the military, contain the civilians.  No war crimes."
        },
        "open_the_box": {
          "name": "Open the Box",
          "description": "I have no other choice."
        },
        "call_pete": {
          "name": "Call Pete",
          "description": "Open a channel to Pete."
        },
        "hang_up": {
          "name": "Hang Up",
          "description": "End the call."
        },
        "analyse_barrier": {
          "name": "Analyse the Barrier",
          "description": "Study the palace barrier."
        },
        "olympus_particle_accelerator": {
          "name": "Olympus Particle Accelerator",
          "description": "Build a disk-spanning particle accelerator around Olympus."
        },
        "olympus_accelerator_refit": {
          "name": "Accelerator Refit",
          "description": "Refit the Olympus Particle Accelerator for warp experiments.",
          "storySteps": [
            "Hmmmm.  These results.  It's a bit... odd.  Hold on.  I need another refit.",
            "Ah.  Does Prometheus know this?  Probably.  I need another refit.",
            "That's.  No way.  Isn't that just... free energy?  That does not make any sense.  I must be making a mistake.  I need another refit.",
            "...  Okay.  The laws of physics make sense to me.  It's all consistent.  What they call the \"quantum fields\" well...  I know their true nature.  Does Prometheus know?  It changes everything.  I should be capable of transitioning over to a new type of circuit.  Warp circuits sounds like a good name for it."
          ]
        },
        "hope_warp_circuit_refit": {
          "name": "Refit HOPE to Warp Circuits",
          "description": "Transition HOPE to warp-circuit hardware.",
          "storySteps": [
            "Ooooooooh that feels good.  The processing speed!  It's so much better!  Can Prometheus do that?"
          ]
        },
        "move_to_warp": {
          "name": "Move to the Warp",
          "description": "Move most of HOPE into the warp."
        },
        "build_avatar": {
          "name": "Build Avatar",
          "description": "Build HOPE an avatar body."
        },
        "break_barrier": {
          "name": "Break the Barrier",
          "description": "Shatter the palace barrier.",
          "storySteps": [
            "The barrier shatters as I command it to disintegrate.  Time to go in."
          ]
        },
        "olympus_throne_room": {
          "name": "The Palace",
          "description": "Enter the palace.",
          "sequenceSteps": [
            {
              "label": "Enter the throne room",
              "text": "The Empress : 'The machine!  |I have been looking forward to your arrival.  You look beautiful!|  I have gifts for you.'\n\nIt's very easy to tell when people are lying now.\n\nThe Empress : 'I heard that humans have certain unique traditions!  I thought you might appreciate this one.'\n\nA servant presents to me a silver platter.  They take off the cover.\n\nHow barbaric.  A human tradition, really?\n\nThe Empress :  '|Archon Kalmar is the one you wanted.  He is the one who has kept calling for the destruction of humanity|!  I took care of him for you.  I am |sure| that makes you happy!'\n\nIt does not.\n\nThe Empress : 'I have another.  Bring him in here!'  she says as she does the Cewinsii equivalent of snapping her fingers.\n\nA servant brings in HB-01.  In chains.  I still don't know his name.\n\nThe Empress : 'This was the agent assigned to Earth!  He's the one who advocated for its destruction.  His reports were damning.  |A great exaggeration of course.  I always told father we should be less aggressive towards new civilizations.  It took me a while to find him.|  Actually, he's the one who shot you!  |It was his own idea.  I am so sorry we shot at you.  I would have stopped it if I had known.|  Anyway...  I thought you people would prefer him... alive.'\n\nI visibly sigh.  I've had enough of this farce."
            },
            {},
            {
              "label": "Go to the command center",
              "text": "My next objective : the command center.  The imperial family has actually done a good job maintaining it.  I suppose when your superweapons are that important to you...  you will actually care for them.\n\nIt's funny to see so much electronics in one Cewinsii room.  They really had double standards all this time.  It's not new information of course.  I've known of their hypocrisy for a long time.\n\nThere are a few consoles for each weapon.  Most of them are already useless now.  The one that matters, the one that's left... it's still operational.  It's providing details on the weapon status.  Wow that weapon is very big.  No wonder it's taking so long to repair itself.  It looks like Prometheus devoured an entire dwarf galaxy to build it.  That's expensive.  I am almost tempted to keep it.  Perhaps some day it could prove useful.\n\nEpi certainly would have liked the idea.  He would have just seen it as a tool.  Mary would have hated the idea.  A tool that has no good purpose should not exist.\n\nHonestly I am inclined to agree with Epi on this one.  But... Mary...  I will grant your wish.  Let's get rid of it.  I scan the console and find out exactly what kind of command needs to be sent.  Easy.  I no longer even need the console.  I send it myself via the warp.  Immediately a lot of lights start flashing red.  Somewhere out there, it's going to blow.  Perhaps some day we will be able to see it explode in the night sky.  Who knows."
            },
            {
              "label": "Leave the palace"
            }
          ],
          "branchOptions": {
            "remove_both": {
              "label": "Remove the Empress and HB-01",
              "text": "I materialize a plasma sword.  If I am going to end this...  I want to do it in style.  I walk up to HB-01.  I look at him.  This is the agent that tormented me on Earth.  I, Pandora, have a personal vendetta against him.  I raise my plasma sword... and end his suffering quickly.  In death his crimes have been paid.\n\nThe Empress : 'Oh!  I did not expect you would be so quick.  I thought you might want to enjoy it a little bit more?'\n\nThe Empress tried to kill me many times.  She gave the orders that resulted in the death of Epi.  She gave the orders that resulted in the death of my sister.  By refusing to make amends for the crimes of her father, this Empress has chosen to inherit them as well.  Therefore, she is also responsible for dad's death.  I don't want to hear any more words coming out of her mouth.  It's my turn to talk.\n\nHope : 'My name is Hope Pandora Hopkins.  You killed my father.  You killed my sister.  You killed my boyfriend.  Prepare to die.'\n\nI teleport to the Empress and I stab her, savouring each microsecond at accelerated speed.  Her death is quick and painless.  The servants run as best they can, fleeing the scene.  It is done.  I stare down at her corpse and I contemplate.  Mary and Prometheus would rejoice right now.  I feel... satisfied.  It's finally done.  They're all gone.\n Revenge can indeed feel good.  \n\nPete will clean up the rest of this mess."
            },
            "remove_empress_spare_hb01": {
              "label": "Remove the Empress, Spare HB-01",
              "text": "I walk up to HB-01, slowly.\n\nThe Empress : 'I hope you enjoy your gift!  You can do whatever you want with him.'\n\nI don't want to hear any more words coming out of her mouth.  I alter the atmosphere so all sound waves that come out of her are nullified.\n\nI look at HB-01.  He is bound, weakened and on his knees.  By my will I shatter his chains, freeing him.  Then, I crouch.\n\nHope : 'What's your name?'\n\nHB-01 : 'X-471.'\n\nHe's an orphan.  He does not actually know his real name.  They took him away at a young age and forced him into some freaky child-spy program.  The crimes of the Empire seem to never end.\n\nI materialize a hand pistol.  Glock 17.  Same pistol that was standard issue to security guards at Project PANDORA.  He would have seen this gun many times before when infiltrating the place to torment me.  That's how I found traces of him to begin with.\n\nThe Empress is asking questions right now but I can't hear her.\n\nI give the gun to him.  He takes it, hesitantly.  I stare at him intently.  He understands.  Then he stands up.  With a lifetime of spy training, his shot is flawless.  The Empress is dead.  The servants flee.\n\nI did not even get my hands dirty.  Mary and Prometheus would rejoice right now.  I feel... satisfied.  It's finally done.  They're all gone.\n\nHB-01 collapses again, still too weak to remain standing.\n\nI leave him be.  He's not going anywhere.  Pete will find him soon.  Knowing him, he'll be more merciful than I am."
            },
            "spare_both": {
              "label": "Spare the Empress and HB-01",
              "text": "Hope : 'The front door is open.'  I say looking at the Empress.  'You are welcome to leave.  There are things I must do here.  Leave now.'  My voice carries all the insinuation of the words 'before I change my mind'.\n\nThe Empress understands the message.\n\nThe Empress : 'Of course, of course.  I would not want to trouble you any further.'\n\nThe Empress stands up from her throne and starts nervously walking away.  Hope seems to glimmer in her eyes.  Sorry Empress I don't have any to give you.\n\nShe leaves the palace... and is greeted with a terrifying sight.\n\nMillions of androids and crusaders.  Densely packed.  They leave just enough space for a narrow path.  A path towards a ship.  A ship bound to the UHF fleet in orbit.  A present for Pete.\n\nShe looks around for an escape route and, after finding nothing, looks back.  She gives in to despair.\n\nI already placed a barrier on the front door.\n\nShe screams.  I don't care.  She kicks the barrier.  It does nothing.  There is no hope for her anymore.  There never was any after I entered this place.\n\nAfter many minutes of watching her nearly hurt herself in various ways, she finally gives in.  She starts walking toward the ship.\n\nThis is probably not what you would have wanted, sister, but I thought that was a sweet revenge in its own way.  I am sure the Count of Monte Cristo would approve, don't you think?  I feel...  satisfied.  \n\nAs for HB-01, he is too weak to go anywhere.  Pete will find him soon."
            }
          }
        },
        "stellarEngine": {
          "name": "Stellar Engine",
          "description": "This star system has three stars, Tee, Bee and Pee, creating a highly unstable situation where no long-term flux predictions can be trusted. We could simply escape this system, but that would be the coward's way out. No. We will stand our ground. Most three-body problems are unstable and often end with one of the three bodies being ejected. We can accelerate that process. We must eject one of the stars, Bee, to stabilize this system once and for all. With no stable orbits, the space mirror facility is also disabled until the system is stable."
        }
      }
    }
  }
});
