const pdfInput = document.getElementById("pdfFile");
const fileName = document.getElementById("fileName");
const message = document.getElementById("message");
const splitButton = document.getElementById("splitButton");
const pageList = document.getElementById("pageList");
const resetButton = document.getElementById("resetButton");
let selectedFile = null;
let pageUrls = [];
pdfInput.addEventListener("change", function() {
selectedFile = pdfInput.files[0];
pageList.innerHTML = "";
clearPageUrls();
if (selectedFile) {
if (selectedFile.type === "application/pdf" || selectedFile.name.toLowerCase().endsWith(".pdf")) {
fileName.textContent = selectedFile.name;
message.textContent = "PDF selected. Click Split it!!!";
splitButton.disabled = false;
} else {
selectedFile = null;
fileName.textContent = "No file selected";
message.textContent = "Please choose a PDF file.";
splitButton.disabled = true;
}
}
});
function clearPageUrls() {
for (let i = 0; i < pageUrls.length; i++) {
URL.revokeObjectURL(pageUrls[i]);
}
pageUrls = [];
}
splitButton.addEventListener("click", async function() {
if (selectedFile === null) {
message.textContent = "Please select a PDF first.";
return;
}
splitButton.disabled = true;
pageList.innerHTML = "";
clearPageUrls();
message.textContent = "Splitting your PDF...";
try {
const fileBytes = await selectedFile.arrayBuffer();
const originalPdf = await PDFLib.PDFDocument.load(fileBytes);
const totalPages = originalPdf.getPageCount();
for (let i = 0; i < totalPages; i++) {
const newPdf = await PDFLib.PDFDocument.create();
const copiedPages = await newPdf.copyPages(originalPdf, [i]);
newPdf.addPage(copiedPages[0]);
const pdfBytes = await newPdf.save();
const blob = new Blob([pdfBytes], { type: "application/pdf" });
const url = URL.createObjectURL(blob);
pageUrls.push(url);
const li = document.createElement("li");
const pageText = document.createElement("span");
pageText.textContent = "Page " + (i + 1);
const link = document.createElement("a");
link.href = url;
link.download = "page-" + (i + 1) + ".pdf";
link.textContent = "Download page";
li.appendChild(pageText);
li.appendChild(link);
pageList.appendChild(li);
}
message.textContent = "Your PDF has " + totalPages + " pages!";
} catch (error) {
message.textContent = "Could not split this PDF.";
console.log(error);
} finally {
splitButton.disabled = selectedFile === null;
}
});
resetButton.addEventListener("click", function() {
selectedFile = null;
pdfInput.value = "";
fileName.textContent = "No file selected";
pageList.innerHTML = "";
clearPageUrls();
message.textContent = "Select a PDF file to start.";
splitButton.disabled = true;
});
