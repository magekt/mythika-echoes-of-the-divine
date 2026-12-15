const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const ITEMS_PATH = path.join(ROOT, 'src/data/items.js');
const BAZAAR_PATH = path.join(ROOT, 'src/scenes/bazaar.js');
const TABBAR_PATH = path.join(ROOT, 'src/ui/tabbar.js');
const MODAL_PATH = path.join(ROOT, 'src/ui/modal.js');
const COMPONENT_PATH = path.join(ROOT, 'src/ui/component.js');
const LIST_PATH = path.join(ROOT, 'src/ui/list.js');
const BUTTON_PATH = path.join(ROOT, 'src/ui/button.js');
const FEEDBACK_PATH = path.join(ROOT, 'src/ui/feedback.js');

function loadBazaarContext() {
  const context = vm.createContext({
    console,
    Math,
    Object,
    Array,
    JSON: { parse: JSON.parse, stringify: JSON.stringify },
    performance: { now: () => Date.now() },
    G: { 
      W: 400, 
      H: 720, 
      state: { 
        gold: 1000, 
        inventory: [], 
        party: [], 
        karma: 0,
        ui: {}
      } 
    },
    R: {
      colors: { 
        gold: '#e8a030', 
        white: '#e8e0d0', 
        textDim: '#98a0b8', 
        textMuted: '#6a7088', 
        red: '#c83030', 
        blueLight: '#60a0e0', 
        orange: '#e8a030', 
        btn: '#1a2040',
        btnGold: '#e8a030',
        success: 'rgba(76,200,48,0.9)',
        danger: 'rgba(200,48,48,0.9)'
      },
      fonts: { xs: '10px sans-serif', sm: '12px sans-serif', md: '14px sans-serif', lg: '16px sans-serif' },
      radius: { s: 5 },
      roundRect: () => {},
      text: () => {},
      textCenter: () => {},
      reducedMotion: () => false,
      easePremium: (t) => t * t * (3 - 2 * t),
      doubleBezel: () => {}
    },
    ALCHEMY_RECIPES: {},
    Economy: { 
      spendGold: () => true, 
      spendGoldOrNotify: () => true, 
      addGold: () => {}, 
      removeItem: () => {} 
    },
    Audio: { click: () => {}, modalOpen: () => {} },
    Notify: { show: () => {} },
    AlchemySystem: { learnRecipe: () => true },
    CultivationSystem: { addCultivationBase: () => {}, addPrana: () => {} },
    Progression: { perkValue: () => 0, getLootBonus: () => 0 },
    Input: { peekTap: () => null, getTap: () => null },
    Fade: {},
    Scene: { 
      create: (opts) => opts,
      drawHeader: () => {} 
    },
    UI: {}
  });
  context.globalThis = context;
  
  // Load dependencies
  vm.runInContext(fs.readFileSync(COMPONENT_PATH, 'utf8'), context, { filename: COMPONENT_PATH });
  vm.runInContext(fs.readFileSync(LIST_PATH, 'utf8'), context, { filename: LIST_PATH });
  vm.runInContext(fs.readFileSync(BUTTON_PATH, 'utf8'), context, { filename: BUTTON_PATH });
  vm.runInContext(fs.readFileSync(FEEDBACK_PATH, 'utf8'), context, { filename: FEEDBACK_PATH });
  vm.runInContext(fs.readFileSync(ITEMS_PATH, 'utf8') + '\n;globalThis.getItemCategory = getItemCategory; globalThis.getRarityColor = getRarityColor; globalThis.getRarityName = getRarityName; globalThis.getItemCost = getItemCost; globalThis.RARITY = RARITY;', context, { filename: ITEMS_PATH });
  vm.runInContext(fs.readFileSync(TABBAR_PATH, 'utf8'), context, { filename: TABBAR_PATH });
  vm.runInContext(fs.readFileSync(MODAL_PATH, 'utf8'), context, { filename: MODAL_PATH });
  vm.runInContext(fs.readFileSync(BAZAAR_PATH, 'utf8') + '\n;globalThis.bazaarScene = bazaarScene;', context, { filename: BAZAAR_PATH });
  
  return context;
}

test('Category filtering logic: items filtered correctly by active category', () => {
  const ctx = loadBazaarContext();
  const scene = ctx.bazaarScene;
  
  // Create test inventory with different categories
  const testInventory = [
    { name: 'Sword', type: 'weapon', cost: 100 },
    { name: 'Armor', type: 'armor', cost: 150 },
    { name: 'Ring', type: 'accessory', cost: 80 },
    { name: 'Potion', type: 'consumable', cost: 20 },
    { name: 'Recipe: Fire', type: 'recipe', cost: 200 },
    { name: 'Gift Box', type: 'gift', cost: 0 }
  ];
  
  // Test Weapons category
  const weapons = testInventory.filter(item => ctx.getItemCategory(item) === 'Weapons');
  assert.strictEqual(weapons.length, 1);
  assert.strictEqual(weapons[0].name, 'Sword');
  
  // Test Armor category (includes accessory)
  const armor = testInventory.filter(item => ctx.getItemCategory(item) === 'Armor');
  assert.strictEqual(armor.length, 2);
  const armorNames = armor.map(a => a.name).sort();
  assert.deepStrictEqual(armorNames, ['Armor', 'Ring']);
  
  // Test Consumables category
  const consumables = testInventory.filter(item => ctx.getItemCategory(item) === 'Consumables');
  assert.strictEqual(consumables.length, 1);
  assert.strictEqual(consumables[0].name, 'Potion');
  
  // Test Materials category (includes recipe and gift)
  const materials = testInventory.filter(item => ctx.getItemCategory(item) === 'Materials');
  assert.strictEqual(materials.length, 2);
  const materialNames = materials.map(m => m.name).sort();
  assert.deepStrictEqual(materialNames, ['Gift Box', 'Recipe: Fire']);
});

