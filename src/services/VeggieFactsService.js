import { pipeline } from '@huggingface/transformers';
import { TONE_CONFIG } from '../utils/config.js';
import { logError } from '../utils/common.js';

// Tone -> prompt instruction map
const TONE_PROMPT_MAP = {
  normal:
    'Below is an instruction that describes a task. Write a response that appropriately completes the request.\n\n### Instruction:\nWrite a short, informative, and interesting fun fact about the vegetable {vegetable}. The fact must start with the word "{vegetable}".\n\n### Response:',
  funny:
    'Below is an instruction that describes a task. Write a response that appropriately completes the request.\n\n### Instruction:\nWrite a funny, witty, and humorous fun fact about the vegetable {vegetable}. Mention "{vegetable}" in the fact.\n\n### Response:',
  professional:
    'Below is an instruction that describes a task. Write a response that appropriately completes the request.\n\n### Instruction:\nProvide a scientifically accurate, educational, and professional fun fact about the vegetable {vegetable}. Mention "{vegetable}" in the fact.\n\n### Response:',
  casual:
    'Below is an instruction that describes a task. Write a response that appropriately completes the request.\n\n### Instruction:\nShare a friendly, relaxed, and cool fun fact about the vegetable {vegetable}. Mention "{vegetable}" in the fact.\n\n### Response:',
};

