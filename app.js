/* =========================================================
   Health-Life — pure static app
   ========================================================= */

let products = [];
let currentView = 'about';
let currentLang = localStorage.getItem('hl_lang') || 'pl';
let personas = [];
let activePersonaId = null;
let editingPersonaId = null; // null = list mode, 'new' = create, id = edit

const ACTIVITY_MULT = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very: 1.9,
};

function defaultPersona() {
  return {
    id: 'p_' + Date.now(),
    name: '', // filled with t() on first load
    sex: 'male',
    age: 30,
    weight: 70,
    height: 180,
    activity: 'moderate',
  };
}

function loadPersonas() {
  try {
    const raw = localStorage.getItem('hl_personas');
    personas = raw ? JSON.parse(raw) : [];
  } catch {
    personas = [];
  }
  if (personas.length === 0) {
    const p = defaultPersona();
    p.name = t('personas_default_name');
    personas = [p];
    savePersonas();
  }
  activePersonaId = localStorage.getItem('hl_active_persona') || personas[0].id;
  if (!personas.find(p => p.id === activePersonaId)) {
    activePersonaId = personas[0].id;
  }
}

function savePersonas() {
  localStorage.setItem('hl_personas', JSON.stringify(personas));
  localStorage.setItem('hl_active_persona', activePersonaId);
}

function getActivePersona() {
  return personas.find(p => p.id === activePersonaId) || personas[0];
}

function calcBMR(p) {
  // Mifflin-St Jeor
  const base = 10 * p.weight + 6.25 * p.height - 5 * p.age;
  return p.sex === 'male' ? base + 5 : base - 161;
}

function calcTDEE(p) {
  return calcBMR(p) * (ACTIVITY_MULT[p.activity] || 1.55);
}

function calcBMI(p) {
  const m = p.height / 100;
  return p.weight / (m * m);
}

// Nutrient keys → i18n key mapping
const NUTRIENT_KEYS = [
  { key: 'calories',         i18n: 'n_calories',         unit: 'kcal' },
  { key: 'Fiber',            i18n: 'n_fiber',            unit: 'g' },
  { key: 'Protein',          i18n: 'n_protein',          unit: 'g' },
  { key: 'Carbohydrates',    i18n: 'n_carbohydrates',    unit: 'g' },
  { key: 'Fat',              i18n: 'n_fat',              unit: 'g' },
  { key: 'vitamin A',        i18n: 'n_vitamin_a',        unit: 'µg' },
  { key: 'vitamin D1',       i18n: 'n_vitamin_d1',       unit: 'µg' },
  { key: 'vitamin D2',       i18n: 'n_vitamin_d2',       unit: 'µg' },
  { key: 'vitamin D3',       i18n: 'n_vitamin_d3',       unit: 'µg' },
  { key: 'vitamin D4',       i18n: 'n_vitamin_d4',       unit: 'µg' },
  { key: 'vitamin D5',       i18n: 'n_vitamin_d5',       unit: 'µg' },
  { key: 'vitamin E',        i18n: 'n_vitamin_e',        unit: 'mg' },
  { key: 'vitamin K1',       i18n: 'n_vitamin_k1',       unit: 'µg' },
  { key: 'vitamin K2',       i18n: 'n_vitamin_k2',       unit: 'µg' },
  { key: 'vitamin C',        i18n: 'n_vitamin_c',        unit: 'mg' },
  { key: 'vitamin B1',       i18n: 'n_vitamin_b1',       unit: 'mg' },
  { key: 'vitamin B2',       i18n: 'n_vitamin_b2',       unit: 'mg' },
  { key: 'vitamin B3',       i18n: 'n_vitamin_b3',       unit: 'mg' },
  { key: 'vitamin B6',       i18n: 'n_vitamin_b6',       unit: 'mg' },
  { key: 'folic acid',       i18n: 'n_folic_acid',       unit: 'µg' },
  { key: 'vitamin B12',      i18n: 'n_vitamin_b12',      unit: 'µg' },
  { key: 'biotin',           i18n: 'n_biotin',           unit: 'µg' },
  { key: 'pantothenic acid', i18n: 'n_pantothenic_acid', unit: 'mg' },
  { key: 'chlorine',         i18n: 'n_chlorine',         unit: 'mg' },
  { key: 'calcium',          i18n: 'n_calcium',          unit: 'mg' },
  { key: 'phosphorus',       i18n: 'n_phosphorus',       unit: 'mg' },
  { key: 'magnesium',        i18n: 'n_magnesium',        unit: 'mg' },
  { key: 'iron',             i18n: 'n_iron',             unit: 'mg' },
  { key: 'zinc',             i18n: 'n_zinc',             unit: 'mg' },
  { key: 'copper',           i18n: 'n_copper',           unit: 'mg' },
  { key: 'manganese',        i18n: 'n_manganese',        unit: 'mg' },
  { key: 'fluorine',         i18n: 'n_fluorine',         unit: 'mg' },
  { key: 'selenium',         i18n: 'n_selenium',         unit: 'µg' },
  { key: 'chrome',           i18n: 'n_chrome',           unit: 'µg' },
  { key: 'molybdenum',       i18n: 'n_molybdenum',       unit: 'µg' },
  { key: 'iodine',           i18n: 'n_iodine',           unit: 'µg' },
];

