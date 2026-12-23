(() => {
  const types = [
    { id: "all", label: "All formats" },
    { id: "android", label: "Android apps" },
    { id: "chrome", label: "Chrome Extensions" },
    { id: "web", label: "Web apps" },
    { id: "excel", label: "Excel Solutions" }
  ];
  const categories = [
    { id: "all", label: "All projects" },
    { id: "game", label: "Games" },
    { id: "tool", label: "Business apps & tools" }
  ];
  let activeType = "all";
  let activeCategory = "all";
  const filters = document.getElementById("showcase-filters");
  const articles = document.getElementById("showcase-articles");
  const count = document.getElementById("showcase-count");
  const empty = document.getElementById("showcase-empty");

  const previewDialog = document.createElement("dialog");
  previewDialog.className = "image-popup";
  previewDialog.setAttribute("aria-labelledby", "image-popup-title");
  const popupHeader = document.createElement("div");
  popupHeader.className = "image-popup-header";
  const popupTitle = document.createElement("h2");
  popupTitle.id = "image-popup-title";
  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "image-popup-close";
  closeButton.setAttribute("aria-label", "Close image preview");
  closeButton.textContent = "× Close";
  popupHeader.append(popupTitle, closeButton);
  const popupDescription = document.createElement("p");
  popupDescription.className = "image-popup-description";
  const popupImage = document.createElement("img");
  popupImage.className = "image-popup-image";
  const popupFormats = document.createElement("section");
  popupFormats.className = "image-popup-formats";
  const popupFormatsTitle = document.createElement("h3");
  popupFormatsTitle.textContent = "Formats & Links";
  popupFormats.append(popupFormatsTitle);
  previewDialog.append(popupHeader, popupDescription, popupImage, popupFormats);
  document.body.append(previewDialog);
  let lastPreviewTrigger = null;
  closeButton.addEventListener("click", () => previewDialog.close());
  previewDialog.addEventListener("click", (event) => {
    if (event.target === previewDialog) previewDialog.close();
  });
  previewDialog.addEventListener("close", () => lastPreviewTrigger?.focus());
  function addFilterGroup(label, options, selected, onSelect) {
    const group = document.createElement("div");
    group.className = "filter-group";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", label);
    const heading = document.createElement("span");
    heading.className = "filter-label";
    heading.textContent = label;
    group.append(heading);
    const choices = document.createElement("div");
    choices.className = "filter-choices";
    options.forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-button";
      button.textContent = option.label;
      button.dataset.filterGroup = label === "Format" ? "type" : "category";
      button.dataset.filterId = option.id;
      button.setAttribute("aria-pressed", String(option.id === selected));
      button.addEventListener("click", () => {
        onSelect(option.id);
        filters.querySelector(`[data-filter-group="${button.dataset.filterGroup}"][data-filter-id="${option.id}"]`)?.focus();
      });
      choices.append(button);
    });
    group.append(choices);
    filters.append(group);
  }

  function svgIcon(typeId) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const shapes = {
      android: [['path', 'd', 'M7 8h10a2 2 0 0 1 2 2v7H5v-7a2 2 0 0 1 2-2Z'], ['path', 'd', 'm8 5-1-2M16 5l1-2M8 12v2m8-2v2M8 17v3m8-3v3']],
      chrome: [['circle', 'cx', '12', 'cy', '12', 'r', '9'], ['circle', 'cx', '12', 'cy', '12', 'r', '3'], ['path', 'd', 'M4.2 7.5h8.1m3.7 1.1 4 6.9M9.3 14.6l-4 6.2']],
      web: [['rect', 'x', '3', 'y', '4', 'width', '18', 'height', '16', 'rx', '2'], ['path', 'd', 'M3 9h18M8 6.5h.01M11 6.5h.01']],
      excel: [['rect', 'x', '4', 'y', '3', 'width', '16', 'height', '18', 'rx', '2'], ['path', 'd', 'M9 3v18m-5-12h16m-16 6h16']]
    };
    shapes[typeId].forEach((shape) => {
      const node = document.createElementNS(ns, shape[0]);
      for (let i = 1; i < shape.length; i += 2) node.setAttribute(shape[i], shape[i + 1]);
      svg.append(node);
    });
    return svg;
  }

  function createFormatList(typeItems) {
    const list = document.createElement("ul");
    list.className = "format-list";
    typeItems.forEach((type) => {
      const row = document.createElement("li");
      row.className = "format-item";
      row.append(svgIcon(type.id));
      const label = document.createElement("span");
      label.textContent = type.label;
      const link = document.createElement(type.url ? "a" : "span");
      link.className = `status ${type.status === "available" ? "status-available" : "status-soon"}`;
      if (type.url) link.href = type.url;
      link.textContent = type.linkLabel;
      if (type.url && /^https:\/\//i.test(type.url)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      row.append(label, link);
      if (type.downloadUrl) {
        const download = document.createElement("a");
        download.className = "status status-link";
        download.href = type.downloadUrl;
        download.download = "";
        download.textContent = "Download .apk";
        row.append(download);
      }
      list.append(row);
    });
    return list;
  }

  function openImagePreview(item, trigger) {
    lastPreviewTrigger = trigger;
    popupTitle.textContent = item.title;
    popupDescription.textContent = item.description;
    popupImage.src = item.image;
    popupImage.alt = item.imageAlt;
    popupFormats.replaceChildren(popupFormatsTitle, createFormatList(item.types));
    previewDialog.showModal();
    closeButton.focus();
  }
  function createArticle(item) {
    const card = document.createElement("article");
    card.className = "showcase-product";
    const main = document.createElement("div");
    main.className = "product-main";
    const figure = document.createElement("figure");
    figure.className = "product-art";
    const previewButton = document.createElement("button");
    previewButton.type = "button";
    previewButton.className = "product-image-button";
    previewButton.setAttribute("aria-label", `View larger image: ${item.title}`);
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.imageAlt;
    image.loading = "lazy";
    const previewHint = document.createElement("span");
    previewHint.className = "image-preview-hint";
    previewHint.textContent = "View larger";
    previewButton.append(image, previewHint);
    previewButton.addEventListener("click", () => openImagePreview(item, previewButton));
    figure.append(previewButton);
    const copy = document.createElement("div");
    copy.className = "product-copy";
    const title = document.createElement("h3");
    title.textContent = item.title;
    const heading = document.createElement("h4");
    heading.className = "description-heading";
    heading.textContent = "Description";
    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = item.description;
    copy.append(title, heading, description);
    main.append(figure, copy);

    const availability = document.createElement("div");
    availability.className = "availability";
    availability.setAttribute("aria-label", "Formats and links");
    const availabilityTitle = document.createElement("span");
    availabilityTitle.className = "availability-title";
    availabilityTitle.textContent = "Formats & Links";
    const list = createFormatList(item.types);
    availability.append(availabilityTitle, list);
    card.append(main, availability);
    return card;
  }

  function render() {
    filters.replaceChildren();
    addFilterGroup("Format", types, activeType, (id) => { activeType = id; render(); });
    addFilterGroup("Category", categories, activeCategory, (id) => { activeCategory = id; render(); });
    const matching = window.showcaseArticles.filter((item) =>
      (activeCategory === "all" || item.category === activeCategory) &&
      (activeType === "all" || item.types.some((type) => type.id === activeType))
    );
    articles.replaceChildren(...matching.map(createArticle));
    count.textContent = `${matching.length} ${matching.length === 1 ? "project" : "projects"}`;
    empty.hidden = matching.length !== 0;
  }

  if (Array.isArray(window.showcaseArticles)) render();
})();


