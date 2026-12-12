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
message.textContent = "PDF selected. Press Split PDF to seperate its pages.";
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
message.textContent = "Splitting your PDF. Please wait...";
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
const downloadLink = document.createElement("a");
downloadLink.href = url;
downloadLink.download = "page-" + (i + 1) + ".pdf";
downloadLink.textContent = "Download page";
li.appendChild(pageText);
li.appendChild(downloadLink);
pageList.appendChild(li);
}
message.textContent = "Done! Your PDF has " + totalPages + " page(s). Download them below.";
} catch (error) {
message.textContent = "Could not split this PDF. It may be damaged or password protected.";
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
message.textContent = "Your pages will appear here after you select a PDF.";
splitButton.disabled = true;
});