// Diet templates (product names stay EN — they match products.json)
const PRODUCT_CATEGORY = {
  "Cod": "fish",
  "Tuna": "fish",
  "Mackerel": "fish",
  "Herring": "fish",
  "Trout": "fish",
  "Carp": "fish",
  "Sardine": "fish",
  "Pollock": "fish",
  "Sea Bass": "fish",
  "Halibut": "fish",
  "Salmon Fillet": "fish",
  "Beef Steak": "meat",
  "Chicken Breast": "meat",
  "Pork Chop": "meat",
  "Lamb Leg": "meat",
  "Turkey Breast": "meat",
  "Milk": "dairy",
  "Cheese": "dairy",
  "Butter": "dairy",
  "Buttermilk": "dairy",
  "Cream": "dairy",
  "Kefir": "dairy",
  "Yogurt": "dairy",
  "Eggs": "eggs",
  "Chickpeas": "legumes",
  "Lima Beans": "legumes",
  "Kidney Beans": "legumes",
  "Lentils": "legumes",
  "Peas": "legumes",
  "Soybeans": "legumes",
  "Green Beans": "legumes",
  "Brazil Nut": "nuts",
  "Hazelnut": "nuts",
  "Walnut": "nuts",
  "Peanut": "nuts",
  "Pine Nut": "nuts",
  "Pistachio": "nuts",
  "Coconut": "nuts",
  "Apple": "fruits",
  "Apricot": "fruits",
  "Aronia": "fruits",
  "Avocado": "fruits",
  "Banana": "fruits",
  "Blackberry": "fruits",
  "Blackcurrant": "fruits",
  "Blackthorn": "fruits",
  "Blueberry": "fruits",
  "Cherry": "fruits",
  "Cranberry": "fruits",
  "Currant": "fruits",
  "Date": "fruits",
  "Elderberry": "fruits",
  "Fig": "fruits",
  "Grape": "fruits",
  "Grapefruit": "fruits",
  "Guava": "fruits",
  "Kiwi": "fruits",
  "Kumquat": "fruits",
  "Lemon": "fruits",
  "Lime": "fruits",
  "Lychee": "fruits",
  "Mandarin Orange": "fruits",
  "Mango": "fruits",
  "Melon": "fruits",
  "Nectarine": "fruits",
  "Olive": "fruits",
  "Orange": "fruits",
  "Papaya": "fruits",
  "Peach": "fruits",
  "Pear": "fruits",
  "Persimmon": "fruits",
  "Pineapple": "fruits",
  "Plum": "fruits",
  "Pomegranate": "fruits",
  "Prickly Pear": "fruits",
  "Quince": "fruits",
  "Raspberry": "fruits",
  "Sea Buckthorn": "fruits",
  "Strawberry": "fruits",
  "Watermelon": "fruits",
  "Wild Rose": "fruits",
  "Artichoke": "vegetables",
  "Arugula": "vegetables",
  "Asparagus": "vegetables",
  "Beetroot": "vegetables",
  "Bell Pepper": "vegetables",
  "Broccoli": "vegetables",
  "Brussels Sprouts": "vegetables",
  "Cabbage": "vegetables",
  "Capers": "vegetables",
  "Carrot": "vegetables",
  "Cauliflower": "vegetables",
  "Celery": "vegetables",
  "Chives": "vegetables",
  "Corn": "vegetables",
  "Corn Salad": "vegetables",
  "Cress": "vegetables",
  "Cucumber": "vegetables",
  "Dill": "vegetables",
  "Eggplant": "vegetables",
  "Fennel": "vegetables",
  "Garlic": "vegetables",
  "Horseradish": "vegetables",
  "Kale": "vegetables",
  "Kohlrabi": "vegetables",
  "Leek": "vegetables",
  "Lettuce": "vegetables",
  "Onion": "vegetables",
  "Parsley": "vegetables",
  "Parsnip": "vegetables",
  "Pattypan Squash": "vegetables",
  "Potato": "vegetables",
  "Pumpkin": "vegetables",
  "Radish": "vegetables",
  "Radish Sprouts": "vegetables",
  "Rhubarb": "vegetables",
  "Shallot": "vegetables",
  "Sorrel": "vegetables",
  "Spinach": "vegetables",
  "Sweet Potato": "vegetables",
  "Tomato": "vegetables",
  "Turnip": "vegetables",
  "Zucchini": "vegetables"
};

