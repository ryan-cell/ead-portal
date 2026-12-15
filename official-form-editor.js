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

  const examinationForm = document.querySelector("#public-examination-form");
  if (examinationForm) {
    const paper = makePaper(document.querySelector("#request-fields"), "examination-paper");
    [
      ["column0", 680, 201, 192], ["column3", 226, 201, 279],
      ["column4", 226, 227, 279], ["column5", 680, 227, 192],
      ["arrivalDepartureTime", 226, 253, 279],
      ["column21", 226, 476, 228], ["examinationDate", 523, 476, 109], ["column22", 700, 476, 72],
      ["lclCount", 226, 339, 108], ["20FootCount", 334, 339, 121],
      ["40FootCount", 455, 339, 122], ["45FootCount", 577, 339, 121],
      ["documentCount", 698, 339, 176]
    ].forEach(([name, x, y, w]) => place(paper, examinationForm, name, x, y, w));
    const shipmentRowTops = new Map([
      ["IMPORT", 339], ["EXPORT", 361], ["FARM-IN", 386], ["FARM-OUT", 412],
      ["INTRA ZONESALE/TRANSFER", 440], ["SCRAP/WASTE DISPOSAL", 339]
    ]);
    const shipmentTypePriority = ["IMPORT", "EXPORT", "FARM-IN", "FARM-OUT", "INTRA ZONESALE/TRANSFER", "SCRAP/WASTE DISPOSAL"];
    function updateExaminationShipmentFields() {
      const selectedTypes = [...examinationForm.querySelectorAll('[name="permitShipmentType"]')].map((select) => select.value);
      const selectedType = shipmentTypePriority.find((type) => selectedTypes.includes(type));
      const top = shipmentRowTops.get(selectedType) || shipmentRowTops.get("IMPORT");
      ["lclCount", "20FootCount", "40FootCount", "45FootCount", "documentCount"].forEach((name) => {
        examinationForm.elements.namedItem(name).closest("label").style.top = `${top}px`;
      });
    }
    document.querySelector(".truck-count-field").hidden = true;
    examinationForm.addEventListener("change", updateExaminationShipmentFields);
    updateExaminationShipmentFields();
  }

  const manualForm = document.querySelector("#manual-permit-client-form");
  if (manualForm) {
    const container = document.querySelector("#manual-permit-client-fields");
    const paper = makePaper(container, "manual-paper");
    const scroll = paper.parentElement;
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
    const itemFields = ["quantity", "commodityDescription", "unitOfMeasure", "itemDollarValues", "itemPesoValues"];
    const firstItemField = (name) => container.querySelector(`.manual-permit-commodity-row [name="${name}"]`);
    const itemInputs = new Map(itemFields.map((name) => {
      const source = firstItemField(name);
      const label = document.createElement("label");
      const input = document.createElement("input");
      label.className = "official-paper-field";
      input.type = "text";
      input.setAttribute("aria-label", `First commodity ${source.closest("label").querySelector("span").textContent.replace("*", "").trim()}`);
      label.append(input);
      paper.append(label);
      input.addEventListener("input", () => {
        const source = firstItemField(name);
        source.value = input.value;
        source.dispatchEvent(new Event("input", { bubbles: true }));
      });
      return [name, { label, input }];
    }));
    manualForm.addEventListener("input", (event) => {
      const name = event.target.name;
      if (itemInputs.has(name) && event.target === firstItemField(name)) {
        itemInputs.get(name).input.value = event.target.value;
      }
    });
    container.addEventListener("click", (event) => {
      if (!event.target.closest("[data-remove-commodity]")) return;
      itemFields.forEach((name) => { itemInputs.get(name).input.value = firstItemField(name).value; });
    });
    function updateManualPaper() {
      const type = manualForm.elements.namedItem("permitType").value;
      scroll.hidden = !backgrounds[type];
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
          Object.assign(label.style, { left: `${position[0]}px`, top: `${position[1]}px`, width: `${position[2]}px`, height: "23px" });
        } else {
          container.append(label);
          label.classList.remove("official-paper-field");
          label.removeAttribute("style");
        }
      });
      const itemLayout = bring
        ? [[48, 214, 91], [140, 214, 330], [472, 214, 140], [614, 214, 128], [745, 214, 130]]
        : [[44, type === "EXGP" ? 463 : 467, 95], [253, type === "EXGP" ? 463 : 467, 265], [141, type === "EXGP" ? 463 : 467, 109], null, null];
      itemFields.forEach((name, index) => {
        const { label, input } = itemInputs.get(name);
        const position = itemLayout[index];
        label.hidden = !position;
        input.value = firstItemField(name).value;
        if (position) {
          Object.assign(label.style, { left: `${position[0]}px`, top: `${position[1]}px`, width: `${position[2]}px`, height: "23px" });
        }
      });
    }
    function openManualPermitPreview() {
      updateManualPaper();
      const type = manualForm.elements.namedItem("permitType").value;
      if (!backgrounds[type]) return;
      previewReference.textContent = type === "Transfer Notification" ? "TN" : type;
      previewTitle.textContent = titles[type];
      document.querySelector("#manual-permit-pdf-status").textContent = "";
      if (!previewModal.open) {
        previewModal.showModal();
        document.querySelector("#manual-permit-preview-close").focus();
      }
    }
    document.querySelector("#manual-permit-choices").addEventListener("click", (event) => {
      const button = event.target.closest("[data-permit-type]");
      if (!button) return;
      const select = manualForm.elements.namedItem("permitType");
      select.value = button.dataset.permitType;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      openManualPermitPreview();
    });
    document.querySelector("#manual-permit-preview-close").addEventListener("click", () => previewModal.close());
    document.querySelector("#manual-permit-correction-open").addEventListener("click", openManualPermitPreview);
    manualForm.addEventListener("manual-permit-correction-ready", openManualPermitPreview);
    manualForm.elements.namedItem("permitType").addEventListener("change", () => {
      if (previewModal.open) openManualPermitPreview();
    });
    manualForm.addEventListener("reset", () => setTimeout(updateManualPaper, 0));
    updateManualPaper();
    if (!document.querySelector("#manual-permit-correction-open").hidden) openManualPermitPreview();
  }
})();
