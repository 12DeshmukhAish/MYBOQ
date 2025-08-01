import React, { useState , useEffect } from "react";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./pdf.css";
import { useAuth } from '../context/AuthContext';
import { Workorders_API, Items_API, ItemsMts_API } from "./environment";

const resolveVariable = (cell, item = {}, measurement = {}, fetchedData) => {
  if (typeof cell !== "string") return cell || "";
  const match = cell.match(/\{([^}]+)\}/);
  if (!match) return cell;
  const path = match[1].split(".");
  const last = path[path.length - 1];
  const source = match[1].includes("Items Mts")
    ? measurement
    : match[1].includes("Items")
    ? item
    : fetchedData;
  const value = source?.[last];
  // Handles all fields from work order (e.g., createdDate, state), items (e.g., category, labourRate), and measurements (e.g., quantity, unit)
  return value !== undefined
    ? value
    : match[1].includes("description")
    ? ""
    : "0.00";
};

// helper function for the formula expression
const evaluateExpression = (expression) => {
  expression = expression.replace(/\s/g, "");
  if (!expression.match(/^[0-9+\-*/().]+$/)) {
    throw new Error(`Invalid formula expression: ${expression}`);
  }

  const tokens = [];
  let currentNumber = "";
  for (let i = 0; i < expression.length; i++) {
    const char = expression[i];
    if (/[0-9.]/.test(char)) {
      currentNumber += char;
    } else if (/[+\-*/()]/.test(char)) {
      if (currentNumber) {
        tokens.push(parseFloat(currentNumber));
        currentNumber = "";
      }
      tokens.push(char);
    }
  }
  if (currentNumber) {
    tokens.push(parseFloat(currentNumber));
  }

  const operators = [];
  const output = [];
  const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };

  tokens.forEach((token) => {
    if (typeof token === "number") {
      output.push(token);
    } else if (token === "(") {
      operators.push(token);
    } else if (token === ")") {
      while (operators.length && operators[operators.length - 1] !== "(") {
        output.push(operators.pop());
      }
      operators.pop();
    } else {
      while (
        operators.length &&
        operators[operators.length - 1] !== "(" &&
        precedence[operators[operators.length - 1]] >= precedence[token]
      ) {
        output.push(operators.pop());
      }
      operators.push(token);
    }
  });
  while (operators.length) {
    output.push(operators.pop());
  }

  const stack = [];
  output.forEach((token) => {
    if (typeof token === "number") {
      stack.push(token);
    } else {
      const b = stack.pop();
      const a = stack.pop();
      switch (token) {
        case "+":
          stack.push(a + b);
          break;
        case "-":
          stack.push(a - b);
          break;
        case "*":
          stack.push(a * b);
          break;
        case "/":
          if (b === 0) throw new Error("Division by zero");
          stack.push(a / b);
          break;
        default:
          throw new Error(`Unknown operator: ${token}`);
      }
    }
  });

  if (stack.length !== 1) {
    throw new Error(`Invalid expression: ${expression}`);
  }
  return stack[0];
};

// helper function for drop area reference
const resolveReference = (content, fetchedData) => {
  if (
    typeof content !== "string" ||
    !content.startsWith("{") ||
    !content.endsWith("}")
  ) {
    return String(content || "").toUpperCase();
  }

  const ref = content.slice(1, -1);
  const path = ref.split(".");
  const key = path[path.length - 1];
  const value = fetchedData[key];
  return String(value || "").toUpperCase();
};