const DIET_TEMPLATES = [
  {
    nameKey: 'diet_hp_name',
    descKey: 'diet_hp_desc',
    items: [
      { name: 'Chicken Breast', grams: 200 },
      { name: 'Eggs', grams: 100 },
      { name: 'Broccoli', grams: 150 },
      { name: 'Sweet Potato', grams: 200 },
      { name: 'Chickpeas', grams: 100 },
    ]
  },
  {
    nameKey: 'diet_veg_name',
    descKey: 'diet_veg_desc',
    items: [
      { name: 'Chickpeas', grams: 150 },
      { name: 'Lima Beans', grams: 120 },
      { name: 'Broccoli', grams: 200 },
      { name: 'Sweet Potato', grams: 180 },
      { name: 'Eggs', grams: 100 },
      { name: 'Cheese', grams: 40 },
    ]
  },
  {
    nameKey: 'diet_o3_name',
    descKey: 'diet_o3_desc',
    items: [
      { name: 'Salmon Fillet', grams: 180 },
      { name: 'Eggs', grams: 100 },
      { name: 'Broccoli', grams: 150 },
      { name: 'Zucchini', grams: 150 },
      { name: 'Sweet Potato', grams: 150 },
    ]
  },
  {
    nameKey: 'diet_lc_name',
    descKey: 'diet_lc_desc',
    items: [
      { name: 'Zucchini', grams: 300 },
      { name: 'Broccoli', grams: 250 },
      { name: 'Eggplant', grams: 200 },
      { name: 'Chicken Breast', grams: 150 },
      { name: 'Turnip', grams: 150 },
    ]
  }
];

// =========================================================
// i18n
// =========================================================

function t(key, vars = {}) {
  const dict = LANG[currentLang] || LANG.pl;
  let str = dict[key] ?? LANG.pl[key] ?? key;
  Object.keys(vars).forEach(k => {
    str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
  });
  return str;
}

function setLang(lang) {
  if (!LANG[lang]) return;
  currentLang = lang;
  localStorage.setItem('hl_lang', lang);
  document.documentElement.lang = lang;
  updateMenuLabels();
  renderView(currentView);
}

function updateMenuLabels() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
}

// =========================================================
// INIT
// =========================================================

document.addEventListener('DOMContentLoaded', async () => {
  document.documentElement.lang = currentLang;
  updateMenuLabels();
  loadPersonas();

  try {
    const res = await fetch('products.json');
    if (!res.ok) throw new Error('load failed');
    products = await res.json();
    products.sort((a, b) => a.name.localeCompare(b.name));
  } catch (err) {
    console.error(err);
    document.getElementById('content').innerHTML =
      `<div class="empty-state"><h2>${t('error_title')}</h2><p>${t('error_load')}</p></div>`;
    return;
  }

  setupNav();
  setupModal();
  renderView('about');
});

// =========================================================
// NAVIGATION
// =========================================================

function setupNav() {
  const sidebar = document.getElementById('sidebar');
  const toggle = document.getElementById('menu-toggle');

  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('expanded');
  });

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderView(btn.dataset.view);
    });
  });
}

function renderView(view) {
  if (view !== 'personas') editingPersonaId = null;
  currentView = view;
  const content = document.getElementById('content');

  switch (view) {
    case 'about':
      content.innerHTML = renderAbout();
      break;
    case 'calculator':
      content.innerHTML = renderCalculator();
      initCalculator();
      break;
    case 'wiki':
      content.innerHTML = renderWiki();
      initWiki();
      break;
    case 'diets':
      content.innerHTML = renderDiets();
      initDiets();
      break;
    case 'personas':
      content.innerHTML = renderPersonas();
      initPersonas();
      break;
    case 'creator':
      content.innerHTML = renderCreator();
      break;
    case 'settings':
      content.innerHTML = renderSettings();
      initSettings();
      break;
  }
}

// =========================================================
// ABOUT
// =========================================================

function renderAbout() {
  return `
    <div class="about-box">
      <h1>${t('about_title')}</h1>
      <p>${t('about_p1')}</p>
      <p>${t('about_p2', { count: products.length })}</p>
      <h2>${t('about_h2')}</h2>
      <p>${t('about_calc')}</p>
      <p>${t('about_wiki')}</p>
      <p>${t('about_diets')}</p>
      <p style="margin-top:24px;font-size:0.9rem;color:var(--text-muted)">
        ${t('about_note')}
      </p>
    </div>
  `;
}

// =========================================================
// CREATOR
// =========================================================

function renderCreator() {
  return `
    <div class="about-box">
      <h1>${t('creator_title')}</h1>
      <p>${t('creator_p1')}</p>
      <p>${t('creator_p2')}</p>
      <p>${t('creator_p3')}</p>
    </div>
  `;
}

// =========================================================
// PERSONAS
// =========================================================

