// import React, { useState, useEffect } from 'react';
// import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// // Register fonts if needed
// Font.register({
//   family: 'Helvetica',
//   src: 'https://fonts.gstatic.com/s/helvetica/v1/helvetica-regular.woff2',
// });

// // Configuration constants for A4 portrait
// const MAX_COLUMNS_PER_PAGE = 6; // Reduced for A4 width
// const ROWS_PER_PAGE = 25; // Increased for A4 height
// const MIN_FONT_SIZE = 6;
// const MAX_FONT_SIZE = 8;
// const SIGNATURE_SECTION_HEIGHT = 80; // Reduced for A4

// // Helper function to filter items with materials
// const filterItemsWithMaterials = (items) => {
//   return items.filter(item => 
//     item.materials && Array.isArray(item.materials) && item.materials.length > 0
//   );
// };

// // Dynamic font size calculation based on content
// const calculateFontSize = (materialCount, itemCount) => {
//   let fontSize = MAX_FONT_SIZE;
  
//   // Reduce font size based on number of materials
//   if (materialCount > 4) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 1.5);
//   else if (materialCount > 2) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 1);
  
//   // Further reduce if too many items
//   if (itemCount > 20) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
  
//   return fontSize;
// };

// // Calculate column widths for A4 portrait
// const calculateColumnWidths = (materialCount) => {
//   const fixedColumnsWidth = 45; // Sr No (8%) + Item (30%) + Quantity (7%) = 45%
//   const availableWidth = 55; // Remaining width for materials
  
//   if (materialCount === 0) return { srNo: 8, item: 30, quantity: 7, material: 0 };
  
//   const materialColumnWidth = Math.max(10, Math.min(availableWidth / materialCount, 18));
  
//   return {
//     srNo: 8,
//     item: 30,
//     quantity: 7,
//     material: materialColumnWidth
//   };
// };

// // Split materials into pages if there are too many
// const splitMaterialsIntoPages = (materials) => {
//   const pages = [];
//   for (let i = 0; i < materials.length; i += MAX_COLUMNS_PER_PAGE) {
//     pages.push(materials.slice(i, i + MAX_COLUMNS_PER_PAGE));
//   }
//   return pages.length > 0 ? pages : [[]];
// };

// // Split items into chunks for pagination
// const splitItemsIntoPages = (items) => {
//   const pages = [];
//   for (let i = 0; i < items.length; i += ROWS_PER_PAGE) {
//     pages.push(items.slice(i, i + ROWS_PER_PAGE));
//   }
//   return pages.length > 0 ? pages : [[]];
// };

// export const MeasurementComponentPDF = ({ 
//   workName, 
//   items = [], 
//   allMaterials = [], 
//   materialData = {}, 
//   materialTotals = {},
//   signatures = { preparedBy: '', checkedBy: '' }
// }) => {
//   // State to store SSR year from localStorage
//   const [ssrYear, setSsrYear] = useState('');

//   // Load SSR year from localStorage (commented out for artifact)
//   useEffect(() => {
//     // const loadSsrYear = () => {
//     //   const storedSsr = localStorage.getItem('ssr');
//     //   if (storedSsr) {
//     //     setSsrYear(storedSsr);
//     //   }
//     // };
//     // loadSsrYear();
//     setSsrYear('2022-23'); // Default for artifact
//   }, []);

//   // Filter items to only include those with materials
//   const filteredItems = filterItemsWithMaterials(items);
  
//   // Calculate dynamic sizing based on filtered items
//   const fontSize = calculateFontSize(allMaterials.length, filteredItems.length);
//   const columnWidths = calculateColumnWidths(allMaterials.length);
  
//   // Split materials and filtered items for pagination
//   const materialPages = splitMaterialsIntoPages(allMaterials);
//   const itemPages = splitItemsIntoPages(filteredItems);
  
//   // Calculate total pages needed
//   const totalPages = Math.max(materialPages.length, itemPages.length, 1);
  
