import React from 'react';
import { Document, Page, Text, View, StyleSheet ,PDFDownloadLink} from '@react-pdf/renderer';

// Define styles for the PDF document
const styles = StyleSheet.create({
  page: {
    padding: 30,
    paddingBottom: 50, // Increased bottom padding for page number
    fontSize: 10,
    fontFamily: 'Helvetica',
    position: 'relative',
    backgroundColor: '#ffffff',
  },
  border: {
    position: 'absolute',
    top: 5,
    left: 5,
    right: 5,
    bottom: 5,
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#000',
  },
  // Enhanced watermark styles for better visibility
  watermarkContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1, // Bring it forward but still behind text
  },
  watermarkText: {
    fontSize: 140,
    fontWeight: 'bold',
    color: 'rgba(200, 200, 200, 0.4)', // Lighter gray with reduced opacity
    letterSpacing: 25,
    transform: 'rotate(-45deg)',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  workNameHeader: {
    marginTop: 10,
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
    position: 'relative',
    zIndex: 2, // Ensure text appears above watermark
  },
  measurementSheetTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 15,
    color: '#000000',
    position: 'relative',
    zIndex: 2, // Ensure text appears above watermark
  },
  table: {
    display: 'table',
    width: '100%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#000',
    backgroundColor: '#ffffff',
    position: 'relative',
    zIndex: 2, // Ensure table appears above watermark
  },
  tableRow: {
    flexDirection: 'row',
    borderStyle: 'none',
    marginBottom: 0,
    backgroundColor: '#ffffff',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: '#000',
    borderBottomStyle: 'solid',
    backgroundColor: '#f8f9fa',
    marginBottom: 0,
  },
  tableColHeader: {
    padding: 3,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
  },
  tableCol: {
    padding: 3,
    color: '#000000',
  },
  lastTableCol: {
    padding: 3,
    color: '#000000',
    borderRightWidth: 0,
  },
  srNoCol: { width: '8%' },
  itemNoCol: { width: '10%' },
  descriptionCol: { width: '40%' },
  noCol: { width: '10%' },
  lCol: { width: '8%' },
  bwCol: { width: '8%' },
  dhCol: { width: '8%' },
  qtyCol: { width: '8%' },
  emptyCol: {
    padding: 3,
    color: '#000000',
  },
  itemRow: {
    marginTop: 0,
    marginBottom: 0,
    borderTopWidth: 1,
    borderTopColor: '#000',
    borderTopStyle: 'solid',
    backgroundColor: '#ffffff',
  },
  totalRow: {
    flexDirection: 'row',
    borderBottomWidth: 0,
    fontWeight: 'bold',
    marginTop: 0,
    backgroundColor: '#ffffff',
  },
  rightAlign: {
    textAlign: 'right',
  },
  centerAlign: {
    textAlign: 'center',
  },
  textAlign: {
    textAlign: 'center',
  },
  descriptionText: {
    textAlign: 'left',
  },
  // Fixed page number styles
  pageNumber: {
    position: 'absolute',
    fontSize: 10,
    bottom: 20,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#000000',
    zIndex: 3, // Ensure page number appears above everything
  },
  netQuantityRow: {
    flexDirection: 'row',
    fontWeight: 'bold',
    marginTop: 0,
    paddingTop: 2,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#000',
    borderTopStyle: 'solid',
  },
  netQuantityText: {
    textAlign: 'right',
    fontWeight: 'bold',
    paddingRight: 5,
    color: '#000000',
  },
  // Fixed net quantity styling with proper spacing
  netQuantityValueContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 2, // Add padding to container
  },
  netQuantityValue: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#000000',
    marginRight: 10, // Increased margin to prevent overlap
    flexShrink: 0, // Prevent shrinking
  },
  netQuantityUnit: {
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#000000',
    marginLeft: 42, // Increased space between quantity and unit
    flexShrink: 0, // Prevent shrinking
  },
  spacerRow: {
    height: 10,
    borderTopWidth: 0.25,
    borderTopColor: '#f2f2f2',
    borderTopStyle: 'solid',
    backgroundColor: '#ffffff',
  },
  floorGroupingRow: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    fontWeight: 'bold',
    borderTopWidth: 0.5,
    borderTopColor: '#000',
    borderTopStyle: 'solid',
    marginTop: 0,
    marginBottom: 0,
  },
  floorGroupingText: {
    fontWeight: 'bold',
    color: '#000000',
    fontSize: 10,
    textAlign: 'left',
    paddingLeft: 5,
  },
  subTotalRow: {
    borderTopWidth: 0.5,
    borderTopStyle: 'solid',
    borderTopColor: '#cccccc',
    fontWeight: 'bold',
    backgroundColor: '#ffffff',
  },
  // Content container to ensure proper spacing from page number
  contentContainer: {
    flex: 1,
    minHeight: 0, // Allow content to shrink if needed
  },
  // Adaptive signature section - standard size
  signatureSection: {
    marginTop: 15,
    marginBottom: 25,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#000',
    borderTopStyle: 'solid',
    position: 'relative',
    zIndex: 2,
    minHeight: 45,
  },
  signatureContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 8,
    height: 45,
  },
  signatureBox: {
    width: '45%',
    alignItems: 'center',
    height: 45,
    justifyContent: 'space-between',
  },
  signatureLine: {
    width: '100%',
    height: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderBottomStyle: 'solid',
    marginBottom: 2,
    justifyContent: 'flex-end',
    paddingBottom: 2,
    paddingHorizontal: 5,
  },
  signatureName: {
    fontSize: 9,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
  },
  signatureLabel: {
    fontSize: 8,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
    marginTop: 2,
  },
  signatureSubLabel: {
    fontSize: 7,
    textAlign: 'center',
    color: '#000000',
    marginTop: 1,
  },
  // Compact signature section for when space is very limited
  compactSignatureSection: {
    marginTop: 8,
    marginBottom: 20,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#000',
    borderTopStyle: 'solid',
    position: 'relative',
    zIndex: 2,
    minHeight: 30,
  },
  compactSignatureContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 5,
    height: 30,
  },
  compactSignatureBox: {
    width: '45%',
    alignItems: 'center',
    height: 30,
    justifyContent: 'space-between',
  },
  compactSignatureLine: {
    width: '100%',
    height: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderBottomStyle: 'solid',
    marginBottom: 2,
    justifyContent: 'flex-end',
    paddingBottom: 1,
    paddingHorizontal: 3,
  },
  compactSignatureName: {
    fontSize: 8,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
  },
  compactSignatureLabel: {
    fontSize: 7,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
    marginTop: 1,
  },
  // Minimal signature section for when space is extremely limited
  minimalSignatureSection: {
    marginTop: 5,
    marginBottom: 15,
    paddingTop: 3,
    borderTopWidth: 1,
    borderTopColor: '#000',
    borderTopStyle: 'solid',
    position: 'relative',
    zIndex: 2,
    minHeight: 20,
  },
  minimalSignatureContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 3,
    height: 20,
  },
  minimalSignatureBox: {
    width: '45%',
    alignItems: 'center',
    height: 20,
    justifyContent: 'space-between',
  },
  minimalSignatureLine: {
    width: '100%',
    height: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderBottomStyle: 'solid',
    marginBottom: 1,
    justifyContent: 'flex-end',
    paddingBottom: 1,
    paddingHorizontal: 2,
  },
  minimalSignatureName: {
    fontSize: 7,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
  },
  minimalSignatureLabel: {
    fontSize: 6,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
    marginTop: 1,
  },
  // Inline signature section for extremely tight spaces
  inlineSignatureSection: {
    marginTop: 3,
    marginBottom: 12,
    paddingTop: 2,
    borderTopWidth: 1,
    borderTopColor: '#000',
    borderTopStyle: 'solid',
    position: 'relative',
    zIndex: 2,
    minHeight: 12,
  },
  inlineSignatureContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
    height: 12,
  },
  inlineSignatureBox: {
    width: '45%',
    alignItems: 'center',
    height: 12,
    justifyContent: 'center',
  },
  inlineSignatureText: {
    fontSize: 6,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderBottomStyle: 'solid',
    paddingBottom: 1,
    paddingHorizontal: 5,
  },
});