function renderPersonas() {
  if (editingPersonaId !== null) {
    return renderPersonaForm();
  }

  const cards = personas.map(p => {
    const isActive = p.id === activePersonaId;
    const bmr = calcBMR(p);
    const tdee = calcTDEE(p);
    const bmi = calcBMI(p);
    const sexLabel = p.sex === 'male' ? t('personas_sex_male') : t('personas_sex_female');
    return `
      <div class="persona-card ${isActive ? 'active' : ''}" data-id="${p.id}">
        <div class="persona-header">
          <h3>${escapeHtml(p.name)}</h3>
          ${isActive ? `<span class="badge">${t('personas_active')}</span>` : ''}
        </div>
        <div class="persona-meta">
          ${sexLabel} · ${p.age} · ${p.weight} kg · ${p.height} cm
        </div>
        <div class="persona-stats">
          <div><span class="n-label">${t('personas_bmr')}</span><strong>${Math.round(bmr)}</strong> kcal</div>
          <div><span class="n-label">${t('personas_tdee')}</span><strong>${Math.round(tdee)}</strong> kcal</div>
          <div><span class="n-label">${t('personas_bmi')}</span><strong>${bmi.toFixed(1)}</strong></div>
        </div>
        <div class="persona-actions">
          ${!isActive ? `<button class="btn btn-ghost btn-sm" data-action="activate">${t('personas_set_active')}</button>` : ''}
          <button class="btn btn-ghost btn-sm" data-action="edit">${t('personas_edit')}</button>
          <button class="btn btn-danger btn-sm" data-action="delete">${t('personas_delete')}</button>
        </div>
      </div>
    `;
  }).join('');

  return `
    <h1>${t('personas_title')}</h1>
    <p style="margin-bottom:20px">${t('personas_intro')}</p>
    <div class="toolbar">
      <button class="btn btn-primary" id="persona-add">${t('personas_add')}</button>
    </div>
    <div class="personas-grid">
      ${personas.length ? cards : `<div class="empty-state">${t('personas_empty')}</div>`}
    </div>
  `;
}

function renderPersonaForm() {
  const isNew = editingPersonaId === 'new';
  const p = isNew
    ? { name: '', sex: 'male', age: 30, weight: 70, height: 180, activity: 'moderate' }
    : personas.find(x => x.id === editingPersonaId) || defaultPersona();

  return `
    <h1>${isNew ? t('personas_add') : t('personas_edit')}</h1>
    <form id="persona-form" class="persona-form">
      <label>${t('personas_name')}
        <input type="text" name="name" value="${escapeHtml(p.name)}" required maxlength="40">
      </label>
      <label>${t('personas_sex')}
        <select name="sex">
          <option value="male" ${p.sex === 'male' ? 'selected' : ''}>${t('personas_sex_male')}</option>
          <option value="female" ${p.sex === 'female' ? 'selected' : ''}>${t('personas_sex_female')}</option>
        </select>
      </label>
      <label>${t('personas_age')}
        <input type="number" name="age" value="${p.age}" min="1" max="120" required>
      </label>
      <label>${t('personas_weight')}
        <input type="number" name="weight" value="${p.weight}" min="20" max="300" step="0.1" required>
      </label>
      <label>${t('personas_height')}
        <input type="number" name="height" value="${p.height}" min="50" max="250" required>
      </label>
      <label>${t('personas_activity')}
        <select name="activity">
          <option value="sedentary" ${p.activity === 'sedentary' ? 'selected' : ''}>${t('personas_act_sedentary')}</option>
          <option value="light" ${p.activity === 'light' ? 'selected' : ''}>${t('personas_act_light')}</option>
          <option value="moderate" ${p.activity === 'moderate' ? 'selected' : ''}>${t('personas_act_moderate')}</option>
          <option value="active" ${p.activity === 'active' ? 'selected' : ''}>${t('personas_act_active')}</option>
          <option value="very" ${p.activity === 'very' ? 'selected' : ''}>${t('personas_act_very')}</option>
        </select>
      </label>
      <div class="toolbar" style="margin-top:8px">
        <button type="submit" class="btn btn-primary">${t('personas_save')}</button>
        <button type="button" class="btn btn-ghost" id="persona-cancel">${t('personas_cancel')}</button>
      </div>
    </form>
  `;
}

function initPersonas() {
  if (editingPersonaId !== null) {
    document.getElementById('persona-cancel').addEventListener('click', () => {
      editingPersonaId = null;
      renderView('personas');
    });
    document.getElementById('persona-form').addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = {
        name: String(fd.get('name')).trim() || t('personas_default_name'),
        sex: fd.get('sex'),
        age: Number(fd.get('age')),
        weight: Number(fd.get('weight')),
        height: Number(fd.get('height')),
        activity: fd.get('activity'),
      };
      if (editingPersonaId === 'new') {
        const p = { id: 'p_' + Date.now() + Math.random().toString(36).slice(2, 7), ...data };
        personas.push(p);
        if (personas.length === 1) activePersonaId = p.id;
      } else {
        const idx = personas.findIndex(x => x.id === editingPersonaId);
        if (idx >= 0) personas[idx] = { ...personas[idx], ...data };
      }
      savePersonas();
      editingPersonaId = null;
      renderView('personas');
    });
    return;
  }

  document.getElementById('persona-add')?.addEventListener('click', () => {
    editingPersonaId = 'new';
    renderView('personas');
  });

  document.querySelectorAll('.persona-card').forEach(card => {
    const id = card.dataset.id;
    card.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const action = btn.dataset.action;
        if (action === 'activate') {
          activePersonaId = id;
          savePersonas();
          renderView('personas');
        } else if (action === 'edit') {
          editingPersonaId = id;
          renderView('personas');
        } else if (action === 'delete') {
          if (!confirm(t('personas_confirm_delete'))) return;
          personas = personas.filter(p => p.id !== id);
          if (personas.length === 0) {
            const p = defaultPersona();
            p.name = t('personas_default_name');
            personas = [p];
            activePersonaId = p.id;
          } else if (activePersonaId === id) {
            activePersonaId = personas[0].id;
          }
          savePersonas();
          renderView('personas');
        }
      });
    });
  });
}

