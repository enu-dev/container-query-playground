'use strict';

const PRESETS = {
  'card-grid': {
    containerType: 'inline-size',
    containerName: 'cqp',
    baseStyle: '.preview-container {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 12px;\n}',
    rules: [
      { prop: 'width', op: '>=', value: 480, unit: 'px', style: '.preview-container {\n  grid-template-columns: 1fr 1fr;\n}' },
      { prop: 'width', op: '>=', value: 768, unit: 'px', style: '.preview-container {\n  grid-template-columns: repeat(3, 1fr);\n}' },
      { prop: 'width', op: '>=', value: 1024, unit: 'px', style: '.preview-container {\n  grid-template-columns: repeat(4, 1fr);\n}' }
    ],
    children: 6
  },
  'sidebar': {
    containerType: 'inline-size',
    containerName: 'cqp',
    baseStyle: '.preview-container {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n.preview-container > :first-child {\n  background: linear-gradient(135deg, #4a5478, #5a6498);\n}',
    rules: [
      { prop: 'width', op: '>=', value: 600, unit: 'px', style: '.preview-container {\n  flex-direction: row;\n}\n.preview-container > :first-child {\n  flex: 0 0 200px;\n}\n.preview-container > :not(:first-child) {\n  flex: 1;\n}' }
    ],
    children: 3
  },
  'font-size': {
    containerType: 'inline-size',
    containerName: 'cqp',
    baseStyle: '.preview-container {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  font-size: 14px;\n}',
    rules: [
      { prop: 'width', op: '>=', value: 500, unit: 'px', style: '.preview-container {\n  font-size: 18px;\n}' },
      { prop: 'width', op: '>=', value: 800, unit: 'px', style: '.preview-container {\n  font-size: 24px;\n}' }
    ],
    children: 3
  }
};

const MIN_WIDTH = 200;
const MIN_HEIGHT = 200;
const NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_\-]*$/;

const state = {
  preset: 'card-grid',
  containerType: 'inline-size',
  containerName: 'cqp',
  baseStyle: '',
  rules: [],
  children: 6
};

const el = {
  presetBtns: document.querySelectorAll('.preset-btn'),
  containerType: document.getElementById('container-type'),
  containerName: document.getElementById('container-name'),
  containerNameError: document.getElementById('container-name-error'),
  childrenCount: document.getElementById('children-count'),
  baseStyle: document.getElementById('base-style'),
  rulesList: document.getElementById('rules-list'),
  emptyRules: document.getElementById('empty-rules'),
  addRule: document.getElementById('add-rule'),
  resetBtn: document.getElementById('reset-btn'),
  resizable: document.getElementById('resizable'),
  previewContainer: document.getElementById('preview-container'),
  resizeHandle: document.getElementById('resize-handle'),
  sizeText: document.getElementById('size-text'),
  cssOutput: document.getElementById('css-output'),
  copyBtn: document.getElementById('copy-css')
};

const MIN_CHILDREN = 1;
const MAX_CHILDREN = 30;

const styleEl = document.createElement('style');
document.head.appendChild(styleEl);

function applyPreset(name) {
  const preset = PRESETS[name];
  if (!preset) return;
  state.preset = name;
  state.containerType = preset.containerType;
  state.containerName = preset.containerName;
  state.baseStyle = preset.baseStyle;
  state.rules = preset.rules.map(r => ({ ...r }));
  state.children = preset.children;

  el.containerType.value = state.containerType;
  el.containerName.value = state.containerName;
  el.childrenCount.value = state.children;
  el.baseStyle.value = state.baseStyle;
  el.containerName.classList.remove('is-invalid');
  el.containerNameError.textContent = '';
  el.presetBtns.forEach(b => b.classList.toggle('is-active', b.dataset.preset === name));

  renderRules();
  renderChildren();
  render();
}

function renderChildren() {
  el.previewContainer.replaceChildren();
  for (let i = 0; i < state.children; i++) {
    const card = document.createElement('div');
    card.className = 'sample-card';
    card.textContent = `Card ${i + 1}`;
    el.previewContainer.appendChild(card);
  }
}

