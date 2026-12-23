(() => {
  const cards = document.querySelectorAll(".showcase-product");
  if (!cards.length || typeof HTMLDialogElement === "undefined") return;

  const dialog = document.createElement("dialog");
  dialog.className = "image-popup";
  dialog.setAttribute("aria-labelledby", "page-preview-title");
  dialog.innerHTML = `
    <div class="image-popup-header">
      <h2 id="page-preview-title"></h2>
      <button type="button" class="image-popup-close" aria-label="Close image preview">× Close</button>
    </div>
    <p class="image-popup-description"></p>
    <img class="image-popup-image" alt="">
    <section class="image-popup-formats">
      <h3>Formats &amp; Links</h3>
      <ul class="format-list"></ul>
    </section>`;
  document.body.append(dialog);

  const title = dialog.querySelector("h2");
  const description = dialog.querySelector(".image-popup-description");
  const image = dialog.querySelector(".image-popup-image");
  const formats = dialog.querySelector(".format-list");
  const close = dialog.querySelector(".image-popup-close");
  let trigger = null;

  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => trigger?.focus());

  cards.forEach((card) => {
    const art = card.querySelector(".product-art");
    const cardImage = art?.querySelector("img");
    const cardTitle = card.querySelector(".product-copy h2");
    const cardDescription = card.querySelector(".product-description");
    const cardFormats = card.querySelector(".format-list");
    if (!cardImage || !cardTitle || !cardDescription || !cardFormats) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "product-image-button";
    button.setAttribute("aria-label", `View larger image: ${cardTitle.textContent}`);
    const hint = document.createElement("span");
    hint.className = "image-preview-hint";
    hint.textContent = "View larger";
    art.insertBefore(button, cardImage);
    button.append(cardImage, hint);
    button.addEventListener("click", () => {
      trigger = button;
      title.textContent = cardTitle.textContent;
      description.textContent = cardDescription.textContent;
      image.src = cardImage.src;
      image.alt = cardImage.alt;
      formats.replaceChildren(...Array.from(cardFormats.children, (item) => item.cloneNode(true)));
      dialog.showModal();
      close.focus();
    });
  });
})();