//   // Create dynamic styles for A4 portrait
//   const createDynamicStyles = (currentMaterialCount) => StyleSheet.create({
//     page: {
//       fontFamily: 'Helvetica',
//       fontSize: fontSize,
//       padding: 15, // Reduced padding for A4
//       backgroundColor: '#FFFFFF',
//       display: 'flex',
//       flexDirection: 'column',
//       height: '100%',
//     },
//     header: {
//       textAlign: 'center',
//       marginBottom: 15, // Reduced margin
//       paddingBottom: 8,
//     },
//     title: {
//       fontSize: Math.max(10, fontSize + 2), // Reduced title size
//       fontWeight: 'bold',
//       marginBottom: 5,
//       textTransform: 'uppercase',
//       lineHeight: 1.1,
//     },
//     subtitle: {
//       fontSize: Math.max(9, fontSize + 1), // Reduced subtitle size
//       fontWeight: 'bold',
//       marginBottom: 8,
//       lineHeight: 1.1,
//     },
//     continuationNote: {
//       fontSize: Math.max(6, fontSize - 1),
//       color: '#666',
//       textAlign: 'center',
//       marginTop: 3,
//       lineHeight: 1.1,
//     },
//     tableContainer: {
//       flex: 1,
//       marginBottom: 10,
//     },
//     table: {
//       display: 'table',
//       width: '100%',
//       borderWidth: 1,
//       borderColor: '#000',
//       borderStyle: 'solid',
//     },
//     tableRow: {
//       flexDirection: 'row',
//       borderBottomWidth: 1,
//       borderBottomColor: '#000',
//       borderBottomStyle: 'solid',
//       minHeight: Math.max(20, 25 - (currentMaterialCount > 4 ? 3 : 0)), // Reduced row height
//     },
//     tableHeader: {
//       backgroundColor: '#f0f0f0',
//       fontWeight: 'bold',
//       minHeight: Math.max(35, 40 - (currentMaterialCount > 4 ? 5 : 0)),
//     },
//     tableCell: {
//       padding: 3, // Reduced padding
//       borderRightWidth: 1,
//       borderRightColor: '#000',
//       borderRightStyle: 'solid',
//       textAlign: 'center',
//       fontSize: Math.max(MIN_FONT_SIZE, fontSize - 1),
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//       flexWrap: 'wrap',
//     },
//     tableCellLeft: {
//       padding: 3,
//       borderRightWidth: 1,
//       borderRightColor: '#000',
//       borderRightStyle: 'solid',
//       textAlign: 'left',
//       fontSize: Math.max(MIN_FONT_SIZE, fontSize - 1),
//       display: 'flex',
//       alignItems: 'flex-start',
//       justifyContent: 'flex-start',
//       flexWrap: 'wrap',
//     },
//     srNoCell: {
//       width: `${columnWidths.srNo}%`,
//       maxWidth: `${columnWidths.srNo}%`,
//     },
//     itemCell: {
//       width: `${columnWidths.item}%`,
//       maxWidth: `${columnWidths.item}%`,
//     },
//     quantityCell: {
//       width: `${columnWidths.quantity}%`,
//       maxWidth: `${columnWidths.quantity}%`,
//     },
//     materialHeaderCell: {
//       width: `${columnWidths.material}%`,
//       maxWidth: `${columnWidths.material}%`,
//       flexDirection: 'column',
//       padding: 2,
//       alignItems: 'center',
//       justifyContent: 'center',
//     },
//     materialHeaderText: {
//       fontSize: Math.max(MIN_FONT_SIZE, fontSize - 1),
//       fontWeight: 'bold',
//       marginBottom: 2,
//       textAlign: 'center',
//       lineHeight: 1.0,
//     },
//     materialSubHeader: {
//       flexDirection: 'row',
//       width: '100%',
//       marginTop: 1,
//     },
//     materialSubCell: {
//       width: '50%',
//       padding: 1,
//       fontSize: Math.max(MIN_FONT_SIZE - 1, fontSize - 2),
//       backgroundColor: '#e0e0e0',
//       textAlign: 'center',
//       borderRightWidth: 0.5,
//       borderRightColor: '#999',
//       borderRightStyle: 'solid',
//       lineHeight: 1.0,
//     },
//     materialDataCell: {
//       width: `${columnWidths.material}%`,
//       maxWidth: `${columnWidths.material}%`,
//       flexDirection: 'column',
//       padding: 0,
//       alignItems: 'center',
//       justifyContent: 'center',
//     },
//     materialDataRow: {
//       flexDirection: 'row',
//       width: '100%',
//       height: '100%',
//     },
//     materialDataSubCell: {
//       width: '50%',
//       padding: 2,
//       fontSize: Math.max(MIN_FONT_SIZE, fontSize - 1),
//       textAlign: 'center',
//       borderRightWidth: 0.5,
//       borderRightColor: '#ccc',
//       borderRightStyle: 'solid',
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//       lineHeight: 1.0,
//     },
//     itemDescriptionContainer: {
//       width: '100%',
//       paddingRight: 2,
//     },
//     itemDescription: {
//       fontSize: Math.max(MIN_FONT_SIZE, fontSize - 0.5),
//       marginBottom: 2,
//       fontWeight: 'bold',
//       lineHeight: 1.1,
//       textAlign: 'left',
//     },
//     itemCode: {
//       fontSize: Math.max(MIN_FONT_SIZE - 1, fontSize - 2),
//       color: '#666',
//       lineHeight: 1.0,
//       textAlign: 'left',
//     },
//     totalRow: {
//       backgroundColor: '#f0f0f0',
//       fontWeight: 'bold',
//       minHeight: 25,
//     },
//     totalCell: {
//       padding: 3,
//       borderRightWidth: 1,
//       borderRightColor: '#000',
//       borderRightStyle: 'solid',
//       textAlign: 'center',
//       fontSize: Math.max(MIN_FONT_SIZE + 1, fontSize),
//       fontWeight: 'bold',
//       display: 'flex',
//       alignItems: 'center',
//       justifyContent: 'center',
//     },
//     totalLabelCell: {
//       width: `${columnWidths.srNo + columnWidths.item + columnWidths.quantity}%`,
//       maxWidth: `${columnWidths.srNo + columnWidths.item + columnWidths.quantity}%`,
//     },
//     signaturesSection: {
//       flexDirection: 'row',
//       justifyContent: 'space-between',
//       alignItems: 'flex-end',
//       marginTop: 15,
//       height: SIGNATURE_SECTION_HEIGHT,
//     },
//     signature: {
//       width: '40%',
//       textAlign: 'center',
//       display: 'flex',
//       flexDirection: 'column',
//       alignItems: 'center',
//     },
//     signatureLine: {
//       borderBottomWidth: 1,
//       borderBottomColor: '#000',
//       borderBottomStyle: 'solid',
//       height: 30,
//       width: '100%',
//       marginBottom: 5,
//     },
//     signatureLabel: {
//       fontSize: Math.max(7, fontSize),
//       fontWeight: 'bold',
//       marginBottom: 3,
//       textAlign: 'center',
//       color: '#000',
//     },
//     signatureName: {
//       fontSize: Math.max(7, fontSize - 1),
//       color: '#000',
//       textAlign: 'center',
//       marginTop: 2,
//     },
//     pageNumber: {
//       position: 'absolute',
//       bottom: 5,
//       right: 15,
//       fontSize: Math.max(6, fontSize - 1),
//       color: '#666',
//     },
//     emptyMessage: {
//       width: '100%',
//       textAlign: 'center',
//       padding: 15,
//       fontSize: Math.max(8, fontSize),
//       color: '#666',
//     },
//     noMaterialsMessage: {
//       width: '100%',
//       textAlign: 'center',
//       padding: 30,
//       fontSize: Math.max(9, fontSize + 1),
//       color: '#666',
//       fontStyle: 'italic',
//     },
//   });