function createRuleItem(rule, index) {
  const item = document.createElement('div');
  item.className = 'rule-item';

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'rule-delete';
  delBtn.setAttribute('aria-label', 'ルールを削除');
  delBtn.textContent = '×';

  const header = document.createElement('div');
  header.className = 'rule-item-header';

  const propSel = createSelect('condition-prop', [
    ['width', 'width'],
    ['inline-size', 'inline-size'],
    ['height', 'height'],
    ['block-size', 'block-size'],
    ['aspect-ratio', 'aspect-ratio']
  ], rule.prop);

  const opSel = createSelect('condition-op', [
    ['>=', '≥'],
    ['>', '>'],
    ['<=', '≤'],
    ['<', '<'],
    ['=', '=']
  ], rule.op);

  const valInput = document.createElement('input');
  valInput.type = 'number';
  valInput.className = 'condition-value';
  valInput.value = rule.value;
  valInput.min = '0';

  const unitSel = createSelect('rule-unit', [
    ['px', 'px'],
    ['rem', 'rem'],
    ['em', 'em'],
    ['%', '%'],
    ['', '(なし)']
  ], rule.unit);

  header.append(propSel, opSel, valInput, unitSel);

  const styleArea = document.createElement('textarea');
  styleArea.rows = 3;
  styleArea.spellcheck = false;
  styleArea.value = rule.style;

  item.append(delBtn, header, styleArea);

  propSel.addEventListener('change', () => { rule.prop = propSel.value; render(); });
  opSel.addEventListener('change', () => { rule.op = opSel.value; render(); });
  valInput.addEventListener('input', () => {
    const v = Number(valInput.value);
    rule.value = Number.isFinite(v) && v >= 0 ? v : 0;
    render();
  });
  unitSel.addEventListener('change', () => { rule.unit = unitSel.value; render(); });
  styleArea.addEventListener('input', () => { rule.style = styleArea.value; render(); });
  delBtn.addEventListener('click', () => {
    state.rules.splice(index, 1);
    renderRules();
    render();
  });

  return item;
}

function createSelect(className, options, selected) {
  const sel = document.createElement('select');
  sel.className = className;
  options.forEach(([value, label]) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    if (value === selected) opt.selected = true;
    sel.appendChild(opt);
  });
  return sel;
}

function renderRules() {
  el.rulesList.replaceChildren();
  state.rules.forEach((rule, index) => {
    el.rulesList.appendChild(createRuleItem(rule, index));
  });
  el.emptyRules.hidden = state.rules.length > 0;
}

function validateContainerName(name) {
  if (name === '') return { valid: true, message: '' };
  if (!NAME_PATTERN.test(name)) {
    return { valid: false, message: '英字始まり、英数字・ハイフン・アンダースコアのみ使用可能' };
  }
  return { valid: true, message: '' };
}

function buildCss() {
  const containerSelector = '.resizable';
  const validName = validateContainerName(state.containerName).valid ? state.containerName : '';

  let css = '';
  if (state.containerType === 'normal') {
    css += `${containerSelector} {\n  container-type: normal;\n}\n\n`;
  } else if (validName) {
    css += `${containerSelector} {\n  container-name: ${validName};\n  container-type: ${state.containerType};\n}\n\n`;
  } else {
    css += `${containerSelector} {\n  container-type: ${state.containerType};\n}\n\n`;
  }

  if (state.baseStyle.trim()) {
    css += state.baseStyle.trim() + '\n\n';
  }

  state.rules.forEach(rule => {
    const cond = buildCondition(rule);
    const namePrefix = validName ? `${validName} ` : '';
    css += `@container ${namePrefix}(${cond}) {\n${indent(rule.style.trim())}\n}\n\n`;
  });

  return css.trim();
}

function buildCondition(rule) {
  const valueStr = rule.unit ? `${rule.value}${rule.unit}` : `${rule.value}`;
  return `${rule.prop} ${rule.op} ${valueStr}`;
}

function indent(str) {
  return str.split('\n').map(l => '  ' + l).join('\n');
}

function validateAndUpdateName() {
  const name = el.containerName.value.trim();
  const { valid, message } = validateContainerName(name);
  el.containerName.classList.toggle('is-invalid', !valid);
  el.containerNameError.textContent = message;
  state.containerName = name;
}

function render() {
  state.containerType = el.containerType.value;
  validateAndUpdateName();
  state.baseStyle = el.baseStyle.value;

  const css = buildCss();
  el.cssOutput.textContent = css;
  styleEl.textContent = css;
}

