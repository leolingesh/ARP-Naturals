// ARP Natural's Authentic Product & Business Catalog
// Data extracted strictly from ARP Natural's original rate charts and promotional posters
// Founder & Artisan: R. A. Aruna | Contact: 8489750728
//
// COSMETIC PRODUCT DISCLAIMER:
// ARP Natural's products are handcrafted cosmetic cleansing products formulated with natural herbs and vegetable oils.
// They are not intended to diagnose, treat, cure, or prevent any medical condition or skin disease.
// Results may vary depending on skin type. Always perform a small patch test before full use.

import { getProductImage, getProductGallery, SPECIALTY_CREATION_IMAGES } from '../config/images.js';

export { BUSINESS_DETAILS, BUSINESS_DETAILS as BUSINESS_INFO } from './business.js';

export const CATEGORIES = [
  "All",
  "Herbal & Traditional",
  "Nourishing & Milk Soaps",
  "Skin Glow & Brightening",
  "Clarifying & Detox",
  "Herbal Hair Care"
];

const RAW_PRODUCTS = [
  // 1. ABC soap 100g (Apple, Beetroot, Carrot)
  {
    id: "soap-1",
    sNo: 1,
    name: "ABC soap 100g",
    subtitle: "Apple, Beetroot & Carrot triple-nutrient botanical bar",
    category: "Skin Glow & Brightening",
    price: 110,
    weight: "100g",
    badge: "Popular",
    image: getProductImage("soap-1"),
    description: "Formulated with plant-derived extracts from fresh Apple, Beetroot, and Carrot to gently cleanse and revitalize dull skin.",
    ingredients: ["Fresh Apple Extract", "Beetroot Juice", "Carrot Puree", "Pure Plant Oils"],
    benefits: ["Rich in natural plant antioxidants", "Cleanses gently and brings a fresh natural feel", "100% handmade and chemical-free"]
  },
  // 2. Aavaram poo soap 100g (Senna Auriculata)
  {
    id: "soap-2",
    sNo: 2,
    name: "Aavaram poo soap 100g",
    subtitle: "Traditional golden Senna auriculata flower herbal bar",
    category: "Herbal & Traditional",
    price: 90,
    weight: "100g",
    badge: "Heritage",
    image: getProductImage("soap-2"),
    description: "Formulated with wild Aavaram poo (Senna auriculata) petals, traditionally revered in South Indian herbal skincare for refreshing skin and reducing body odor.",
    ingredients: ["Aavaram Poo (Senna Flower) Extract", "Coconut Oil", "Herbal Base"],
    benefits: ["Brings refreshed natural radiance", "Cleanses perspiration impurities", "Traditional South Indian herbal care"]
  },
  // 3. Amla soap 100g (Indian Gooseberry)
  {
    id: "soap-3",
    sNo: 3,
    name: "Amla soap 100g",
    subtitle: "Vitamin C-rich Indian Gooseberry antioxidant soap",
    category: "Herbal & Traditional",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-3"),
    description: "Pure Indian Gooseberry (Amla) infusion provides abundant natural polyphenols and Vitamin C for gentle everyday bathing.",
    ingredients: ["Fresh Amla (Indian Gooseberry) Pulp", "Pure Vegetable Oils"],
    benefits: ["Gentle antioxidant-rich cleansing", "Leaves skin feeling firm and clean", "Mild for everyday family use"]
  },
  // 4. Athimaduram soap 100g (Licorice Root)
  {
    id: "soap-4",
    sNo: 4,
    name: "Athimaduram soap 100g",
    subtitle: "Traditional Licorice root for even-looking complexion",
    category: "Skin Glow & Brightening",
    price: 120,
    weight: "100g",
    badge: "Bestseller",
    image: getProductImage("soap-4"),
    description: "Athimaduram (Mulethi / Licorice root) is traditionally appreciated in herbal skincare for helping even out sun-exposed skin and comforting sensitive areas.",
    ingredients: ["Athimaduram (Licorice Root) Extract", "Natural Herb Infusions", "Pure Plant Oils"],
    benefits: ["Refreshes sun-exposed skin", "Promotes an even-toned appearance", "Moisturizes with natural plant oils"]
  },
  // 5. Antibiotic soap 100g (Traditional Cleansing Herbal Bar)
  {
    id: "soap-5",
    sNo: 5,
    name: "Antibiotic soap 100g",
    subtitle: "Traditional cleansing herbal bar with neem & turmeric notes",
    category: "Clarifying & Detox",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-5"),
    description: "Handcrafted using traditional herbal extracts including neem and turmeric notes to thoroughly cleanse sweat, grime, and daily impurities.",
    ingredients: ["Herbal Extracts (Neem & Turmeric Notes)", "Coconut Oil", "Pure Soap Base"],
    benefits: ["Thorough everyday body cleanse", "Helps reduce persistent body odor", "100% handmade without harsh detergents"]
  },
  // 6. Beetroot soap 100g
  {
    id: "soap-6",
    sNo: 6,
    name: "Beetroot soap 100g",
    subtitle: "Natural beetroot botanical bar for radiant skin",
    category: "Skin Glow & Brightening",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-6"),
    description: "Fresh beetroot juice provides natural betalain nutrients to cleanse gently and leave tired skin feeling refreshed and supple.",
    ingredients: ["Pure Beetroot Extract", "Vegetable Glycerin", "Cold-Pressed Oils"],
    benefits: ["Restores a fresh, healthy appearance", "Promotes smooth skin texture", "Free from synthetic chemical dyes"]
  },
  // 7. Carrot soap 100g
  {
    id: "soap-7",
    sNo: 7,
    name: "Carrot soap 100g",
    subtitle: "Beta-carotene rich skin conditioning bar",
    category: "Skin Glow & Brightening",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-7"),
    description: "Formulated with fresh carrot juice rich in natural provitamin A beta-carotene to soften rough skin and cleanse gently.",
    ingredients: ["Fresh Carrot Juice", "Natural Botanical Oils"],
    benefits: ["Conditions skin with beta-carotene", "Softens rough skin patches", "Safe and mild for daily family use"]
  },
  // 8. Charcoal soap 100g (ACTUAL ARP NATURALS PHOTOGRAPH)
  {
    id: "soap-8",
    sNo: 8,
    name: "Charcoal soap 100g",
    subtitle: "Deep-pore purifying bamboo charcoal bar",
    category: "Clarifying & Detox",
    price: 90,
    weight: "100g",
    badge: "Actual Studio Product",
    image: getProductImage("soap-8"),
    description: "Steam-activated bamboo charcoal draws out surface dirt, excess sebum, and environmental dust from congested pores.",
    ingredients: ["Activated Bamboo Charcoal", "Coconut Oil", "Castor Oil"],
    benefits: ["Absorbs excess surface oil", "Deeply clarifies congested pores", "Leaves skin fresh and balanced"]
  },
  // 9. Fresh Goat milk with saffron 100g
  {
    id: "soap-9",
    sNo: 9,
    name: "Fresh Goat milk with saffron 100g",
    subtitle: "Moisturizing bar with farm goat milk & Kashmiri saffron",
    category: "Nourishing & Milk Soaps",
    price: 150,
    weight: "100g",
    badge: "Artisan Favorite",
    image: getProductImage("soap-9"),
    description: "Wholesome fresh goat milk and genuine saffron strands blended into a creamy moisturizing bar for soft, pampered skin.",
    ingredients: ["Fresh Goat Milk", "Pure Kashmiri Saffron", "Natural Plant Lipids"],
    benefits: ["Rich emollient hydration", "Brings a soft golden glow", "Gentle on sensitive and dry skin"]
  },
  // 10. Fruit soap 100g
  {
    id: "soap-10",
    sNo: 10,
    name: "Fruit soap 100g",
    subtitle: "Fruit complex for daily skin revitalization",
    category: "Skin Glow & Brightening",
    price: 110,
    weight: "100g",
    image: getProductImage("soap-10"),
    description: "A refreshing blend of natural seasonal fruit extracts containing mild fruit acids that gently clean away dull surface residue.",
    ingredients: ["Mixed Fresh Fruit Extracts", "Vegetable Oils", "Natural Essence"],
    benefits: ["Mild everyday skin polishing", "Uplifting sweet natural aroma", "Leaves skin soft and pliable"]
  },
  // 11. Goat milk soap 100g
  {
    id: "soap-11",
    sNo: 11,
    name: "Goat milk soap 100g",
    subtitle: "Lactic acid enriched conditioning bar for delicate skin",
    category: "Nourishing & Milk Soaps",
    price: 120,
    weight: "100g",
    image: getProductImage("soap-11"),
    description: "Pure farm goat milk supplies gentle natural lactic acid and rich butterfats to cushion skin without drying.",
    ingredients: ["Fresh Farm Goat Milk", "Cold-Pressed Oils"],
    benefits: ["Naturally cushions delicate skin", "Gentle emollience for dry patches", "Mild and non-irritating"]
  },
  // 12. Green gram soap 100g (Paasi Payiru)
  {
    id: "soap-12",
    sNo: 12,
    name: "Green gram soap 100g",
    subtitle: "Traditional Paasi Payiru natural pulse scrub",
    category: "Herbal & Traditional",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-12"),
    description: "Finely ground Paasi Payiru (green gram) cleanses gently, traditionally used for generations in Tamil Nadu for smooth skin.",
    ingredients: ["Finely Milled Green Gram Flour", "Pure Plant Oils"],
    benefits: ["Gentle micro-scrubbing action", "Cleanses excess surface oil", "Traditional heritage family care"]
  },
  // 13. Honey soap 100g
  {
    id: "soap-13",
    sNo: 13,
    name: "Honey soap 100g",
    subtitle: "Natural humectant bar for comfortable moisture",
    category: "Nourishing & Milk Soaps",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-13"),
    description: "Enriched with pure honey that acts as a natural humectant, holding moisture in the skin during everyday cleansing.",
    ingredients: ["Pure Raw Honey", "Plant Oils", "Vegetable Glycerin"],
    benefits: ["Helps retain comfortable moisture", "Gentle natural cleansing", "Leaves skin velvety soft"]
  },
  // 14. Herbal soap 100g
  {
    id: "soap-14",
    sNo: 14,
    name: "Herbal soap 100g",
    subtitle: "Traditional multi-herb South Indian botanical blend",
    category: "Herbal & Traditional",
    price: 110,
    weight: "100g",
    image: getProductImage("soap-14"),
    description: "A synergistic blend of hand-selected native South Indian herbs designed to refresh body and senses during morning bath rituals.",
    ingredients: ["Native Herbal Decoction", "Cold-Pressed Seed Oils"],
    benefits: ["Refreshes and deodorizes naturally", "Supports natural skin resilience", "100% herbal and free of harsh chemicals"]
  },
  // 15. Hibiscus soap 100g
  {
    id: "soap-15",
    sNo: 15,
    name: "Hibiscus soap 100g",
    subtitle: "Botanic Chemparathi flower for soft skin texture",
    category: "Herbal & Traditional",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-15"),
    description: "Fresh red hibiscus flower petals provide mild botanical acids and antioxidants to support supple, conditioned skin.",
    ingredients: ["Fresh Hibiscus Petal Extract", "Pure Plant Oils"],
    benefits: ["Conditions skin texture", "Natural botanical antioxidant protection", "Gentle everyday bar"]
  },
  // 16. Kuppai Meni soap 100g (Acalypha Indica)
  {
    id: "soap-16",
    sNo: 16,
    name: "Kuppai Meni soap 100g",
    subtitle: "Traditional Tamil herb Acalypha indica for skin soothing",
    category: "Herbal & Traditional",
    price: 90,
    weight: "100g",
    badge: "Heritage",
    image: getProductImage("soap-16"),
    description: "Kuppai Meni (Acalypha indica) is celebrated in native Tamil tradition for soothing irritated skin and refreshing the complexion.",
    ingredients: ["Fresh Kuppai Meni Leaf Extract", "Pure Plant Oils"],
    benefits: ["Gently soothes irritated skin", "Cleanses excess oil and sweat", "Authentic traditional herbal care"]
  },
  // 17. Lime soap 100g
  {
    id: "soap-17",
    sNo: 17,
    name: "Lime soap 100g",
    subtitle: "Zesty citrus bar for crisp freshness & oil control",
    category: "Clarifying & Detox",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-17"),
    description: "Fresh lime essence cleanses away grease and perspiration to leave you feeling crisp and revitalized throughout the day.",
    ingredients: ["Fresh Lime Juice", "Citrus Peel Oils", "Vegetable Soap Base"],
    benefits: ["Helps control oily shine", "Invigorating citrus shower experience", "Cleanses body odor effectively"]
  },
  // 18. Manjistha soap 100g
  {
    id: "soap-18",
    sNo: 18,
    name: "Manjistha soap 100g",
    subtitle: "Ayurvedic Indian Madder root for radiant skin",
    category: "Skin Glow & Brightening",
    price: 100,
    weight: "100g",
    image: getProductImage("soap-18"),
    description: "Manjistha (Rubia cordifolia) is appreciated in traditional Ayurveda for brightening dull skin and promoting an even-looking complexion.",
    ingredients: ["Pure Manjistha Root Extract", "Nourishing Herbal Oils"],
    benefits: ["Promotes an even-toned appearance", "Cleanses without stripping moisture", "Ayurvedic botanical formulation"]
  },
  // 19. Moringa soap 100g
  {
    id: "soap-19",
    sNo: 19,
    name: "Moringa soap 100g",
    subtitle: "Drumstick leaf botanical bar with natural nutrients",
    category: "Herbal & Traditional",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-19"),
    description: "Moringa oleifera leaves provide natural plant nutrients and antioxidants to nourish and comfort skin exposed to daily dust.",
    ingredients: ["Fresh Moringa Leaf Powder", "Pure Plant Oils"],
    benefits: ["Gentle everyday skin conditioning", "Nutrient-rich botanical wash", "Handmade with pure plant oils"]
  },
  // 20. Mint soap 100g
  {
    id: "soap-20",
    sNo: 20,
    name: "Mint soap 100g",
    subtitle: "Cooling fresh Pudina bar for summer comfort",
    category: "Clarifying & Detox",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-20"),
    description: "Fresh garden mint (Pudina) provides a mild cooling sensation on warm skin, soothing perspiration discomfort on hot days.",
    ingredients: ["Fresh Mint (Pudina) Extract", "Natural Menthol", "Plant Oils"],
    benefits: ["Provides a refreshing cool feeling", "Cleanses perspiration thoroughly", "Clean, crisp herbal aroma"]
  },
  // 21. Mysore dal soap 100g
  {
    id: "soap-21",
    sNo: 21,
    name: "Mysore dal soap 100g",
    subtitle: "Traditional red lentil protein scrub bar",
    category: "Herbal & Traditional",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-21"),
    description: "Finely milled red lentils (Mysore Paruppu) deliver gentle protein cleansing and mild exfoliation to smooth dead surface skin.",
    ingredients: ["Ground Mysore Dal Flour", "Vegetable Oils"],
    benefits: ["Gentle micro-exfoliating cleanse", "Absorbs excess surface oil", "Mild for regular daily use"]
  },
  // 22. Multhani metti soap 100g (Multani Mitti)
  {
    id: "soap-22",
    sNo: 22,
    name: "Multhani metti soap 100g",
    subtitle: "Fuller's Earth clay for excess sebum & oil balance",
    category: "Clarifying & Detox",
    price: 100,
    weight: "100g",
    image: getProductImage("soap-22"),
    description: "Natural sun-dried Fuller's Earth (Multani Mitti) absorbs excess surface oil, clarifying congested pores and leaving skin feeling clean.",
    ingredients: ["Pure Multani Mitti (Fuller's Earth Clay)", "Pure Oils"],
    benefits: ["Absorbs stubborn surface oils", "Helps keep pores feeling clean", "Leaves skin matte and balanced"]
  },
  // 23. Nalungu maavu soap 100g
  {
    id: "soap-23",
    sNo: 23,
    name: "Nalungu maavu soap 100g",
    subtitle: "Heritage bath powder soap with traditional aromatic herbs",
    category: "Herbal & Traditional",
    price: 100,
    weight: "100g",
    badge: "Heritage",
    image: getProductImage("soap-23"),
    description: "Handcrafted with authentic South Indian Nalungu Maavu herbal bath blend to keep skin fragrant, fresh, and radiant.",
    ingredients: ["Nalungu Maavu Herbal Blend", "Turmeric", "Vettiver", "Plant Oils"],
    benefits: ["Traditional aromatic bath experience", "Cleanses body odor naturally", "Softens and refreshes skin"]
  },
  // 24. Neem soap 100g
  {
    id: "soap-24",
    sNo: 24,
    name: "Neem soap 100g",
    subtitle: "Traditional Azadirachta indica purifying herbal bar",
    category: "Clarifying & Detox",
    price: 80,
    weight: "100g",
    image: getProductImage("soap-24"),
    description: "Made with cold-pressed neem oil and fresh neem leaf extract for a deeply cleansing and refreshing everyday family bath.",
    ingredients: ["Pure Neem Leaf Extract", "Cold-Pressed Neem Oil", "Coconut Oil"],
    benefits: ["Thorough purifying cleanse", "Clarifies back and body skin", "Best-value everyday family bar"]
  },
  // 25. Orange peel powder soap 100g
  {
    id: "soap-25",
    sNo: 25,
    name: "Orange peel powder soap 100g",
    subtitle: "Citrus peel scrub for refreshed skin",
    category: "Skin Glow & Brightening",
    price: 100,
    weight: "100g",
    image: getProductImage("soap-25"),
    description: "Sun-dried orange peel powder provides natural Vitamin C and gentle physical scrubbing to sweep away surface dullness.",
    ingredients: ["Sun-Dried Orange Peel Powder", "Pure Vegetable Oils"],
    benefits: ["Refreshes dull-looking skin", "Gently buffs away dead skin cells", "Uplifting natural citrus aroma"]
  },
  // 26. Papaya soap 100g
  {
    id: "soap-26",
    sNo: 26,
    name: "Papaya soap 100g",
    subtitle: "Ripe papaya enzyme bar for smooth skin",
    category: "Skin Glow & Brightening",
    price: 100,
    weight: "100g",
    image: getProductImage("soap-26"),
    description: "Enriched with ripe papaya fruit pulp containing natural papain enzymes that gently soften rough skin areas.",
    ingredients: ["Fresh Ripe Papaya Pulp", "Pure Plant Oils"],
    benefits: ["Gentle enzyme skin softening", "Evens out sun-exposed skin", "Hydrates and refreshes"]
  },
  // 27. Potato soap 100g
  {
    id: "soap-27",
    sNo: 27,
    name: "Potato soap 100g",
    subtitle: "Fresh potato juice bar for dark mark clarification",
    category: "Skin Glow & Brightening",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-27"),
    description: "Raw potato juice contains natural botanical enzymes traditionally used in home care to soothe and clarify dark marks and blemishes.",
    ingredients: ["Fresh Raw Potato Juice", "Plant Oils"],
    benefits: ["Helps clarify dark marks", "Soothes sun-exposed skin", "Gentle everyday bar"]
  },
  // 28. Pomegranate soap 100g
  {
    id: "soap-28",
    sNo: 28,
    name: "Pomegranate soap 100g",
    subtitle: "Antioxidant rich ruby pomegranate bar",
    category: "Skin Glow & Brightening",
    price: 100,
    weight: "100g",
    image: getProductImage("soap-28"),
    description: "Fresh ruby pomegranate juice delivers natural polyphenols to condition skin and support comfortable elasticity.",
    ingredients: ["Fresh Pomegranate Juice Extract", "Vegetable Oils"],
    benefits: ["Plant polyphenol protection", "Supports skin softness and bounce", "Chemical-free and gentle"]
  },
  // 29. Rose petals soap 100g
  {
    id: "soap-29",
    sNo: 29,
    name: "Rose petals soap 100g",
    subtitle: "Damask rose petals for soft soothing bath",
    category: "Nourishing & Milk Soaps",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-29"),
    description: "Crushed rose petals and floral extracts comfort delicate skin, leaving a light natural botanical aroma.",
    ingredients: ["Crushed Rose Petals", "Pure Rose Hydrosol", "Plant Oils"],
    benefits: ["Calms sensitive skin", "Softens and adds hydration", "Mild floral fragrance"]
  },
  // 30. Red wine soap 100g
  {
    id: "soap-30",
    sNo: 30,
    name: "Red wine soap 100g",
    subtitle: "Resveratrol antioxidant glow bar",
    category: "Skin Glow & Brightening",
    price: 110,
    weight: "100g",
    image: getProductImage("soap-30"),
    description: "Formulated with red grape extracts rich in resveratrol polyphenols, helping skin feel refreshed with a youthful glow.",
    ingredients: ["Fermented Red Grape Wine Extracts", "Cold-Pressed Oils"],
    benefits: ["Plant antioxidant defense", "Smoothes skin appearance", "Rich, creamy lather"]
  },
  // 31. Rice water soap 100g
  {
    id: "soap-31",
    sNo: 31,
    name: "Rice water soap 100g",
    subtitle: "Traditional fermented rice water skin bar",
    category: "Skin Glow & Brightening",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-31"),
    description: "Infused with traditional rice starch water, rich in inositol and amino acids to comfort skin and promote a smooth look.",
    ingredients: ["Fermented Rice Water Extract", "Vegetable Oils"],
    benefits: ["Refines skin appearance", "Soothes sensitized skin", "Mild for everyday use"]
  },
  // 32. Red sandal wood powder soap 100g
  {
    id: "soap-32",
    sNo: 32,
    name: "Red sandal wood powder soap 100g",
    subtitle: "Rakta Chandana traditional cooling complexion bar",
    category: "Herbal & Traditional",
    price: 130,
    weight: "100g",
    badge: "Artisan Favorite",
    image: getProductImage("soap-32"),
    description: "Pure Rakta Chandana (Red Sandalwood) powder calms and refreshes sun-exposed skin while gently nourishing.",
    ingredients: ["Pure Red Sandalwood (Rakta Chandana) Powder", "Plant Oils"],
    benefits: ["Cools and refreshes sun-exposed skin", "Smoothes skin texture", "Traditional Ayurvedic formulation"]
  },
  // 33. Shea butter soap 100g
  {
    id: "soap-33",
    sNo: 33,
    name: "Shea butter soap 100g",
    subtitle: "Deeply restorative unrefined shea butter bar",
    category: "Nourishing & Milk Soaps",
    price: 130,
    weight: "100g",
    image: getProductImage("soap-33"),
    description: "Formulated with unrefined shea butter to replenish moisture, protect against dry air, and restore skin softness.",
    ingredients: ["Raw Unrefined Shea Butter", "Cold-Pressed Olive & Coconut Oils"],
    benefits: ["Deep lipid replenishment", "Cushions dry and mature skin", "Protects against post-wash tightness"]
  },
  // 34. Sandal wood powder soap 100g
  {
    id: "soap-34",
    sNo: 34,
    name: "Sandal wood powder soap 100g",
    subtitle: "Classic Chandanam aromatic bath bar",
    category: "Herbal & Traditional",
    price: 110,
    weight: "100g",
    image: getProductImage("soap-34"),
    description: "Authentic sandalwood powder releases a timeless calming woody aroma while soothing skin during warm weather.",
    ingredients: ["Pure Sandalwood (Chandana) Powder", "Vegetable Oils"],
    benefits: ["Timeless calming woody aroma", "Cools and comforts skin", "Leaves skin soft and pleasantly scented"]
  },
  // 35. Thulashi soap 100g (Holy Basil)
  {
    id: "soap-35",
    sNo: 35,
    name: "Thulashi soap 100g",
    subtitle: "Sacred Holy Basil purifying herbal bar",
    category: "Herbal & Traditional",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-35"),
    description: "Sacred Holy Basil (Thulasi) leaf extracts thoroughly cleanse sweat and daily impurities for a revitalized feel.",
    ingredients: ["Fresh Thulashi (Holy Basil) Leaf Extract", "Pure Plant Oils"],
    benefits: ["Thoroughly cleanses body perspiration", "Leaves skin refreshed and clean", "Handmade with pure plant oils"]
  },
  // 36. Tomato soap 100g
  {
    id: "soap-36",
    sNo: 36,
    name: "Tomato soap 100g",
    subtitle: "Lycopene-rich oil balancing bar",
    category: "Clarifying & Detox",
    price: 90,
    weight: "100g",
    image: getProductImage("soap-36"),
    description: "Fresh tomato pulp rich in lycopene and natural acidity works to gently cleanse oily shine and refresh congested skin.",
    ingredients: ["Fresh Tomato Pulp", "Vegetable Oils"],
    benefits: ["Cleanses away greasy shine", "Refreshes congested skin", "Restores clear, balanced skin tone"]
  },
  // 37. Urad dal soap 100g
  {
    id: "soap-37",
    sNo: 37,
    name: "Urad dal soap 100g",
    subtitle: "Traditional Ulundhu nourishing skin-softening bar",
    category: "Herbal & Traditional",
    price: 100,
    weight: "100g",
    image: getProductImage("soap-37"),
    description: "Milled black gram (Ulundhu) provides traditional plant protein lubrication, softening coarse skin surfaces.",
    ingredients: ["Finely Ground Urad Dal", "Pure Vegetable Oils"],
    benefits: ["Nourishes with plant proteins", "Softens rough, dry skin patches", "Gentle on all skin types"]
  },
  // 38. Vettiver soap 100g
  {
    id: "soap-38",
    sNo: 38,
    name: "Vettiver soap 100g",
    subtitle: "Aromatic Khus grass root cooling bar",
    category: "Herbal & Traditional",
    price: 120,
    weight: "100g",
    image: getProductImage("soap-38"),
    description: "Pure Vettiver (Khus root) provides a deeply grounding, earthy aroma while cooling body heat during warm weather.",
    ingredients: ["Pure Vettiver (Khus Root) Extract & Powder", "Cold-Pressed Oils"],
    benefits: ["Natural cooling bath experience", "Grounding earthy root aroma", "Refreshes and softens skin"]
  },

  // 39. Specialty Three Layer Soap (ACTUAL ARP NATURALS PHOTOGRAPH)
  {
    id: "soap-specialty",
    sNo: 39,
    name: "Three Layer Soap",
    subtitle: "Fresh Goat Milk with Saffron, Manjistha & Papaya",
    category: "Nourishing & Milk Soaps",
    price: 160,
    weight: "120g",
    badge: "Actual Studio Product",
    image: getProductImage("soap-specialty"),
    description: "Our signature multi-tier handcrafted bar featured in our studio poster. Combines the creamy emollience of fresh goat milk with golden saffron, purifying manjistha root, and enzymic fresh papaya.",
    ingredients: ["Fresh Goat Milk", "Pure Saffron", "Manjistha Root", "Fresh Papaya Pulp"],
    benefits: ["Deep Moisturizing", "Natural Glow", "Comforts Delicate Skin", "Gentle on All Skin Types"]
  },

  // 40. Hair Growth Oil 250ml (ACTUAL ARP NATURALS PHOTOGRAPH)
  {
    id: "oil-250",
    sNo: 40,
    variantGroup: "hair-growth-oil",
    productType: "oil",
    name: "Hair growth oil (250ml)",
    subtitle: "Traditional Herbal Scalp & Hair Root Oil",
    category: "Herbal Hair Care",
    price: 350,
    weight: "250ml",
    badge: "Actual Studio Product",
    image: getProductImage("oil-250"),
    description: "Handcrafted traditional herbal hair oil infused with native botanicals. Formulated to condition the scalp, nourish hair roots, and support healthy hair texture.",
    ingredients: ["Traditional Native Herbs", "Pure Cold-Pressed Base Oils"],
    benefits: ["Conditions scalp and hair roots", "Nourishes dry scalp and softens hair", "Traditional botanical herb infusion", "100% natural and handmade"]
  },

  // 41. Hair Growth Oil 500ml (ACTUAL ARP NATURALS PHOTOGRAPH)
  {
    id: "oil-500",
    sNo: 41,
    variantGroup: "hair-growth-oil",
    productType: "oil",
    name: "Hair growth oil (500ml)",
    subtitle: "Value family bottle – 100% Natural Herbal Oil",
    category: "Herbal Hair Care",
    price: 700,
    weight: "500ml",
    badge: "Actual Studio Product",
    image: getProductImage("oil-500"),
    description: "The 500ml family bottle of our traditional herbal hair oil formulation. Deeply conditions roots and maintains soft, manageable hair.",
    ingredients: ["Traditional Native Herbs", "Pure Cold-Pressed Base Oils"],
    benefits: ["Nourishes scalp and roots", "Conditions dry ends and hair length", "Traditional herbal formulation", "100% natural and handmade"]
  },

  // 42. Hair Growth Oil 1000ml (ACTUAL ARP NATURALS PHOTOGRAPH)
  {
    id: "oil-1000",
    sNo: 42,
    variantGroup: "hair-growth-oil",
    productType: "oil",
    name: "Hair growth oil (1000ml)",
    subtitle: "1 Liter Jumbo Supply – Pure Botanical Hair Care",
    category: "Herbal Hair Care",
    price: 1400,
    weight: "1000ml",
    badge: "Actual Studio Product",
    image: getProductImage("oil-1000"),
    description: "The full 1-Liter economy bottle for households and long-term hair wellness. Made with care and traditional herbal expertise by R. A. Aruna.",
    ingredients: ["Traditional Native Herbs", "Pure Cold-Pressed Base Oils"],
    benefits: ["Nourishes scalp and roots", "Maintains hair softness and moisture", "Traditional native herbal infusion", "100% natural and handmade"]
  }
];

