const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const ITEMS_PATH = path.join(ROOT, 'src/data/items.js');

function loadItems() {
  const context = vm.createContext({
    console,
    Math,
    Object,
    Array,
    G: { state: { gold: 1000, inventory: [], party: [], karma: 0 } },
    R: {
      colors: { gold: '#e8a030', white: '#e8e0d0', textDim: '#98a0b8', textMuted: '#6a7088', red: '#c83030', blueLight: '#60a0e0', orange: '#e8a030', btn: '#1a2040' },
      fonts: { xs: '10px sans-serif', sm: '12px sans-serif', md: '14px sans-serif', lg: '16px sans-serif' },
      radius: { s: 5 },
      roundRect: () => {},
      text: () => {},
      textCenter: () => {}
    },
    ALCHEMY_RECIPES: {},
    Economy: { spendGold: () => true, spendGoldOrNotify: () => true, addGold: () => {}, removeItem: () => {} },
    Audio: { click: () => {} },
    Notify: { show: () => {} },
    AlchemySystem: { learnRecipe: () => true },
    CultivationSystem: { addCultivationBase: () => {}, addPrana: () => {} },
    Progression: { perkValue: () => 0, getLootBonus: () => 0 }
  });
  context.globalThis = context;
  vm.runInContext(
    fs.readFileSync(ITEMS_PATH, 'utf8') +
    '\n;globalThis.getItemCategory = getItemCategory; globalThis.getRarityColor = getRarityColor; globalThis.getRarityName = getRarityName; globalThis.RARITY = RARITY;',
    context,
    { filename: ITEMS_PATH }
  );
  return context;
}

test('getItemCategory returns correct category for each item type', () => {
  const ctx = loadItems();
  
  const weaponItem = { type: 'weapon', name: 'Test Sword' };
  const armorItem = { type: 'armor', name: 'Test Armor' };
  const accessoryItem = { type: 'accessory', name: 'Test Ring' };
  const consumableItem = { type: 'consumable', name: 'Test Potion' };
  const recipeItem = { type: 'recipe', name: 'Test Recipe' };
  const giftItem = { type: 'gift', name: 'Test Gift' };
  const unknownItem = { type: 'unknown', name: 'Test Unknown' };
  
  assert.strictEqual(ctx.getItemCategory(weaponItem), 'Weapons', 'weapon should map to Weapons');
  assert.strictEqual(ctx.getItemCategory(armorItem), 'Armor', 'armor should map to Armor');
  assert.strictEqual(ctx.getItemCategory(accessoryItem), 'Armor', 'accessory should map to Armor');
  assert.strictEqual(ctx.getItemCategory(consumableItem), 'Consumables', 'consumable should map to Consumables');
  assert.strictEqual(ctx.getItemCategory(recipeItem), 'Materials', 'recipe should map to Materials');
  assert.strictEqual(ctx.getItemCategory(giftItem), 'Materials', 'gift should map to Materials');
  assert.strictEqual(ctx.getItemCategory(unknownItem), 'Materials', 'unknown should map to Materials');
});

test('RARITY object has correct color values matching design tokens', () => {
  const ctx = loadItems();
  
  assert.strictEqual(ctx.RARITY.common.color, '#8a8aa0', 'common should be #8a8aa0');
  assert.strictEqual(ctx.RARITY.uncommon.color, '#30c830', 'uncommon should be #30c830');
  assert.strictEqual(ctx.RARITY.rare.color, '#3080c8', 'rare should be #3080c8');
  assert.strictEqual(ctx.RARITY.epic.color, '#e8a030', 'epic should be #e8a030');
  assert.strictEqual(ctx.RARITY.legendary.color, '#c83030', 'legendary should be #c83030');
});

test('getRarityColor returns correct hex color for each rarity tier', () => {
  const ctx = loadItems();
  
  assert.strictEqual(ctx.getRarityColor('common'), '#8a8aa0');
  assert.strictEqual(ctx.getRarityColor('uncommon'), '#30c830');
  assert.strictEqual(ctx.getRarityColor('rare'), '#3080c8');
  assert.strictEqual(ctx.getRarityColor('epic'), '#e8a030');
  assert.strictEqual(ctx.getRarityColor('legendary'), '#c83030');
  assert.strictEqual(ctx.getRarityColor('unknown'), '#8a8aa0', 'unknown rarity should default to common');
});

test('getRarityName returns correct display names', () => {
  const ctx = loadItems();
  
  assert.strictEqual(ctx.getRarityName('common'), 'Common');
  assert.strictEqual(ctx.getRarityName('uncommon'), 'Uncommon');
  assert.strictEqual(ctx.getRarityName('rare'), 'Rare');
  assert.strictEqual(ctx.getRarityName('epic'), 'Epic');
  assert.strictEqual(ctx.getRarityName('legendary'), 'Legendary');
  assert.strictEqual(ctx.getRarityName('unknown'), 'Common', 'unknown rarity should default to Common');
});