// Evaluate formulas
const evalFormula = (
  expr,
  ctx = {},
  columns = [],
  totalSums = {},
  finalRowSums = []
) => {
  try {
    if (typeof expr !== "string" || !expr.startsWith("="))
      return expr || "0.00";

    let expression = expr.slice(1); // remove '='

    // Handle TOTAL(SUM(Column))
    const totalSumMatch = expression.match(/^TOTAL\(SUM\(([^)]+)\)\)$/i);
    if (totalSumMatch) {
      const colName = totalSumMatch[1];
      return totalSums[colName]?.toFixed(2) || "0.00";
    }

    // Handle SUM(Column)
    const sumMatch = expression.match(/^SUM\(([^)]+)\)$/i);
    if (sumMatch) {
      const colName = sumMatch[1];
      return ctx[`SUM_${colName}`]?.toFixed(2) || "0.00";
    }

    // Handle GrandSum(Column)
    const grandSumMatch = expression.match(/^GrandSum\(([^)]+)\)$/i);
    if (grandSumMatch) {
      const colName = grandSumMatch[1];
      return (
        finalRowSums[colName]
          ?.reduce((acc, sum) => acc + (parseFloat(sum) || 0), 0)
          .toFixed(2) || "0.00"
      );
    }

    // 🔄 Replace ['ColName'] references with ctx[colName] values
    expression = expression.replace(
      /\[\s*['"](.+?)['"]\s*\]/g,
      (match, col) => {
        const val = ctx[col] ?? 0;
        return isNaN(val) ? 0 : val;
      }
    );

    // Optional fallback: still replace legacy column names like A+B (if needed)
    expression = expression.replace(/[a-zA-Z_][a-zA-Z0-9_]*/g, (match) => {
      const val = ctx[match] ?? ctx[match.toLowerCase()] ?? 0;
      return isNaN(val) ? 0 : val;
    });

    // 🧮 Evaluate math
    const result = evaluateExpression(expression);
    return isNaN(result) ? "0.00" : result.toFixed(2);
  } catch (e) {
    console.error(`evalFormula error for ${expr}:`, e);
    return "0.00";
  }
};

// Compute table rows
const computeAllTableRows = (tableData, fetchedData) => {
  const { columns, reportRows, subRows, mergedRanges = [] } = tableData;
  const allRows = [];
  const subTotals = {};
  const totalSums = {};
  const finalRowSums = {};
  let srNo = 1;

  if (!columns || !reportRows || !subRows) {
    console.error("Invalid tableData:", { columns, reportRows, subRows });
    return { allRows: [], columns: [], mergedRanges: [] };
  }

  columns.forEach((col) => {
    finalRowSums[col] = [];
  });

  fetchedData.items.forEach((item, itemIndex) => {
    const measurements = item.measurements || [];
    subTotals[itemIndex] = {};

    // Main row
    const mainRow = reportRows[0].map((cell, i) => {
      if (columns[i].toLowerCase() === "sr.no") return srNo++;
      return resolveVariable(cell, item, {}, fetchedData) || "";
    });
    allRows.push({
      row: mainRow,
      merged: mergedRanges.filter((m) => m.row === 0 && !m.isSub),
      isSub: false,
    });

    // Subrows
    const subRowData = [];
    measurements.forEach((measurement) => {
      const ctx = {};
      const subRowTemplate = subRows[0]?.[0] || [];

      subRowTemplate.forEach((cell, i) => {
        const resolved = resolveVariable(cell, item, measurement, fetchedData);
        const colName = columns[i];
        const numeric = parseFloat(resolved);
        const value = isNaN(numeric) ? resolved : numeric;

        ctx[colName] = value;
        ctx[colName.toLowerCase()] = value;
      });

      const subRow = subRowTemplate.map((cell, i) => {
        if (typeof cell === "string" && cell.startsWith("=")) {
          return evalFormula(cell, ctx, columns, totalSums);
        }
        return resolveVariable(cell, item, measurement, fetchedData) || "";
      });

      subRowData.push(subRow);
      allRows.push({
        row: subRow,
        merged: [],
        isSub: true,
        mainRowIndex: itemIndex,
      });
    });

    // SUM rows
    const sumRowTemplate = subRows[0]?.[1] || [];
    const sumRow = sumRowTemplate.map((cell, i) => {
      if (typeof cell === "string" && cell.startsWith("=SUM(")) {
        const colName = cell.match(/SUM\(([^)]+)\)/)?.[1];
        const colIdx = columns.findIndex(
          (col) => col.toLowerCase() === colName.toLowerCase()
        );
        if (colIdx === -1) return "0.00";
        const sum = subRowData.reduce(
          (acc, row) => acc + (parseFloat(row[colIdx]) || 0),
          0
        );
        subTotals[itemIndex][colName] = sum;
        totalSums[colName] = (totalSums[colName] || 0) + sum;
        return sum.toFixed(2);
      }
      return resolveVariable(cell, item, {}, fetchedData) || "";
    });
    allRows.push({
      row: sumRow,
      merged: [],
      isSub: true,
      mainRowIndex: itemIndex,
    });
  });

  // Final bottom rows
  reportRows.slice(1).forEach((r, rowIdx) => {
    if (r.every((cell) => !cell || cell === "")) return;

    const ctx = {};
    columns.forEach((col) => {
      ctx[col] = 0;
      ctx[col.toLowerCase()] = 0;
    });

    const finalRow = r.map((cell, i) => {
      const colName = columns[i];
      if (typeof cell === "string" && cell.startsWith("=")) {
        const result = evalFormula(cell, ctx, columns, totalSums, finalRowSums);
        finalRowSums[colName].push(parseFloat(result) || 0);
        return result;
      }
      return resolveVariable(cell, {}, {}, fetchedData) || "";
    });

    allRows.push({
      row: finalRow,
      merged: mergedRanges.filter((m) => m.row === rowIdx + 1 && !m.isSub),
      isSub: false,
    });
  });

  return { allRows, columns, mergedRanges };
};

