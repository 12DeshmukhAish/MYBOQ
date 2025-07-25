import React, { useState, useEffect } from 'react';
import { RefreshCw, FileText, Download, AlertTriangle, Loader, Eye, X } from 'lucide-react';
import { API_BASE_URL } from '../config';

const MaterialSummaryComponent = () => {
  const [items, setItems] = useState([]);
  const [materialData, setMaterialData] = useState({});
  const [materialSummary, setMaterialSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [workName, setWorkName] = useState('');
  const [signatures, setSignatures] = useState({
    preparedBy: '',
    checkedBy: ''
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [ssrYear, setSsrYear] = useState('');
  const [loadingRoyalty, setLoadingRoyalty] = useState(false);
const [loadingMts, setLoadingMts] = useState(false);
const [mtsData, setMtsData] = useState({});
const [totalCost, setTotalCost] = useState(0);
  const jwtToken = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;

  // Load work name and SSR data from localStorage
  const loadWorkName = () => {
    const storedWorkName = localStorage.getItem('nameOfWork');
    if (storedWorkName) {
      setWorkName(storedWorkName);
    }
    
    const storedSsr = localStorage.getItem('ssr');
    if (storedSsr) {
      setSsrYear(storedSsr);
    }
  };

  // Load signature data from localStorage
  const loadSignatureData = () => {
    try {
      const preparedBy = localStorage.getItem('preparedBySignature') || 
                        localStorage.getItem('preparedBy') || '';
      const checkedBy = localStorage.getItem('checkedBySignature') || 
                       localStorage.getItem('checkedBy') || '';
      
      setSignatures({
        preparedBy,
        checkedBy
      });
    } catch (error) {
      console.error("Error loading signature data:", error);
    }
  };

  // Load items from cache
   const loadItemsFromCache = () => {
    try {
      const storedItems = localStorage.getItem("subRecordCache");
      if (!storedItems) return [];
      
      const itemsObject = JSON.parse(storedItems);
      const itemsArray = Object.values(itemsObject).flat();
      
      return itemsArray.map((item, index) => ({
        id: item.id || `local-${index}`,
        srNo: index + 1,
        itemNo: item.itemNo || item.itemNumber || 'N/A',
        description: item.descriptionOfItem || item.description || 'No description',
        quantity: 0, // Will be updated from MTS data
        unit: item.smallUnit || item.fullUnit || item.unit || 'Nos',
        rate: parseFloat(item.completedRate) || 0,
        amount: 0, // Will be calculated after quantity is fetched
        rawItem: item,
        materials: []
      }));
    } catch (error) {
      console.error("Error loading items from cache:", error);
      return [];
    }
  };

  // Calculate total quantity from MTS data
   const calculateTotalQuantity = (measurements) => {
    if (!measurements || measurements.length === 0) return 0;
    
    const total = measurements.reduce((sum, measurement) => {
      // Handle different possible quantity field names
      const qty = measurement.quantity ||
                  measurement.totalQuantity ||
                  measurement.qty ||
                  measurement.calculatedQuantity ||
                  0;
      return sum + (parseFloat(qty) || 0);
    }, 0);
    
    return parseFloat(total.toFixed(2));
  };
  // Fetch MTS data for a single item
 const fetchMtsForItem = async (itemId, authToken) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/txn-items-mts/ByItemId/${itemId}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${authToken}`,
          "Content-Type": "application/json"
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch MTS for item ${itemId}: ${response.status}`);
      }
      
      const mtsData = await response.json();
      return mtsData;
      
    } catch (error) {
      console.error(`Error fetching MTS for item ${itemId}:`, error);
      return [];
    }
  };


  // Fetch material details with royalty information
  const fetchMaterialDetails = async (materialId) => {
    if (!jwtToken || !materialId) {
      return { royalty: '-' };
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/materials/${materialId}`, {
        method: 'GET',
        headers: {
          "Authorization": `Bearer ${jwtToken}`,
          "Accept": "application/json",
          "Content-Type": "application/json"
        }
      });

      if (response.ok) {
        const materialDetails = await response.json();
        const royalty = materialDetails?.royalty || '-';
        console.log(`Royalty for material ID ${materialId}:`, royalty);
        return { royalty };
      } else {
        console.warn(`HTTP ${response.status} error for material ID ${materialId} - setting royalty to '-'`);
        return { royalty: '-' };
      }

    } catch (error) {
      console.error(`Network/fetch error for material ID ${materialId}:`, error.message);
      return { royalty: '-' };
    }
  };
  // Fetch item details including properties/materials
  const fetchItemDetails = async (item) => {
    if (!jwtToken) {
      console.error('No auth token available');
      return { itemProperties: [] };
    }

    try {
      // Get existing item properties
      const propertiesResponse = await fetch(
        `${API_BASE_URL}/api/txn-item-properties/serchByTxnItemId/${item.id}`,
        {
          method: 'GET',
          headers: {
            "Authorization": `Bearer ${jwtToken}`,
            "Accept": "application/json",
            "Content-Type": "application/json"
          }
        }
      );

      if (propertiesResponse.ok) {
        const properties = await propertiesResponse.json();
        console.log(`Found existing properties for item ${item.itemNo}:`, properties);
        
        return { 
          itemProperties: Array.isArray(properties) ? properties : []
        };
      } else {
        console.log(`No existing properties found for item ${item.itemNo}`);
        return { itemProperties: [] };
      }
    } catch (error) {
      console.error(`Error fetching item details for ${item.id}:`, error);
      return { itemProperties: [] };
    }
  };

  // Get all unique materials with their IDs
  const getAllUniqueMaterials = (itemsWithMaterials) => {
    const materialsMap = new Map();
    
    itemsWithMaterials.forEach(item => {
      if (item.materials && Array.isArray(item.materials)) {
        item.materials.forEach(material => {
          if (material.material) {
            // Try to extract material ID from the material object or use material name as fallback
            const materialId = material.materialId || material.id || null;
            const materialName = material.material;
            
            if (!materialsMap.has(materialName)) {
              materialsMap.set(materialName, {
                name: materialName,
                id: materialId,
                unit: material.materialUnit || 'Unit'
              });
            }
          }
        });
      }
    });
    
    return Array.from(materialsMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  };

  // Calculate material totals with royalty information
  const calculateMaterialSummary = async (itemsWithQuantities, materials) => {
  setLoadingRoyalty(true);
  const summary = [];
  
  console.log(`Calculating material summary for ${materials.length} materials with ${itemsWithQuantities.length} items`);
  console.log('Items with quantities:', itemsWithQuantities);
  
  try {
    // Process materials in batches to avoid overwhelming the server
    const batchSize = 5;
    
    for (let i = 0; i < materials.length; i += batchSize) {
      const batch = materials.slice(i, i + batchSize);
      
      // Process batch concurrently
      const batchPromises = batch.map(async (material, batchIndex) => {
        const materialIndex = i + batchIndex;
        
        // Calculate total quantity for this material across all items
        let totalQuantity = 0;
        
        itemsWithQuantities.forEach(item => {
          console.log(`Processing item ${item.itemNo} for material ${material.name}`);
          console.log(`Item quantity: ${item.quantity}`);
          console.log(`Item materials:`, item.materials);
          
          // Check if this item uses this material
          if (item.materials && Array.isArray(item.materials) && item.quantity > 0) {
            const materialMatch = item.materials.find(mat => 
              mat.material === material.name || 
              mat.material === material.name.toUpperCase() ||
              mat.material === material.name.toLowerCase()
            );
            
            if (materialMatch) {
              const constant = parseFloat(materialMatch.materialConstant) || 0;
              const itemQuantity = parseFloat(item.quantity) || 0;
              const materialTotal = constant * itemQuantity;
              
              console.log(`Material match found for ${material.name}:`);
              console.log(`- Constant: ${constant}`);
              console.log(`- Item quantity: ${itemQuantity}`);
              console.log(`- Material total: ${materialTotal}`);
              
              totalQuantity += materialTotal;
            } else {
              console.log(`No material match found for item ${item.itemNo}, material ${material.name}`);
            }
          } else {
            console.log(`Item ${item.itemNo} has no materials or zero quantity`);
          }
        });

        console.log(`Total quantity for material ${material.name}: ${totalQuantity}`);

        // Fetch royalty information if material has an ID
        let royalty = '-';
        if (material.id && material.id !== null && material.id !== undefined) {
          try {
            const materialDetails = await fetchMaterialDetails(material.id);
            royalty = materialDetails.royalty;
          } catch (error) {
            console.error(`Error fetching royalty for material ${material.name} (ID: ${material.id}):`, error);
            royalty = '-';
          }
        } else {
          console.log(`No material ID available for ${material.name}, setting royalty to '-'`);
        }

        // Calculate royalty quantity (same as total quantity if royalty exists and is not '-')
        const royaltyQuantity = (royalty !== '-' && royalty !== null && royalty !== undefined) 
          ? totalQuantity 
          : '-';

        return {
          srNo: materialIndex + 1,
          materialName: material.name,
          totalQuantity: totalQuantity.toFixed(3),
          royaltyQuantity: royaltyQuantity !== '-' ? royaltyQuantity.toFixed(3) : '-',
          unit: material.unit,
          remarks: '',
          royaltyValue: royalty
        };
      });

      // Wait for current batch to complete
      const batchResults = await Promise.all(batchPromises);
      summary.push(...batchResults);
      
      // Add small delay between batches to avoid overwhelming server
      if (i + batchSize < materials.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    console.log(`Processed royalty data for ${summary.length} materials`);
    console.log('Final summary:', summary);
    
  } catch (error) {
    console.error('Error calculating material summary:', error);
    // Return partial results if available
    if (summary.length === 0) {
      // Create basic summary without royalty data if everything failed
      materials.forEach((material, index) => {
        let totalQuantity = 0;
        
        itemsWithQuantities.forEach(item => {
          if (item.materials && Array.isArray(item.materials) && item.quantity > 0) {
            const materialMatch = item.materials.find(mat => 
              mat.material === material.name || 
              mat.material === material.name.toUpperCase() ||
              mat.material === material.name.toLowerCase()
            );
            
            if (materialMatch) {
              const constant = parseFloat(materialMatch.materialConstant) || 0;
              const itemQuantity = parseFloat(item.quantity) || 0;
              totalQuantity += constant * itemQuantity;
            }
          }
        });

        summary.push({
          srNo: index + 1,
          materialName: material.name,
          totalQuantity: totalQuantity.toFixed(3),
          royaltyQuantity: '-',
          unit: material.unit,
          remarks: 'Royalty data unavailable'
        });
      });
    }
  } finally {
    setLoadingRoyalty(false);
  }

  return summary;
};
  // Fetch all MTS data for items
  const fetchAllMtsData = async (itemsList) => {
    if (!jwtToken) {
      console.error('No auth token available for MTS fetch');
      return itemsList; // Return original items if no token
    }

    setLoadingMts(true);
    const mtsPromises = [];
    const newMtsData = {};
    let newTotalAmount = 0;

    console.log(`Starting MTS fetch for ${itemsList.length} items`);

    try {
      // Create promises for all MTS data fetches
      itemsList.forEach(item => {
        const itemId = item.rawItem?.id || item.id;
        if (itemId) {
          mtsPromises.push(
            fetchMtsForItem(itemId, jwtToken).then(mtsDataArray => {
              const totalQuantity = calculateTotalQuantity(mtsDataArray);
              const amount = totalQuantity * (parseFloat(item.rate) || 0);
              
              newMtsData[item.id] = {
                measurements: mtsDataArray,
                totalQuantity: parseFloat(totalQuantity),
                unit: item.unit || item.rawItem?.smallUnit || 'Nos',
                amount: amount
              };
              
              newTotalAmount += amount;
              
              console.log(`Fetched MTS for item ${item.itemNo}: quantity=${totalQuantity}, amount=${amount}`);
              
              return { itemId: item.id, mtsDataArray, totalQuantity, amount };
            }).catch(error => {
              console.error(`Failed to fetch MTS for item ${item.itemNo}:`, error);
              // Return default values on error
              newMtsData[item.id] = {
                measurements: [],
                totalQuantity: 0,
                unit: item.unit || item.rawItem?.smallUnit || 'Nos',
                amount: 0
              };
              return { itemId: item.id, mtsDataArray: [], totalQuantity: 0, amount: 0 };
            })
          );
        }
      });

      // Wait for all MTS data to be fetched
      await Promise.all(mtsPromises);
      
      // Update items with MTS quantities and amounts
      const updatedItems = itemsList.map(item => {
        const mtsResult = newMtsData[item.id];
        return {
          ...item,
          quantity: mtsResult ? mtsResult.totalQuantity : 0,
          unit: mtsResult ? mtsResult.unit : (item.unit || item.rawItem?.smallUnit || 'Nos'),
          amount: mtsResult ? mtsResult.amount : 0
        };
      });
      
      setItems(updatedItems);
      setMtsData(newMtsData);
      setTotalCost(newTotalAmount);

      console.log(`Successfully fetched MTS data for ${itemsList.length} items. Total cost: ${newTotalAmount}`);
      return updatedItems;

    } catch (error) {
      console.error('Error fetching all MTS data:', error);
      return itemsList; // Return original items on error
    } finally {
      setLoadingMts(false);
    }
  };

  // Main data loading function
  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load basic data
      loadWorkName();
      loadSignatureData();
      
      // Load items from cache
      const cachedItems = loadItemsFromCache();
      if (cachedItems.length === 0) {
        setItems([]);
        setMaterialSummary([]);
        setMaterialData({});
        setLoading(false);
        return;
      }

      console.log(`Loaded ${cachedItems.length} items from cache`);

      // Fetch detailed information for each item (materials)
      const itemDetailsPromises = cachedItems.map(async (item) => {
        const details = await fetchItemDetails(item);
        return details;
      });
      
      const itemDetailsResults = await Promise.all(itemDetailsPromises);
      
      // Combine items with their detailed information
      const itemsWithDetails = cachedItems.map((item, index) => ({
        ...item,
        materials: itemDetailsResults[index].itemProperties || []
      }));

      // Filter items that have materials
      const itemsWithMaterials = itemsWithDetails.filter(item => 
        item.materials && Array.isArray(item.materials) && item.materials.length > 0
      );

      console.log(`Found ${itemsWithMaterials.length} items with materials`);

      // Get all unique materials
      const uniqueMaterials = getAllUniqueMaterials(itemsWithMaterials);
      console.log(`Found ${uniqueMaterials.length} unique materials:`, uniqueMaterials.map(m => m.name));
      
      // Calculate material data for each item (constants and units)
      const materialDataMap = {};
      itemsWithMaterials.forEach(item => {
        materialDataMap[item.id] = {};
        if (item.materials && Array.isArray(item.materials)) {
          item.materials.forEach(material => {
            if (material.material) {
              materialDataMap[item.id][material.material] = {
                constant: material.materialConstant || 0,
                unit: material.materialUnit || 'Unit',
                total: 0 // Will be updated after MTS data is loaded
              };
            }
          });
        }
      });

      setMaterialData(materialDataMap);
      
      // *** KEY CHANGE: Fetch MTS data FIRST, then calculate material summary ***
      console.log('Fetching MTS data for all items...');
      const itemsWithQuantities = await fetchAllMtsData(itemsWithMaterials);
      
      // Update material totals with the new quantities
      console.log('Updating material totals with fetched quantities...');
      const updatedMaterialDataMap = updateMaterialTotals(itemsWithQuantities);
      
      // Calculate material summary with the updated data
      console.log('Calculating material summary with updated quantities...');
      const summary = await calculateMaterialSummary(itemsWithQuantities, uniqueMaterials);
      setMaterialSummary(summary);

      console.log('Data loading completed successfully');

    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load material summary data');
    } finally {
      setLoading(false);
    }
  };

 const updateMaterialTotals = (updatedItems) => {
  const updatedMaterialData = { ...materialData };
  
  updatedItems.forEach(item => {
    if (item.materials && Array.isArray(item.materials)) {
      if (!updatedMaterialData[item.id]) {
        updatedMaterialData[item.id] = {};
      }
      
      item.materials.forEach(material => {
        if (material.material) {
          const constant = parseFloat(material.materialConstant) || 0;
          const newTotal = constant * parseFloat(item.quantity || 0);
          
          updatedMaterialData[item.id][material.material] = {
            constant: constant,
            unit: material.materialUnit || 'Unit',
            total: newTotal
          };
          
          console.log(`Updated material total for item ${item.itemNo}, material ${material.material}: constant=${constant}, quantity=${item.quantity}, total=${newTotal}`);
        }
      });
    }
  });
  
  setMaterialData(updatedMaterialData);
  return updatedMaterialData;
};
  // Handle manual refresh
 const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadData();
    } finally {
      setIsRefreshing(false);
    }
  };
  // Material Summary Preview Modal
  const MaterialSummaryPreviewModal = () => {
    if (!showPreview) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-4xl max-h-full overflow-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Material Summary Preview</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowPreview(false)}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded flex items-center gap-2"
                >
                  <X size={16} /> Close Preview
                </button>
              </div>
            </div>
            
            <div className="border border-gray-300 p-6 bg-white relative" style={{minHeight: '600px'}}>
              {/* Demo Watermark */}
              <div 
                className="absolute inset-0 pointer-events-none flex items-center justify-center"
                style={{zIndex: 999}}
              >
                <div 
                  style={{
                    transform: 'rotate(-45deg)',
                    fontSize: '120px',
                    fontWeight: 'bold',
                    color: 'rgba(255, 0, 0, 0.15)',
                    userSelect: 'none',
                    fontFamily: 'Arial, sans-serif',
                    textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
                    letterSpacing: '8px'
                  }}
                >
                  DEMO
                </div>
              </div>
              
              {/* Header */}
              <div className="text-center mb-6 relative" style={{zIndex: 10}}>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  NAME OF WORK- {workName.toUpperCase()}
                </h1>
                <h2 className="text-xl font-semibold text-gray-700">
                  MATERIAL SUMMARY
                </h2>
              </div>

              {/* Main Table */}
              <div className="overflow-x-auto relative" style={{zIndex: 10}}>
                <table className="w-full border-collapse border border-gray-300 mb-6" style={{backgroundColor: 'white'}}>
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-300 p-3 text-center" style={{backgroundColor: '#f3f4f6'}}>SR.NO.</th>
                      <th className="border border-gray-300 p-3 text-center" style={{backgroundColor: '#f3f4f6'}}>MATERIAL</th>
                      <th className="border border-gray-300 p-3 text-center" style={{backgroundColor: '#f3f4f6'}}>TOTAL QUANTITY</th>
                      <th className="border border-gray-300 p-3 text-center" style={{backgroundColor: '#f3f4f6'}}>QUANTITY OF ROYALTY</th>
                      <th className="border border-gray-300 p-3 text-center" style={{backgroundColor: '#f3f4f6'}}>REMARKS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {materialSummary.length > 0 ? (
  materialSummary.map((material) => (
    <tr key={material.srNo} className="hover:bg-gray-50">
      <td className="border border-gray-300 p-3 text-center font-medium">
        {material.srNo}
      </td>
      <td className="border border-gray-300 p-3 font-medium">
        {material.materialName.toUpperCase()}
      </td>
         <td className="border border-gray-300 p-3 text-center font-mono" style={{backgroundColor: 'white'}}>
                            {loadingMts ? (
                              <Loader className="animate-spin h-4 w-4 mx-auto" />
                            ) : (
                              `${material.totalQuantity} ${material.unit}`
                            )}
                          </td>
      <td className="border border-gray-300 p-3 text-center font-mono">
        {loadingRoyalty ? (
          <Loader className="animate-spin h-4 w-4 mx-auto" />
        ) : (
          material.royaltyQuantity
        )}
      </td>
      <td className="border border-gray-300 p-3 text-center">
        {material.remarks || '-'}
      </td>
    </tr>
  ))
) : (
  <tr>
    <td colSpan="5" className="border border-gray-300 p-8 text-center text-gray-500">
      <div className="flex flex-col items-center gap-2">
        {loadingMts ? (
          <>
            <Loader className="animate-spin h-8 w-8 text-blue-500" />
            <span>Loading material quantities...</span>
          </>
        ) : (
          <>
            <FileText className="h-8 w-8 text-gray-400" />
            <span>No materials found. Please ensure items have material properties configured.</span>
          </>
        )}
      </div>
    </td>
  </tr>
)}
                  </tbody>
                </table>
              </div>

              {/* Signature Section */}
              <div className="flex justify-between items-end mt-12 mb-8 relative" style={{zIndex: 10}}>
                <div className="text-center min-w-48 p-2 rounded" style={{backgroundColor: 'white'}}>
                  <div className="border-b border-gray-400 h-16 mb-2"></div>
                  <p className="font-bold mb-2">Prepared By</p>
                  <span className="text-gray-600">{signatures.preparedBy}</span>
                </div>
                <div className="text-center min-w-48 p-2 rounded" style={{backgroundColor: 'white'}}>
                  <div className="border-b border-gray-400 h-16 mb-2"></div>
                  <p className="font-bold mb-2">Checked By</p>
                  <span className="text-gray-600">{signatures.checkedBy}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex items-center justify-center">
              <Loader className="animate-spin h-8 w-8 text-blue-600 mr-3" />
              <span className="text-lg">Loading material summary data...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="text-center">
              <AlertTriangle className="mx-auto h-12 w-12 text-red-500 mb-4" />
              <h3 className="text-lg font-semibold text-red-900 mb-2">Error Loading Data</h3>
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={handleRefresh}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div className="text-center flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                NAME OF WORK- {workName.toUpperCase()}
              </h1>
              <h2 className="text-xl font-semibold text-gray-700">
                MATERIAL SUMMARY
              </h2>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowPreview(true)}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                <Eye className="h-4 w-4" />
                Preview
              </button>
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>

        {/* Main Material Summary Table */}
        <div className="bg-white rounded-lg shadow-sm border overflow-x-auto">
  {(loadingRoyalty || loadingMts) && (
    <div className="bg-blue-50 border-b border-blue-200 p-3">
      <div className="flex items-center gap-2 text-blue-700">
        <Loader className="animate-spin h-4 w-4" />
        <span className="text-sm">
          {loadingMts && loadingRoyalty 
            ? "Loading quantities and royalty information..." 
            : loadingMts 
            ? "Loading material quantities..." 
            : "Fetching royalty information..."}
        </span>
      </div>
    </div>
  )}
          
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 p-3 text-center font-semibold">SR.NO.</th>
                <th className="border border-gray-300 p-3 text-center font-semibold">MATERIAL</th>
                <th className="border border-gray-300 p-3 text-center font-semibold">TOTAL QUANTITY</th>
                <th className="border border-gray-300 p-3 text-center font-semibold">QUANTITY OF ROYALTY</th>
                <th className="border border-gray-300 p-3 text-center font-semibold">REMARKS</th>
              </tr>
            </thead>
            <tbody>
              {materialSummary.length > 0 ? (
  materialSummary.map((material) => (
    <tr key={material.srNo} className="hover:bg-gray-50">
      <td className="border border-gray-300 p-3 text-center font-medium">
        {material.srNo}
      </td>
      <td className="border border-gray-300 p-3 font-medium">
        {material.materialName.toUpperCase()}
      </td>
      <td className="border border-gray-300 p-3 text-center font-mono" style={{backgroundColor: 'white'}}>
                            {loadingMts ? (
                              <Loader className="animate-spin h-4 w-4 mx-auto" />
                            ) : (
                              `${material.totalQuantity} ${material.unit}`
                            )}
                          </td>
      <td className="border border-gray-300 p-3 text-center font-mono">
        {loadingRoyalty ? (
          <Loader className="animate-spin h-4 w-4 mx-auto" />
        ) : (
          material.royaltyQuantity
        )}
      </td>
      <td className="border border-gray-300 p-3 text-center">
        {material.remarks || '-'}
      </td>
    </tr>
  ))
) : (
  <tr>
    <td colSpan="5" className="border border-gray-300 p-8 text-center text-gray-500">
      <div className="flex flex-col items-center gap-2">
        {loadingMts ? (
          <>
            <Loader className="animate-spin h-8 w-8 text-blue-500" />
            <span>Loading material quantities...</span>
          </>
        ) : (
          <>
            <FileText className="h-8 w-8 text-gray-400" />
            <span>No materials found. Please ensure items have material properties configured.</span>
          </>
        )}
      </div>
    </td>
  </tr>
)}
            </tbody>
          </table>
        </div>

        {/* Signatures Section */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mt-6">
          <div className="grid grid-cols-2 gap-8">
            <div className="text-center">
              <div className="h-16 border-b border-gray-300 mb-2"></div>
              <div className="font-medium mb-2">Prepared By</div>
              <div className="text-gray-600">{signatures.preparedBy}</div>
            </div>
            <div className="text-center">
              <div className="h-16 border-b border-gray-300 mb-2"></div>
              <div className="font-medium mb-2">Checked By</div>
              <div className="text-gray-600">{signatures.checkedBy}</div>
            </div>
          </div>
        </div>
      </div>
      
      <MaterialSummaryPreviewModal />
    </div>
  );
};

export default MaterialSummaryComponent;