//   // Render a single page
//   const renderPage = (pageIndex) => {
//     const currentMaterials = materialPages[Math.min(pageIndex, materialPages.length - 1)] || [];
//     const currentItems = itemPages[Math.min(pageIndex, itemPages.length - 1)] || [];
//     const isLastPage = pageIndex === totalPages - 1;
//     const styles = createDynamicStyles(currentMaterials.length);
    
//     return (
//       <Page key={pageIndex} size="A4" orientation="portrait" style={styles.page}>
//         {/* Header */}
//         <View style={styles.header}>
//           <Text style={styles.title}>
//             NAME OF WORK- {workName ? workName.toUpperCase() : 'CONSTRUCTION OF BUILDING'}
//           </Text>
//           <Text style={styles.subtitle}>
//             OTHER MATERIAL COMPONENTS
//           </Text>
//           {totalPages > 1 && (
//             <Text style={styles.continuationNote}>
//               Page {pageIndex + 1} of {totalPages}
//               {pageIndex > 0 && ' (Continued)'}
//             </Text>
//           )}
//         </View>

//         {/* Table Container */}
//         <View style={styles.tableContainer}>
//           <View style={styles.table}>
//             {/* Show message if no items with materials */}
//             {filteredItems.length === 0 && pageIndex === 0 ? (
//               <View style={styles.tableRow}>
//                 <View style={[styles.tableCell, styles.noMaterialsMessage]}>
//                   <Text>No items with materials found. Only items that have associated materials will be displayed in this report.</Text>
//                 </View>
//               </View>
//             ) : (
//               <>
//                 {/* Table Header */}
//                 <View style={[styles.tableRow, styles.tableHeader]}>
//                   <View style={[styles.tableCell, styles.srNoCell]}>
//                     <Text>Sr No.</Text>
//                   </View>
//                   <View style={[styles.tableCell, styles.itemCell]}>
//                     <Text>Item Of Work</Text>
//                   </View>
//                   <View style={[styles.tableCell, styles.quantityCell]}>
//                     <Text>Quantity</Text>
//                   </View>
                  