// Function to calculate total quantity for an item's measurements
const calculateTotalQuantity = (measurements) => {
  if (!measurements || measurements.length === 0) return 0;
  return measurements.reduce((total, m) => total + (parseFloat(m.quantity) || 0), 0).toFixed(2);
};

// Group measurements by floor/lift (excluding empty/null values)
const groupMeasurementsByFloor = (measurements) => {
  const groups = {};
  
  if (!measurements || measurements.length === 0) return groups;
  
  measurements.forEach(m => {
    const floorValue = m.floorLiftRise;
    if (floorValue && floorValue.trim() !== '') {
      if (!groups[floorValue]) groups[floorValue] = [];
      groups[floorValue].push(m);
    } else {
      if (!groups['general']) groups['general'] = [];
      groups['general'].push(m);
    }
  });
  
  return groups;
};

// Calculate subtotal for a group of measurements
const calculateGroupSubtotal = (measurements) => {
  return measurements.reduce((total, m) => total + (parseFloat(m.quantity) || 0), 0).toFixed(2);
};

// Helper function to display value or empty space
const displayValue = (value, showDashForEmpty = true, isItemDescription = false) => {
  if (value && value.toString().trim() !== '') {
    return value;
  }
  
  if (isItemDescription) {
    return '';
  }
  
  return showDashForEmpty ? '-' : '';
};

