(() => {
  function addPaper(scroll, className) {
    const paper = document.createElement("div");
    paper.className = `official-paper ${className}`;
    scroll.append(paper);
    return paper;
  }

  function makePaper(container, className) {
    const help = document.createElement("p");
    help.className = "official-paper-help";
    help.textContent = "Type in the blue fields on the official form. Complete any additional portal details below. Scroll horizontally on smaller screens.";
    const scroll = document.createElement("div");
    scroll.className = "official-paper-scroll";
    scroll.tabIndex = 0;
    scroll.setAttribute("role", "region");
    scroll.setAttribute("aria-label", "Interactive official form");
    const paper = addPaper(scroll, className);
    container.prepend(help, scroll);
    return paper;
  }

  function place(paper, form, name, left, top, width, height = 22) {
    const input = form.elements.namedItem(name);
    if (!input || !input.closest) throw new Error(`Missing official form field: ${name}`);
    const label = input.closest("label");
    if (!label) throw new Error(`Missing label for official form field: ${name}`);
    label.classList.add("official-paper-field");
    if (input.type === "checkbox") {
      label.classList.add("official-paper-check");
    }
    if (name === "processorIdIssueDate" || name === "processorIdExpiryDate") {
      label.classList.add("official-paper-compact-date");
    }
    Object.assign(label.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
    paper.append(label);
  }

  const scrapForm = document.querySelector("#scrap-trader-client-form");
  if (scrapForm) {
    const paper = makePaper(document.querySelector("#scrap-trader-fields"), "scrap-paper");
    [
      ["companyName", 78, 319, 752, 28],
      ["addressStreet", 158, 380, 526], ["addressBarangay", 158, 404, 526],
      ["addressCity", 158, 428, 526], ["addressProvince", 158, 453, 361],
      ["addressZip", 604, 453, 80],
      ["telephone", 174, 507, 263], ["cellphone", 565, 507, 265],
      ["companyEmail", 176, 536, 654], ["materialsAndUses", 495, 607, 337, 116],
      ["scrapMaterialsOther", 327, 725, 117, 12],
      ["signatoryName", 130, 768, 465], ["signatoryFirstName", 130, 792, 465],
      ["signatoryMiddleName", 130, 816, 465], ["signatoryDesignation", 634, 779, 204],
      ["signatoryEmail", 175, 861, 403], ["idPresented", 634, 819, 204],
      ["idNumber", 634, 849, 204], ["idIssueDate", 634, 878, 99],
      ["idExpiryDate", 738, 878, 100]
    ].forEach(([name, x, y, w, h]) => place(paper, scrapForm, name, x, y, w, h));
    function placeChoices(name, choices) {
      const select = scrapForm.elements.namedItem(name);
      select.closest("label").hidden = true;
      select.required = false;
      choices.forEach(([value, left, top]) => {
        const label = document.createElement("label");
        label.className = "official-paper-check scrap-paper-choice";
        const input = document.createElement("input");
        input.type = "radio";
        input.name = `${name}Choice`;
        input.value = value;
        input.required = true;
        const text = document.createElement("span");
        text.textContent = `${select.closest("label").querySelector("span").textContent.trim()}: ${value}`;
        label.append(input, text);
        Object.assign(label.style, { left: `${left}px`, top: `${top}px` });
        input.addEventListener("change", () => {
          select.value = value;
          select.dispatchEvent(new Event("change", { bubbles: true }));
        });
        paper.append(label);
      });
      select.addEventListener("change", () => {
        paper.querySelectorAll(`input[name="${name}Choice"]`).forEach((input) => { input.checked = input.value === select.value; });
      });
    }
    placeChoices("applicationType", [["New", 196, 181], ["Renewal", 196, 212]]);
    placeChoices("ownershipType", [["Corporation", 717, 396], ["Partnership", 717, 420], ["Sole Proprietorship", 717, 444], ["Cooperative", 717, 468]]);
    const positions = [[78,610],[217,610],[308,610],[78,634],[217,634],[308,634],[78,658],[217,658],[308,658],[78,682],[217,682],[308,682],[78,706],[217,706],[308,706]];
    [...scrapForm.querySelectorAll('input[name="scrapMaterials"]')].forEach((input, index) => {
      const label = input.closest("label");
      label.classList.add("official-paper-check");
      label.style.left = `${positions[index][0]}px`;
      label.style.top = `${positions[index][1]}px`;
      paper.append(label);
    });
    scrapForm.querySelector(".scrap-check-section").hidden = true;

    const secondPage = addPaper(paper.parentElement, "scrap-paper-page-two");
    place(secondPage, scrapForm, "signatureTypedName", 108, 96, 342, 22);
    const dateLabel = document.createElement("label");
    dateLabel.className = "official-paper-field";
    dateLabel.innerHTML = '<span>Application date</span><input id="scrap-trader-application-date-display" type="text" placeholder="Set on submission" readonly>';
    Object.assign(dateLabel.style, { left: "582px", top: "96px", width: "170px", height: "22px" });
    secondPage.append(dateLabel);
    [
      ["processorName", 85, 227, 170, 22],
      ["processorFirstName", 255, 227, 160, 22],
      ["processorMiddleInitial", 415, 227, 60, 22],
      ["processorIdPresented", 574, 225, 246, 20],
      ["processorIdNumber", 545, 251, 111, 20],
      ["processorIdIssueDate", 727, 251, 50, 20],
      ["processorIdExpiryDate", 777, 251, 43, 20],
      ["authorizationLetterAttached", 78, 279, 21, 15]
    ].forEach(([name, x, y, w, h]) => place(secondPage, scrapForm, name, x, y, w, h));
    scrapForm.elements.namedItem("authorizationLetterAttached").closest("label").classList.add("scrap-authorization-check");

    const requirementPositions = {
      applicationForm: 450, businessPermit: 469, birRegistration: 489,
      secretaryCertificate: 509, previousAccreditation: 528, denrEcc: 548,
      financialDocuments: 583, goodStanding: 618, denrNoViolation: 684,
      transporterRegistration: 704, tsdRegistration: 724
    };
    scrapTraderConfig.requirements.forEach((requirement) => {
      const { id } = requirement;
      const row = document.querySelector(`#scrap-trader-requirements [data-requirement-id="${id}"]`);
      const label = row?.querySelector("label");
      const text = label?.querySelector("span");
      if (!label || !text) throw new Error(`Missing page-two document requirement: ${id}`);
      label.classList.add("official-paper-check", "official-paper-page-two-check");
      label.dataset.pageTwoRequirement = id;
      label.style.left = "104px";
      label.style.top = `${requirementPositions[id]}px`;
      secondPage.append(label);
    });

    document.querySelectorAll("#scrap-trader-requirements .scrap-requirement-group-title").forEach((title) => {
      title.hidden = true;
    });
    updateScrapTraderRequirementVisibility();
    document.querySelectorAll("#scrap-trader-fields .scrap-form-section").forEach((section) => {
      if (![...section.querySelectorAll("input, select, textarea")].some((input) => !input.closest("[hidden]"))) section.hidden = true;
    });
  }

  const manualForm = document.querySelector("#manual-permit-client-form");
  if (manualForm) {
    const container = document.querySelector("#manual-permit-client-fields");
    const paper = makePaper(container, "manual-paper");
    const scroll = paper.parentElement;
    const addPaperItem = container.querySelector("#add-manual-permit-commodity");
    addPaperItem.className = "manual-permit-paper-add";
    addPaperItem.textContent = "+";
    addPaperItem.setAttribute("aria-label", "Add commodity");
    addPaperItem.title = "Add commodity";
    paper.append(addPaperItem);
    const commoditySection = container.querySelector(".manual-permit-commodity-section");
    const previousValues = commoditySection.querySelector("#manual-permit-previous-values");
    commoditySection.querySelector("#manual-permit-commodity-heading").textContent = "Continuation items";
    scroll.before(previousValues);
    container.querySelectorAll("[data-bring-group]").forEach((group) => group.classList.add("manual-permit-source-choices"));
    const purpose = manualForm.elements.namedItem("purpose");
    purpose.closest("label").classList.add("manual-permit-source-choices");
    const transferType = manualForm.elements.namedItem("transferType");
    transferType.closest("label").classList.add("manual-permit-source-choices");
    manualForm.querySelector("#manual-permit-transfer-attachment-options").classList.add("manual-permit-source-choices");
    const itemControls = document.createElement("div");
    itemControls.className = "manual-permit-paper-controls";
    itemControls.innerHTML = '<label>Commodity to remove <select aria-label="Commodity to remove"></select></label><button class="button button-outline" type="button" data-remove-paper-item>Remove commodity</button><label data-exgp-borrowed hidden><input type="checkbox"> Borrowed (not shown on the official form)</label><span></span>';
    scroll.before(itemControls);
    const removeItemSelect = itemControls.querySelector("select");
    const removePaperItem = itemControls.querySelector("[data-remove-paper-item]");
    const borrowedLabel = itemControls.querySelector("[data-exgp-borrowed]");
    const borrowedInput = borrowedLabel.querySelector("input");
    const itemHelp = itemControls.querySelector("span");
    const previewModal = document.querySelector("#manual-permit-preview-modal");
    const previewReference = document.querySelector("#manual-permit-preview-reference");
    const previewTitle = document.querySelector("#manual-permit-preview-title");
    const typeLabel = manualForm.elements.namedItem("permitType").closest("label");
    container.prepend(typeLabel);
    const names = ["applicationDate", "enterprise", "supplierOrConsignee", "officialNameAndSignature", "partyAddress", "containerTruckCount", "documentReferenceNumber"];
    names.forEach((name) => place(paper, manualForm, name, 0, 0, 100));
    const backgrounds = {
      PBI: "manual-pbi-1.png", PBO: "manual-pbo-1.png", ENGP: "manual-engp-1.png",
      EXGP: "manual-exgp-1.png", "Transfer Notification": "manual-transfer-1.png"
    };
    const titles = {
      PBI: "PERMIT TO BRING-IN", PBO: "PERMIT TO BRING-OUT",
      ENGP: "ENTRY GATEPASS", EXGP: "EXIT GATEPASS",
      "Transfer Notification": "TRANSFER NOTIFICATION"
    };
    const requestedPermitType = new URLSearchParams(window.location.search).get("permitType");
    const isPermitFormPage = window.EAD_MANUAL_PERMIT.permitTypes.includes(requestedPermitType);
    const permitBackLink = document.querySelector("#manual-permit-preview-back");
    previewModal.classList.toggle("manual-permit-form-page", isPermitFormPage);
    const itemFields = ["quantity", "commodityDescription", "unitOfMeasure", "itemDollarValues", "itemPesoValues"];
    const itemHints = ["Quantity *", "Description *", "Unit *", "USD value *", "PHP value *"];
    const commodityRows = () => [...container.querySelectorAll(".manual-permit-commodity-row:not(.manual-permit-attachment-row)")];
    let itemInputs = [];
    let paperChoices = [];
    let purposeValidityInput = null;
    let transferTypeValidityInput = null;
    const syncPaperChoices = () => {
      paperChoices.forEach(({ input, isChecked }) => { input.checked = isChecked(); });
      borrowedInput.checked = purpose.value === "Borrowed";
      if (!purpose.disabled) purpose.required = false;
      if (purposeValidityInput) purposeValidityInput.setCustomValidity(purpose.value ? "" : "Select a purpose.");
      if (transferTypeValidityInput) {
        transferTypeValidityInput.setCustomValidity(transferType.value ? "" : "Select a transfer type.");
      }
    };
    manualForm.addEventListener("input", (event) => {
      const name = event.target.name;
      if (!itemFields.includes(name)) return;
      const index = commodityRows().indexOf(event.target.closest(".manual-permit-commodity-row"));
      const input = itemInputs[index]?.get(name);
      if (input) input.value = event.target.value;
    });
    container.addEventListener("click", (event) => {
      const addButton = event.target.closest("#add-manual-permit-commodity");
      if (addButton || event.target.closest("[data-remove-commodity]")) updateManualPaper();
      if (addButton) {
        const rows = commodityRows();
        const lastInputs = itemInputs[rows.length - 1];
        (lastInputs?.get("quantity") || rows[rows.length - 1].querySelector('[name="quantity"]')).focus();
      }
    });
    removePaperItem.addEventListener("click", () => {
      const row = commodityRows()[Number(removeItemSelect.value)];
      if (row) row.querySelector("[data-remove-commodity]").click();
      removeItemSelect.focus();
    });
    borrowedInput.addEventListener("change", () => {
      purpose.value = borrowedInput.checked ? "Borrowed" : "";
      purpose.dispatchEvent(new Event("change", { bubbles: true }));
    });
    function updateManualPaper() {
      const type = manualForm.elements.namedItem("permitType").value;
      scroll.hidden = !backgrounds[type];
      itemControls.hidden = !backgrounds[type];
      if (!backgrounds[type]) return;
      paper.style.backgroundImage = `url("data/${backgrounds[type]}")`;
      const bring = type === "PBI" || type === "PBO";
      const transfer = type === "Transfer Notification";
      const layout = bring ? {
        applicationDate: [50, 837, 245], enterprise: [575, 837, 297],
        supplierOrConsignee: [50, type === "PBI" ? 547 : 488, 191],
        partyAddress: [245, type === "PBI" ? 547 : 488, 190],
        containerTruckCount: [444, type === "PBI" ? 547 : 488, 426],
        documentReferenceNumber: [305, 837, 250],
        officialNameAndSignature: null
      } : {
        applicationDate: [750, 150, 128], enterprise: [50, 389, 423],
        supplierOrConsignee: [495, 280, 380], officialNameAndSignature: [50, 344, 422],
        documentReferenceNumber: transfer ? null : [50, type === "EXGP" ? 814 : 798, 570],
        partyAddress: null, containerTruckCount: null
      };
      names.forEach((name) => {
        const label = manualForm.elements.namedItem(name).closest("label");
        const position = layout[name];
        if (position) {
          paper.append(label);
          label.classList.add("official-paper-field");
          const input = label.querySelector("input");
          if (input && input.type !== "date") input.placeholder = label.querySelector("span").textContent.trim();
          Object.assign(label.style, { left: `${position[0]}px`, top: `${position[1]}px`, width: `${position[2]}px`, height: "23px" });
        } else {
          if (name === "documentReferenceNumber" && transfer) {
            manualForm.querySelector(".manual-permit-attachment-field").append(label);
          } else {
            container.append(label);
          }
          label.classList.remove("official-paper-field");
          label.removeAttribute("style");
        }
      });
      const itemLayout = bring
        ? [[48, 214, 91], [140, 214, 330], [472, 214, 140], [614, 214, 128], [745, 214, 130]]
        : [[44, type === "EXGP" ? 463 : 467, 95], [253, type === "EXGP" ? 463 : 467, 265], [141, type === "EXGP" ? 463 : 467, 109], [523, type === "EXGP" ? 463 : 467, 166], [695, type === "EXGP" ? 463 : 467, 185]];
      const pageRows = type === "PBI" ? 7 : type === "PBO" ? 5 : 10;
      const rows = commodityRows();
      const selectedItem = removeItemSelect.value;
      removeItemSelect.replaceChildren(...rows.map((row, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = `Commodity ${index + 1}`;
        return option;
      }));
      if (selectedItem !== "" && Number(selectedItem) < rows.length) removeItemSelect.value = selectedItem;
      removeItemSelect.disabled = rows.length <= 1;
      removePaperItem.disabled = rows.length <= 1;
      commoditySection.hidden = rows.length <= pageRows;
      rows.forEach((row, rowIndex) => {
        const onPaper = rowIndex < pageRows;
        row.hidden = onPaper;
        itemFields.forEach((name) => {
          const source = row.querySelector(`[name="${name}"]`);
          source.required = !onPaper;
          if (source.dataset.paperPattern === undefined && source.hasAttribute("pattern")) {
            source.dataset.paperPattern = source.getAttribute("pattern");
          }
          if (source.dataset.paperPattern !== undefined) {
            if (onPaper) source.removeAttribute("pattern");
            else source.setAttribute("pattern", source.dataset.paperPattern);
          }
        });
      });
      addPaperItem.style.top = `${itemLayout[4][1] + Math.min(rows.length - 1, pageRows - 1) * (bring ? 29.3 : 28)}px`;
      itemInputs.forEach((inputs) => inputs.forEach((input) => input.closest("label").remove()));
      itemInputs = rows.slice(0, pageRows).map((row, rowIndex) => {
        const inputs = new Map();
        itemFields.forEach((name, index) => {
          const position = itemLayout[index];
          if (!position) return;
          const source = row.querySelector(`[name="${name}"]`);
          const label = document.createElement("label");
          const input = document.createElement("input");
          label.className = "official-paper-field";
          input.type = "text";
          input.value = source.value;
          input.placeholder = itemHints[index];
          input.required = true;
          if (source.dataset.paperPattern !== undefined) {
            input.setAttribute("pattern", source.dataset.paperPattern);
            input.title = source.title;
          }
          input.setAttribute("aria-label", `Commodity ${rowIndex + 1} ${source.closest("label").querySelector("span").textContent.replace("*", "").trim()}`);
          Object.assign(label.style, { left: `${position[0]}px`, top: `${position[1] + rowIndex * (bring ? 29.3 : 28)}px`, width: `${position[2]}px`, height: "23px" });
          input.addEventListener("input", () => {
            source.value = input.value;
            source.dispatchEvent(new Event("input", { bubbles: true }));
          });
          label.append(input);
          paper.append(label);
          inputs.set(name, input);
        });
        return inputs;
      });
      itemHelp.textContent = rows.length > pageRows
        ? `Additional commodities are editable in the continuation section${bring ? " and print on continuation pages" : "; this form prints at most 10 items"}.`
        : "Use + beside the item value to add a commodity.";
      paper.querySelectorAll(".manual-paper-choice").forEach((label) => label.remove());
      paperChoices = [];
      purposeValidityInput = null;
      transferTypeValidityInput = null;
      borrowedLabel.hidden = type !== "EXGP";
      const addChoice = (text, left, top, isChecked, onChange) => {
        const label = document.createElement("label");
        label.className = "official-paper-check manual-paper-choice";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = isChecked();
        input.setAttribute("aria-label", text);
        input.addEventListener("change", () => onChange(input.checked));
        label.style.left = `${left}px`;
        label.style.top = `${top}px`;
        label.append(input);
        paper.append(label);
        paperChoices.push({ input, isChecked });
        return input;
      };
      if (bring) {
        const classificationTop = type === "PBI" ? 474 : 415;
        const choices = [
          ["bringClassification", "Foreign: Exempt from duties and taxes", 313, classificationTop],
          ["bringClassification", "Foreign: Taxes/Duties Paid", 598, classificationTop],
          ["bringClassification", "Domestic: VAT Exempt / VAT zero rated", 313, classificationTop + 27],
          ["bringClassification", "Domestic: Taxes/Duties Paid", 598, classificationTop + 27]
        ];
        const purposes = type === "PBI" ? [
          ["Retail", 58, 712], ["Wholesale", 58, 737], ["Both", 58, 761],
          ["Raw materials for manufacturing", 313, 691], ["Office equipment", 313, 716],
          ["Production equipment", 313, 740], ["For consumption", 313, 782],
          ["For subsequent export", 569, 671], ["Sub-con", 569, 696],
          ["Return from TTCBW under PBO number", 569, 720],
          ["Return from TTNCBW under PBO number", 569, 762], ["Others", 569, 804]
        ] : [
          ["Local sales", 58, 612], ["Constructive export", 58, 637],
          ["Scrap waste", 58, 661], ["Hazardous", 58, 686],
          ["Non-hazardous", 58, 710], ["Return to source", 58, 735],
          ["Sub-con completed", 58, 759], ["Defective items", 58, 784],
          ["Return equipment", 58, 808], ["Temporary transfer to CBW", 473, 612],
          ["Temporary transfer to non-CBW", 473, 637], ["Others", 473, 661]
        ];
        purposes.forEach(([value, left, top]) => choices.push(["bringPurposes", value, left, top]));
        choices.forEach(([name, value, left, top]) => {
          const source = [...manualForm.querySelectorAll(`input[name="${name}"]`)]
            .find((input) => input.value === value && !input.disabled);
          if (!source) throw new Error(`Missing manual permit choice: ${value}`);
          addChoice(value, left, top, () => source.checked, (checked) => {
            source.checked = checked;
            source.dispatchEvent(new Event("change", { bubbles: true }));
          });
        });
      } else {
        const options = type === "Transfer Notification"
          ? [["Intrazone Sale", 843], ["Intrazone Transfer", 858], ["Warehousing", 873], ["Sub-contracting", 888], ["Other", 903]]
          : type === "EXGP"
            ? [["Return", 997], ["Trading", 1011], ["Consumption", 1025], ["Whole Sale", 1040], ["Other", 1054]]
            : [["Borrowed", 985], ["Trading", 1000], ["Consumption", 1014], ["Whole Sale", 1028], ["Other", 1042]];
        options.forEach(([value, top], index) => {
          const input = addChoice(value, 70, top, () => purpose.value === value, (checked) => {
            purpose.value = checked ? value : "";
            purpose.dispatchEvent(new Event("change", { bubbles: true }));
          });
          if (index === 0) purposeValidityInput = input;
        });
      }
      if (transfer) {
        const attachmentPositions = [
          ["Original Receipt", 840],
          ["Delivery Receipt", 855],
          ["Sales Invoice", 870],
          ["Purchase Order", 885],
          ["Company Gate Pass", 900],
          ["Contract Agreement", 915],
          ["Letter of Authority (if applicable)", 930],
          ["Previous Approved Transfer Notification", 945]
        ];
        attachmentPositions.forEach(([value, top]) => {
          const source = [...manualForm.querySelectorAll('input[name="transferAttachmentTypes"]')]
            .find((input) => input.value === value);
          if (!source) throw new Error(`Missing transfer attachment choice: ${value}`);
          addChoice(value, 364, top, () => source.checked, (checked) => {
            source.checked = checked;
            source.dispatchEvent(new Event("change", { bubbles: true }));
          });
        });
        [["Single", 843], ["Multiple", 858]].forEach(([value, top], index) => {
          const input = addChoice(value, 666, top, () => transferType.value === value, (checked) => {
            transferType.value = checked ? value : "";
            transferType.dispatchEvent(new Event("change", { bubbles: true }));
          });
          if (index === 0) transferTypeValidityInput = input;
        });
      }
      syncPaperChoices();
    }
    manualForm.addEventListener("change", (event) => {
      if (["bringClassification", "bringPurposes", "purpose", "transferAttachmentTypes", "transferType"].includes(event.target.name)) syncPaperChoices();
    });
    function openManualPermitPreview() {
      updateManualPaper();
      const type = manualForm.elements.namedItem("permitType").value;
      if (!backgrounds[type]) return;
      previewReference.textContent = type === "Transfer Notification" ? "TN" : type;
      previewTitle.textContent = titles[type];
      document.querySelector("#manual-permit-pdf-status").textContent = "";
      if (!previewModal.open) {
        if (isPermitFormPage) {
          previewModal.show();
        } else {
          previewModal.showModal();
          document.querySelector("#manual-permit-preview-close").focus();
        }
      }
    }
    document.querySelector("#manual-permit-choices").addEventListener("click", (event) => {
      const button = event.target.closest("[data-permit-type]");
      if (!button) return;
      const url = new URL("manual-permit.html", window.location.href);
      url.searchParams.set("permitType", button.dataset.permitType);
      window.location.assign(url.href);
    });
    document.querySelector("#manual-permit-preview-close").addEventListener("click", () => {
      if (isPermitFormPage) window.location.assign("manual-permit.html");
      else previewModal.close();
    });
    document.querySelector("#manual-permit-correction-open").addEventListener("click", openManualPermitPreview);
    manualForm.addEventListener("manual-permit-correction-ready", openManualPermitPreview);
    manualForm.elements.namedItem("permitType").addEventListener("change", () => {
      if (previewModal.open) openManualPermitPreview();
    });
    manualForm.addEventListener("reset", () => setTimeout(updateManualPaper, 0));
    updateManualPaper();
    if (!document.querySelector("#manual-permit-correction-open").hidden) openManualPermitPreview();
    else if (isPermitFormPage) {
      manualForm.elements.namedItem("permitType").value = requestedPermitType;
      manualForm.elements.namedItem("permitType").dispatchEvent(new Event("change", { bubbles: true }));
      document.querySelector("#manual-permit-choices").hidden = true;
      document.querySelector("#form-title").textContent = titles[requestedPermitType];
      document.querySelector(".form-heading .intro").textContent = "Complete the selected permit form and submit it to EAD for staff review.";
      document.title = `${titles[requestedPermitType]} | EAD`;
      permitBackLink.href = "manual-permit.html";
      permitBackLink.textContent = "Back to permit selection";
      document.querySelector("#manual-permit-preview-close").setAttribute("aria-label", "Back to permit selection");
      openManualPermitPreview();
    } else if (requestedPermitType) {
      document.querySelector("#manual-permit-notice").textContent = "The selected permit type is invalid. Choose a permit below.";
    }
  }
})();