//                   {/* Material Headers */}
//                   {currentMaterials.map((material, index) => (
//                     <View key={`${pageIndex}-${material}`} style={[styles.tableCell, styles.materialHeaderCell]}>
//                       <Text style={styles.materialHeaderText}>
//                         {material.length > 12 ? material.substring(0, 12) + '...' : material.toUpperCase()}
//                       </Text>
//                       <View style={styles.materialSubHeader}>
//                         <View style={[styles.materialSubCell, { borderRightWidth: index === currentMaterials.length - 1 ? 0 : 0.5 }]}>
//                           <Text>Cons.</Text>
//                         </View>
//                         <View style={styles.materialSubCell}>
//                           <Text>Qty.</Text>
//                         </View>
//                       </View>
//                     </View>
//                   ))}
//                 </View>

//                 {/* Table Body */}
//                 {currentItems.length > 0 ? (
//                   currentItems.map((item, index) => {
//                     const globalIndex = pageIndex * ROWS_PER_PAGE + index;
//                     return (
//                       <View key={item.id || globalIndex} style={styles.tableRow}>
//                         <View style={[styles.tableCell, styles.srNoCell]}>
//                           <Text>{globalIndex + 1}</Text>
//                         </View>
//                         <View style={[styles.tableCellLeft, styles.itemCell]}>
//                           <View style={styles.itemDescriptionContainer}>
//                             <Text style={styles.itemDescription}>
//                               {item.description || 'No description'}
//                             </Text>
//                             <Text style={styles.itemCode}>
//                               SSR DF SSR {ssrYear} ITEM NO. {item.itemNo || 'N/A'}
//                             </Text>
//                           </View>
//                         </View>
//                         <View style={[styles.tableCell, styles.quantityCell]}>
//                           <Text>{(item.quantity || 0).toFixed(3)}</Text>
//                         </View>
                        