// Helper function to get the correct measurement field values
const getMeasurementFieldValue = (measurement, fieldType) => {
  switch (fieldType) {
    case 'length':
      return measurement.length || measurement.l || measurement.L || '';
    case 'breadthWidth':
      return measurement.breadthWidth || measurement.width || measurement.breadth || measurement.b || measurement.B || measurement.w || measurement.W || '';
    case 'depthHeight':
      return measurement.depthHeight || measurement.height || measurement.depth || measurement.h || measurement.H || measurement.d || measurement.D || '';
    case 'number':
      return measurement.number || measurement.no || measurement.No || measurement.n || measurement.N || '';
    default:
      return '';
  }
};

// Helper function to determine signature section type based on available space
const getSignatureSectionType = (useCompactSignature, items, isLastPage = false) => {
  if (!items || items.length === 0) return 'standard';
  
  // Calculate more accurate content height
  let totalMeasurements = 0;
  let totalFloorGroups = 0;
  
  items.forEach(item => {
    if (item.measurements) {
      totalMeasurements += item.measurements.length;
      // Count floor groups
      const groups = groupMeasurementsByFloor(item.measurements);
      totalFloorGroups += Object.keys(groups).length;
    }
  });
  
  // More accurate height calculation
  const headerHeight = 60; // Title and table header
  const itemRowHeight = 25; // Each item row
  const measurementRowHeight = 15; // Each measurement row
  const floorGroupHeight = 20; // Each floor group header
  const netQuantityHeight = 20; // Net quantity row
  const spacerHeight = 10; // Spacer between items
  const bottomMargin = 80; // Space for page number and margins
  
  const estimatedContentHeight = headerHeight + 
    (items.length * itemRowHeight) + 
    (totalMeasurements * measurementRowHeight) + 
    (totalFloorGroups * floorGroupHeight) + 
    (items.length * netQuantityHeight) + 
    ((items.length - 1) * spacerHeight) + 
    bottomMargin;
  
  // A4 page height minus margins is approximately 750 points
  const availableHeight = 750;
  const remainingSpace = availableHeight - estimatedContentHeight;
  
  // If forced to use compact or very limited space
  if (useCompactSignature || remainingSpace < 50) {
    if (remainingSpace < 15) return 'inline';
    if (remainingSpace < 30) return 'minimal';
    return 'compact';
  }
  
  // For normal cases, provide adequate spacing
  if (remainingSpace < 30) return 'minimal';
  if (remainingSpace < 45) return 'compact';
  return 'standard';
};

