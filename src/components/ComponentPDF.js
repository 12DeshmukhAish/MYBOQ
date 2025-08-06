import React, { useState, useEffect } from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register fonts if needed
Font.register({
  family: 'Helvetica',
  src: 'https://fonts.gstatic.com/s/helvetica/v1/helvetica-regular.woff2',
});

// Configuration constants for A4 portrait
const MAX_COLUMNS_PER_PAGE = 6;
const ROWS_PER_PAGE = 20; // Increased back for better space usage
const MIN_FONT_SIZE = 6;
const MAX_FONT_SIZE = 8;

// Helper function to filter items with materials
const filterItemsWithMaterials = (items) => {
  return items.filter(item => 
    item.materials && Array.isArray(item.materials) && item.materials.length > 0
  );
};

// Dynamic font size calculation based on content
const calculateFontSize = (materialCount, itemCount) => {
  let fontSize = MAX_FONT_SIZE;
  
  if (materialCount > 4) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 1);
  else if (materialCount > 2) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
  
  if (itemCount > 20) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
  
  return fontSize;
};

// Calculate column widths for A4 portrait
const calculateColumnWidths = (materialCount) => {
  const fixedColumnsWidth = 55; // Sr No (8%) + Item (32%) + Quantity (15%) = 55%
  const availableWidth = 45; // Remaining width for materials
  
  if (materialCount === 0) return { srNo: 8, item: 32, quantity: 15, material: 0 };
  
  const materialColumnWidth = Math.max(10, Math.min(availableWidth / materialCount, 18));
  
  return {
    srNo: 8,
    item: 32,
    quantity: 15,
    material: materialColumnWidth
  };
};

// Split materials into pages if there are too many
const splitMaterialsIntoPages = (materials) => {
  const pages = [];
  for (let i = 0; i < materials.length; i += MAX_COLUMNS_PER_PAGE) {
    pages.push(materials.slice(i, i + MAX_COLUMNS_PER_PAGE));
  }
  return pages.length > 0 ? pages : [[]];
};

