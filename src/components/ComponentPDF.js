import React, { useState, useEffect } from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register fonts if needed
Font.register({
  family: 'Helvetica',
  src: 'https://fonts.gstatic.com/s/helvetica/v1/helvetica-regular.woff2',
});

// Configuration constants
const PORTRAIT_MAX_MATERIALS = 4; // Increased from 3 to 4 due to optimized widths
const MAX_COLUMNS_PER_PAGE_PORTRAIT = 4; // Increased from 3 to 4
const MAX_COLUMNS_PER_PAGE_LANDSCAPE = 12; // Increased from 8 to 12
const ROWS_PER_PAGE_PORTRAIT = 20;
const ROWS_PER_PAGE_LANDSCAPE = 15;
const MIN_FONT_SIZE = 6;
const MAX_FONT_SIZE = 8;

// Helper function to filter items with materials
const filterItemsWithMaterials = (items) => {
  return items.filter(item => 
    item.materials && Array.isArray(item.materials) && item.materials.length > 0
  );
};

// Dynamic font size calculation based on content and orientation
const calculateFontSize = (materialCount, itemCount, isLandscape) => {
  let fontSize = MAX_FONT_SIZE;
  
  if (isLandscape) {
    // Landscape mode - smaller font due to more columns
    fontSize = Math.max(MIN_FONT_SIZE, MAX_FONT_SIZE - 1);
    if (materialCount > 8) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
    if (materialCount > 10) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
  } else {
    // Portrait mode - adjust based on material count
    if (materialCount > 3) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
    if (materialCount > 4) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
  }
  
  if (itemCount > 20) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
  
  return fontSize;
};

// Calculate column widths based on orientation and material count
const calculateColumnWidths = (materialCount, isLandscape) => {
  if (isLandscape) {
    // Landscape: Optimized for more materials
    let srNoWidth = 4; // Reduced from 6
    let quantityWidth = 8; // Reduced from 15
    let itemWidth = 20; // Reduced from 24
    
    // Adjust item width based on material count
    if (materialCount > 8) {
      itemWidth = 16; // Further reduce item width
      srNoWidth = 3;
      quantityWidth = 6;
    }
    if (materialCount > 10) {
      itemWidth = 14;
      srNoWidth = 3;
      quantityWidth = 5;
    }
    
    const fixedColumnsWidth = srNoWidth + itemWidth + quantityWidth;
    const availableWidth = 100 - fixedColumnsWidth;
    
    if (materialCount === 0) return { srNo: srNoWidth, item: itemWidth, quantity: quantityWidth, material: 0 };
    
    const materialColumnWidth = Math.max(4, Math.min(availableWidth / materialCount, 10));
    
    return {
      srNo: srNoWidth,
      item: itemWidth,
      quantity: quantityWidth,
      material: materialColumnWidth
    };
  } else {
    // Portrait: Optimized for fewer materials but better space usage
    let srNoWidth = 5; // Reduced from 8
    let quantityWidth = 10; // Reduced from 15
    let itemWidth = 28; // Reduced from 32
    
    // Adjust item width based on material count
    if (materialCount > 3) {
      itemWidth = 24;
      srNoWidth = 4;
      quantityWidth = 8;
    }
    if (materialCount > 4) {
      itemWidth = 20;
      srNoWidth = 4;
      quantityWidth = 7;
    }
    
    const fixedColumnsWidth = srNoWidth + itemWidth + quantityWidth;
    const availableWidth = 100 - fixedColumnsWidth;
    
    if (materialCount === 0) return { srNo: srNoWidth, item: itemWidth, quantity: quantityWidth, material: 0 };
    
    const materialColumnWidth = Math.max(8, Math.min(availableWidth / materialCount, 18));
    
    return {
      srNo: srNoWidth,
      item: itemWidth,
      quantity: quantityWidth,
      material: materialColumnWidth
    };
  }
};

// Split materials into pages based on orientation
const splitMaterialsIntoPages = (materials, isLandscape) => {
  const maxColumns = isLandscape ? MAX_COLUMNS_PER_PAGE_LANDSCAPE : MAX_COLUMNS_PER_PAGE_PORTRAIT;
  const pages = [];
  for (let i = 0; i < materials.length; i += maxColumns) {
    pages.push(materials.slice(i, i + maxColumns));
  }
  return pages.length > 0 ? pages : [[]];
};