// Updated Signature component with better wrap handling
const AdaptiveSignature = ({ signatures, signatureType, forceKeepTogether = true }) => {
  const getStyles = (type) => {
    switch (type) {
      case 'minimal':
        return {
          section: styles.minimalSignatureSection,
          container: styles.minimalSignatureContainer,
          box: styles.minimalSignatureBox,
          line: styles.minimalSignatureLine,
          name: styles.minimalSignatureName,
          label: styles.minimalSignatureLabel,
        };
      case 'compact':
        return {
          section: styles.compactSignatureSection,
          container: styles.compactSignatureContainer,
          box: styles.compactSignatureBox,
          line: styles.compactSignatureLine,
          name: styles.compactSignatureName,
          label: styles.compactSignatureLabel,
        };
      case 'inline':
        return {
          section: styles.inlineSignatureSection,
          container: styles.inlineSignatureContainer,
          box: styles.inlineSignatureBox,
          text: styles.inlineSignatureText,
        };
      default:
        return {
          section: styles.signatureSection,
          container: styles.signatureContainer,
          box: styles.signatureBox,
          line: styles.signatureLine,
          name: styles.signatureName,
          label: styles.signatureLabel,
        };
    }
  };

  const styleSet = getStyles(signatureType);

  if (signatureType === 'inline') {
    return (
      <View style={styleSet.section} wrap={false}>
        <View style={styleSet.container}>
          <View style={styleSet.box}>
            <Text style={styleSet.text}>
              PREPARED BY{signatures.preparedBy ? `: ${signatures.preparedBy}` : ''}
            </Text>
          </View>
          <View style={styleSet.box}>
            <Text style={styleSet.text}>
              CHECKED BY{signatures.checkedBy ? `: ${signatures.checkedBy}` : ''}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styleSet.section} wrap={forceKeepTogether ? false : true}>
      <View style={styleSet.container}>
        <View style={styleSet.box}>
          <View style={styleSet.line}>
            {/* Empty signature line */}
          </View>
          <Text style={styleSet.label}>PREPARED BY</Text>
          {signatures.preparedBy && (
            <Text style={styleSet.name}>{signatures.preparedBy}</Text>
          )}
        </View>
        <View style={styleSet.box}>
          <View style={styleSet.line}>
            {/* Empty signature line */}
          </View>
          <Text style={styleSet.label}>CHECKED BY</Text>
          {signatures.checkedBy && (
            <Text style={styleSet.name}>{signatures.checkedBy}</Text>
          )}
        </View>
      </View>
    </View>
  );
};