// Kamus fakta cadangan (fallback) untuk menjamin keselarasan data jika AI berhalusinasi
const FALLBACK_FACTS = {
  Beetroot: {
    normal: 'Beetroot is a sweet root vegetable that has been used since ancient Roman times. It is high in fiber, folate, and vitamin C.',
    funny: "Beetroots are so red they can turn your pee pink. Don't panic, it's just the beet's way of playing a colorful prank on you!",
    professional: 'Beta vulgaris, commonly known as beetroot, is rich in inorganic nitrates which the human body converts into nitric oxide, potentially lowering blood pressure.',
    casual: "Hey, did you know beetroots are super sweet? They actually have one of the highest sugar contents of any vegetable, but they're still great for you!"
  },
  Paprika: {
    normal: 'Paprika is a ground spice made from dried red fruits of Capsicum annuum. It is rich in vitamin A and antioxidants.',
    funny: "Paprika is basically bell pepper that decided to get dried, crushed, and fancy. It's the ultimate glow-up story of the spice cabinet!",
    professional: 'Paprika is derived from dried, ground pods of Capsicum annuum. Its color is primarily due to carotenoid pigments, such as capsanthin and capsorubin.',
    casual: "Paprika is awesome for adding color to your dishes. It can range from sweet and mild to hot and smoky, depending on how it's made."
  },
  Cabbage: {
    normal: 'Cabbage is a leafy green or purple biennial plant grown as an annual vegetable crop for its dense-leaved heads. It is packed with vitamin K.',
    funny: 'Cabbage is like the introverted cousin of lettuce. It packs itself so tightly into a ball because it just wants some personal space!',
    professional: 'Brassica oleracea var. capitata, or cabbage, contains significant levels of glucosinolates, which possess antioxidant properties.',
    casual: 'Cabbage is super versatile! You can eat it raw in coleslaw, ferment it into kimchi, or stir-fry it. Plus, it lasts a long time in the fridge.'
  },
  Carrot: {
    normal: 'Carrots are root vegetables that are usually orange, though purple, black, red, white, and yellow cultivars exist. They are rich in beta-carotene.',
    funny: "Carrots were originally purple, not orange! Orange carrots were bred in the Netherlands in the 17th century, probably just to match the royal family's color.",
    professional: 'Daucus carota subsp. sativus is a root vegetable characterized by high concentrations of alpha- and beta-carotene, precursors to Vitamin A.',
    casual: 'Carrots are great for a quick snack. They are super crunchy, sweet, and actually really good for keeping your eyes healthy.'
  },
  Cauliflower: {
    normal: 'Cauliflower is one of several vegetables in the species Brassica oleracea. It is low in calories but high in vitamins and fiber.',
    funny: 'Cauliflower is just cabbage that went to college and got a degree in pretending to be rice, pizza crust, and mashed potatoes!',
    professional: 'Brassica oleracea var. botrytis consists of an edible white inflorescence meristem. It is rich in dietary fiber and vitamin C.',
    casual: 'Cauliflower is like a blank canvas. It absorbs whatever flavors you cook it with, which is why people use it for everything these days!'
  },
  Chilli: {
    normal: 'Chilli peppers are the fruits of Capsicum pepper plants, notable for their hot flavor. They contain capsaicin, which gives them their heat.',
    funny: 'Chilli peppers contain capsaicin to stop animals from eating them. Humans are the only weird species that eats them anyway because we love the pain!',
    professional: 'Capsicum frutescens contains capsaicinoids, primarily capsaicin, which bind to nociceptors in the oral cavity, inducing a thermal sensation.',
    casual: "If your mouth is burning from a hot chilli, don't drink water! Capsaicin is oil-based, so milk or yogurt will wash it away much better."
  },
  Corn: {
    normal: 'Corn, also known as maize, is a cereal grain first domesticated by indigenous peoples in southern Mexico. It is a staple food globally.',
    funny: "An ear of corn always has an even number of rows, usually 16. It's like nature's most mathematically organized snack!",
    professional: 'Zea mays, commonly referred to as maize or corn, is a monocotyledonous crop widely cultivated for food, animal feed, and biofuel production.',
    casual: 'Popcorn is actually a specific type of corn that has a hard hull. When heated, the water inside turns to steam and pops the kernel open!'
  },
  Cucumber: {
    normal: 'Cucumber is a widely cultivated vine plant in the Cucurbitaceae family that bears edible cylindrical fruits. It consists of 95% water.',
    funny: 'Cucumbers are so hydrating that eating one is basically like drinking a bottle of water, except it crunches when you bite it!',
    professional: 'Cucumis sativus is composed primarily of water (95%) and contains cucurbitacins, which impart antioxidant and anti-inflammatory activity.',
    casual: 'Pro tip: place cold cucumber slices over your eyes for ten minutes to reduce puffiness and refresh tired skin after a long day!'
  },
  Eggplant: {
    normal: 'Eggplant is a plant species in the nightshade family Solanaceae. It is grown worldwide for its edible purple fruit.',
    funny: "Eggplants were named because 18th-century cultivars looked just like white goose eggs hanging from the plant!",
    professional: 'Solanum melongena is rich in anthocyanins, particularly nasunin, a powerful antioxidant located in the purple outer skin.',
    casual: 'Eggplant acts like a sponge when cooking, absorbing sauces and oils to create rich, tender dishes like parmigiana and ratatouille.'
  },
  Garlic: {
    normal: 'Garlic is a species of bulbous flowering plant in the genus Allium. It is closely related to the onion, shallot, and leek.',
    funny: 'Garlic keeps vampires away, but mostly because nobody wants to talk to you after you eat three garlic bread slices!',
    professional: 'Allium sativum produces allicin upon mechanical damage, a organosulfur compound responsible for its antimicrobial properties.',
    casual: 'Garlic has been used for thousands of years both as a cooking staple and as a natural remedy for cold symptoms.'
  },
  Ginger: {
    normal: 'Ginger is a flowering plant whose rhizome, ginger root or ginger, is widely used as a spice and a folk medicine.',
    funny: "Ginger isn't actually a root—it's a rhizome, which is just a fancy underground stem that decided to get spicy!",
    professional: 'Zingiber officinale contains gingerols and shogaols, bioactive compounds known for antiemetic and anti-inflammatory effects.',
    casual: 'Feeling a bit nauseous or dizzy? A warm cup of ginger tea works wonders to settle your stomach naturally.'
  },
  Lettuce: {
    normal: 'Lettuce is an annual plant of the daisy family, Asteraceae. It is most often grown as a leaf vegetable for salads.',
    funny: 'Lettuce contains a mild sedative compound called lactucarium. So yes, your salad is subtly trying to put you to sleep!',
    professional: 'Lactuca sativa contains lactucin and lactucopicrin, sesquiterpene lactones exhibiting mild analgesic and sedative actions.',
    casual: 'Iceberg lettuce gets its name because it used to be shipped covered in piles of crushed ice to keep it crisp during transport.'
  },
  Onion: {
    normal: 'Onions are cultivated and consumed worldwide. They are usually served cooked, but can also be eaten raw or pickled.',
    funny: 'Onions make you cry because they release a chemical defense gas when chopped. They literally weep in self-defense!',
    professional: 'Allium cepa releases syn-propanethial-S-oxide when sliced, triggering lachrymal glands via sensory nerve stimulation.',
    casual: 'Chilling your onion in the fridge before cutting it reduces the tear-inducing fumes significantly!'
  },
  Peas: {
    normal: 'The pea is most commonly the small spherical seed or the seed-pod of the pod fruit Pisum sativum.',
    funny: 'Gregor Mendel discovered the fundamental laws of genetics using green pea plants. Basically, peas gave us modern genetics!',
    professional: 'Pisum sativum is a valuable leguminous crop capable of nitrogen fixation, offering rich dietary protein and complex carbohydrates.',
    casual: 'Frozen peas are actually frozen within hours of being harvested, preserving their sweetness and nutrients better than fresh ones sitting in store displays.'
  },
  Potato: {
    normal: 'The potato is a starchy root vegetable native to the Americas. It is a staple food in many parts of the world.',
    funny: 'Potatoes were the first vegetable ever grown in space! NASA tested growing them aboard the Space Shuttle Columbia in 1995.',
    professional: 'Solanum tuberosum is a tuber crop high in starch, potassium, and vitamin C, belonging to the nightshade family Solanaceae.',
    casual: 'Fun fact: french fries originated in Belgium, not France! American soldiers named them during WWI because the Belgian army spoke French.'
  },
  Turnip: {
    normal: 'The turnip or white turnip is a root vegetable commonly grown in temperate climates worldwide for its white, bulbous taproot.',
    funny: 'Before pumpkins became popular, people in Ireland carved jack-o-lanterns out of turnips for Halloween!',
    professional: 'Brassica rapa subsp. rapa is a cruciferous root crop containing high amounts of glucosinolates and vitamin C.',
    casual: 'Both turnip roots and turnip greens are edible! The leafy tops are full of vitamins and taste great sautéed with garlic.'
  },
  Soybean: {
    normal: 'The soybean or soya bean is a species of legume native to East Asia, widely grown for its edible bean.',
    funny: 'Soybeans can be turned into milk, cheese, meat substitutes, sauce, oil, and even bio-diesel fuel. Soybeans are basically the Swiss Army knife of plants!',
    professional: 'Glycine max is a complete plant protein containing all nine essential amino acids, alongside isoflavones such as genistein.',
    casual: 'Edamame is just young, green soybeans in the pod. They make a fantastic, high-protein snack when steamed and salted.'
  },
  Spinach: {
    normal: 'Spinach is a leafy green flowering plant native to central and western Asia. It is exceptionally rich in iron, calcium, and vitamins.',
    funny: "Popeye made spinach famous for muscle strength, but it was all based on a typo in 1870 that multiplied spinach's iron content by ten!",
    professional: 'Spinacia oleracea contains high levels of lutein, zeaxanthin, and nitrates, which contribute to macular health and vascular function.',
    casual: 'Spinach shrinks immensely when cooked. A giant pot of fresh spinach easily turns into just a single spoonful, so buy plenty!'
  }
};