export const PRODUCTS = RAW_PRODUCTS.map((product) => ({
  ...product,
  productType: product.productType || "soap",
  images: getProductGallery(product.id),
}));

export const NATURAL_INGREDIENTS = [
  {
    name: "Aavaram Poo (Senna)",
    role: "Skin Glow & Refreshing Bath",
    origin: "Traditional South Indian Flora",
    desc: "Golden floral petals known in South Indian tradition for clearing perspiration residue and conferring a natural glow.",
    image: getProductImage("soap-2")
  },
  {
    name: "Athimaduram (Licorice Root)",
    role: "Even Skin Tone Care",
    origin: "Ayurvedic Herbal Roots",
    desc: "Natural licorice root extract traditionally used to refresh sun-exposed skin and even out complexion.",
    image: getProductImage("soap-4")
  },
  {
    name: "Kuppai Meni (Acalypha Indica)",
    role: "Traditional Skin Soothing",
    origin: "Native Tamil Herbal Flora",
    desc: "Celebrated in Siddha and folklore for soothing skin surface discomfort and cleansing excess oil.",
    image: getProductImage("soap-16")
  },
  {
    name: "Fresh Goat Milk with Saffron",
    role: "Deep Moisture & Gentle Cleanse",
    origin: "Farm Fresh Milk & Kashmiri Saffron",
    desc: "Natural lactic acid and precious saffron strands for a soothing, deeply moisturizing bath.",
    image: getProductImage("soap-9")
  }
];

