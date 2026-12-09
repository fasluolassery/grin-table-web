/**
 * ADR-0055 Q110a, Q121a: v14's real photos and videos, with v14's own descriptions.
 * Generated from index.html of Jafer's repo at commit 5b8d1b8 (live v14, 9 Dec 2026),
 * taking the largest size of each image. Paths are relative to that repo.
 */

export type V14File = { file: string; alt: string }

export const V14_MEDIA = {
  hero: {
    file: 'img/hero.webp',
    alt: 'GrinTable’s entrance at dusk, with its glowing sign on a charcoal wall beside the arched glass door',
  },
  kitchen: {
    video: {
      file: 'video/kitchen.mp4',
      alt: 'GrinTable’s open kitchen, cooks at work along the line',
    },
    still: {
      file: 'video/kitchen-poster.webp',
      alt: 'GrinTable’s open kitchen, cooks at work along the line (still)',
    },
  },
  /** Each dish name as printed on v14's photo (read 9 Dec 2026). */
  dishes: [
    {
      name: 'Signature Shrimps',
      file: 'img/dishes/signature-shrimps-1000.webp',
      alt: 'Signature Shrimps, a chef holding a long platter of shrimps, name printed on the photo',
    },
    {
      name: 'Tandoori Chicken Dum Kebab',
      file: 'img/dishes/tandoori-chicken-dum-kebab-1000.webp',
      alt: 'Tandoori Chicken Dum Kebab served on a wooden platter, name printed on the photo',
    },
    {
      name: 'Breakfast Ready',
      file: 'img/dishes/breakfast-dosa-1000.webp',
      alt: 'Breakfast Ready, a golden dosa with sambar and chutneys on a banana leaf',
    },
    {
      name: 'Kollam Mutton Curry',
      file: 'img/dishes/kollam-mutton-curry-1000.webp',
      alt: 'Kollam Mutton Curry in a steel pot on a dark table, name printed on the photo',
    },
    {
      name: 'Pidi Kozhi Porichathu',
      file: 'img/dishes/pidi-kozhi-porichathu-1000.webp',
      alt: 'Pidi Kozhi Porichathu, fried chicken on a banana leaf, name printed on the photo',
    },
    {
      name: 'Szechuan Kung Pao Chicken',
      file: 'img/dishes/szechuan-kung-pao-chicken-1000.webp',
      alt: 'Szechuan Kung Pao Chicken with cashews, name printed on the photo',
    },
    {
      name: 'Prawns Kunafa',
      file: 'img/dishes/prawns-kunafa-1000.webp',
      alt: 'Prawns Kunafa, crisp pastry-wrapped prawns on a green plate',
    },
    {
      name: 'Threaded Chicken',
      file: 'img/dishes/threaded-chicken-1000.webp',
      alt: 'Threaded Chicken with crisp noodle strands, name printed on the photo',
    },
    {
      name: 'Fish Moilee',
      file: 'img/dishes/fish-moilee-1000.webp',
      alt: 'Fish Moilee, a yellow coconut curry on a red background',
    },
    {
      name: 'Chuttulli Meen Tawa',
      file: 'img/dishes/chuttulli-meen-tawa-1000.webp',
      alt: 'Chuttulli Meen Tawa, a fried fish on a green plate, name printed on the photo',
    },
    {
      name: 'Malai Tikka',
      file: 'img/dishes/malai-tikka-1000.webp',
      alt: 'Malai Tikka with a forkful lifted from the plate',
    },
    {
      name: 'Paal Kappa Beef',
      file: 'img/dishes/paal-kappa-beef-1000.webp',
      alt: 'Paal Kappa Beef, tapioca with beef curry, name printed on the photo',
    },
    {
      name: 'Ayakura Fry',
      file: 'img/dishes/ayakura-fry-1000.webp',
      alt: 'Ayakura Fry on a banana leaf with salad, name printed on the photo',
    },
    {
      name: 'Paneer Satay with Peanut Sauce',
      file: 'img/dishes/paneer-satay-1000.webp',
      alt: 'Paneer Satay with Peanut Sauce on a white plate, name printed on the photo',
    },
    {
      name: 'Fish Chatty',
      file: 'img/dishes/fish-chatty-1000.webp',
      alt: 'Fish Chatty, a red fish curry in a clay pot, name printed on the photo',
    },
    {
      name: 'Arabic Cold Mezze Plate',
      file: 'img/dishes/arabic-cold-mezze-plate-1000.webp',
      alt: 'Arabic Cold Mezze Plate with hummus, dips and salad',
    },
    {
      name: 'Seafood Platter',
      file: 'img/dishes/seafood-platter-1000.webp',
      alt: 'Seafood Platter in a copper dish, with “See the Sea” printed above',
    },
    {
      name: 'Chattichoru',
      file: 'img/dishes/chattichoru-1000.webp',
      alt: 'Chattichoru, a clay bowl of rice with fried fish and sides on banana leaf',
    },
    {
      name: 'Raw Mango Symphony',
      file: 'img/dishes/raw-mango-symphony-1000.webp',
      alt: 'Raw Mango Symphony, a bowl of sliced raw mango and chilli',
    },
    {
      name: 'Poricha Kozhi',
      file: 'img/dishes/poricha-kozhi-1000.webp',
      alt: 'Poricha Kozhi, spiced fried chicken, name printed on the photo',
    },
    {
      name: 'Beef Chill',
      file: 'img/dishes/beef-coconut-fry-1000.webp',
      alt: 'Beef Chill, beef coconut fry with a lime being squeezed over it',
    },
    {
      name: 'Tandoori Prawns',
      file: 'img/dishes/tandoori-prawns-1000.webp',
      alt: 'Tandoori Prawns on a round wooden board, name printed on the photo',
    },
    {
      name: 'Banana Leaf Wrapped Thai Fish',
      file: 'img/dishes/banana-leaf-wrapped-thai-fish-1000.webp',
      alt: 'Banana Leaf Wrapped Thai Fish on a long plate, name printed on the photo',
    },
    {
      name: 'Navratan Korma',
      file: 'img/dishes/navratan-korma-1000.webp',
      alt: 'Navratan Korma, a creamy bowl with nuts and pomegranate, name printed on the photo',
    },
    {
      name: 'Dry Koonthal',
      file: 'img/dishes/dry-koonthal-1000.webp',
      alt: 'Dry Koonthal, fried squid rings on a banana leaf',
    },
    {
      name: 'Kuttanadan Chicken Roast',
      file: 'img/dishes/kuttanadan-chicken-roast-1000.webp',
      alt: 'Kuttanadan Chicken Roast lifted on a fork, name printed on the photo',
    },
    {
      name: 'Pandan Chicken',
      file: 'img/dishes/pandan-chicken-1000.webp',
      alt: 'Pandan Chicken, parcels wrapped in pandan leaf with a red dip',
    },
    {
      name: 'Fattoush',
      file: 'img/dishes/fattoush-1000.webp',
      alt: 'Fattoush salad on a blue plate, name printed above',
    },
    {
      name: 'Kerala Style Fried Chicken',
      file: 'img/dishes/kerala-style-fried-chicken-1000.webp',
      alt: 'Kerala Style Fried Chicken, “Crispy outside, juicy inside” printed on the photo',
    },
    {
      name: 'Tawa Fish',
      file: 'img/dishes/enchanting-tawa-fish-1000.webp',
      alt: 'Tawa Fish with fries and salad, “Enchanting” printed on the photo',
    },
    {
      name: 'Beef Coconut Fry',
      file: 'img/dishes/beef-coconut-love-1000.webp',
      alt: 'Beef Coconut Fry on a banana leaf, “Love” printed on the photo',
    },
    {
      name: 'Pasta Escalope Chicken',
      file: 'img/dishes/pasta-escalope-chicken-1000.webp',
      alt: 'Pasta Escalope Chicken with garlic bread, name printed on the photo',
    },
    {
      name: 'Meals Ready',
      file: 'img/dishes/meals-ready-1000.webp',
      alt: 'Meals Ready, a server carrying a tray of meals',
    },
    {
      name: 'Tikki Tikka Takka',
      file: 'img/dishes/tikki-tikka-takka-1000.webp',
      alt: 'Tikki Tikka Takka, a crisp tikki with melted cheese on a white plate',
    },
    {
      name: 'Mango Baked Yoghurt',
      file: 'img/dishes/mango-baked-yoghurt-1000.webp',
      alt: 'Mango Baked Yoghurt in a white bowl, “Every Bite Adrenaline” printed above',
    },
    {
      name: 'Pistachio Chocolate',
      file: 'img/dishes/pistachio-chocolate-1000.webp',
      alt: 'Pistachio Chocolate layered cake on a fork, name printed on the photo',
    },
    {
      name: 'Oven Roasted Chicken',
      file: 'img/dishes/oven-roasted-chicken-1000.webp',
      alt: 'Oven Roasted Chicken in a bowl held in two hands, Christmas special launch',
    },
  ],
  restaurant: [
    {
      file: 'img/restaurant/exterior-star-1000.webp',
      alt: 'GrinTable’s building at night with a large star of lights over the entrance',
    },
    {
      file: 'img/restaurant/space-1000.webp',
      alt: 'A table by the window in GrinTable’s dining room, with “The Space” printed on the photo',
    },
    {
      file: 'img/restaurant/dining-hall-580.webp',
      alt: 'GrinTable’s dining hall, cream chairs at long tables under rattan pendant lights, with “Your Table is Waiting” printed at the top',
    },
    {
      file: 'img/restaurant/reception-1000.webp',
      alt: 'The reception counter, a curved cream desk with a glowing strip in front of a carved screen',
    },
    {
      file: 'img/restaurant/booths-1000.webp',
      alt: 'Cream curved chairs at a dining table, warm light on a wood-panelled wall, with “your Table is waiting” printed at the top',
    },
    {
      file: 'img/restaurant/arches-1000.webp',
      alt: 'A dining area with pale green arched wall panels and the GrinTable emblem, tables set with glasses',
    },
  ],
  events: [
    {
      file: 'img/catering/decor-1000.webp',
      alt: 'A banquet stage dressed in pale pink flowers and arches',
    },
    {
      file: 'img/catering/home-is-people-1000.webp',
      alt: 'Two guests sharing dessert at a GrinTable table, with “Home is people” printed on the photo',
    },
    {
      file: 'img/catering/cake-594.webp',
      alt: 'A chocolate cake on a silver stand, ready to be cut',
    },
    { file: 'img/catering/table-649.webp', alt: 'A slice of cake and drinks on a dining table' },
    {
      file: 'img/catering/exterior-star-1000.webp',
      alt: 'GrinTable’s building at night with a large star of lights over the entrance',
    },
  ],
  eventVideos: [
    {
      title: 'Business Conference',
      video: { file: 'video/conference.mp4', alt: 'Business Conference video' },
      still: { file: 'video/conference-poster.webp', alt: 'Business Conference (still)' },
    },
    {
      title: 'Birthday Celebration',
      video: { file: 'video/birthday.mp4', alt: 'Birthday Celebration video' },
      still: { file: 'video/birthday-poster.webp', alt: 'Birthday Celebration (still)' },
    },
    {
      title: 'Team Outing',
      video: { file: 'video/outing.mp4', alt: 'Team Outing video' },
      still: { file: 'video/outing-poster.webp', alt: 'Team Outing (still)' },
    },
  ],
  team: [
    {
      file: 'img/team/team-lead-900.webp',
      alt: 'A GrinTable chef in a hairnet photographs a bowl of curry at the pass, in black and white',
    },
    {
      file: 'img/team/women-01-900.webp',
      alt: 'A GrinTable cook in a black apron stirring a steaming pot with a ladle',
    },
    {
      file: 'img/team/team-02-900.webp',
      alt: 'The same chef photographing a curry from another angle, in black and white',
    },
    { file: 'img/team/women-03-900.webp', alt: 'A GrinTable team member in a cap at the counter' },
    { file: 'img/team/women-04-900.webp', alt: 'A GrinTable server carrying a glass and a tray' },
    {
      file: 'img/team/women-02-900.webp',
      alt: 'A GrinTable cook in a cap and apron at the kitchen pass',
    },
    { file: 'img/team/women-06-900.webp', alt: 'Two GrinTable servers with a tray' },
    {
      file: 'img/team/team-chef-450.webp',
      alt: 'A GrinTable cook in a black cap and apron stirring pans at the stove',
    },
    { file: 'img/team/women-07-714.webp', alt: 'A GrinTable server in a vest, smiling' },
    {
      file: 'img/team/women-alt-900.webp',
      alt: 'A GrinTable server in a vest with the gold emblem, mid-conversation on the dining floor',
    },
    { file: 'img/team/women-05-900.webp', alt: 'A GrinTable server in a vest on the dining floor' },
    {
      file: 'img/team/women-08-818.webp',
      alt: 'A GrinTable server in a cap and gloves at a table',
    },
  ],
}