// =========================================================
// SETTINGS
// =========================================================

function renderSettings() {
  return `
    <div class="about-box">
      <h1>${t('settings_title')}</h1>
      <h2>${t('settings_lang')}</h2>
      <div class="settings-row">
        <select id="lang-select">
          <option value="pl" ${currentLang === 'pl' ? 'selected' : ''}>Polski</option>
          <option value="en" ${currentLang === 'en' ? 'selected' : ''}>English</option>
        </select>
      </div>
      <p style="margin-top:12px;font-size:0.9rem;color:var(--text-muted)">${t('settings_lang_hint')}</p>
    </div>
  `;
}

function initSettings() {
  document.getElementById('lang-select').addEventListener('change', e => {
    setLang(e.target.value);
  });
}

// =========================================================
// WIKI
// =========================================================

function renderWiki() {
  return `
    <h1>${t('wiki_title')}</h1>
    <div class="wiki-header">
      <input type="search" id="wiki-search" placeholder="${t('wiki_search')}" autocomplete="off">
      <span class="product-count" id="wiki-count">${t('wiki_count', { count: products.length })}</span>
    </div>
    <p style="margin:-12px 0 20px;font-size:0.85rem;color:var(--text-muted)">${t('wiki_per_100g')}</p>
    <div class="products-grid" id="wiki-grid"></div>
  `;
}