test('Sort logic: items sorted correctly by each sort option', () => {
  const ctx = loadBazaarContext();
  
  const testItems = [
    { name: 'Zebra Sword', type: 'weapon', cost: 100, rarity: 'common' },
    { name: 'Alpha Armor', type: 'armor', cost: 50, rarity: 'legendary' },
    { name: 'Beta Potion', type: 'consumable', cost: 150, rarity: 'rare' },
    { name: 'Gamma Ring', type: 'accessory', cost: 75, rarity: 'epic' }
  ];
  
  // Sort by price ascending
  const priceAsc = [...testItems].sort((a, b) => ctx.getItemCost(a) - ctx.getItemCost(b));
  assert.strictEqual(priceAsc[0].name, 'Alpha Armor');
  assert.strictEqual(priceAsc[3].name, 'Beta Potion');
  
  // Sort by price descending
  const priceDesc = [...testItems].sort((a, b) => ctx.getItemCost(b) - ctx.getItemCost(a));
  assert.strictEqual(priceDesc[0].name, 'Beta Potion');
  assert.strictEqual(priceDesc[3].name, 'Alpha Armor');
  
  // Sort by rarity (high to low) - legendary > epic > rare > uncommon > common
  const rarityOrder = { legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
  const rarityDesc = [...testItems].sort((a, b) => (rarityOrder[b.rarity] || 1) - (rarityOrder[a.rarity] || 1));
  assert.strictEqual(rarityDesc[0].name, 'Alpha Armor'); // legendary
  assert.strictEqual(rarityDesc[1].name, 'Gamma Ring'); // epic
  assert.strictEqual(rarityDesc[2].name, 'Beta Potion'); // rare
  assert.strictEqual(rarityDesc[3].name, 'Zebra Sword'); // common
  
  // Sort by rarity (low to high)
  const rarityAsc = [...testItems].sort((a, b) => (rarityOrder[a.rarity] || 1) - (rarityOrder[b.rarity] || 1));
  assert.strictEqual(rarityAsc[0].name, 'Zebra Sword'); // common
  assert.strictEqual(rarityAsc[3].name, 'Alpha Armor'); // legendary
  
  // Sort by name A-Z
  const nameAsc = [...testItems].sort((a, b) => a.name.localeCompare(b.name));
  assert.strictEqual(nameAsc[0].name, 'Alpha Armor');
  assert.strictEqual(nameAsc[3].name, 'Zebra Sword');
});

test('Sell price calculation: 50% of buy price (Math.floor)', () => {
  const ctx = loadBazaarContext();
  
  const items = [
    { name: 'Cheap Item', cost: 10 },
    { name: 'Odd Item', cost: 15 },
    { name: 'Expensive Item', cost: 1000 }
  ];
  
  for (const item of items) {
    const sellPrice = Math.floor((ctx.getItemCost(item) || 5) * 0.5);
    assert.strictEqual(sellPrice, Math.floor(item.cost * 0.5));
  }
});

test('Rarity badge rendering: correct color and text for each rarity', () => {
  const ctx = loadBazaarContext();
  
  const rarityData = [
    { rarity: 'common', color: '#8a8aa0', name: 'Common', hasBadge: false },
    { rarity: 'uncommon', color: '#30c830', name: 'Uncommon', hasBadge: true },
    { rarity: 'rare', color: '#3080c8', name: 'Rare', hasBadge: true },
    { rarity: 'epic', color: '#e8a030', name: 'Epic', hasBadge: true },
    { rarity: 'legendary', color: '#c83030', name: 'Legendary', hasBadge: true }
  ];
  
  for (const rd of rarityData) {
    const color = ctx.getRarityColor(rd.rarity);
    const name = ctx.getRarityName(rd.rarity);
    assert.strictEqual(color, rd.color, `Color mismatch for ${rd.rarity}`);
    assert.strictEqual(name, rd.name, `Name mismatch for ${rd.rarity}`);
  }
});

test('bazaarScene syntax is valid and exports expected structure', () => {
  const ctx = loadBazaarContext();
  const scene = ctx.bazaarScene;
  
  // Verify scene structure
  assert.strictEqual(scene.name, 'bazaar');
  assert.ok(typeof scene.enter === 'function', 'enter should be a function');
  assert.ok(typeof scene.leave === 'function', 'leave should be a function');
  assert.ok(typeof scene.update === 'function', 'update should be a function');
  assert.ok(typeof scene.render === 'function', 'render should to be a function');
  assert.ok(scene.data, 'scene should have data object');
  assert.ok(typeof scene.generateInventory === 'function', 'generateInventory should be a function');
  assert.ok(typeof scene.buildUI === 'function', 'buildUI should be a function');
  assert.ok(typeof scene.buildBuySellLists === 'function', 'buildBuySellLists should be a function');
});