//                         {/* Material Data */}
//                         {currentMaterials.map((material, materialIndex) => {
//                           const materialInfo = materialData[item.id]?.[material];
//                           return (
//                             <View key={`${item.id}-${material}`} style={[styles.tableCell, styles.materialDataCell]}>
//                               <View style={styles.materialDataRow}>
//                                 <View style={[styles.materialDataSubCell, { borderRightWidth: materialIndex === currentMaterials.length - 1 ? 0 : 0.5 }]}>
//                                   <Text>
//                                     {materialInfo ? materialInfo.constant.toFixed(5) : '-'}
//                                   </Text>
//                                 </View>
//                                 <View style={styles.materialDataSubCell}>
//                                   <Text>
//                                     {materialInfo ? materialInfo.total.toFixed(3) : '-'}
//                                   </Text>
//                                 </View>
//                               </View>
//                             </View>
//                           );
//                         })}
//                       </View>
//                     );
//                   })
//                 ) : (
//                   pageIndex === 0 && (
//                     <View style={styles.tableRow}>
//                       <View style={[styles.tableCell, styles.emptyMessage]}>
//                         <Text>No items with materials found for this page.</Text>
//                       </View>
//                     </View>
//                   )
//                 )}

//                 {/* Totals Row - Only on last page */}
//                 {isLastPage && currentItems.length > 0 && (
//                   <View style={[styles.tableRow, styles.totalRow]}>
//                     <View style={[styles.totalCell, styles.totalLabelCell]}>
//                       <Text>TOTAL:</Text>
//                     </View>
//                     {currentMaterials.map((material, materialIndex) => (
//                       <View key={`total-${material}`} style={[styles.totalCell, styles.materialDataCell]}>
//                         <Text>{(materialTotals[material] || 0).toFixed(3)}</Text>
//                       </View>
//                     ))}
//                   </View>
//                 )}
//               </>
//             )}
//           </View>
//         </View>

//         {/* Signatures Section - Only on last page */}
//         {isLastPage && (
//           <View style={styles.signaturesSection}>
//             <View style={styles.signature}>
//               <View style={styles.signatureLine} />
//               <Text style={styles.signatureLabel}>Prepared By</Text>
//               <Text style={styles.signatureName}>
//                 {signatures.preparedBy || 'Aishwarya'}
//               </Text>
//             </View>
//             <View style={styles.signature}>
//               <View style={styles.signatureLine} />
//               <Text style={styles.signatureLabel}>Checked By</Text>
//               <Text style={styles.signatureName}>
//                 {signatures.checkedBy || 'Aishwarya'}
//               </Text>
//             </View>
//           </View>
//         )}

//         {/* Page Number */}
//         {totalPages > 1 && (
//           <Text style={styles.pageNumber}>
//             Page {pageIndex + 1} of {totalPages}
//           </Text>
//         )}
//       </Page>
//     );
//   };

//   return (
//     <Document>
//       {Array.from({ length: totalPages }, (_, pageIndex) => renderPage(pageIndex))}
//     </Document>
//   );
// };

import React, { useState, useEffect } from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register fonts if needed
Font.register({
  family: 'Helvetica',
  src: 'https://fonts.gstatic.com/s/helvetica/v1/helvetica-regular.woff2',
});

// Configuration constants
const MAX_COLUMNS_PER_PAGE = 8; // Reduced for better spacing
const ROWS_PER_PAGE = 18; // Reduced to avoid overlap with signatures
const MIN_FONT_SIZE = 6;
const MAX_FONT_SIZE = 9;
const SIGNATURE_SECTION_HEIGHT = 100; // Fixed height for signature section

// Helper function to filter items with materials
const filterItemsWithMaterials = (items) => {
  return items.filter(item => 
    item.materials && Array.isArray(item.materials) && item.materials.length > 0
  );
};