function updateSize() {
  const w = el.resizable.offsetWidth;
  const h = el.resizable.offsetHeight;
  el.sizeText.textContent = `${w} × ${h} px`;
}

/* ===== Resize ===== */
let dragging = false;
let startX = 0, startY = 0, startW = 0, startH = 0;

function getMaxWidth() {
  const wrapper = el.resizable.parentElement;
  return wrapper ? wrapper.clientWidth - 32 : window.innerWidth - 32;
}

function onPointerDown(e) {
  dragging = true;
  const point = e.touches ? e.touches[0] : e;
  startX = point.clientX;
  startY = point.clientY;
  startW = el.resizable.offsetWidth;
  startH = el.resizable.offsetHeight;
  el.resizable.classList.add('is-resizing');
  e.preventDefault();
}

function onPointerMove(e) {
  if (!dragging) return;
  const point = e.touches ? e.touches[0] : e;
  const dx = point.clientX - startX;
  const dy = point.clientY - startY;
  const maxW = getMaxWidth();
  const newW = Math.min(maxW, Math.max(MIN_WIDTH, startW + dx));
  const newH = Math.max(MIN_HEIGHT, startH + dy);
  el.resizable.style.width = newW + 'px';
  el.resizable.style.height = newH + 'px';
  updateSize();
  e.preventDefault();
}

function onPointerUp() {
  if (!dragging) return;
  dragging = false;
  el.resizable.classList.remove('is-resizing');
}

el.resizeHandle.addEventListener('mousedown', onPointerDown);
window.addEventListener('mousemove', onPointerMove);
window.addEventListener('mouseup', onPointerUp);
el.resizeHandle.addEventListener('touchstart', onPointerDown, { passive: false });
window.addEventListener('touchmove', onPointerMove, { passive: false });
window.addEventListener('touchend', onPointerUp);

/* keyboard support: arrow keys on handle */
el.resizeHandle.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 50 : 10;
  let w = el.resizable.offsetWidth;
  let h = el.resizable.offsetHeight;
  let changed = false;
  if (e.key === 'ArrowLeft')  { w = Math.max(MIN_WIDTH, w - step); changed = true; }
  if (e.key === 'ArrowRight') { w = Math.min(getMaxWidth(), w + step); changed = true; }
  if (e.key === 'ArrowUp')    { h = Math.max(MIN_HEIGHT, h - step); changed = true; }
  if (e.key === 'ArrowDown')  { h = h + step; changed = true; }
  if (changed) {
    el.resizable.style.width = w + 'px';
    el.resizable.style.height = h + 'px';
    updateSize();
    e.preventDefault();
  }
});

/* ===== Event wiring ===== */
el.presetBtns.forEach(btn => {
  btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
});

el.containerType.addEventListener('change', render);
el.containerName.addEventListener('input', render);
el.baseStyle.addEventListener('input', render);

el.childrenCount.addEventListener('input', () => {
  const raw = Number(el.childrenCount.value);
  const clamped = Math.min(MAX_CHILDREN, Math.max(MIN_CHILDREN, Number.isFinite(raw) ? raw : MIN_CHILDREN));
  state.children = clamped;
  if (raw !== clamped) el.childrenCount.value = clamped;
  renderChildren();
});

el.addRule.addEventListener('click', () => {
  state.rules.push({ prop: 'width', op: '>=', value: 600, unit: 'px', style: '.preview-container {\n  /* styles */\n}' });
  renderRules();
  render();
});

el.resetBtn.addEventListener('click', () => applyPreset(state.preset));

el.copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(el.cssOutput.textContent);
    el.copyBtn.textContent = 'コピーしました';
    el.copyBtn.classList.add('is-copied');
    setTimeout(() => {
      el.copyBtn.textContent = 'コピー';
      el.copyBtn.classList.remove('is-copied');
    }, 1500);
  } catch (err) {
    el.copyBtn.textContent = 'コピー失敗';
    setTimeout(() => { el.copyBtn.textContent = 'コピー'; }, 1500);
  }
});

/* ===== Init ===== */
el.resizable.style.width = '800px';
el.resizable.style.height = '400px';
applyPreset('card-grid');
updateSize();

const resizeObserver = new ResizeObserver(updateSize);
resizeObserver.observe(el.resizable);
