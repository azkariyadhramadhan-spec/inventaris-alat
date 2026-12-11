let tools = JSON.parse(localStorage.getItem("inv_tools")) || [];
let loans = JSON.parse(localStorage.getItem("inv_loans")) || [];

const toolForm = document.getElementById("tool-form");
const borrowForm = document.getElementById("borrow-form");
const toolSelect = document.getElementById("borrow-tool-select");
const borrowQtyInput = document.getElementById("borrow-qty");
const toolList = document.getElementById("tool-list");
const borrowList = document.getElementById("borrow-list");

function saveAndRender() {
  localStorage.setItem("inv_tools", JSON.stringify(tools));
  localStorage.setItem("inv_loans", JSON.stringify(loans));
  renderAll();
}

function renderAll() {
  const totalBorrowedItems = loans.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  document.getElementById("stat-total").textContent = tools.length;
  document.getElementById("stat-borrowed").textContent = totalBorrowedItems;

  toolSelect.innerHTML = '<option value="">-- Pilih Alat --</option>';
  tools.forEach((tool, index) => {
    if (tool.stock > 0) {
      const opt = document.createElement("option");
      opt.value = index;
      opt.textContent = `${tool.name} (Sisa: ${tool.stock})`;
      toolSelect.appendChild(opt);
    }
  });

  toolList.innerHTML = "";
  tools.forEach((tool, index) => {
    const li = document.createElement("li");
    const statusBadge = tool.stock > 0
      ? `<span class="badge badge-ok">Tersedia: ${tool.stock}</span>`
      : `<span class="badge badge-empty">Stok Habis</span>`;

    li.innerHTML = `
      <div>
        <strong>${tool.name}</strong>
        <div style="margin-top:4px">${statusBadge}</div>
      </div>
      <button class="btn-delete" onclick="deleteTool(${index})">Hapus</button>
    `;
    toolList.appendChild(li);
  });

  borrowList.innerHTML = "";
  loans.forEach((loan, index) => {
    const qty = Number(loan.qty || 1);
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <strong>${loan.toolName} <span class="badge badge-ok" style="margin-left:4px;">${qty} unit</span></strong>
        <div style="font-size:0.82rem; color:#64748b; margin-top:4px;">
          Peminjam: ${loan.borrower} • ${loan.date}
        </div>
      </div>
      <button class="btn-return" onclick="returnTool(${index})">Kembalikan</button>
    `;
    borrowList.appendChild(li);
  });
}

toolSelect.addEventListener("change", () => {
  const selectedIndex = toolSelect.value;
  if (selectedIndex !== "" && tools[selectedIndex]) {
    borrowQtyInput.max = tools[selectedIndex].stock;
    borrowQtyInput.value = 1;
  } else {
    borrowQtyInput.removeAttribute("max");
  }
});

toolForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("tool-name").value.trim();
  const stock = parseInt(document.getElementById("tool-stock").value);

  if (!name || isNaN(stock) || stock < 1) return;

  const existingTool = tools.find((t) => t.name.toLowerCase() === name.toLowerCase());
  if (existingTool) {
    existingTool.stock += stock;
  } else {
    tools.push({ name, stock });
  }

  toolForm.reset();
  saveAndRender();
});

borrowForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const toolIndex = toolSelect.value;
  const qty = parseInt(borrowQtyInput.value);
  const borrower = document.getElementById("borrower-name").value.trim();

  if (toolIndex === "" || !borrower || isNaN(qty) || qty < 1) return;

  const selectedTool = tools[Number(toolIndex)];
  if (!selectedTool) return;

  if (qty > selectedTool.stock) {
    alert(`Stok tidak cukup! Sisa stok ${selectedTool.name} hanya ${selectedTool.stock}.`);
    return;
  }

  selectedTool.stock -= qty;

  const today = new Date().toLocaleDateString("id-ID", {
    day: "numeric", month: "short", year: "numeric"
  });

  loans.push({
    toolName: selectedTool.name,
    qty: qty,
    borrower: borrower,
    date: today
  });

  borrowForm.reset();
  borrowQtyInput.value = 1;
  borrowQtyInput.removeAttribute("max");
  saveAndRender();
});

window.returnTool = function (loanIndex) {
  const loan = loans[loanIndex];
  const qty = Number(loan.qty || 1);
  const tool = tools.find((t) => t.name === loan.toolName);

  if (tool) {
    tool.stock += qty;
  }

  loans.splice(loanIndex, 1);
  saveAndRender();
};

window.deleteTool = function (index) {
  tools.splice(index, 1);
  saveAndRender();
};

renderAll();