export class VeggieFactsService {
  constructor() {
    this.generator = null;
    this.isModelLoaded = false;
    this.isGenerating = false;
    this.config = null;
    this.currentBackend = null;
    this.currentTone = TONE_CONFIG.defaultTone;
  }

  // Inisialisasi pipeline text2text-generation dari Transformers.js
  async loadModel(onProgress) {
    try {
      const device = 'wasm';
      this.currentBackend = device;

      onProgress && onProgress(5);

      // Gunakan model 77M (77 Juta Parameter) yang ringan (~40MB)
      this.generator = await pipeline(
        'text2text-generation',
        'Xenova/LaMini-Flan-T5-77M',
        {
          dtype: 'q4',
          device,
          progress_callback: (progressInfo) => {
            if (progressInfo && typeof progressInfo.progress === 'number') {
              const pct = Math.min(99, Math.round(progressInfo.progress));
              onProgress && onProgress(pct);
            }
          },
        },
      );

      this.isModelLoaded = true;
      onProgress && onProgress(100);

      return { backend: this.currentBackend };
    } catch (error) {
      logError('VeggieFactsService.loadModel', error);
      throw error;
    }
  }

  // Set tone (persona) yang memengaruhi isi prompt
  setTone(tone) {
    const validTones = TONE_CONFIG.availableTones.map((t) => t.value);
    if (validTones.includes(tone)) {
      this.currentTone = tone;
    }
  }

