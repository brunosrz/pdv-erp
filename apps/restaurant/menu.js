const sections = [
  ["Destaques", "public/menu-header.jpg"],
  ["Pizzas", "public/menu-header_2.jpg"],
  ["Lanches", "public/menu-header_3.jpg"],
  ["Porções", "public/menu-header_4.jpg"],
];

fetch("menu.json")
  .then((response) => response.json())
  .then((items) => {
    const overrides = JSON.parse(localStorage.getItem("menuOverrides") || "{}");
    const content = document.querySelector(".menu-content");
    for (const [name, header] of sections) {
      const section = document.createElement("section");
      section.className = "menu-section";
      section.innerHTML = `<div class="menu-header" style="background-image:url(${header})"><h2 class="menu-header__title">${name}</h2></div><div class="menu-items"></div>`;
      const list = section.querySelector(".menu-items");
      for (const item of items.filter((entry) => entry.section === name)) {
        const data = { ...item, ...(overrides[item.id] || {}) };
        const link = document.createElement("a");
        link.className = "menu-item";
        link.href = `editor.html?id=${data.id}`;
        link.innerHTML = `<div class="menu-item__image" style="background-image:url(${data.image})"></div><div class="menu-item__content"><h3 class="menu-item__title"></h3><p class="menu-item__description"></p><div class="menu-item__prices"><div class="menu-item__price"><span class="menu-item__price-value"><span class="menu-item__currency">R$</span><span class="menu-item__value"></span></span></div></div></div>`;
        link.querySelector(".menu-item__title").textContent = data.title;
        link.querySelector(".menu-item__description").textContent = data.description;
        link.querySelector(".menu-item__value").textContent = data.price;
        list.append(link);
      }
      content.append(section);
    }
  });
