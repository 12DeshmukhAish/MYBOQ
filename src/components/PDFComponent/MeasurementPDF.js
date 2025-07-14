import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// Define styles for the PDF document
const styles = StyleSheet.create({
  page: {
    padding: 30,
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
  pageNumber: {
    position: 'absolute',
    fontSize: 8,
    bottom: 15,
    right: 15,
    textAlign: 'right',
    color: '#000000',
    position: 'relative',
    zIndex: 2, // Ensure page number appears above watermark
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
  // Updated signature section with better space management
  signatureSection: {
    marginTop: 20, // Reduced from 30 to 20
    marginBottom: 15, // Reduced from 20 to 15
    paddingTop: 10, // Reduced from 15 to 10
    borderTopWidth: 1,
    borderTopColor: '#000',
    borderTopStyle: 'solid',
    position: 'relative',
    zIndex: 2, // Ensure signature section appears above watermark
    minHeight: 50, // Minimum height to ensure proper display
  },
  signatureContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 10, // Reduced from 20 to 10
    height: 50, // Fixed height to prevent overflow
  },
  signatureBox: {
    width: '45%',
    alignItems: 'center',
    height: 50, // Fixed height
    justifyContent: 'space-between',
  },
  signatureLine: {
    width: '100%',
    height: 25, // Reduced from 40 to 25
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderBottomStyle: 'solid',
    marginBottom: 3, // Reduced from 5 to 3
    justifyContent: 'flex-end',
    paddingBottom: 2, // Reduced from 5 to 2
    paddingHorizontal: 5,
  },
  signatureName: {
    fontSize: 9, // Reduced from 10 to 9
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
  },
  signatureLabel: {
    fontSize: 8, // Reduced from 9 to 8
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#000000',
    marginTop: 2, // Reduced from 5 to 2
  },
  signatureSubLabel: {
    fontSize: 7, // Reduced from 8 to 7
    textAlign: 'center',
    color: '#000000',
    marginTop: 1, // Reduced from 2 to 1
  },
  // Compact signature section for when space is limited
  compactSignatureSection: {
    marginTop: 10,
    marginBottom: 10,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#000',
    borderTopStyle: 'solid',
    position: 'relative',
    zIndex: 2,
    minHeight: 35,
  },
  compactSignatureContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 5,
    height: 35,
  },
  compactSignatureBox: {
    width: '45%',
    alignItems: 'center',
    height: 35,
    justifyContent: 'space-between',
  },
  compactSignatureLine: {
    width: '100%',
    height: 18,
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

// Main Measurement PDF Document Component
export const MeasurementPDF = ({ 
  workOrderId, 
  nameOfWork, 
  items, 
  signatures = { preparedBy: '', checkedBy: '' }, 
  showWatermark = false,
  useCompactSignature = false // New prop to control signature size
}) => (
  <Page size="A4" style={styles.page}>
    {/* Border around the page */}
    <View style={styles.border} />
    
    {/* Enhanced Watermark - positioned behind content with better visibility */}
    {showWatermark && (
      <View style={styles.watermarkContainer}>
        <Text style={styles.watermarkText}>DEMO</Text>
      </View>
    )}
    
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
            
            {/* Fixed Net Quantity Row for the Item with proper spacing */}
            <View style={[styles.netQuantityRow]} wrap={false}>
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
            {!isLastItem && (
              <View style={[styles.tableRow, styles.spacerRow]}>
                <View style={[styles.emptyCol, { width: '100%' }]}>
                  <Text> </Text>
                </View>
              </View>
            )}
          </React.Fragment>
        );
      })}
    </View>
    
    {/* Signature Section with better space management */}
    <View style={useCompactSignature ? styles.compactSignatureSection : styles.signatureSection} wrap={false}>
      <View style={useCompactSignature ? styles.compactSignatureContainer : styles.signatureContainer}>
        {/* Prepared By Signature */}
        <View style={useCompactSignature ? styles.compactSignatureBox : styles.signatureBox}>
          <View style={useCompactSignature ? styles.compactSignatureLine : styles.signatureLine}>
            {/* Empty signature line */}
          </View>
          <Text style={useCompactSignature ? styles.compactSignatureLabel : styles.signatureLabel}>PREPARED BY</Text>
          {signatures.preparedBy && (
            <Text style={useCompactSignature ? styles.compactSignatureName : styles.signatureName}>{signatures.preparedBy}</Text>
          )}
        </View>
               
        {/* Checked By Signature */}
        <View style={useCompactSignature ? styles.compactSignatureBox : styles.signatureBox}>
          <View style={useCompactSignature ? styles.compactSignatureLine : styles.signatureLine}>
            {/* Empty signature line */}
          </View>
          <Text style={useCompactSignature ? styles.compactSignatureLabel : styles.signatureLabel}>CHECKED BY</Text>
          {signatures.checkedBy && (
            <Text style={useCompactSignature ? styles.compactSignatureName : styles.signatureName}>{signatures.checkedBy}</Text>
          )}
        </View>
      </View>
    </View>
    
    {/* Page Number */}
    <Text 
      style={styles.pageNumber} 
      render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} 
      fixed 
    />
  </Page>
);