  // Validasi teks keluaran AI untuk mendeteksi halusinasi
  isValidFact(text, vegetableName) {
    if (!text || text.length < 15) return false;

    const lowerText = text.toLowerCase();
    const lowerVeg = vegetableName.toLowerCase();

    // 1. Teks harus menyebut nama sayurannya
    const cleanVeg = lowerVeg.replace(/[^a-z]/g, '');
    const hasVegName = lowerText.includes(cleanVeg) || cleanVeg.includes(lowerText);
    if (!hasVegName) return false;

    // 2. Blacklist kata-kata irrelevant/olahraga/hewan laut untuk mencegah halusinasi
    const blacklist = [
      'football', 'soccer', 'team', 'game', 'sport', 'play', 'match', 'club', 'league',
      'fish', 'ocean', 'sea', 'river', 'lake', 'swimming', 'swam', 'water for millions of years',
      'animal', 'mammal', 'bird', 'reptile', 'insect', 'dog', 'cat', 'car', 'vehicle'
    ];
    if (blacklist.some((word) => lowerText.includes(word))) {
      return false;
    }

    // 3. Harus mengandung minimal satu kata kunci makanan/tumbuhan/kesehatan
    const foodKeywords = [
      'vegetable', 'plant', 'crop', 'eat', 'food', 'cook', 'taste', 'grow', 'root', 'seed',
      'herb', 'ingredient', 'culinary', 'dish', 'vitamin', 'nutrient', 'healthy', 'bean',
      'fruit', 'leaf', 'leaves', 'tuber', 'bulb', 'spice', 'flavor', 'nature',
      'garden', 'farm', 'agriculture', 'harvest', 'recipe', 'diet', 'protein', 'source',
      'fat', 'oil', 'water', 'mineral', 'iron', 'calcium', 'potassium', 'fiber', 'sodium',
      'carbohydrate', 'calorie', 'cultivate', 'origin', 'native', 'ancient', 'history',
      'traditional', 'medicine', 'health', 'benefit', 'wild', 'species'
    ];
    return foodKeywords.some((word) => lowerText.includes(word));
  }

  // Generate fun fact dengan prompt dinamis
  async generateFacts(vegetableName) {
    if (!this.isReady() || this.isGenerating) return null;

    this.isGenerating = true;

    try {
      const toneTemplate = TONE_PROMPT_MAP[this.currentTone] || TONE_PROMPT_MAP.normal;
      const prompt = toneTemplate.replace(/{vegetable}/g, vegetableName);

      let generatedText = null;
      let attempts = 0;
      const maxAttempts = 3;

      const paramPresets = [
        { temperature: 0.3, top_p: 0.85, do_sample: true },
        { temperature: 0.15, top_p: 0.90, do_sample: true },
        { temperature: 0.5, top_p: 0.80, do_sample: true }
      ];

      while (attempts < maxAttempts) {
        const params = paramPresets[attempts];

        const output = await this.generator(prompt, {
          max_new_tokens: 120,
          temperature: params.temperature,
          top_p: params.top_p,
          do_sample: params.do_sample,
          repetition_penalty: 1.2,
        });

        const text =
          output?.[0]?.generated_text?.trim() ||
          output?.[0]?.translation_text?.trim() ||
          null;

        if (text && this.isValidFact(text, vegetableName)) {
          generatedText = text;
          break;
        }

        attempts++;
      }

      if (!generatedText) {
        generatedText =
          FALLBACK_FACTS[vegetableName]?.[this.currentTone] ||
          FALLBACK_FACTS[vegetableName]?.normal ||
          `Did you know that ${vegetableName} is a popular, nutritious crop that is loved by people worldwide?`;
      }

      return generatedText;
    } catch (error) {
      logError('VeggieFactsService.generateFacts', error);
      return (
        FALLBACK_FACTS[vegetableName]?.[this.currentTone] ||
        FALLBACK_FACTS[vegetableName]?.normal ||
        `Did you know that ${vegetableName} is a highly nutritious and widely consumed crop?`
      );
    } finally {
      this.isGenerating = false;
    }
  }

  isReady() {
    return this.isModelLoaded && this.generator !== null;
  }

  getBackend() {
    return this.currentBackend;
  }
}