function initWiki() {
  const grid = document.getElementById('wiki-grid');
  const search = document.getElementById('wiki-search');
  const countEl = document.getElementById('wiki-count');

  function renderCards(list) {
    countEl.textContent = t('wiki_count', { count: list.length });
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state">${t('wiki_empty')}</div>`;
      return;
    }
    grid.innerHTML = list.map(p => `
      <div class="product-card" data-idx="${products.indexOf(p)}">
        <h3>${escapeHtml(getProductName(p))}</h3>
        <p class="desc">${escapeHtml(p.description || '')}</p>
        <div class="macros">
          <span>${p.calories} kcal</span>
          <span>P ${p.Protein}g</span>
          <span>C ${p.Carbohydrates}g</span>
          <span>F ${p.Fat}g</span>
          <span style="opacity:0.7">/100g</span>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', () => {
        showProductModal(products[card.dataset.idx]);
      });
    });
  }

  renderCards(products);

  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    if (!q) {
      renderCards(products);
      return;
    }
    const filtered = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      getProductName(p).toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
    renderCards(filtered);
  });
}

function showProductModal(product) {
  const body = document.getElementById('modal-body');
  body.innerHTML = `
    <h2>${escapeHtml(getProductName(product))}</h2>
    <p class="desc">${escapeHtml(product.description || '')}</p>
    <p style="margin:-8px 0 16px;font-size:0.85rem;color:var(--text-muted)">${t('per_100g')}</p>
    <div class="nutrients-grid">
      ${NUTRIENT_KEYS.map(n => {
        const val = product[n.key];
        if (val === undefined || val === null) return '';
        return `
          <div class="nutrient">
            <div class="n-label">${t(n.i18n)}</div>
            <div class="n-value">${formatNum(val)} ${n.unit}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  openModal();
}

// =========================================================
// CALCULATOR
// =========================================================

let calcRows = [];
let lastCalcTotals = {};
let analyzeMode = 'day'; // 'meal' | 'day'
let analyzePersonaId = null;

function getCalcTotals() {
  const totals = {};
  NUTRIENT_KEYS.forEach(n => totals[n.key] = 0);
  calcRows.forEach(row => {
    if (row.productIndex < 0 || !products[row.productIndex]) return;
    const p = products[row.productIndex];
    const factor = row.grams / 100;
    NUTRIENT_KEYS.forEach(n => {
      totals[n.key] += (Number(p[n.key]) || 0) * factor;
    });
  });
  return totals;
}

/** Daily targets for a persona (approximate RDA + macros from TDEE) */
function getDailyTargets(persona) {
  const male = persona.sex === 'male';
  const tdee = calcTDEE(persona);
  const proteinG = persona.weight * 1.6;
  const fatG = (tdee * 0.30) / 9;
  const carbG = (tdee - proteinG * 4 - fatG * 9) / 4;

  return {
    calories: tdee,
    Fiber: male ? 38 : 25,
    Protein: Math.max(proteinG, 0),
    Carbohydrates: Math.max(carbG, 0),
    Fat: Math.max(fatG, 0),
    'vitamin A': male ? 900 : 700,
    'vitamin D1': 15,
    'vitamin D2': 15,
    'vitamin D3': 15,
    'vitamin D4': 15,
    'vitamin D5': 15,
    'vitamin E': 15,
    'vitamin K1': male ? 120 : 90,
    'vitamin K2': male ? 120 : 90,
    'vitamin C': male ? 90 : 75,
    'vitamin B1': male ? 1.2 : 1.1,
    'vitamin B2': male ? 1.3 : 1.1,
    'vitamin B3': male ? 16 : 14,
    'vitamin B6': 1.3,
    'folic acid': 400,
    'vitamin B12': 2.4,
    biotin: 30,
    'pantothenic acid': 5,
    chlorine: 2300,
    calcium: 1000,
    phosphorus: 700,
    magnesium: male ? 400 : 310,
    iron: male ? 8 : 18,
    zinc: male ? 11 : 8,
    copper: 0.9,
    manganese: male ? 2.3 : 1.8,
    fluorine: 4,
    selenium: 55,
    chrome: 35,
    molybdenum: 45,
    iodine: 150,
  };
}

function statusFor(got, target) {
  if (!target || target <= 0) return 'ok';
  const pct = (got / target) * 100;
  if (pct < 70) return 'low';
  if (pct > 150) return 'high';
  return 'ok';
}

function renderCalculator() {
  return `
    <h1>${t('calc_title')}</h1>
    <div class="calc-layout">
      <div class="calc-panel">
        <h2>${t('calc_products')}</h2>
        <div class="toolbar">
          <button class="btn btn-primary" id="calc-add">${t('calc_add')}</button>
          <button class="btn btn-ghost" id="calc-clear">${t('calc_clear')}</button>
          <button class="btn btn-primary" id="calc-analyze">${t('calc_analyze')}</button>
        </div>
        <div id="calc-rows"></div>
      </div>
      <div class="calc-panel">
        <h2>${t('calc_sum')}</h2>
        <div class="results-grid" id="calc-results"></div>
      </div>
    </div>
  `;
}

function initCalculator() {
  calcRows = [];
  document.getElementById('calc-add').addEventListener('click', addCalcRow);
  document.getElementById('calc-clear').addEventListener('click', () => {
    calcRows = [];
    renderCalcRows();
    updateCalcResults();
  });
  document.getElementById('calc-analyze').addEventListener('click', openAnalyzeModal);
  addCalcRow();
}

function addCalcRow() {
  const id = Date.now() + Math.random();
  calcRows.push({ id, productIndex: -1, grams: 100 });
  renderCalcRows();
}

function renderCalcRows() {
  const container = document.getElementById('calc-rows');
  if (!container) return;

  if (calcRows.length === 0) {
    container.innerHTML = `<div class="empty-state" style="padding:30px">${t('calc_empty')}</div>`;
    return;
  }

  container.innerHTML = calcRows.map(row => {
    const selected = row.productIndex >= 0 ? products[row.productIndex] : null;
    const label = selected ? getProductName(selected) : '';
    return `
    <div class="product-row" data-id="${row.id}">
      <div class="product-picker">
        <input type="text" class="picker-input" placeholder="${t('calc_select')}"
               value="${escapeHtml(label)}" autocomplete="off" spellcheck="false">
        <div class="picker-dropdown hidden"></div>
      </div>
      <input type="number" class="grams-input" min="1" max="9999" value="${row.grams}">
      <span class="unit">${t('calc_unit')}</span>
      <button class="btn btn-danger" title="×">✕</button>
    </div>`;
  }).join('');

  container.querySelectorAll('.product-row').forEach(el => {
    const id = Number(el.dataset.id);
    const row = calcRows.find(r => r.id === id);
    if (!row) return;

    const picker = el.querySelector('.product-picker');
    const input = el.querySelector('.picker-input');
    const dropdown = el.querySelector('.picker-dropdown');
    const grams = el.querySelector('.grams-input');
    const btn = el.querySelector('button');

    function closeDropdown() {
      dropdown.classList.add('hidden');
      dropdown.innerHTML = '';
    }

    function openDropdown(query) {
      const list = filterProducts(query);
      if (list.length === 0) {
        dropdown.innerHTML = `<div class="picker-empty">${t('wiki_empty')}</div>`;
        dropdown.classList.remove('hidden');
        return;
      }
      let html = '';
      let lastCat = null;
      list.forEach(({ p, i, name, cat }) => {
        if (cat !== lastCat) {
          lastCat = cat;
          html += `<div class="picker-cat">${escapeHtml(t('cat_' + cat))}</div>`;
        }
        const active = i === row.productIndex ? ' active' : '';
        html += `<button type="button" class="picker-item${active}" data-idx="${i}">${escapeHtml(name)}</button>`;
      });
      dropdown.innerHTML = html;
      dropdown.classList.remove('hidden');

      dropdown.querySelectorAll('.picker-item').forEach(item => {
        item.addEventListener('mousedown', e => {
          e.preventDefault(); // keep focus handling clean
          const idx = Number(item.dataset.idx);
          row.productIndex = idx;
          input.value = getProductName(products[idx]);
          closeDropdown();
          updateCalcResults();
        });
      });
    }

    input.addEventListener('focus', () => {
      openDropdown(input.value);
    });
    input.addEventListener('input', () => {
      // typing clears selection until pick
      row.productIndex = -1;
      openDropdown(input.value);
      updateCalcResults();
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeDropdown();
        input.blur();
      } else if (e.key === 'Enter') {
        const first = dropdown.querySelector('.picker-item');
        if (first) {
          e.preventDefault();
          first.dispatchEvent(new Event('mousedown'));
        }
      }
    });
    input.addEventListener('blur', () => {
      // delay so mousedown on item can fire
      setTimeout(() => {
        closeDropdown();
        // restore label if something was selected
        if (row.productIndex >= 0) {
          input.value = getProductName(products[row.productIndex]);
        } else if (!input.value.trim()) {
          input.value = '';
        }
      }, 150);
    });

    grams.addEventListener('input', () => {
      row.grams = Math.max(0, Number(grams.value) || 0);
      updateCalcResults();
    });
    btn.addEventListener('click', () => {
      calcRows = calcRows.filter(r => r.id !== id);
      renderCalcRows();
      updateCalcResults();
    });
  });

  updateCalcResults();
}

function updateCalcResults() {
  lastCalcTotals = getCalcTotals();
  const resultsEl = document.getElementById('calc-results');
  if (!resultsEl) return;

  resultsEl.innerHTML = NUTRIENT_KEYS.map(n => {
    const val = lastCalcTotals[n.key];
    const isMain = ['calories', 'Protein', 'Carbohydrates', 'Fat', 'Fiber'].includes(n.key);
    return `
      <div class="result-item ${isMain ? 'highlight' : ''}">
        <div class="label">${t(n.i18n)}</div>
        <div class="value">${formatNum(val)} <small style="font-weight:400;color:var(--text-muted)">${n.unit}</small></div>
      </div>
    `;
  }).join('');
}

// ---------- Analyze modal ----------

function openAnalyzeModal() {
  const hasData = calcRows.some(r => r.productIndex >= 0);
  if (!hasData) {
    alert(t('analyze_no_products'));
    return;
  }
  lastCalcTotals = getCalcTotals();
  analyzePersonaId = activePersonaId || (personas[0] && personas[0].id);
  analyzeMode = 'day';
  renderAnalyzeModal();
  openModal();
}

function renderAnalyzeModal() {
  const body = document.getElementById('modal-body');
  const persona = personas.find(p => p.id === analyzePersonaId) || personas[0];
  if (!persona) return;

  const factor = analyzeMode === 'meal' ? 1 / 3 : 1;
  const daily = getDailyTargets(persona);
  const targets = {};
  Object.keys(daily).forEach(k => { targets[k] = daily[k] * factor; });

  const unitOf = key => {
    const n = NUTRIENT_KEYS.find(x => x.key === key);
    return n ? n.unit : '';
  };

  const rows = NUTRIENT_KEYS.map(n => {
    const got = lastCalcTotals[n.key] || 0;
    const target = targets[n.key] || 0;
    const pct = target > 0 ? (got / target) * 100 : 0;
    const st = statusFor(got, target);
    const stLabel = st === 'low' ? t('analyze_status_low')
      : st === 'high' ? t('analyze_status_high')
      : t('analyze_status_ok');
    return `
      <div class="analyze-row status-${st}">
        <div class="analyze-name">${t(n.i18n)}</div>
        <div class="analyze-got">${formatNum(got)} ${unitOf(n.key)}</div>
        <div class="analyze-target">${formatNum(target)} ${unitOf(n.key)}</div>
        <div class="analyze-pct">${pct.toFixed(0)}%</div>
        <div class="analyze-badge">${stLabel}</div>
      </div>
    `;
  }).join('');

  body.innerHTML = `
    <h2>${t('analyze_title')}</h2>
    <div class="analyze-layout">
      <div class="analyze-left">
        <div class="analyze-section">
          <div class="analyze-label">${t('analyze_mode')}</div>
          <div class="mode-btns">
            <button type="button" class="btn mode-btn ${analyzeMode === 'meal' ? 'btn-primary' : 'btn-ghost'}" data-mode="meal">${t('analyze_mode_meal')}</button>
            <button type="button" class="btn mode-btn ${analyzeMode === 'day' ? 'btn-primary' : 'btn-ghost'}" data-mode="day">${t('analyze_mode_day')}</button>
          </div>
        </div>
        <div class="analyze-section">
          <div class="analyze-label">${t('analyze_person')}</div>
          <div class="persona-pick">
            ${personas.map(p => `
              <button type="button" class="btn persona-pick-btn ${p.id === analyzePersonaId ? 'btn-primary' : 'btn-ghost'}" data-pid="${p.id}">
                ${escapeHtml(p.name)}
              </button>
            `).join('')}
          </div>
        </div>
        <p class="analyze-note">${t('analyze_note')}</p>
      </div>
      <div class="analyze-right">
        <div class="analyze-head">
          <span></span>
          <span>${t('analyze_got')}</span>
          <span>${t('analyze_target')}</span>
          <span>${t('analyze_pct')}</span>
          <span></span>
        </div>
        <div class="analyze-list">${rows}</div>
      </div>
    </div>
  `;

  // widen modal for this view
  document.getElementById('modal').classList.add('modal-wide');

  body.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      analyzeMode = btn.dataset.mode;
      renderAnalyzeModal();
    });
  });
  body.querySelectorAll('.persona-pick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      analyzePersonaId = btn.dataset.pid;
      renderAnalyzeModal();
    });
  });
}

/* analyze modal helpers end */

// =========================================================
// DIETS
// =========================================================

function renderDiets() {
  return `
    <h1>${t('diets_title')}</h1>
    <p style="margin-bottom:24px">${t('diets_intro')}</p>
    <div class="diets-grid">
      ${DIET_TEMPLATES.map((d, i) => `
        <div class="diet-card" data-idx="${i}">
          <h3>${t(d.nameKey)}</h3>
          <p>${t(d.descKey)}</p>
        </div>
      `).join('')}
    </div>
  `;
}

function initDiets() {
  document.querySelectorAll('.diet-card').forEach(card => {
    card.addEventListener('click', () => {
      showDietModal(DIET_TEMPLATES[card.dataset.idx]);
    });
  });
}

function showDietModal(diet) {
  const totals = {};
  NUTRIENT_KEYS.forEach(n => totals[n.key] = 0);

  const itemsHtml = diet.items.map(item => {
    const product = products.find(p => p.name === item.name);
    if (!product) {
      return `<li>${escapeHtml(getProductName(item.name))} — ${item.grams}g <em>${t('diets_missing')}</em></li>`;
    }
    const factor = item.grams / 100;
    NUTRIENT_KEYS.forEach(n => {
      totals[n.key] += (Number(product[n.key]) || 0) * factor;
    });
    return `<li><strong>${escapeHtml(getProductName(item.name))}</strong> — ${item.grams}g</li>`;
  }).join('');

  const body = document.getElementById('modal-body');
  body.innerHTML = `
    <h2>${t(diet.nameKey)}</h2>
    <p class="desc">${t(diet.descKey)}</p>
    <h3 style="margin:16px 0 8px;font-size:1.1rem">${t('diets_composition')}</h3>
    <ul style="margin-bottom:20px;padding-left:20px;color:var(--text-muted)">${itemsHtml}</ul>
    <h3 style="margin:16px 0 8px;font-size:1.1rem">${t('diets_totals')}</h3>
    <div class="nutrients-grid">
      ${NUTRIENT_KEYS.map(n => `
        <div class="nutrient">
          <div class="n-label">${t(n.i18n)}</div>
          <div class="n-value">${formatNum(totals[n.key])} ${n.unit}</div>
        </div>
      `).join('')}
    </div>
  `;
  openModal();
}

// =========================================================
// MODAL
// =========================================================

function setupModal() {
  const overlay = document.getElementById('modal-overlay');
  document.getElementById('modal-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });
}

function openModal() {
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  document.getElementById('modal').classList.remove('modal-wide');
}

// =========================================================
// HELPERS
// =========================================================

function formatNum(n) {
  if (n === 0) return '0';
  if (Math.abs(n) >= 100) return n.toFixed(0);
  if (Math.abs(n) >= 10) return n.toFixed(1);
  return n.toFixed(2);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Product display name (translated via lang.js). products.json stays EN. */
function getProductName(pOrName) {
  const name = typeof pOrName === 'string' ? pOrName : (pOrName && pOrName.name);
  if (!name) return '';
  const key = 'product_' + name;
  const dict = LANG[currentLang] || LANG.pl;
  return dict[key] ?? LANG.en[key] ?? name;
}

function getProductCategory(pOrName) {
  const name = typeof pOrName === 'string' ? pOrName : (pOrName && pOrName.name);
  return PRODUCT_CATEGORY[name] || 'other';
}

const CATEGORY_ORDER = ['vegetables','fruits','legumes','nuts','dairy','eggs','meat','fish','other'];

function filterProducts(query) {
  const q = (query || '').trim().toLowerCase();
  let list = products.map((p, i) => ({ p, i, name: getProductName(p), cat: getProductCategory(p) }));
  if (q) {
    list = list.filter(x =>
      x.name.toLowerCase().includes(q) ||
      x.p.name.toLowerCase().includes(q) ||
      t('cat_' + x.cat).toLowerCase().includes(q)
    );
  }
  // sort by category order then name
  const catRank = Object.fromEntries(CATEGORY_ORDER.map((c, i) => [c, i]));
  list.sort((a, b) => {
    const ca = catRank[a.cat] ?? 99;
    const cb = catRank[b.cat] ?? 99;
    if (ca !== cb) return ca - cb;
    return a.name.localeCompare(b.name, currentLang);
  });
  return list;
}