// Dynamic font size calculation based on content
const calculateFontSize = (materialCount, itemCount) => {
  let fontSize = MAX_FONT_SIZE;
  
  // Reduce font size based on number of materials
  if (materialCount > 6) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 2);
  else if (materialCount > 4) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 1);
  else if (materialCount > 2) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
  
  // Further reduce if too many items
  if (itemCount > 15) fontSize = Math.max(MIN_FONT_SIZE, fontSize - 0.5);
  
  return fontSize;
};

// Calculate column widths based on number of materials with better spacing
const calculateColumnWidths = (materialCount) => {
  const fixedColumnsWidth = 42; // Sr No (6%) + Item (28%) + Quantity (8%) = 42%
  const availableWidth = 58; // Remaining width for materials
  
  if (materialCount === 0) return { srNo: 6, item: 28, quantity: 8, material: 0 };
  
  const materialColumnWidth = Math.max(8, Math.min(availableWidth / materialCount, 15));
  
  return {
    srNo: 6,
    item: 28,
    quantity: 8,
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
  signatures = { preparedBy: '', checkedBy: '' }
}) => {
  // State to store SSR year from localStorage
  const [ssrYear, setSsrYear] = useState('');

  // Load SSR year from localStorage
  useEffect(() => {
    const loadSsrYear = () => {
      const storedSsr = localStorage.getItem('ssr');
      if (storedSsr) {
        setSsrYear(storedSsr);
      }
    };
    loadSsrYear();
  }, []);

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
  
  // Create dynamic styles with proper spacing
  const createDynamicStyles = (currentMaterialCount) => StyleSheet.create({
    page: {
      fontFamily: 'Helvetica',
      fontSize: fontSize,
      paddingTop: 20,
      paddingLeft: 20,
      paddingRight: 20,
      paddingBottom: 20,
      backgroundColor: '#FFFFFF',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between', // Distribute content evenly
    },
    header: {
      textAlign: 'center',
      marginBottom: 20,
      paddingBottom: 10,
    },
    title: {
      fontSize: Math.max(12, fontSize + 4),
      fontWeight: 'bold',
      marginBottom: 8,
      textTransform: 'uppercase',
      lineHeight: 1.2,
    },
    subtitle: {
      fontSize: Math.max(10, fontSize + 2),
      fontWeight: 'bold',
      marginBottom: 10,
      lineHeight: 1.2,
    },
    continuationNote: {
      fontSize: Math.max(7, fontSize - 1),
      color: '#666',
      textAlign: 'center',
      marginTop: 5,
      lineHeight: 1.2,
    },
    tableContainer: {
      flex: 1,
      marginBottom: 20, // Remove excessive margin
      minHeight: 300, // Reduced minimum height
    },
    table: {
      display: 'table',
      width: '100%',
      borderWidth: 1,
      borderColor: '#000',
      borderStyle: 'solid',
      flex: 1,
    },
    tableRow: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: '#000',
      borderBottomStyle: 'solid',
      minHeight: Math.max(35, 40 - (currentMaterialCount > 6 ? 5 : 0)),
    },
    tableHeader: {
      backgroundColor: '#f0f0f0',
      fontWeight: 'bold',
      minHeight: Math.max(45, 50 - (currentMaterialCount > 6 ? 5 : 0)),
    },
    tableCell: {
      padding: 4,
      borderRightWidth: 1,
      borderRightColor: '#000',
      borderRightStyle: 'solid',
      textAlign: 'center',
      fontSize: Math.max(MIN_FONT_SIZE, fontSize - 1),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    tableCellLeft: {
      padding: 4,
      borderRightWidth: 1,
      borderRightColor: '#000',
      borderRightStyle: 'solid',
      textAlign: 'left',
      fontSize: Math.max(MIN_FONT_SIZE, fontSize - 1),
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      flexWrap: 'wrap',
    },
    srNoCell: {
      width: `${columnWidths.srNo}%`,
      maxWidth: `${columnWidths.srNo}%`,
    },
    itemCell: {
      width: `${columnWidths.item}%`,
      maxWidth: `${columnWidths.item}%`,
    },
    quantityCell: {
      width: `${columnWidths.quantity}%`,
      maxWidth: `${columnWidths.quantity}%`,
    },
    materialHeaderCell: {
      width: `${columnWidths.material}%`,
      maxWidth: `${columnWidths.material}%`,
      flexDirection: 'column',
      padding: 3,
      alignItems: 'center',
      justifyContent: 'center',
    },
    materialHeaderText: {
      fontSize: Math.max(MIN_FONT_SIZE, fontSize - 1),
      fontWeight: 'bold',
      marginBottom: 3,
      textAlign: 'center',
      lineHeight: 1.1,
    },
    materialSubHeader: {
      flexDirection: 'row',
      width: '100%',
      marginTop: 2,
    },
    materialSubCell: {
      width: '50%',
      padding: 2,
      fontSize: Math.max(MIN_FONT_SIZE - 1, fontSize - 2),
      backgroundColor: '#e0e0e0',
      textAlign: 'center',
      borderRightWidth: 0.5,
      borderRightColor: '#999',
      borderRightStyle: 'solid',
      lineHeight: 1.1,
    },
    materialDataCell: {
      width: `${columnWidths.material}%`,
      maxWidth: `${columnWidths.material}%`,
      flexDirection: 'column',
      padding: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    materialDataRow: {
      flexDirection: 'row',
      width: '100%',
      height: '100%',
    },
    materialDataSubCell: {
      width: '50%',
      padding: 3,
      fontSize: Math.max(MIN_FONT_SIZE, fontSize - 1),
      textAlign: 'center',
      borderRightWidth: 0.5,
      borderRightColor: '#ccc',
      borderRightStyle: 'solid',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      lineHeight: 1.1,
    },
    itemDescriptionContainer: {
      width: '100%',
      paddingRight: 2,
    },
    itemDescription: {
      fontSize: Math.max(MIN_FONT_SIZE, fontSize - 0.5),
      marginBottom: 3,
      fontWeight: 'bold',
      lineHeight: 1.2,
      textAlign: 'left',
    },
    itemCode: {
      fontSize: Math.max(MIN_FONT_SIZE - 1, fontSize - 2),
      color: '#666',
      lineHeight: 1.1,
      textAlign: 'left',
    },
    totalRow: {
      backgroundColor: '#f0f0f0',
      fontWeight: 'bold',
      minHeight: 35,
    },
    totalCell: {
      padding: 4,
      borderRightWidth: 1,
      borderRightColor: '#000',
      borderRightStyle: 'solid',
      textAlign: 'center',
      fontSize: Math.max(MIN_FONT_SIZE + 1, fontSize),
      fontWeight: 'bold',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    totalLabelCell: {
      width: `${columnWidths.srNo + columnWidths.item + columnWidths.quantity}%`,
      maxWidth: `${columnWidths.srNo + columnWidths.item + columnWidths.quantity}%`,
    },
    signaturesSection: {
      marginTop: 20,
      paddingTop: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      borderTopWidth: 1,
      borderTopColor: '#ccc',
      borderTopStyle: 'solid',
    },
    signature: {
      width: '40%',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    },
    signatureLine: {
      borderBottomWidth: 1,
      borderBottomColor: '#000',
      borderBottomStyle: 'solid',
      height: 40,
      width: '100%',
      marginBottom: 8,
    },
    signatureLabel: {
      fontSize: Math.max(8, fontSize + 1),
      fontWeight: 'bold',
      marginBottom: 5,
      textAlign: 'center',
      color: '#000',
    },
    signatureName: {
      fontSize: Math.max(8, fontSize),
      color: '#000',
      textAlign: 'center',
      marginTop: 3,
    },
    pageNumber: {
      textAlign: 'center',
      marginTop: 10,
      fontSize: Math.max(6, fontSize - 1),
      color: '#666',
    },
    emptyMessage: {
      width: '100%',
      textAlign: 'center',
      padding: 20,
      fontSize: Math.max(8, fontSize),
      color: '#666',
    },
    noMaterialsMessage: {
      width: '100%',
      textAlign: 'center',
      padding: 40,
      fontSize: Math.max(10, fontSize + 2),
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
    
    return (
      <Page key={pageIndex} size="A4" orientation="landscape" style={styles.page}>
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

        {/* Main Content Area */}
        <View style={{ flex: 1 }}>
          {/* Table Container */}
          <View style={styles.tableContainer}>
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
                          {material.length > 10 ? material.substring(0, 10) + '...' : material.toUpperCase()}
                        </Text>
                        <View style={styles.materialSubHeader}>
                          <View style={[styles.materialSubCell, { borderRightWidth: index === currentMaterials.length - 1 ? 0 : 0.5 }]}>
                            <Text>Cons.</Text>
                          </View>
                          <View style={styles.materialSubCell}>
                            <Text>Qty.</Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>

                  {/* Table Body */}
                 {currentItems.length > 0 ? (
  currentItems.map((item, index) => {
    const globalIndex = pageIndex * ROWS_PER_PAGE + index;
    return (
      <View key={item.id || globalIndex} style={styles.tableRow}>
        <View style={[styles.tableCell, styles.srNoCell]}>
          <Text>{globalIndex + 1}</Text>
        </View>
        <View style={[styles.tableCellLeft, styles.itemCell]}>
          <View style={styles.itemDescriptionContainer}>
            <Text style={styles.itemDescription}>
              {item.description || 'No description'}
            </Text>
            <Text style={styles.itemCode}>
              SSR OF {ssrYear} ITEM NO. {item.itemNo || 'N/A'} {item.pageNumber ? `PAGE NO. ${item.pageNumber}` : ''}
            </Text>
          </View>
        </View>
        <View style={[styles.tableCell, styles.quantityCell]}>
          <Text>{(item.quantity || 0).toFixed(3)}</Text>
        </View>
        
        {/* Material Data */}
        {currentMaterials.map((material, materialIndex) => {
          const materialInfo = materialData[item.id]?.[material];
          return (
            <View key={`${item.id}-${material}`} style={[styles.tableCell, styles.materialDataCell]}>
              <View style={styles.materialDataRow}>
                <View style={[styles.materialDataSubCell, { borderRightWidth: materialIndex === currentMaterials.length - 1 ? 0 : 0.5 }]}>
                  <Text>
                    {materialInfo ? materialInfo.constant.toFixed(5) : '-'}
                  </Text>
                </View>
                <View style={styles.materialDataSubCell}>
                  <Text>
                    {materialInfo ? materialInfo.total.toFixed(3) : '-'}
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
                      {currentMaterials.map((material, materialIndex) => (
                        <View key={`total-${material}`} style={[styles.totalCell, styles.materialDataCell]}>
                          <Text>{(materialTotals[material] || 0).toFixed(3)}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </>
              )}
            </View>
          </View>
        </View>

        {/* Footer Section */}
        <View>
          {/* Page Number */}
          {totalPages > 1 && (
            <Text style={styles.pageNumber}>
              Page {pageIndex + 1} of {totalPages}
            </Text>
          )}

          {/* Signatures Section - Only on last page */}
          {isLastPage && (
            <View style={styles.signaturesSection}>
              <View style={styles.signature}>
                <View style={styles.signatureLine} />
                <Text style={styles.signatureLabel}>Prepared By</Text>
                <Text style={styles.signatureName}>
                  {signatures.preparedBy || 'Aishwarya'}
                </Text>
              </View>
              <View style={styles.signature}>
                <View style={styles.signatureLine} />
                <Text style={styles.signatureLabel}>Checked By</Text>
                <Text style={styles.signatureName}>
                  {signatures.checkedBy || 'Aishwarya'}
                </Text>
              </View>
            </View>
          )}
        </View>
      </Page>
    );
  };

  return (
    <Document>
      {Array.from({ length: totalPages }, (_, pageIndex) => renderPage(pageIndex))}
    </Document>
  );
};