// Split items into chunks for pagination based on orientation
const splitItemsIntoPages = (items, isLandscape) => {
  const maxRows = isLandscape ? ROWS_PER_PAGE_LANDSCAPE : ROWS_PER_PAGE_PORTRAIT;
  const pages = [];
  for (let i = 0; i < items.length; i += maxRows) {
    pages.push(items.slice(i, i + maxRows));
  }
  return pages.length > 0 ? pages : [[]];
};

// Helper function to truncate text based on available space
const calculateRowHeight = (text, isLandscape) => {
  if (!text) return isLandscape ? 28 : 35;
  
  // Estimate lines based on text length and available width
  const avgCharsPerLine = isLandscape ? 20 : 30; // Approximate characters that fit per line
  const estimatedLines = Math.ceil(text.length / avgCharsPerLine);
  const lineHeight = isLandscape ? 12 : 14; // Height per line
  const basePadding = isLandscape ? 6 : 8; // Top and bottom padding
  
  // Calculate total height needed
  const calculatedHeight = (estimatedLines * lineHeight) + basePadding;
  
  // Set minimum and maximum heights
  const minHeight = isLandscape ? 28 : 35;
  const maxHeight = isLandscape ? 80 : 100;
  
  return Math.max(minHeight, Math.min(calculatedHeight, maxHeight));
};
export const MeasurementComponentPDF = ({ 
  workName, 
  items = [], 
  allMaterials = [], 
  materialData = {}, 
  materialTotals = {},
  signatures = { preparedBy: '', checkedBy: '' },
  ssrName = ''
}) => {
  // Filter items to only include those with materials
  const filteredItems = filterItemsWithMaterials(items);
  
  // Determine orientation based on number of materials
  const isLandscape = allMaterials.length > PORTRAIT_MAX_MATERIALS;
  const orientation = isLandscape ? 'landscape' : 'portrait';
  
  // Calculate dynamic sizing based on filtered items and orientation
  const fontSize = calculateFontSize(allMaterials.length, filteredItems.length, isLandscape);
  const columnWidths = calculateColumnWidths(allMaterials.length, isLandscape);
  
  // Split materials and filtered items for pagination
  const materialPages = splitMaterialsIntoPages(allMaterials, isLandscape);
  const itemPages = splitItemsIntoPages(filteredItems, isLandscape);
  
  // Calculate total pages needed
  const totalPages = Math.max(materialPages.length, itemPages.length, 1);
  
  // Create dynamic styles based on orientation
  const createDynamicStyles = (currentMaterialCount, isLandscapeMode) => StyleSheet.create({
    page: {
      fontFamily: 'Helvetica',
      fontSize: fontSize,
      padding: isLandscapeMode ? 15 : 20, // Reduced padding for more space
      backgroundColor: '#FFFFFF',
    },
    header: {
      textAlign: 'center',
      marginBottom: isLandscapeMode ? 10 : 15, // Reduced margin
    },
    title: {
      fontSize: isLandscapeMode ? 12 : 14, // Slightly smaller
      fontWeight: 'bold',
      marginBottom: 6,
      textTransform: 'uppercase',
      lineHeight: 1.2,
    },
    subtitle: {
      fontSize: isLandscapeMode ? 10 : 12, // Slightly smaller
      fontWeight: 'bold',
      marginBottom: isLandscapeMode ? 8 : 12,
      lineHeight: 1.2,
    },
    orientationNote: {
      fontSize: 7,
      color: '#666',
      textAlign: 'center',
      marginTop: 3,
      fontStyle: 'italic',
    },
    table: {
      display: 'table',
      width: '100%',
      borderWidth: 1,
      borderColor: '#000',
      borderStyle: 'solid',
      marginBottom: isLandscapeMode ? 10 : 15,
    },
    tableRow: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: '#000',
      borderBottomStyle: 'solid',
    },
    tableHeader: {
      backgroundColor: '#f0f0f0',
      fontWeight: 'bold',
    },
    tableCell: {
  padding: isLandscapeMode ? 2 : 3,
  borderRightWidth: 1,
  borderRightColor: '#000',
  borderRightStyle: 'solid',
  textAlign: 'center',
  fontSize: fontSize,
  alignItems: 'center',
  justifyContent: 'center',
  paddingTop: isLandscapeMode ? 3 : 4,
  paddingBottom: isLandscapeMode ? 3 : 4,
  // Remove minHeight - we'll set it dynamically per row
  overflow: 'visible', // Changed from 'hidden' to 'visible'
},
   tableCellLeft: {
  padding: isLandscapeMode ? 2 : 3,
  borderRightWidth: 1,
  borderRightColor: '#000',
  borderRightStyle: 'solid',
  textAlign: 'left',
  fontSize: fontSize,
  alignItems: 'flex-start',
  justifyContent: 'flex-start',
  paddingTop: isLandscapeMode ? 3 : 4,
  paddingBottom: isLandscapeMode ? 3 : 4,
  // Remove minHeight - we'll set it dynamically per row
  overflow: 'visible', // Changed from 'hidden' to 'visible'
},
    srNoCell: {
      width: `${columnWidths.srNo}%`,
      textAlign: 'center',
    },
    itemCell: {
      width: `${columnWidths.item}%`,
      textAlign: 'left',
    },
    quantityCell: {
      width: `${columnWidths.quantity}%`,
      textAlign: 'center',
    },
    materialHeaderCell: {
      width: `${columnWidths.material}%`,
      flexDirection: 'column',
      padding: isLandscapeMode ? 1 : 2,
      alignItems: 'center',
      justifyContent: 'flex-start',
      minHeight: isLandscapeMode ? 32 : 38,
      overflow: 'hidden',
    },
    materialHeaderText: {
      fontSize: Math.max(5, fontSize - 1), // Smaller font for material headers
      fontWeight: 'bold',
      marginBottom: 1,
      textAlign: 'center',
      lineHeight: 1.0,
      overflow: 'hidden',
    },
    materialSubHeader: {
      flexDirection: 'row',
      width: '100%',
      marginTop: 1,
    },
    materialSubCell: {
      width: '50%',
      padding: isLandscapeMode ? 0.5 : 1,
      fontSize: Math.max(4, fontSize - 2), // Even smaller for sub headers
      backgroundColor: '#e0e0e0',
      textAlign: 'center',
      borderRightWidth: 0.5,
      borderRightColor: '#999',
      borderRightStyle: 'solid',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: isLandscapeMode ? 12 : 15,
      overflow: 'hidden',
    },
    materialDataCell: {
      width: `${columnWidths.material}%`,
      flexDirection: 'column',
      padding: 0,
      alignItems: 'center',
      justifyContent: 'flex-start',
      overflow: 'hidden',
    },
    materialDataRow: {
      flexDirection: 'row',
      width: '100%',
      minHeight: isLandscapeMode ? 28 : 35,
    },
    materialDataSubCell: {
  width: '50%',
  padding: isLandscapeMode ? 1 : 2,
  fontSize: Math.max(5, fontSize - 0.5),
  textAlign: 'center',
  borderRightWidth: 0.5,
  borderRightColor: '#ccc',
  borderRightStyle: 'solid',
  alignItems: 'center',
  justifyContent: 'center',
  paddingTop: isLandscapeMode ? 2 : 3,
  // Remove minHeight - will be set dynamically
  overflow: 'visible', // Changed from 'hidden' to 'visible'
},

   itemDescriptionContainer: {
  width: '100%',
  overflow: 'visible',
  justifyContent: 'flex-start',
  paddingTop: 1,
  // Remove minHeight - let it be dynamic
},

   itemDescription: {
  fontSize: Math.max(5, fontSize - (currentMaterialCount > 6 ? 1.5 : 1)),
  marginBottom: isLandscapeMode ? 1 : 2,
  fontWeight: 'bold',
  lineHeight: 1.2, // Slightly increased for better readability
  textAlign: 'left',
  // Remove wordWrap - not needed in React PDF
},
    itemCode: {
      fontSize: Math.max(4, fontSize - (currentMaterialCount > 6 ? 2.5 : 2)),
      color: '#666',
      lineHeight: 1.0,
      textAlign: 'left',
      wordWrap: 'break-word',
    },
    totalRow: {
      backgroundColor: '#f0f0f0',
      fontWeight: 'bold',
    },
    totalCell: {
      padding: isLandscapeMode ? 3 : 4,
      borderRightWidth: 1,
      borderRightColor: '#000',
      borderRightStyle: 'solid',
      textAlign: 'center',
      fontSize: fontSize,
      fontWeight: 'bold',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: isLandscapeMode ? 25 : 30,
    },
    totalLabelCell: {
      width: `${columnWidths.srNo + columnWidths.item + columnWidths.quantity}%`,
    },
    signaturesSection: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginTop: isLandscapeMode ? 15 : 25,
      paddingTop: isLandscapeMode ? 10 : 15,
    },
    signature: {
      width: '40%',
      textAlign: 'center',
      alignItems: 'center',
    },
    signatureLine: {
      borderBottomWidth: 1,
      borderBottomColor: '#000',
      borderBottomStyle: 'solid',
      height: isLandscapeMode ? 30 : 40,
      width: '100%',
      marginBottom: 8,
    },
    signatureLabel: {
      fontSize: fontSize,
      fontWeight: 'bold',
      marginBottom: 4,
      textAlign: 'center',
      color: '#000',
    },
    signatureName: {
      fontSize: fontSize - 1,
      color: '#000',
      textAlign: 'center',
      marginTop: 3,
    },
    pageNumber: {
      position: 'absolute',
      bottom: 10,
      right: 15,
      fontSize: fontSize - 1,
      color: '#666',
    },
    emptyMessage: {
      width: '100%',
      textAlign: 'center',
      padding: 20,
      fontSize: fontSize + 1,
      color: '#666',
    },
    noMaterialsMessage: {
      width: '100%',
      textAlign: 'center',
      padding: 30,
      fontSize: fontSize + 2,
      color: '#666',
      fontStyle: 'italic',
    },
  });

  // Render a single page
  const renderPage = (pageIndex) => {
    const currentMaterials = materialPages[Math.min(pageIndex, materialPages.length - 1)] || [];
    const currentItems = itemPages[Math.min(pageIndex, itemPages.length - 1)] || [];
    const isLastPage = pageIndex === totalPages - 1;
    const styles = createDynamicStyles(currentMaterials.length, isLandscape);
    
    // Calculate starting serial number for this page based on actual items shown so far
    let startingSerialNumber = 1;
    for (let i = 0; i < pageIndex; i++) {
      const previousPageItems = itemPages[Math.min(i, itemPages.length - 1)] || [];
      startingSerialNumber += previousPageItems.length;
    }
    
    // Calculate max text length for item description based on current material count
    const maxDescriptionLength = isLandscape 
      ? Math.max(20, 60 - (currentMaterials.length * 3))
      : Math.max(25, 80 - (currentMaterials.length * 4));
    
    return (
      <Page key={pageIndex} size="A4" orientation={orientation} style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>
            NAME OF WORK- {workName ? workName.toUpperCase() : 'CONSTRUCTION OF BUILDING'}
          </Text>
          <Text style={styles.subtitle}>
            OTHER MATERIAL COMPONENTS
          </Text>
          {/* Show orientation info */}
          <Text style={styles.orientationNote}>
            {isLandscape 
              ? ` ${allMaterials.length} materials (${currentMaterials.length} shown)`
              : ` ${allMaterials.length} materials (${currentMaterials.length} shown)`
            }
          </Text>
        </View>

        {/* Table */}
        <View style={styles.table}>
          {/* Show message if no items with materials */}
          {filteredItems.length === 0 && pageIndex === 0 ? (
            <View style={styles.tableRow}>
              <View style={[styles.tableCell, styles.noMaterialsMessage]}>
                <Text>No items with materials found. Only items that have associated materials will be displayed in this report.</Text>
              </View>
            </View>
          ) : (
            <>
              {/* Table Header */}
              <View style={[styles.tableRow, styles.tableHeader]}>
                <View style={[styles.tableCell, styles.srNoCell]}>
                  <Text>Sr No.</Text>
                </View>
                <View style={[styles.tableCell, styles.itemCell]}>
                  <Text>Item Of Work</Text>
                </View>
                <View style={[styles.tableCell, styles.quantityCell]}>
                  <Text>Qty</Text>
                </View>
                
                {/* Material Headers */}
                {currentMaterials.map((material, index) => {
                  // Adjust material name length based on orientation and column width
                  const maxLength = isLandscape ? 8 : 12;
                  const displayName = material.length > maxLength 
                    ? material.substring(0, maxLength) + '...' 
                    : material.toUpperCase();
                    
                  return (
                    <View key={`${pageIndex}-${material}`} style={[styles.tableCell, styles.materialHeaderCell]}>
                      <Text style={styles.materialHeaderText}>
                        {displayName}
                      </Text>
                      <View style={styles.materialSubHeader}>
                        <View style={[styles.materialSubCell, { borderRightWidth: 0.5 }]}>
                          <Text>Con.</Text>
                        </View>
                        <View style={[styles.materialSubCell, { borderRightWidth: 0 }]}>
                          <Text>Qty.</Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Table Body */}
             {currentItems.length > 0 ? (
  currentItems.map((item, index) => {
    // Calculate correct serial number: starting number + current index
    const serialNumber = startingSerialNumber + index;
    
    // Calculate dynamic row height based on description length
    const rowHeight = calculateRowHeight(item.description, isLandscape);
    
    return (
      <View key={item.id || `${pageIndex}-${index}`} style={[styles.tableRow, { minHeight: rowHeight }]}>
        <View style={[styles.tableCellLeft, styles.srNoCell, { minHeight: rowHeight }]}>
          <Text>{serialNumber}</Text>
        </View>
        <View style={[styles.tableCellLeft, styles.itemCell, { minHeight: rowHeight }]}>
          <View style={styles.itemDescriptionContainer}>
            <Text style={styles.itemDescription}>
              {item.description || 'No description'}
            </Text>
            <Text style={styles.itemCode}>
              Item No .{item.itemNo || 'N/A'}
            </Text>
          </View>
        </View>
        <View style={[styles.tableCell, styles.quantityCell, { minHeight: rowHeight }]}>
          <Text>{(item.quantity || 0).toFixed(1)}</Text>
        </View>
        
        {/* Material Data */}
        {currentMaterials.map((material, materialIndex) => {
          const materialInfo = materialData[item.id]?.[material];
          const constantValue = materialInfo ? materialInfo.constant.toFixed(isLandscape ? 2 : 3) : '-';
          const quantityValue = materialInfo ? materialInfo.total.toFixed(2) : '-';
          
          return (
            <View key={`${item.id}-${material}`} style={[styles.tableCell, styles.materialDataCell, { minHeight: rowHeight }]}>
              <View style={[styles.materialDataRow, { minHeight: rowHeight }]}>
                <View style={[styles.materialDataSubCell, { borderRightWidth: 0.5, minHeight: rowHeight }]}>
                  <Text style={{ fontSize: Math.max(4, fontSize - 1) }}>
                    {constantValue}
                  </Text>
                </View>
                <View style={[styles.materialDataSubCell, { borderRightWidth: 0, minHeight: rowHeight }]}>
                  <Text style={{ fontSize: Math.max(4, fontSize - 1) }}>
                    {quantityValue}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    );
  })
) : (
  pageIndex === 0 && (
    <View style={styles.tableRow}>
      <View style={[styles.tableCell, styles.emptyMessage]}>
        <Text>No items with materials found for this page.</Text>
      </View>
    </View>
  )
)}

              {/* Totals Row - Only on last page */}
              {isLastPage && currentItems.length > 0 && (
                <View style={[styles.tableRow, styles.totalRow]}>
                  <View style={[styles.totalCell, styles.totalLabelCell]}>
                    <Text>TOTAL:</Text>
                  </View>
                  {currentMaterials.map((material, materialIndex) => {
                    const totalValue = (materialTotals[material] || 0).toFixed(2);
                    return (
                      <View key={`total-${material}`} style={[styles.totalCell, styles.materialDataCell]}>
                        <Text style={{ fontSize: fontSize }}>
                          {totalValue}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </>
          )}
        </View>

        {/* Signatures Section - Only on last page */}
        {isLastPage && (
          <View style={styles.signaturesSection}>
            <View style={styles.signature}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureLabel}>Prepared By</Text>
              <Text style={styles.signatureName}>
                {signatures.preparedBy || 'N/A'}
              </Text>
            </View>
            <View style={styles.signature}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureLabel}>Checked By</Text>
              <Text style={styles.signatureName}>
                {signatures.checkedBy || 'N/A'}
              </Text>
            </View>
          </View>
        )}

        {/* Page Number */}
        {totalPages > 1 && (
          <Text style={styles.pageNumber}>
            Page {pageIndex + 1} of {totalPages} ({orientation})
          </Text>
        )}
      </Page>
    );
  };

  return (
    <Document>
      {Array.from({ length: totalPages }, (_, pageIndex) => renderPage(pageIndex))}
    </Document>
  );
};