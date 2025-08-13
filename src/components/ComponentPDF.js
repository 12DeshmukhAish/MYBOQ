import React, { useState, useEffect } from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register fonts if needed
Font.register({
  family: 'Helvetica',
  src: 'https://fonts.gstatic.com/s/helvetica/v1/helvetica-regular.woff2',
});

// Configuration constants
const PORTRAIT_MAX_MATERIALS = 3; // Switch to landscape if more than 3 materials
const MAX_COLUMNS_PER_PAGE_PORTRAIT = 3;
const MAX_COLUMNS_PER_PAGE_LANDSCAPE = 8;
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
    if (materialCount > 6) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 1);
  } else {
    // Portrait mode - larger font for better readability
    if (materialCount > 2) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
  }
  
  if (itemCount > 20) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
  
  return fontSize;
};

// Calculate column widths based on orientation
const calculateColumnWidths = (materialCount, isLandscape) => {
  if (isLandscape) {
    // Landscape: More space available
    const fixedColumnsWidth = 45; // Sr No (6%) + Item (24%) + Quantity (15%) = 45%
    const availableWidth = 55; // Remaining width for materials
    
    if (materialCount === 0) return { srNo: 6, item: 24, quantity: 15, material: 0 };
    
    const materialColumnWidth = Math.max(6, Math.min(availableWidth / materialCount, 12));
    
    return {
      srNo: 6,
      item: 24,
      quantity: 15,
      material: materialColumnWidth
    };
  } else {
    // Portrait: Less space, fewer materials
    const fixedColumnsWidth = 55; // Sr No (8%) + Item (32%) + Quantity (15%) = 55%
    const availableWidth = 45; // Remaining width for materials
    
    if (materialCount === 0) return { srNo: 8, item: 32, quantity: 15, material: 0 };
    
    const materialColumnWidth = Math.max(12, Math.min(availableWidth / materialCount, 20));
    
    return {
      srNo: 8,
      item: 32,
      quantity: 15,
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
      padding: isLandscapeMode ? 20 : 25,
      backgroundColor: '#FFFFFF',
    },
    header: {
      textAlign: 'center',
      marginBottom: isLandscapeMode ? 15 : 20,
    },
    title: {
      fontSize: isLandscapeMode ? 14 : 16,
      fontWeight: 'bold',
      marginBottom: 8,
      textTransform: 'uppercase',
      lineHeight: 1.3,
    },
    subtitle: {
      fontSize: isLandscapeMode ? 12 : 14,
      fontWeight: 'bold',
      marginBottom: isLandscapeMode ? 10 : 15,
      lineHeight: 1.3,
    },
    orientationNote: {
      fontSize: 8,
      color: '#666',
      textAlign: 'center',
      marginTop: 5,
      fontStyle: 'italic',
    },
    table: {
      display: 'table',
      width: '100%',
      borderWidth: 1,
      borderColor: '#000',
      borderStyle: 'solid',
      marginBottom: isLandscapeMode ? 15 : 20,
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
      padding: isLandscapeMode ? 3 : 4,
      borderRightWidth: 1,
      borderRightColor: '#000',
      borderRightStyle: 'solid',
      textAlign: 'center',
      fontSize: fontSize,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: isLandscapeMode ? 4 : 6,
      paddingBottom: isLandscapeMode ? 4 : 6,
      minHeight: isLandscapeMode ? 32 : 40,
      overflow: 'hidden',
    },
    tableCellLeft: {
      padding: isLandscapeMode ? 3 : 4,
      borderRightWidth: 1,
      borderRightColor: '#000',
      borderRightStyle: 'solid',
      textAlign: 'left',
      fontSize: fontSize,
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      paddingTop: isLandscapeMode ? 4 : 6,
      paddingBottom: isLandscapeMode ? 4 : 6,
      minHeight: isLandscapeMode ? 32 : 40,
      overflow: 'hidden',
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
      padding: isLandscapeMode ? 2 : 3,
      alignItems: 'center',
      justifyContent: 'flex-start',
      minHeight: isLandscapeMode ? 38 : 45,
      overflow: 'hidden',
    },
    materialHeaderText: {
      fontSize: fontSize - 0.5,
      fontWeight: 'bold',
      marginBottom: 2,
      textAlign: 'center',
      lineHeight: 1.1,
      overflow: 'hidden',
    },
    materialSubHeader: {
      flexDirection: 'row',
      width: '100%',
      marginTop: 2,
    },
    materialSubCell: {
      width: '50%',
      padding: isLandscapeMode ? 1 : 2,
      fontSize: fontSize - (isLandscapeMode ? 2 : 1.5),
      backgroundColor: '#e0e0e0',
      textAlign: 'center',
      borderRightWidth: 0.5,
      borderRightColor: '#999',
      borderRightStyle: 'solid',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: isLandscapeMode ? 15 : 18,
      overflow: 'hidden',
    },
    materialDataCell: {
      width: `${columnWidths.material}%`,
      flexDirection: 'column',
      padding: 0,
      alignItems: 'center',
      justifyContent: 'flex-start', // Changed from 'center' to 'flex-start'
      overflow: 'hidden',
    },
    materialDataRow: {
      flexDirection: 'row',
      width: '100%',
      minHeight: isLandscapeMode ? 32 : 40,
    },
    materialDataSubCell: {
      width: '50%',
      padding: isLandscapeMode ? 2 : 3,
      fontSize: fontSize - 0.5,
      textAlign: 'center',
      borderRightWidth: 0.5,
      borderRightColor: '#ccc',
      borderRightStyle: 'solid',
      alignItems: 'center',
      justifyContent: 'flex-start', // Changed from 'center' to 'flex-start'
      paddingTop: isLandscapeMode ? 3 : 4, // Reduced top padding
      minHeight: isLandscapeMode ? 32 : 40,
      overflow: 'hidden',
      wordWrap: 'break-word',
    },
    itemDescriptionContainer: {
      width: '100%',
      overflow: 'visible',
    },
    itemDescription: {
      fontSize: fontSize - 0.5,
      marginBottom: isLandscapeMode ? 2 : 4,
      fontWeight: 'bold',
      lineHeight: 1.3,
      textAlign: 'left',
      wordWrap: 'break-word',
    },
    itemCode: {
      fontSize: fontSize - (isLandscapeMode ? 2 : 1.5),
      color: '#666',
      lineHeight: 1.2,
      textAlign: 'left',
      wordWrap: 'break-word',
    },
    totalRow: {
      backgroundColor: '#f0f0f0',
      fontWeight: 'bold',
    },
    totalCell: {
      padding: isLandscapeMode ? 4 : 6,
      borderRightWidth: 1,
      borderRightColor: '#000',
      borderRightStyle: 'solid',
      textAlign: 'center',
      fontSize: fontSize + 1,
      fontWeight: 'bold',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: isLandscapeMode ? 30 : 35,
    },
    totalLabelCell: {
      width: `${columnWidths.srNo + columnWidths.item + columnWidths.quantity}%`,
    },
    signaturesSection: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginTop: isLandscapeMode ? 25 : 40,
      paddingTop: isLandscapeMode ? 15 : 20,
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
      height: isLandscapeMode ? 40 : 50,
      width: '100%',
      marginBottom: 10,
    },
    signatureLabel: {
      fontSize: fontSize + 1,
      fontWeight: 'bold',
      marginBottom: 5,
      textAlign: 'center',
      color: '#000',
    },
    signatureName: {
      fontSize: fontSize,
      color: '#000',
      textAlign: 'center',
      marginTop: 5,
    },
    pageNumber: {
      position: 'absolute',
      bottom: 15,
      right: 25,
      fontSize: fontSize,
      color: '#666',
    },
    emptyMessage: {
      width: '100%',
      textAlign: 'center',
      padding: 30,
      fontSize: fontSize + 2,
      color: '#666',
    },
    noMaterialsMessage: {
      width: '100%',
      textAlign: 'center',
      padding: 50,
      fontSize: fontSize + 3,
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
              ? ` ${allMaterials.length} materials `
              : ` ${allMaterials.length} materials `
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
                  <Text>Quantity</Text>
                </View>
                
                {/* Material Headers */}
                {currentMaterials.map((material, index) => {
                  // Adjust material name length based on orientation
                  const maxLength = isLandscape ? 10 : 15;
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
                          <Text>Cons.</Text>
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
                  
                  return (
                    <View key={item.id || `${pageIndex}-${index}`} style={styles.tableRow}>
                      <View style={[styles.tableCellLeft, styles.srNoCell]}>
                        <Text>{serialNumber}</Text>
                      </View>
                      <View style={[styles.tableCellLeft, styles.itemCell]}>
                        <View style={styles.itemDescriptionContainer}>
                          <Text style={styles.itemDescription}>
                            {item.description || 'No description'}
                          </Text>
                          <Text style={styles.itemCode}>
                            SSR OF {ssrName || 'N/A'} ITEM NO. {item.itemNo || 'N/A'}
                          </Text>
                        </View>
                      </View>
                      <View style={[styles.tableCell, styles.quantityCell]}>
                        <Text>{(item.quantity || 0).toFixed(2)}</Text>
                      </View>
                      
                      {/* Material Data */}
                      {currentMaterials.map((material, materialIndex) => {
                        const materialInfo = materialData[item.id]?.[material];
                        const constantValue = materialInfo ? materialInfo.constant.toFixed(isLandscape ? 2 : 3) : '-';
                        const quantityValue = materialInfo ? materialInfo.total.toFixed(2) : '-';
                        
                        return (
                          <View key={`${item.id}-${material}`} style={[styles.tableCell, styles.materialDataCell]}>
                            <View style={styles.materialDataRow}>
                              <View style={[styles.materialDataSubCell, { borderRightWidth: 0.5 }]}>
                                <Text style={{ fontSize: fontSize - (isLandscape ? 1.5 : 1) }}>
                                  {constantValue}
                                </Text>
                              </View>
                              <View style={[styles.materialDataSubCell, { borderRightWidth: 0 }]}>
                                <Text style={{ fontSize: fontSize - (isLandscape ? 1.5 : 1) }}>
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