// ============ ДАННЫЕ (МОК) ============
const RECIPES = {
  "мачанка": ["свинина", "сметана", "масло", "мука"],
  "драники": ["картофель", "лук", "яйца", "мука"],
  "борщ": ["свинина", "картофель", "лук", "томатная паста", "сметана"],
  "оливье": ["картофель", "яйца", "майонез", "зелень"],
  "сырники": ["творог", "яйца", "мука", "сахар"],
  "куриный суп": ["курица", "картофель", "лук", "зелень"]
};

const CATALOG = {
  "свинина":       { price: 18.50, alt: false },
  "сметана":       { price: 4.20,  alt: false },
  "масло":         { price: 6.80,  alt: true  },
  "мука":          { price: 2.10,  alt: false },
  "картофель":     { price: 1.50,  alt: false },
  "лук":           { price: 1.20,  alt: false },
  "яйца":          { price: 3.90,  alt: true  },
  "томатная паста":{ price: 3.40,  alt: true  },
  "майонез":       { price: 4.80,  alt: false },
  "зелень":        { price: 1.90,  alt: true  },
  "творог":        { price: 5.60,  alt: false },
  "сахар":         { price: 1.80,  alt: false },
  "курица":        { price: 12.40, alt: false }
};

// ============ ЭЛЕМЕНТЫ ============
const screens = {
  1: document.getElementById("screen1"),
  2: document.getElementById("screen2"),
  3: document.getElementById("screen3")
};
const dishInput = document.getElementById("dishInput");
const searchBtn = document.getElementById("searchBtn");
const voiceBtn = document.getElementById("voiceBtn");
const hint = document.getElementById("hint");
const dishTitle = document.getElementById("dishTitle");
const productsList = document.getElementById("productsList");
const nextBtn = document.getElementById("nextBtn");
const orderList = document.getElementById("orderList");
const totalEl = document.getElementById("total");
const sendBtn = document.getElementById("sendBtn");

let currentDish = "";
let selectedProducts = [];

// ============ ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ ============
function showScreen(n) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[n].classList.add("active");
}

// ============ ЭКРАН 1 -> 2 ============
searchBtn.addEventListener("click", () => {
  const query = dishInput.value.toLowerCase().trim();
  if (!query) {
    hint.textContent = "Введите название блюда";
    hint.style.color = "#c0392b";
    return;
  }
  if (!RECIPES[query]) {
    hint.textContent = "Блюдо не найдено. Попробуйте: мачанка, драники, борщ, оливье, сырники, куриный суп";
    hint.style.color = "#c0392b";
    return;
  }
  hint.style.color = "";
  currentDish = query;
  renderProducts(RECIPES[query]);
  dishTitle.textContent = `Продукты для блюда «${query[0].toUpperCase() + query.slice(1)}»`;
  showScreen(2);
});

// ============ РЕНДЕР СПИСКА ПРОДУКТОВ ============
function renderProducts(items) {
  productsList.innerHTML = "";
  items.forEach(item => {
    const info = CATALOG[item];
    if (!info) return;
    const li = document.createElement("li");
    li.className = "product";
    li.innerHTML = `
      <input type="checkbox" checked data-name="${item}">
      <span class="product-name">${item[0].toUpperCase() + item.slice(1)}</span>
      ${info.alt ? '<span class="badge-alt">есть альтернатива</span>' : ""}
    `;
    productsList.appendChild(li);
  });
}

// ============ ЭКРАН 2 -> 3 ============
nextBtn.addEventListener("click", () => {
  const checked = [...productsList.querySelectorAll("input[type=checkbox]:checked")]
    .map(cb => cb.dataset.name);
  if (checked.length === 0) {
    alert("Выберите хотя бы один продукт");
    return;
  }
  selectedProducts = checked.map(name => ({ name, qty: 1 }));
  renderOrder();
  showScreen(3);
});

// ============ РЕНДЕР ЗАЯВКИ ============
function renderOrder() {
  orderList.innerHTML = "";
  selectedProducts.forEach((p, idx) => {
    const info = CATALOG[p.name];
    const row = document.createElement("div");
    row.className = "order-row";
    row.innerHTML = `
      <span class="name">${p.name[0].toUpperCase() + p.name.slice(1)}</span>
      <span>${info.price.toFixed(2)} BYN</span>
      <input type="number" min="1" value="${p.qty}" data-idx="${idx}">
    `;
    orderList.appendChild(row);
  });
  recalcTotal();

  // пересчёт при изменении количества
  orderList.querySelectorAll("input[type=number]").forEach(inp => {
    inp.addEventListener("input", e => {
      const i = Number(e.target.dataset.idx);
      const val = Math.max(1, Number(e.target.value) || 1);
      selectedProducts[i].qty = val;
      recalcTotal();
    });
  });
}

function recalcTotal() {
  const sum = selectedProducts.reduce((acc, p) => acc + CATALOG[p.name].price * p.qty, 0);
  totalEl.textContent = sum.toFixed(2) + " BYN";
}

// ============ ОТПРАВКА ЗАЯВКИ ============
sendBtn.addEventListener("click", () => {
  const sum = totalEl.textContent;
  alert(`Заявка отправлена менеджеру!\nБлюдо: ${currentDish}\nПозиций: ${selectedProducts.length}\nСумма: ${sum}`);
  // сброс
  dishInput.value = "";
  currentDish = "";
  selectedProducts = [];
  hint.textContent = "Попробуйте: мачанка, драники, борщ";
  showScreen(1);
});

// ============ ГОЛОСОВОЙ ВВОД (опционально) ============
voiceBtn.addEventListener("click", () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    hint.textContent = "Голосовой ввод не поддерживается в этом браузере";
    hint.style.color = "#c0392b";
    return;
  }
  const rec = new SR();
  rec.lang = "ru-RU";
  rec.onresult = e => {
    dishInput.value = e.results[0][0].transcript;
    hint.textContent = "Распознано: " + dishInput.value;
    hint.style.color = "";
  };
  rec.onerror = () => {
    hint.textContent = "Не удалось распознать голос";
    hint.style.color = "#c0392b";
  };
  rec.start();
});