export const CUSTOM_CREATIONS = [
  {
    id: "custom-amman-pacharichi",
    name: "Amman Pacharichi Soap",
    subtitle: "Traditional Amman Pachilai botanical herbal bar",
    image: SPECIALTY_CREATION_IMAGES.ammanPacharichi,
    tag: "Studio Creation"
  },
  {
    id: "custom-double-layer",
    name: "Double Layer Soap",
    subtitle: "Dual-tier Papaya & Manjistha handcrafted blend",
    image: SPECIALTY_CREATION_IMAGES.doubleLayer,
    tag: "Layered Craft"
  },
  {
    id: "custom-national-flag",
    name: "National Flag Tri-Layer Soap",
    subtitle: "Red Wine, Rice Water & Aloe Vera botanical layers",
    image: SPECIALTY_CREATION_IMAGES.nationalFlag,
    tag: "Tri-Layer Special"
  },
  {
    id: "custom-sangu-poo",
    name: "Sangu Poo Herbal Soap",
    subtitle: "Butterfly Pea flower sunflower-molded botanical bar",
    image: SPECIALTY_CREATION_IMAGES.sanguPoo,
    tag: "Floral Edition"
  },
  {
    id: "custom-aloe-vera",
    name: "Aloe Vera Soap",
    subtitle: "Cooling fresh Aloe Vera botanical bar with heart inlay",
    image: SPECIALTY_CREATION_IMAGES.aloeVera,
    tag: "Custom Favorite"
  },
  {
    id: "custom-golden-facial",
    name: "Golden Facial Soap",
    subtitle: "Luminous golden facial glow bar crafted in artisan swirl molds",
    image: SPECIALTY_CREATION_IMAGES.goldenFacial,
    tag: "Facial Special"
  },
  {
    id: "custom-sample-varieties",
    name: "Sample Soap Varieties",
    subtitle: "Assorted mini floral, leaf & heart trial soaps across herbal varieties",
    image: SPECIALTY_CREATION_IMAGES.sampleVarieties,
    tag: "Sample Pack"
  },
  {
    id: "custom-facial-oil",
    name: "Herbal Facial Oil",
    subtitle: "Botanical facial oil crafted with pure plant oils and natural herbal infusions",
    image: SPECIALTY_CREATION_IMAGES.facialOil,
    tag: "Facial Care"
  },
  {
    id: "custom-facial-serum",
    name: "Botanical Facial Serum",
    subtitle: "Concentrated herbal facial serum for everyday skin nourishment and glow",
    image: SPECIALTY_CREATION_IMAGES.facialSerum,
    tag: "Facial Care"
  },
  {
    id: "custom-nalungu-maavu-powder",
    name: "Nalungu Maavu / Facial Scrub Powder",
    subtitle: "Traditional finely milled herbal bath & facial scrub powder blend",
    image: SPECIALTY_CREATION_IMAGES.nalunguMaavuPowder,
    tag: "Herbal Powder"
  },
  {
    id: "custom-tooth-powder",
    name: "Herbal Tooth Powder",
    subtitle: "Traditional natural herbal tooth powder formulated for daily oral care",
    image: SPECIALTY_CREATION_IMAGES.toothPowder,
    tag: "Oral Care"
  }
];