// Updated main component with better space management
export const MeasurementPDF = ({ 
  workOrderId, 
  nameOfWork, 
  items, 
  signatures = { preparedBy: '', checkedBy: '' }, 
  showWatermark = false,
  useCompactSignature = false
}) => {
  const signatureType = getSignatureSectionType(useCompactSignature, items);
  
  return (
    <Page size="A4" style={styles.page}>
      {/* Border around the page */}
      <View style={styles.border} />
      
      {/* Enhanced Watermark */}
      {showWatermark && (
        <View style={styles.watermarkContainer}>
          <Text style={styles.watermarkText}>DEMO</Text>
        </View>
      )}
      
      {/* Main content container with minHeight to push signature down */}
      <View style={[styles.contentContainer, { minHeight: 600 }]}>
        {/* Work Name Header */}
        <Text style={styles.workNameHeader}>NAME OF WORK: {nameOfWork.toUpperCase()}</Text>
        <Text style={styles.measurementSheetTitle}>MEASUREMENT SHEET</Text>

        <View style={styles.table}>
          {/* Table Header */}
          <View style={styles.tableHeaderRow}>
            <View style={[styles.tableColHeader, styles.srNoCol]}>
              <Text>Sr.No.</Text>
            </View>
            <View style={[styles.tableColHeader, styles.itemNoCol]}>
              <Text>Item No.</Text>
            </View>
            <View style={[styles.tableColHeader, styles.descriptionCol]}>
              <Text>Description OF Item</Text>
            </View>
            <View style={[styles.tableColHeader, styles.noCol]}>
              <Text>No.</Text>
            </View>
            <View style={[styles.tableColHeader, styles.lCol]}>
              <Text>L</Text>
            </View>
            <View style={[styles.tableColHeader, styles.bwCol]}>
              <Text>B/W</Text>
            </View>
            <View style={[styles.tableColHeader, styles.dhCol]}>
              <Text>D/H</Text>
            </View>
            <View style={[styles.tableColHeader, styles.qtyCol, styles.lastTableCol]}>
              <Text>Quantity</Text>
            </View>
          </View>

          {/* Table Body with Items and Measurements */}
          {items.map((item, idx) => {
            const groupedMeasurements = groupMeasurementsByFloor(item.measurements);
            const isLastItem = idx === items.length - 1;
            
            return (
              <React.Fragment key={item.id || idx}>
                {/* Item Row */}
                <View style={[styles.tableRow, styles.itemRow]} wrap={false}>
                  <View style={[styles.tableCol, styles.srNoCol, styles.textAlign]}>
                    <Text>{idx + 1}</Text>
                  </View>
                  <View style={[styles.tableCol, styles.itemNoCol, styles.textAlign]}>
                    <Text>{displayValue(item.itemNo, false, true)}</Text>
                  </View>
                  <View style={[styles.tableCol, styles.descriptionCol, styles.descriptionText]}>
                    <Text>{displayValue(item.descriptionOfItem, false, true)} {item.unit ? `(${item.unit})` : ''}</Text>
                  </View>
                  <View style={[styles.tableCol, styles.noCol]}>
                    <Text></Text>
                  </View>
                  <View style={[styles.tableCol, styles.lCol]}>
                    <Text></Text>
                  </View>
                  <View style={[styles.tableCol, styles.bwCol]}>
                    <Text></Text>
                  </View>
                  <View style={[styles.tableCol, styles.dhCol]}>
                    <Text></Text>
                  </View>
                  <View style={[styles.tableCol, styles.qtyCol, styles.lastTableCol]}>
                    <Text></Text>
                  </View>
                </View>
                
                {/* Render measurements by floor groups */}
                {Object.keys(groupedMeasurements).map((floorKey, floorIdx) => {
                  const floorMeasurements = groupedMeasurements[floorKey];
                  const groupSubtotal = calculateGroupSubtotal(floorMeasurements);
                  
                  return (
                    <React.Fragment key={`floor-${floorIdx}`}>
                      {/* Floor Group Heading Row */}
                      {floorKey !== 'general' && (
                        <View style={[styles.floorGroupingRow]} wrap={false}>
                          <View style={[styles.tableCol, styles.srNoCol]}>
                            <Text></Text>
                          </View>
                          <View style={[styles.tableCol, styles.itemNoCol]}>
                            <Text></Text>
                          </View>
                          <View style={[styles.tableCol, { width: '66%' }]}>
                            <Text style={styles.floorGroupingText}>{floorKey}</Text>
                          </View>
                          <View style={[styles.tableCol, styles.qtyCol, styles.lastTableCol]}>
                            <Text></Text>
                          </View>
                        </View>
                      )}
                      
                      {/* Measurements within the floor */}
                      {floorMeasurements.map((measurement, mIdx) => (
                        <View style={styles.tableRow} key={measurement.id || `m-${mIdx}`} wrap={false}>
                          <View style={[styles.tableCol, styles.srNoCol]}>
                            <Text></Text>
                          </View>
                          <View style={[styles.tableCol, styles.itemNoCol]}>
                            <Text></Text>
                          </View>
                          <View style={[styles.tableCol, styles.descriptionCol, styles.descriptionText]}>
                            <Text>{displayValue(measurement.description, false)}</Text>
                          </View>
                          <View style={[styles.tableCol, styles.noCol, styles.centerAlign]}>
                            <Text>{displayValue(getMeasurementFieldValue(measurement, 'number'))}</Text>
                          </View>
                          <View style={[styles.tableCol, styles.lCol, styles.centerAlign]}>
                            <Text>{displayValue(getMeasurementFieldValue(measurement, 'length'))}</Text>
                          </View>
                          <View style={[styles.tableCol, styles.bwCol, styles.centerAlign]}>
                            <Text>{displayValue(getMeasurementFieldValue(measurement, 'breadthWidth'))}</Text>
                          </View>
                          <View style={[styles.tableCol, styles.dhCol, styles.centerAlign]}>
                            <Text>{displayValue(getMeasurementFieldValue(measurement, 'depthHeight'))}</Text>
                          </View>
                          <View style={[styles.tableCol, styles.qtyCol, styles.centerAlign, styles.lastTableCol]}>
                            <Text>{(parseFloat(measurement.quantity) || 0).toFixed(2)}</Text>
                          </View>
                        </View>
                      ))}
                      
                      {/* Floor Subtotal Row */}
                      {floorKey !== 'general' && floorMeasurements.length > 1 && (
                        <View style={[styles.tableRow, styles.subTotalRow]} wrap={false}>
                          <View style={[styles.tableCol, styles.srNoCol]}>
                            <Text></Text>
                          </View>
                          <View style={[styles.tableCol, styles.itemNoCol]}>
                            <Text></Text>
                          </View>
                          <View style={[styles.tableCol, { width: '58%' }, styles.rightAlign]}>
                            <Text style={{ fontWeight: 'bold' }}>Subtotal for {floorKey}:</Text>
                          </View>
                          <View style={[styles.tableCol, styles.qtyCol, styles.centerAlign, styles.lastTableCol]}>
                            <Text style={{ fontWeight: 'bold' }}>{groupSubtotal}</Text>
                          </View>
                        </View>
                      )}
                    </React.Fragment>
                  );
                })}
                
                {/* Net Quantity Row - Add orphanAndWidowControl for last item */}
                <View 
                  style={[styles.netQuantityRow]} 
                  wrap={false}
                  orphanAndWidowControl={isLastItem}
                >
                  <View style={[styles.tableCol, styles.srNoCol]}>
                    <Text></Text>
                  </View>
                  <View style={[styles.tableCol, styles.itemNoCol]}>
                    <Text></Text>
                  </View>
                  <View style={[styles.tableCol, { width: '58%' }, styles.netQuantityText]}>
                    <Text>Net Quantity:</Text>
                  </View>
                  <View style={[styles.tableCol, styles.qtyCol, styles.lastTableCol]}>
                    <View style={styles.netQuantityValueContainer}>
                      <Text style={styles.netQuantityValue}>
                        {calculateTotalQuantity(item.measurements)}
                      </Text>
                      {item.smallUnit && (
                        <Text style={styles.netQuantityUnit}>
                          {item.smallUnit}
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
                
                {/* Spacer Row - Only add if not last item */}
                {/* {!isLastItem && (
                  <View style={[styles.tableRow, styles.spacerRow]}>
                    <View style={[styles.emptyCol, { width: '100%' }]}>
                      <Text> </Text>
                    </View>
                  </View>
                )} */}
              </React.Fragment>
            );
          })}
        </View>
      </View>
      
      {/* Adaptive Signature Section - Always try to keep on same page */}
      <AdaptiveSignature 
        signatures={signatures} 
        signatureType={signatureType} 
        forceKeepTogether={true}
      />
      
      {/* Fixed Page Number */}
      <Text 
        style={styles.pageNumber} 
        render={({ pageNumber }) => `${pageNumber}`} 
        fixed 
      />
    </Page>
  );
};