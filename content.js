(function () {
  const POPUP_ID = "etc-selection-translator-popup";
  const MAX_SELECTION_LENGTH = 600;
  let activeController = null;
  let hideTimer = null;

  function selectedText() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      return "";
    }

    return selection.toString().replace(/\s+/g, " ").trim();
  }

  function mostlyEnglish(text) {
    const letters = text.match(/[A-Za-z]/g) || [];
    const chinese = text.match(/[\u3400-\u9fff]/g) || [];
    return letters.length >= 2 && chinese.length === 0;
  }

  function selectionRect() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      return null;
    }

    const range = selection.getRangeAt(0);
    const rects = Array.from(range.getClientRects()).filter((rect) => rect.width && rect.height);
    return rects[0] || range.getBoundingClientRect();
  }

  function popup() {
    let element = document.getElementById(POPUP_ID);
    if (element) {
      return element;
    }

    element = document.createElement("div");
    element.id = POPUP_ID;
    element.innerHTML = `
      <div class="etc-title">英译中</div>
      <div class="etc-original"></div>
      <div class="etc-result">正在翻译...</div>
    `;
    document.documentElement.appendChild(element);
    return element;
  }

  function placePopup(element, rect) {
    const margin = 12;
    const top = Math.max(margin, window.scrollY + rect.bottom + 10);
    const left = Math.min(
      window.scrollX + rect.left,
      window.scrollX + document.documentElement.clientWidth - 340 - margin
    );

    element.style.top = `${top}px`;
    element.style.left = `${Math.max(window.scrollX + margin, left)}px`;
  }

  function showPopup(text, rect) {
    clearTimeout(hideTimer);
    const element = popup();
    element.querySelector(".etc-original").textContent = text;
    element.querySelector(".etc-result").textContent = "正在翻译...";
    placePopup(element, rect);
    element.classList.add("etc-visible");
  }

  function hidePopupSoon() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      const element = document.getElementById(POPUP_ID);
      if (element) {
        element.classList.remove("etc-visible");
      }
    }, 200);
  }

  async function translateToChinese(text) {
    if (activeController) {
      activeController.abort();
    }

    activeController = new AbortController();
    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", text);
    url.searchParams.set("langpair", "en|zh-CN");

    const response = await fetch(url.toString(), {
      signal: activeController.signal,
    });
    if (!response.ok) {
      throw new Error(`Translation request failed: ${response.status}`);
    }

    const data = await response.json();
    return data?.responseData?.translatedText || "没有获取到翻译结果";
  }

  async function handleSelection() {
    const text = selectedText();
    if (!text || text.length > MAX_SELECTION_LENGTH || !mostlyEnglish(text)) {
      hidePopupSoon();
      return;
    }

    const rect = selectionRect();
    if (!rect) {
      return;
    }

    showPopup(text, rect);
    try {
      const translated = await translateToChinese(text);
      const element = popup();
      element.querySelector(".etc-result").textContent = translated;
      placePopup(element, rect);
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }
      const element = popup();
      element.querySelector(".etc-result").textContent = "翻译失败，请稍后再试";
    }
  }

  document.addEventListener("mouseup", () => {
    window.setTimeout(handleSelection, 80);
  });

  document.addEventListener("keyup", (event) => {
    if (event.key === "Escape") {
      hidePopupSoon();
      return;
    }
    window.setTimeout(handleSelection, 80);
  });

  document.addEventListener("mousedown", (event) => {
    const element = document.getElementById(POPUP_ID);
    if (element && !element.contains(event.target)) {
      hidePopupSoon();
    }
  });
})();