const ReportPages = ({ template, formData, fetchedData }) => {
  const tableElement = template.report.elements.find((e) => e.type === "table");
  const { allRows, columns, mergedRanges } = computeAllTableRows(
    tableElement.tableData,
    fetchedData
  );
  const firstPageTableTop = tableElement.position.y;
  const pageHeightPx = 1123; // 297mm at 96 DPI
  const bottomGapPx = 10; // Desired 10px bottom gap
  const topMarginPx = 10; // top: 10px for subsequent pages
  const firstPageUsableHeight =
    pageHeightPx - (firstPageTableTop + 80) - bottomGapPx; // e.g., 1123 - 189 - 10 = 924px
  const subsequentPageUsableHeight = pageHeightPx - topMarginPx - bottomGapPx; // e.g., 1123 - 10 - 10 = 1103px

  // Function to measure actual row height
  const measureRowHeight = (row, isHeader = false) => {
    const tempContainer = document.createElement("div");
    tempContainer.style.position = "absolute";
    tempContainer.style.visibility = "hidden";
    tempContainer.style.width = "204mm";
    tempContainer.style.fontFamily =
      template.report.fontFamily || "Times New Roman, serif";
    document.body.appendChild(tempContainer);

    const table = document.createElement("table");
    table.className = "report-table";
    table.style.cssText = `
      max-width: 204mm;
      border-collapse: collapse;
      font-size: 11px;
      table-layout: fixed;
      margin: 0 auto;
      border: 1px solid black;
    `;
    const tbody = document.createElement(isHeader ? "thead" : "tbody");
    const tr = document.createElement("tr");
    if (row.isSub) tr.className = "sub-row";
    const rowMerges = row.merged || [];
    columns.forEach((_, colIdx) => {
      if (rowMerges.some((m) => colIdx > m.from && colIdx <= m.to)) return;
      const merge = rowMerges.find((m) => m.from === colIdx);
      const colSpan = merge ? merge.to - merge.from + 1 : 1;
      const td = document.createElement(isHeader ? "th" : "td");
      td.colSpan = colSpan;
      td.textContent = String(
        row.row ? row.row[colIdx] ?? "" : columns[colIdx]
      );
      td.style.cssText = `
        border: none;
        padding: 4px;
        text-align: center;
        vertical-align: middle;
        ${
          isHeader
            ? "background-color: #f0f0f0; font-weight: bold; border-bottom: 1px solid black;"
            : ""
        }
        ${row.isSub ? "background-color: #fafafa; border: none !important;" : ""}
      `;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
    table.appendChild(tbody);
    tempContainer.appendChild(table);

    const height = table.offsetHeight;
    document.body.removeChild(tempContainer);
    return height;
  };

  const headerHeight = measureRowHeight({ row: null }, true);
  const rowHeights = allRows.map((row) => measureRowHeight(row));

  const pages = [];
  let currentPage = [];
  let currentHeight = 0;
  let isFirstPage = true;

  allRows.forEach((row, index) => {
    const rowHeight = rowHeights[index];
    const usableHeight = isFirstPage
      ? firstPageUsableHeight
      : subsequentPageUsableHeight;
    const requiredHeight =
      currentPage.length === 0 ? rowHeight + headerHeight : rowHeight;

    if (currentHeight + requiredHeight > usableHeight && currentPage.length) {
      pages.push(currentPage);
      currentPage = [row];
      currentHeight = rowHeight + headerHeight;
      isFirstPage = false;
    } else {
      currentPage.push(row);
      currentHeight += requiredHeight;
    }
  });
  if (currentPage.length) pages.push(currentPage);

  const lastTablePageIndex = pages.length - 1;
  const lastTablePageRows = pages[lastTablePageIndex];
  const tableBottomY =
    (lastTablePageIndex === 0 ? firstPageTableTop : topMarginPx) +
    headerHeight +
    lastTablePageRows.reduce(
      (sum, _, idx) =>
        sum +
        rowHeights[
          pages
            .slice(0, lastTablePageIndex)
            .reduce((acc, p) => acc + p.length, 0) + idx
        ],
      0
    );

  const formatCurrentDate = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, "0");
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const year = today.getFullYear();
    return `Date: ${day}/${month}/${year}`;
  };

  return (
    <div className="report-container" id="report-container">
      <style>
        {template.css}
        {`
          .table-element {
            cursor: auto !important;
          }
          .report {
            width: 204.71mm;
            margin: 0 auto;
            padding: 0px 10px;
          }
          .line-element {
            position: absolute;
          }
        `}
      </style>
      {pages.map((pageRows, pageIdx) => (
        <div
          key={pageIdx}
          className="report"
          style={{
            fontFamily: template.report.fontFamily || "Times New Roman, serif",
            border: `${template.report.border.width} ${template.report.border.style} ${template.report.border.color}`,
          }}
        >
          {template.report.elements
            .filter((el) => el.type !== "table")
            .map((el) => {
              if (el.position.y <= tableElement.position.y && pageIdx !== 0) {
                return null;
              }
              const isBelowTable = el.position.y > tableElement.position.y;
              let adjustedY = el.position.y;

              if (isBelowTable && pageIdx === lastTablePageIndex) {
                const elementsBelowTable = template.report.elements
                  .filter(
                    (e) =>
                      e.type !== "table" &&
                      e.position.y > tableElement.position.y
                  )
                  .sort((a, b) => a.position.y - b.position.y);
                const firstBelowTable = elementsBelowTable[0];
                if (el.id === firstBelowTable.id) {
                  adjustedY = tableBottomY + 40;
                } else {
                  const firstY = firstBelowTable.position.y;
                  adjustedY = tableBottomY + 40 + (el.position.y - firstY);
                }
              } else if (isBelowTable && pageIdx !== lastTablePageIndex) {
                return null;
              }

              const style = {
                position: "absolute",
                top: `${adjustedY}px`,
                fontSize: el.styles.fontSize,
                fontWeight: el.styles.fontWeight,
                textDecoration: el.styles.textDecoration,
                fontStyle: el.styles.fontStyle,
                color: el.styles.color,
                padding: el.styles.padding,
                border: `${el.styles.border.width} ${el.styles.border.style} ${el.styles.border.color}`,
                textAlign: el.align || "left",
                fontFamily:
                  template.report.fontFamily || "Times New Roman, serif",
              };

              if (el.align === "center") {
                style.left = "50%";
                style.transform = "translateX(-50%)";
                style.width = el.styles.width ? `${el.styles.width}%` : "100%";
              } else if (el.align === "right") {
                style.right = `${
                  794 -
                  el.position.x -
                  (el.styles.width
                    ? (parseFloat(el.styles.width) * 794) / 100
                    : 0)
                }px`;
                style.left = "auto";
              } else {
                style.left = `${el.position.x}px`;
                if (el.styles.width) style.width = `${el.styles.width}%`;
              }

              if (el.type === "fixedText") {
                return (
                  <div key={el.id} style={style}>
                    {el.content === "{DATE.TODAY}"
                      ? formatCurrentDate()
                      : el.content}
                  </div>
                );
              }
              if (el.type === "inputBox") {
                return (
                  <div key={el.id} style={style}>
                    {(formData[el.id] || el.placeholder || "").toUpperCase()}
                  </div>
                );
              }
              if (el.type === "dropArea") {
                return (
                  <div key={el.id} style={style}>
                    {resolveReference(el.content, fetchedData)}
                  </div>
                );
              }
              if (el.type === "line") {
                return (
                  <div
                    key={el.id}
                    className="line-element"
                    style={{
                      ...style,
                      width: `${el.styles.width}%`,
                      borderBottom: `${el.styles.height} solid ${el.styles.color}`,
                      height: el.styles.height,
                      padding: "0px",
                      border: "none",
                    }}
                  />
                );
              }
              return null;
            })}
          <div
            className="table-element"
            style={{
              top: pageIdx === 0 ? `${firstPageTableTop}px` : "10px",
              ...(tableElement.align === "center"
                ? { left: "50%", transform: "translateX(-50%)", width: "95%" }
                : { left: `${tableElement.position.x}px` }),
            }}
          >
            <table className="report-table" style={{ width: "100%" }}>
              <thead>
                <tr>
                  {columns.map((col, idx) => (
                    <th key={idx}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((entry, rowIdx) => {
                  const rowMerges = entry.merged || [];
                  return (
                    <tr key={rowIdx} className={entry.isSub ? "sub-row" : ""}>
                      {columns.map((_, colIdx) => {
                        if (
                          rowMerges.some(
                            (m) => colIdx > m.from && colIdx <= m.to
                          )
                        )
                          return null;
                        const merge = rowMerges.find((m) => m.from === colIdx);
                        const colSpan = merge ? merge.to - merge.from + 1 : 1;
                        return (
                          <td key={colIdx} colSpan={colSpan}>
                            {String(entry.row[colIdx] ?? "")}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
};

const ReportPopup = ({ template, formData, onClose, onDownload, fetchedData }) => {
  return (
    <>
      <div className="popup-overlay">
        <div className="popup">
          <div className="popup-header">
            <button onClick={onDownload} className="download-button">
              Download PDF
            </button>
            {/* <button onClick={handlePrint} className="download-button">
            Print PDF
          </button> */}
            <button onClick={onClose} className="close-button">
              ×
            </button>
          </div>
          <div className="popup-body">
            <ReportPages
              template={template}
              formData={formData}
              fetchedData={fetchedData}
            />
          </div>
        </div>
      </div>
    </>
  );
};

// const handlePrint = () => {
//   window.print();
// };

const PDFGenerator = () => {
  const { userData } = useAuth();
  const [template, setTemplate] = useState(null);
  const [formData, setFormData] = useState({});
  const [showReportPopup, setShowReportPopup] = useState(false);
  const [workOrders, setWorkOrders] = useState([]);
  const [selectedWorkOrderId, setSelectedWorkOrderId] = useState(null);
  const [fetchedData, setFetchedData] = useState(null);

  useEffect(() => {
    const fetchWorkOrders = async () => {
      try {
        const response = await fetch(`${Workorders_API}/ByUser/100111`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userData?.token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch work orders");
        }

        const data = await response.json();
        setWorkOrders(data);
      } catch (error) {
        console.error("Error fetching work orders:", error);
        Swal.fire("Error", "Failed to fetch work orders", "error");
      }
    };

    fetchWorkOrders();
  }, []);

  const fetchItemsAndMeasurements = async (workOrderId) => {
  try {
    const itemsResponse = await fetch(Items_API, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userData?.token}`,
      },
    });

    if (!itemsResponse.ok) {
      throw new Error("Failed to fetch items");
    }

    const itemsData = await itemsResponse.json();
    const filteredItems = itemsData.filter(item => item.fkWorkorderId === workOrderId);

    const itemsWithMeasurements = await Promise.all(
      filteredItems.map(async (item) => {
        const measurementsResponse = await fetch(ItemsMts_API, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userData?.token}`,
          },
        });

        if (!measurementsResponse.ok) {
          throw new Error(`Failed to fetch measurements for item ${item.id}`);
        }

        const measurementsData = await measurementsResponse.json();
        const itemMeasurements = measurementsData.filter(
          m => m.fkTxnItemId === item.id
        );

        return {
          ...item, // Include all item fields
          measurements: itemMeasurements, // Include all measurement fields
        };
      })
    );

    const selectedWorkOrder = workOrders.find(wo => wo.id === workOrderId);
    const data = {
      ...selectedWorkOrder, // Include all work order fields
      items: itemsWithMeasurements,
    };

    console.log("Fetched Data:", JSON.stringify(data, null, 2)); // Pretty-print fetchedData for debugging
    setFetchedData(data);
    return data;
  } catch (error) {
    console.error("Error fetching items or measurements:", error);
    Swal.fire("Error", "Failed to fetch data for the selected work order", "error");
    return null;
  }
};

  const generateWorkOrderId = () => {
    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, "0");
    const day = String(currentDate.getDate()).padStart(2, "0");
    const random = Math.floor(Math.random() * 10000000)
      .toString()
      .padStart(7, "0");
    return `27WO${year}${month}${day}${random}`;
  };

  const handleDownload = async () => {
    const element = document.querySelector(".report-container");
    const pages = element.querySelectorAll(".report");
    const pdf = new jsPDF({
      unit: "mm",
      format: [210, 297],
      orientation: "portrait",
    });

    const margin = 2.645;
    const pageWidth = 210 - 2 * margin;
    const pageHeight = 297 - 2 * margin;

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      const canvas = await html2canvas(page, {
        scale: 3,
        width: 794,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (i > 0) {
        pdf.addPage();
      }

      pdf.addImage(
        imgData,
        "JPEG",
        margin,
        margin,
        imgWidth,
        Math.min(imgHeight, pageHeight)
      );
    }

    pdf.save(`${generateWorkOrderId()}_1.0.pdf`);
  };

  const handleOpenPopup = async () => {
    const { value } = await Swal.fire({
      title: "Select Work Order and Upload Template",
      html: `
        <select id="work-order-select" class="swal2-select">
          <option value="" disabled selected>Select a work order</option>
          ${workOrders.map(wo => `<option value="${wo.id}">${wo.nameOfWork}</option>`).join('')}
        </select>
        <input id="template-upload" type="file" accept=".json" class="swal2-file" style="margin-top: 10px;">
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Proceed",
      preConfirm: () => {
        const workOrderId = document.getElementById("work-order-select").value;
        const file = document.getElementById("template-upload").files[0];
        if (!workOrderId) {
          Swal.showValidationMessage("Please select a work order");
          return false;
        }
        if (!file) {
          Swal.showValidationMessage("Please upload a template file");
          return false;
        }
        return { workOrderId, file };
      },
    });

    if (!value) return;

    const { workOrderId, file } = value;
    setSelectedWorkOrderId(parseInt(workOrderId));

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const json = JSON.parse(e.target.result);
        const inputElements = json.report.elements.filter(
          (el) =>
            (el.type === "inputBox" && !el.isSubmitted) ||
            el.type === "element-image"
        );

        // Fetch data for selected work order
        const data = await fetchItemsAndMeasurements(parseInt(workOrderId));
        if (!data) return;

        if (!inputElements.length) {
          setTemplate(json);
          setShowReportPopup(true);
          return;
        }

        const inputs = {};
        for (const el of inputElements) {
          const { value: inputValue } = await Swal.fire({
            title: "Enter Missing Inputs",
            html: `
              <label>${el.placeholder || "Enter Value"}</label>
              <input id="swal-input-${el.id}" class="swal2-input" placeholder="${el.placeholder}" required>
            `,
            focusConfirm: false,
            preConfirm: () => {
              const inputValue = document.getElementById(`swal-input-${el.id}`).value;
              if (!inputValue) {
                Swal.showValidationMessage("This field is required");
                return false;
              }
              return inputValue;
            },
          });
          if (!inputValue) return;
          inputs[el.id] = inputValue;
        }
        setFormData(inputs);
        setTemplate(json);
        setShowReportPopup(true);
      } catch (error) {
        console.error("Error parsing JSON:", error);
        Swal.fire("Error", "Invalid JSON file", "error");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="upload-container">
      <button onClick={handleOpenPopup} className="upload-button">
        Generate Report
      </button>
      {showReportPopup && (
        <ReportPopup
          template={template}
          formData={formData}
          onClose={() => setShowReportPopup(false)}
          onDownload={handleDownload}
          fetchedData={fetchedData}
        />
      )}
    </div>
  );
};

export default PDFGenerator;