export const BRAND_VALUES = [
  {
    title: "100% Natural Herbs & Oils",
    desc: "Made with genuine native botanical herbs, pure oils, and zero synthetic detergents.",
    icon: "Leaf"
  },
  {
    title: "Handmade With Love",
    desc: "Crafted in small homemade batches with attentive care by R. A. Aruna for clean, healthy skin.",
    icon: "Heart"
  },
  {
    title: "Chemical Free & Safe",
    desc: "Free from harsh chemicals, parabens, and artificial fragrances. Gentle for the whole family.",
    icon: "ShieldCheck"
  },
  {
    title: "All Customized Soaps Extra Rs. 10",
    desc: "Tailored to your personal skin needs on request for an extra Rs. 10 per bar on WhatsApp.",
    icon: "Sparkles"
  }
];

export const FAQS = [
  {
    q: "How can I order or request customized soaps?",
    a: "All customized soaps are available for an extra Rs. 10! You can contact the owner, R. A. Aruna, directly on WhatsApp at 8489750728 to discuss your preferred herbal combinations."
  },
  {
    q: "What are the sizes and rates of ARP Natural's Herbal Hair Growth Oil?",
    a: "Our Herbal Hair Growth Oil is available in 250ml (Rs. 350), 500ml (Rs. 700), and 1000ml (Rs. 1400). Formulated with native herbs to condition the scalp and hair roots."
  },
  {
    q: "Are ARP Natural's soaps safe for daily family use?",
    a: "Yes! All soaps are made with natural herbs and pure plant oils without harsh synthetic detergents. As with all botanical products, a small patch test is recommended before full use."
  },
  {
    q: "What is the weight of the soaps?",
    a: "All our standard rate chart soaps are 100g each. Our specialty Three Layer Soap is 120g."
  },
  {
    q: "Who crafts ARP Natural's products?",
    a: "All products are formulated and handcrafted by R. A. Aruna under the ARP Natural's Home Made Product brand. Contact: 8489750728."
  }
];