// Split items into chunks for pagination
const splitItemsIntoPages = (items) => {
  const pages = [];
  for (let i = 0; i < items.length; i += ROWS_PER_PAGE) {
    pages.push(items.slice(i, i + ROWS_PER_PAGE));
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
  
  // Calculate dynamic sizing based on filtered items
  const fontSize = calculateFontSize(allMaterials.length, filteredItems.length);
  const columnWidths = calculateColumnWidths(allMaterials.length);
  
  // Split materials and filtered items for pagination
  const materialPages = splitMaterialsIntoPages(allMaterials);
  const itemPages = splitItemsIntoPages(filteredItems);
  
  // Calculate total pages needed
  const totalPages = Math.max(materialPages.length, itemPages.length, 1);
  
  // Create dynamic styles for A4 portrait
  const createDynamicStyles = (currentMaterialCount) => StyleSheet.create({
    page: {
      fontFamily: 'Helvetica',
      fontSize: fontSize,
      padding: 25,
      backgroundColor: '#FFFFFF',
    },
    header: {
      textAlign: 'center',
      marginBottom: 20,
    },
    title: {
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 8,
      textTransform: 'uppercase',
      lineHeight: 1.3,
    },
    subtitle: {
      fontSize: 14,
      fontWeight: 'bold',
      marginBottom: 15,
      lineHeight: 1.3,
    },
    continuationNote: {
      fontSize: 10,
      color: '#666',
      textAlign: 'center',
      marginTop: 8,
    },
    table: {
      display: 'table',
      width: '100%',
      borderWidth: 1,
      borderColor: '#000',
      borderStyle: 'solid',
      marginBottom: 20,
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
      padding: 4,
      borderRightWidth: 1,
      borderRightColor: '#000',
      borderRightStyle: 'solid',
      textAlign: 'center',
      fontSize: fontSize,
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 6,
      paddingBottom: 6,
      minHeight: 40, // Increased for full content
      overflow: 'hidden',
    },
    tableCellLeft: {
      padding: 4,
      borderRightWidth: 1,
      borderRightColor: '#000',
      borderRightStyle: 'solid',
      textAlign: 'left',
      fontSize: fontSize,
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      paddingTop: 6,
      paddingBottom: 6,
      minHeight: 40, // Increased for full content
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
      padding: 3, // Reduced padding
      alignItems: 'center',
      justifyContent: 'flex-start',
      minHeight: 45, // Reduced height
      overflow: 'hidden',
    },
    materialHeaderText: {
      fontSize: fontSize - 0.5,
      fontWeight: 'bold',
      marginBottom: 3,
      textAlign: 'center',
      lineHeight: 1.1,
      overflow: 'hidden',
    },
    materialSubHeader: {
      flexDirection: 'row',
      width: '100%',
      marginTop: 3,
    },
    materialSubCell: {
      width: '50%',
      padding: 2, // Reduced padding
      fontSize: fontSize - 1.5,
      backgroundColor: '#e0e0e0',
      textAlign: 'center',
      borderRightWidth: 0.5,
      borderRightColor: '#999',
      borderRightStyle: 'solid',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 18, // Reduced height
      overflow: 'hidden',
    },
    materialDataCell: {
      width: `${columnWidths.material}%`,
      flexDirection: 'column',
      padding: 0,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    materialDataRow: {
      flexDirection: 'row',
      width: '100%',
      minHeight: 40, // Increased back
    },
    materialDataSubCell: {
      width: '50%',
      padding: 3, // Increased padding
      fontSize: fontSize - 0.5,
      textAlign: 'center',
      borderRightWidth: 0.5,
      borderRightColor: '#ccc',
      borderRightStyle: 'solid',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 8,
      minHeight: 40,
      overflow: 'hidden',
      wordWrap: 'break-word',
    },
    itemDescriptionContainer: {
      width: '100%',
      overflow: 'visible', // Allow full content display
    },
    itemDescription: {
      fontSize: fontSize - 0.5,
      marginBottom: 4, // Increased margin
      fontWeight: 'bold',
      lineHeight: 1.3, // Better line height for readability
      textAlign: 'left',
      wordWrap: 'break-word',
    },
    itemCode: {
      fontSize: fontSize - 1.5,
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
      padding: 6,
      borderRightWidth: 1,
      borderRightColor: '#000',
      borderRightStyle: 'solid',
      textAlign: 'center',
      fontSize: fontSize + 1,
      fontWeight: 'bold',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 35,
    },
    totalLabelCell: {
      width: `${columnWidths.srNo + columnWidths.item + columnWidths.quantity}%`,
    },
    signaturesSection: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      marginTop: 40,
      paddingTop: 20,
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
      height: 50,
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
    const styles = createDynamicStyles(currentMaterials.length);
    
    // Calculate starting serial number for this page based on actual items shown so far
    let startingSerialNumber = 1;
    for (let i = 0; i < pageIndex; i++) {
      const previousPageItems = itemPages[Math.min(i, itemPages.length - 1)] || [];
      startingSerialNumber += previousPageItems.length;
    }
    
    return (
      <Page key={pageIndex} size="A4" orientation="portrait" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>
            NAME OF WORK- {workName ? workName.toUpperCase() : 'CONSTRUCTION OF BUILDING'}
          </Text>
          <Text style={styles.subtitle}>
            OTHER MATERIAL COMPONENTS
          </Text>
          {totalPages > 1 && (
            <Text style={styles.continuationNote}>
              Page {pageIndex + 1} of {totalPages}
              {pageIndex > 0 && ' (Continued)'}
            </Text>
          )}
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
                {currentMaterials.map((material, index) => (
                  <View key={`${pageIndex}-${material}`} style={[styles.tableCell, styles.materialHeaderCell]}>
                    <Text style={styles.materialHeaderText}>
                      {material.length > 15 ? material.substring(0, 15) + '...' : material.toUpperCase()}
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
                ))}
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
                        const constantValue = materialInfo ? materialInfo.constant.toFixed(3) : '-';
                        const quantityValue = materialInfo ? materialInfo.total.toFixed(2) : '-';
                        
                        return (
                          <View key={`${item.id}-${material}`} style={[styles.tableCell, styles.materialDataCell]}>
                            <View style={styles.materialDataRow}>
                              <View style={[styles.materialDataSubCell, { borderRightWidth: 0.5 }]}>
                                <Text style={{ fontSize: fontSize - 1 }}>
                                  {constantValue}
                                </Text>
                              </View>
                              <View style={[styles.materialDataSubCell, { borderRightWidth: 0 }]}>
                                <Text style={{ fontSize: fontSize - 1 }}>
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
            Page {pageIndex + 1} of {totalPages}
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