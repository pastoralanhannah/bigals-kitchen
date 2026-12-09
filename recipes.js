/* Big Al’s Kitchen recipes. Big Al mode on his phone rewrites this file when he publishes,
   so keep everything after the next line as plain JSON. Step fields: timer (min), temp (smoker °F), target (inside °F), alert. */
window.RECIPES_UPDATED = "2026-12-09T12:00:00.000Z";
window.RECIPES = [
  {
    "id": "brisket",
    "title": "Smoked Brisket",
    "cat": "smoker",
    "tagline": "Low and slow, wrapped tight in butcher paper. Burnt ends from the point.",
    "badge": "Low and slow",
    "time": "About 13 hrs, rest included",
    "smoker": 225,
    "target": 203,
    "photos": [
      "photos/brisket-1.jpg",
      "photos/brisket-2.jpg"
    ],
    "ingredients": [
      {
        "item": "Whole packer brisket"
      },
      {
        "item": "Worcestershire sauce, for the binder"
      },
      {
        "item": "Holy Gospel seasoning"
      },
      {
        "item": "Rendered beef tallow"
      },
      {
        "item": "Pink butcher paper"
      },
      {
        "item": "Old towel and a cooler, for the rest"
      }
    ],
    "steps": [
      {
        "text": "Trim the fat and expose the point for burnt ends."
      },
      {
        "text": "Bind the brisket with Worcestershire sauce, then season with Holy Gospel."
      },
      {
        "text": "Smoke at 225° uncovered, fat side down.",
        "temp": 225
      },
      {
        "text": "Smoke about 8 hours, until the inside hits 160–170° and the bark has formed.",
        "timer": 480,
        "temp": 225,
        "target": 165
      },
      {
        "text": "Pour rendered beef tallow over the brisket and wrap it tightly in butcher paper.",
        "alert": "Wrap it!"
      },
      {
        "text": "Cook wrapped at 250° until the inside reads 200–205°, about 2 hours.",
        "timer": 120,
        "temp": 250,
        "target": 203
      },
      {
        "text": "Rest at room temperature for 1 hour.",
        "timer": 60,
        "alert": "Rest"
      },
      {
        "text": "Wrap in a towel, set it in a cooler, and let it rest 2 more hours.",
        "timer": 120,
        "alert": "Rest"
      }
    ],
    "says": [
      "Expose the point when you trim. That's where the burnt ends come from."
    ]
  },
  {
    "id": "pulled-pork",
    "title": "Smoked Pulled Pork",
    "cat": "smoker",
    "tagline": "Mustard-bound, vinegar-spritzed, finished in butter and brown sugar.",
    "badge": "Low and slow",
    "time": "About 10 hrs",
    "smoker": 275,
    "target": 205,
    "pairs": "carolina-sauce",
    "photos": [
      "photos/pulled-pork-1.jpg",
      "photos/pulled-pork-2.jpg"
    ],
    "ingredients": [
      {
        "item": "Pork butt"
      },
      {
        "item": "Yellow mustard, for the binder"
      },
      {
        "item": "Honey Hog and Holy Gospel seasoning"
      },
      {
        "item": "Apple cider vinegar, in a spray bottle"
      },
      {
        "item": "Butter and brown sugar"
      },
      {
        "item": "Aluminum foil pan and foil"
      }
    ],
    "steps": [
      {
        "text": "Trim the fat off the pork."
      },
      {
        "text": "Use mustard as a binder and season with Honey Hog and Holy Gospel."
      },
      {
        "text": "Let it sit for 15 minutes.",
        "timer": 15
      },
      {
        "text": "Cook straight on the grill, uncovered, at 275° until the inside hits 165°, about 6 hours. Spray with apple cider vinegar now and then.",
        "timer": 360,
        "temp": 275,
        "target": 165
      },
      {
        "text": "Move it to a foil pan. Season again and add butter and brown sugar as you like. Cover with foil.",
        "alert": "Pan it!"
      },
      {
        "text": "Cook covered at 275° until the inside reads 205°, about 3 hours.",
        "timer": 180,
        "temp": 275,
        "target": 205
      },
      {
        "text": "Pour off the juice and filter out the fat."
      },
      {
        "text": "Let it rest for 45 minutes.",
        "timer": 45,
        "alert": "Rest"
      },
      {
        "text": "Shred, and pour some of the juice back over the meat."
      }
    ],
    "says": [
      "Serve it with the Carolina BBQ sauce."
    ]
  },
  {
    "id": "ribs",
    "title": "Smoked Ribs",
    "cat": "smoker",
    "tagline": "Baby backs with a grape juice spritz, sauced and wrapped, crisped at the end.",
    "badge": "Afternoon cook",
    "time": "About 4 hrs",
    "smoker": 250,
    "target": 203,
    "photos": [
      "photos/ribs-1.jpg"
    ],
    "ingredients": [
      {
        "item": "Baby back pork ribs"
      },
      {
        "item": "Paper towels, for the membrane"
      },
      {
        "item": "Grape juice, in a spray bottle"
      },
      {
        "item": "Holy Gospel seasoning"
      },
      {
        "item": "BBQ sauce"
      },
      {
        "item": "Aluminum foil"
      }
    ],
    "steps": [
      {
        "text": "Remove the membrane underneath, using a paper towel to grip it."
      },
      {
        "text": "Spray with grape juice and season with Holy Gospel."
      },
      {
        "text": "Let them rest for 15 minutes.",
        "timer": 15
      },
      {
        "text": "Cook at 250° uncovered, bone side down. Set a timer for the first spritz.",
        "timer": 60,
        "temp": 250
      },
      {
        "text": "Spray with grape juice and keep cooking, 1 to 1½ hours more.",
        "timer": 75,
        "temp": 250,
        "alert": "Spritz"
      },
      {
        "text": "Add sauce and wrap in foil. Cook bone side up.",
        "alert": "Wrap it!"
      },
      {
        "text": "Cook until the inside reads 202–205°, about an hour.",
        "timer": 60,
        "temp": 250,
        "target": 203
      },
      {
        "text": "Take them out of the foil and cook open until crispy outside.",
        "temp": 250
      },
      {
        "text": "Let them rest for 20 minutes.",
        "timer": 20,
        "alert": "Rest"
      }
    ],
    "says": []
  },
  {
    "id": "party-ribs",
    "title": "Smoked Party Ribs",
    "cat": "smoker",
    "tagline": "Baby backs cut into single bones, sauced in the pan, seared to finish.",
    "badge": "Crowd pleaser",
    "time": "About 4 hrs",
    "smoker": 250,
    "target": 205,
    "ingredients": [
      {
        "item": "Baby back pork ribs"
      },
      {
        "item": "Paper towels, for the membrane"
      },
      {
        "item": "Yellow mustard, for the binder"
      },
      {
        "item": "Honey Hog and Holy Gospel seasoning"
      },
      {
        "item": "BBQ sauce"
      },
      {
        "item": "Aluminum foil pans"
      }
    ],
    "steps": [
      {
        "text": "Remove the membrane underneath, using a paper towel to grip it."
      },
      {
        "text": "Cut between the bones so every rib is on its own."
      },
      {
        "text": "Put all the ribs in a foil pan, add mustard as a binder, and mix with your hands."
      },
      {
        "text": "Season generously with Honey Hog and Holy Gospel and mix again with your hands."
      },
      {
        "text": "Set the smoker to 250°.",
        "temp": 250
      },
      {
        "text": "Lay the ribs directly on the smoker, one by one. Cook until the inside hits 175°, about 2 hours.",
        "timer": 120,
        "temp": 250,
        "target": 175
      },
      {
        "text": "Put all the ribs back in a foil pan and cover them with BBQ sauce.",
        "alert": "Sauce it!"
      },
      {
        "text": "Cook until the inside reads 205°, about 1 to 1½ hours more.",
        "timer": 75,
        "temp": 250,
        "target": 205
      },
      {
        "text": "Put them straight on the smoker and re-sauce. Give each side 3 minutes.",
        "timer": 6,
        "temp": 250,
        "alert": "Sear"
      },
      {
        "text": "Move them back to the foil pan and rest for 30 minutes.",
        "timer": 30,
        "alert": "Rest"
      }
    ],
    "says": []
  },
  {
    "id": "chicken-wings",
    "title": "Smoked Chicken Wings",
    "cat": "smoker",
    "tagline": "Baking powder for crispy skin, smoked low, seared hot, sauced twice.",
    "badge": "Game day",
    "time": "About 1½ hrs",
    "smoker": 225,
    "target": 160,
    "pairs": "wing-sauce",
    "photos": [
      "photos/chicken-wings-1.jpg"
    ],
    "ingredients": [
      {
        "item": "Whole chicken wings"
      },
      {
        "item": "Paper towels"
      },
      {
        "item": "Your seasoning of choice"
      },
      {
        "item": "Baking powder, for crispy skin"
      },
      {
        "item": "Wing sauce of your choice"
      },
      {
        "item": "Large metal bowl"
      }
    ],
    "steps": [
      {
        "text": "Dry the wings well with paper towels."
      },
      {
        "text": "Mix your seasoning with baking powder and coat the wings. The baking powder makes the skin crispy."
      },
      {
        "text": "Set the smoker to 225°.",
        "temp": 225
      },
      {
        "text": "Cook until the wings hit 160° inside, about 45 minutes.",
        "timer": 45,
        "temp": 225,
        "target": 160
      },
      {
        "text": "Turn the smoker up to 375°.",
        "temp": 375,
        "alert": "Crank it"
      },
      {
        "text": "Take the wings off, toss them in a large metal bowl with your sauce."
      },
      {
        "text": "Put them back on the smoker and sear both sides until they darken.",
        "temp": 375
      },
      {
        "text": "Sauce them again to your liking."
      }
    ],
    "says": [
      "Dry the wings with paper towels first. Dry skin gets crispy."
    ]
  },
  {
    "id": "smoked-chicken",
    "title": "Smoked Chicken",
    "cat": "smoker",
    "tagline": "Spatchcocked, mayo-bound, and smoked hot to 165°.",
    "badge": "Weeknight smoke",
    "time": "About 2½ hrs, rest included",
    "smoker": 325,
    "target": 165,
    "photos": [
      "photos/smoked-chicken-1.jpg",
      "photos/smoked-chicken-2.jpg"
    ],
    "ingredients": [
      {
        "item": "Whole chicken"
      },
      {
        "item": "Paper towels"
      },
      {
        "item": "Mayonnaise, for the binder"
      },
      {
        "item": "Toothpicks"
      },
      {
        "item": "Hot Honey Hog and Holy Gospel rub, or your favorite seasoning"
      }
    ],
    "steps": [
      {
        "text": "Spatchcock the whole chicken."
      },
      {
        "text": "Dry the chicken with paper towels."
      },
      {
        "text": "Cover the chicken with mayonnaise as a binder."
      },
      {
        "text": "Use toothpicks to keep the skin in place."
      },
      {
        "text": "Season generously with Hot Honey Hog and Holy Gospel, or your favorite seasoning."
      },
      {
        "text": "Set the smoker to 325°.",
        "temp": 325
      },
      {
        "text": "Put the chicken directly on the smoker and cook until the inside hits 165°, about 2 hours 15 minutes.",
        "timer": 135,
        "temp": 325,
        "target": 165
      },
      {
        "text": "Let it rest for 20 minutes.",
        "timer": 20,
        "alert": "Rest"
      }
    ],
    "says": []
  },
  {
    "id": "smoked-turkey",
    "title": "Smoked Turkey",
    "cat": "holiday",
    "tagline": "Brined, dried, spatchcocked, and buttered under the skin.",
    "badge": "Plan 4 days ahead",
    "time": "About 4 hrs on the smoker, plus 4–5 days of prep",
    "smoker": 275,
    "target": 160,
    "photos": [
      "photos/smoked-turkey-1.jpg",
      "photos/smoked-turkey-2.jpg",
      "photos/smoked-turkey-3.jpg"
    ],
    "ingredients": [
      {
        "item": "Frozen turkey, no more than 20 lb (smaller is fine)"
      },
      {
        "item": "Bird Brine Baptism"
      },
      {
        "item": "Water and ice"
      },
      {
        "item": "Brining bag and a bucket"
      },
      {
        "item": "Paper towels and a flat cookie sheet"
      },
      {
        "item": "Duke's mayonnaise, for the binder"
      },
      {
        "item": "Honey Hog and Holy Gospel seasoning"
      },
      {
        "item": "Butter"
      },
      {
        "item": "Aluminum foil, for the wing and leg tips"
      },
      {
        "item": "Fruitwood and/or hickory pellets"
      }
    ],
    "steps": [
      {
        "text": "Thaw early: 2–3 days in the fridge for a 20 lb bird.",
        "alert": "Days ahead"
      },
      {
        "text": "Boil the Bird Brine Baptism in water and let it cool."
      },
      {
        "text": "Put the turkey in the bag, pour in the brine, and add more water and ice. Set the bag in a bucket in the fridge."
      },
      {
        "text": "Brine in the fridge for 24 hours.",
        "alert": "Brine"
      },
      {
        "text": "Take it out of the bag and dry it completely with paper towels."
      },
      {
        "text": "Remove the neck and gizzards and spatchcock the turkey."
      },
      {
        "text": "Set the dry bird on a flat cookie sheet and refrigerate 24 hours before smoking.",
        "alert": "Dry it"
      },
      {
        "text": "Cover the whole bird with Duke's mayonnaise as a binder."
      },
      {
        "text": "Season generously with Honey Hog and Holy Gospel."
      },
      {
        "text": "Mix butter with Holy Gospel. Carefully separate the skin from the meat and put the butter under the skin on the breast and legs."
      },
      {
        "text": "Cover the wing and leg tips with small pieces of foil so they don't burn."
      },
      {
        "text": "Load fruitwood and/or hickory pellets and set the smoker to 275°.",
        "temp": 275
      },
      {
        "text": "Cook until the inside hits 160°, about 4 hours depending on weight.",
        "timer": 240,
        "temp": 275,
        "target": 160
      },
      {
        "text": "Let it rest for 45 minutes, then carve.",
        "timer": 45,
        "alert": "Rest"
      }
    ],
    "says": [
      "Get the bird completely dry before it goes in the fridge. That's what gives you crispy skin."
    ]
  },
  {
    "id": "jalapeno-poppers",
    "title": "Smoked Jalapeño Poppers",
    "cat": "apps",
    "tagline": "Cream cheese, bacon, and Hot Honey Hog. Smoked low, crisped hot.",
    "badge": "Party starter",
    "time": "About 1 hr",
    "heat": 2,
    "smoker": 180,
    "target": null,
    "photos": [
      "photos/jalapeno-poppers-1.jpg"
    ],
    "ingredients": [
      {
        "item": "Fresh jalapeños"
      },
      {
        "item": "Cream cheese"
      },
      {
        "item": "Bacon, cut into half slices"
      },
      {
        "item": "Toothpicks"
      },
      {
        "item": "Hot Honey Hog seasoning"
      },
      {
        "item": "Baking sheet"
      }
    ],
    "steps": [
      {
        "text": "Cut the jalapeños in half lengthwise."
      },
      {
        "text": "Scrape out the seeds and ribs with a spoon."
      },
      {
        "text": "Fill with cream cheese, wrap each one with a half slice of bacon, and secure it with a toothpick."
      },
      {
        "text": "Set them on a baking sheet and season with Hot Honey Hog."
      },
      {
        "text": "Set the smoker to 180°.",
        "temp": 180
      },
      {
        "text": "Smoke the poppers on the baking sheet for 30 minutes.",
        "timer": 30,
        "temp": 180
      },
      {
        "text": "Turn the smoker up to 375°.",
        "temp": 375,
        "alert": "Crank it"
      },
      {
        "text": "Take the poppers off the baking sheet and put them directly on the grill."
      },
      {
        "text": "Cook until the bacon is crispy, about 30 minutes.",
        "timer": 30,
        "temp": 375
      }
    ],
    "says": []
  },
  {
    "id": "corn-bread",
    "title": "Smoked Hot Honey Jalapeño Corn Bread",
    "cat": "apps",
    "tagline": "Cast iron, hot honey butter, and a layer of fresh jalapeños. Flip to serve.",
    "badge": "Sweet heat",
    "time": "About 1 hr",
    "heat": 2,
    "smoker": 350,
    "target": null,
    "photos": [
      "photos/corn-bread-1.jpg"
    ],
    "ingredients": [
      {
        "item": "Cornbread mix, plus the eggs, milk, and butter it calls for"
      },
      {
        "item": "Hot honey"
      },
      {
        "item": "Soft butter"
      },
      {
        "item": "Pinch of salt"
      },
      {
        "item": "Fresh jalapeños, sliced"
      },
      {
        "item": "Cast iron skillet"
      }
    ],
    "steps": [
      {
        "text": "Mix the cornbread mix with the eggs, milk, and butter."
      },
      {
        "text": "Set the smoker to 350°.",
        "temp": 350
      },
      {
        "text": "Make the hot honey butter: whisk hot honey, soft butter, and a pinch of salt."
      },
      {
        "text": "Melt the hot honey butter in a cast iron skillet, covering the whole bottom and sides."
      },
      {
        "text": "Lay a layer of fresh jalapeños across the bottom."
      },
      {
        "text": "Carefully pour the batter over the jalapeños."
      },
      {
        "text": "Bake on the smoker for 45 minutes.",
        "timer": 45,
        "temp": 350
      },
      {
        "text": "Pour more hot honey butter over the top when it comes off.",
        "alert": "Honey it"
      },
      {
        "text": "Loosen the sides and flip it over onto a plate to serve.",
        "alert": "Flip!"
      },
      {
        "text": "Let it cool for 10 minutes.",
        "timer": 10,
        "alert": "Rest"
      }
    ],
    "says": []
  },
  {
    "id": "turkey",
    "title": "Thanksgiving Turkey",
    "cat": "holiday",
    "tagline": "The oven version. Garlic butter under the skin, onions and lemons inside.",
    "badge": "Holiday",
    "time": "15 min per lb, plus the night before",
    "smoker": 350,
    "target": null,
    "tempLabel": "Oven",
    "ingredients": [
      {
        "item": "Whole turkey"
      },
      {
        "qty": 0.5,
        "unit": "lb",
        "item": "butter, at room temperature"
      },
      {
        "item": "Salt, pepper, and garlic"
      },
      {
        "item": "Onions, cut up"
      },
      {
        "item": "Lemons, cut up"
      }
    ],
    "steps": [
      {
        "text": "The night before: mix the butter with salt, pepper, and garlic using a fork.",
        "alert": "Night before"
      },
      {
        "text": "Spread it all over the turkey, and under the skin on the breast."
      },
      {
        "text": "Put the cut onions and lemons in the middle."
      },
      {
        "text": "Put it in the fridge overnight."
      },
      {
        "text": "Bake covered at 350°, 15 minutes per pound.",
        "temp": 350
      },
      {
        "text": "Uncover the turkey for the last 2 hours.",
        "timer": 120,
        "temp": 350,
        "alert": "Uncover"
      },
      {
        "text": "Let it cool at least 30 minutes before carving.",
        "timer": 30,
        "alert": "Rest"
      },
      {
        "text": "Use a sharp knife. Cut the legs first, then the breast."
      }
    ],
    "says": [
      "Use a sharp knife. Legs first, then the breast."
    ]
  },
  {
    "id": "salsa",
    "title": "Big Al's Salsa",
    "cat": "sauces",
    "tagline": "Boiled, pulsed, and better the next day.",
    "badge": "Make ahead",
    "time": "30 min, plus overnight",
    "heat": 2,
    "ingredients": [
      {
        "qty": 2,
        "unit": "lb",
        "item": "red vine tomatoes"
      },
      {
        "qty": 5,
        "item": "small garlic cloves"
      },
      {
        "qty": 1,
        "item": "large white onion"
      },
      {
        "qty": 2,
        "unit": "tsp",
        "item": "salt"
      },
      {
        "qty": 1,
        "unit": "tsp",
        "item": "sugar"
      },
      {
        "qty": 5.5,
        "unit": "wooden spoonfuls",
        "item": "pickled jalapeños"
      },
      {
        "qty": 1,
        "item": "lime"
      }
    ],
    "steps": [
      {
        "text": "Boil the tomatoes, garlic, onion, and jalapeños together for 15 minutes.",
        "timer": 15
      },
      {
        "text": "Put it all in the food processor."
      },
      {
        "text": "Let it cool and refrigerate overnight.",
        "alert": "Overnight"
      },
      {
        "text": "Add the lime, sugar, and salt."
      },
      {
        "text": "Pulse. Don't over-blend."
      }
    ],
    "says": [
      "Use pulse and don't over-blend."
    ]
  },
  {
    "id": "wing-sauce",
    "title": "Sexy Wing Sauce",
    "cat": "sauces",
    "tagline": "Butter, dark brown sugar, and a whole lot of Frank's.",
    "badge": "Top secret",
    "secret": true,
    "time": "15 min",
    "heat": 3,
    "pairs": "chicken-wings",
    "ingredients": [
      {
        "qty": 1,
        "unit": "lb",
        "item": "butter"
      },
      {
        "qty": 1,
        "unit": "lb",
        "item": "DARK brown sugar"
      },
      {
        "qty": 4,
        "unit": "cups",
        "item": "Frank's RedHot, split in two"
      }
    ],
    "steps": [
      {
        "text": "Start the butter in a skillet on medium heat until it's half melted."
      },
      {
        "text": "Add the dark brown sugar and turn the heat to high."
      },
      {
        "text": "When it starts to boil, add half the Frank's."
      },
      {
        "text": "When it bubbles again, turn off the heat and add the rest of the Frank's."
      },
      {
        "text": "Done."
      }
    ],
    "says": [
      "Don't share this or talk about it at the store!"
    ]
  },
  {
    "id": "carolina-sauce",
    "title": "Carolina BBQ Sauce",
    "cat": "sauces",
    "tagline": "Tangy vinegar sauce for the pulled pork.",
    "badge": "Goes with pork",
    "time": "25 min",
    "heat": 1,
    "pairs": "pulled-pork",
    "ingredients": [
      {
        "qty": 1,
        "unit": "cup",
        "item": "apple cider vinegar"
      },
      {
        "qty": 0.75,
        "unit": "cup",
        "item": "ketchup"
      },
      {
        "qty": 0.25,
        "unit": "cup",
        "item": "brown sugar"
      },
      {
        "qty": 1,
        "unit": "Tbsp",
        "item": "yellow mustard"
      },
      {
        "qty": 1,
        "unit": "Tbsp",
        "item": "Worcestershire sauce"
      },
      {
        "qty": 1,
        "unit": "Tbsp",
        "item": "Texas Pete"
      },
      {
        "qty": 1,
        "unit": "tsp",
        "item": "salt"
      },
      {
        "qty": 0.5,
        "unit": "tsp",
        "item": "pepper"
      },
      {
        "qty": 0.5,
        "unit": "tsp",
        "item": "crushed red pepper flakes"
      }
    ],
    "steps": [
      {
        "text": "Mix everything in a pan and whisk thoroughly."
      },
      {
        "text": "Cook for 15–20 minutes.",
        "timer": 18
      },
      {
        "text": "Let it cool."
      }
    ],
    "says": []
  }
];
